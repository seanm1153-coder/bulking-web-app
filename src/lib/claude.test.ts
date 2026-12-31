import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BOOSTERS, IDEAS } from '../data/ideas'
import { centsFor, cook, CookError, formatCents, verifyClaudeKey } from './claude'
import { ANYTHING, type Kitchen } from './cook'
import { avoidMatcher, type Preference } from './preferences'

// The real SDK with a stand-in for the network: nothing here reaches Claude.
const prefs: Preference[] = [{ id: 'x', kind: 'avoid', label: 'Mango' }]
const kitchen: Kitchen = { prefs, ratings: [], goals: {}, avoid: avoidMatcher(prefs), ideas: IDEAS, boosters: BOOSTERS }
const good = {
  title: 'Chicken rice', category: 'meals', picture: 'rice', time: '20 min', blurb: 'Easy.',
  ingredients: [{ line: '8 oz chicken', protein: 45, carbs: 0, fat: 20 }, { line: '2 cups cooked rice', protein: 8, carbs: 90, fat: 1 }],
  steps: ['Cook it through.'], boost: [], clean_score: 4, clean_why: 'Chicken and rice.', cleaner: [], dirtier: [],
}

const sse = (events: { type: string }[]) =>
  new Response(events.map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join(''), { headers: { 'content-type': 'text/event-stream' } })
const message = (text: string, stop = 'end_turn', model = 'claude-opus-5-6') => sse([
  { type: 'message_start', message: { id: 'msg_1', type: 'message', role: 'assistant', model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 3000, output_tokens: 1 } } },
  { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } },
  { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: text.slice(0, 40) } },
  { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: text.slice(40) } },
  { type: 'content_block_stop', index: 0 },
  { type: 'message_delta', delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: 2000 } },
  { type: 'message_stop' },
] as { type: string }[])
const failure = (status: number, type: string, text = 'Nope') =>
  new Response(JSON.stringify({ type: 'error', error: { type, message: text } }), { status, headers: { 'content-type': 'application/json', 'x-should-retry': 'false' } })

let sent: { url: string; headers: Headers; body: Record<string, unknown> }[]
let replies: (() => Response)[]
beforeEach(() => {
  sent = []
  replies = []
  vi.stubGlobal('fetch', async (url: string | URL, init?: RequestInit) => {
    sent.push({ url: String(url), headers: new Headers(init?.headers), body: init?.body ? JSON.parse(String(init.body)) : {} })
    return replies.shift()!()
  })
})
afterEach(() => vi.unstubAllGlobals())

const titles: (string | null)[] = []
const run = (writer: Parameters<typeof cook>[0]['writer'] = 'claude-opus-5-6', signal = new AbortController().signal) => {
  titles.length = 0
  return cook({ key: 'sk-ant-test', writer, want: ANYTHING, kitchen, recent: [], signal, onTitle: (t) => titles.push(t) })
}

describe('cook', () => {
  it('returns the recipe, its title early and what it cost', async () => {
    replies = [() => message(JSON.stringify(good))]
    const made = await run()
    expect(made!.recipe).toMatchObject({ title: 'Chicken rice', kcal: 760, sticker: 'rice' })
    expect(made!.cents).toBeCloseTo(5.2)
    expect(titles.filter(Boolean)[0]).toBe('Chicken rice')
  })

  it('sends the key to api.anthropic.com and nowhere else, and not in the body', async () => {
    replies = [() => message(JSON.stringify(good))]
    await run()
    expect(sent.map((s) => new URL(s.url).origin)).toEqual(['https://api.anthropic.com'])
    expect(sent[0].headers.get('authorization')).toBe('Bearer sk-ant-test')
    expect(JSON.stringify(sent[0].body)).not.toContain('sk-ant-test')
  })

  it('uses the chosen writer, with a fallback where there is one', async () => {
    replies = [() => message(JSON.stringify(good)), () => message(JSON.stringify(good), 'end_turn', 'claude-haiku-5-5')]
    await run()
    expect(sent[0].body).toMatchObject({ model: 'claude-opus-5-6', fallbacks: 'default' })
    await run('claude-haiku-5-5')
    expect(sent[1].body.model).toBe('claude-haiku-5-5')
    expect(sent[1].body).not.toHaveProperty('fallbacks')
  })

  it('asks again when the Never list is broken, never showing that title, and counts both', async () => {
    replies = [() => message(JSON.stringify({ ...good, title: 'Mango chicken' })), () => message(JSON.stringify(good))]
    const made = await run()
    expect(made!.recipe.title).toBe('Chicken rice')
    expect(made!.cents).toBeCloseTo(10.4)
    expect(titles).not.toContain('Mango chicken')
    expect(JSON.stringify(sent[1].body.messages)).toContain('Never list')
  })

  it('gives up after two tries and says why', async () => {
    const bad = () => message(JSON.stringify({ ...good, blurb: 'With mango.' }))
    replies = [bad, bad]
    await expect(run()).rejects.toThrow(/“mango”, which is on the Never list/)
    expect(sent).toHaveLength(2)
  })

  it('tries again after an unfinished reply', async () => {
    replies = [() => message('{"title":"Chick', 'max_tokens'), () => message(JSON.stringify(good), 'schema_enforcement_failed')]
    await expect(run()).rejects.toThrow(/unfinished/)
    expect(sent).toHaveLength(2)
  })

  it('explains what went wrong', async () => {
    replies = [() => failure(401, 'authentication_error')]
    await expect(run()).rejects.toMatchObject({ badKey: true })
    replies = [() => failure(402, 'billing_error')]
    await expect(run()).rejects.toThrow(/credits/)
    replies = [() => failure(429, 'rate_limit_error')]
    await expect(run()).rejects.toThrow(/spend limit/)
    replies = [() => failure(400, 'invalid_request_error', 'Your credit balance is too low.')]
    await expect(run()).rejects.toThrow(/credit balance is too low/)
    replies = [() => message('', 'refusal')]
    await expect(run()).rejects.toThrow(CookError)
  })

  it('is null when cancelled', async () => {
    const controller = new AbortController()
    controller.abort()
    replies = [() => message(JSON.stringify(good))]
    expect(await run('claude-opus-5-6', controller.signal)).toBeNull()
  })
})

describe('verifyClaudeKey', () => {
  it('turns down keys of the wrong kind without sending them', async () => {
    expect(await verifyClaudeKey('github_pat_123')).toMatch(/sk-ant-/)
    expect(await verifyClaudeKey('sk-ant-admin01-x')).toMatch(/admin/)
    expect(sent).toHaveLength(0)
  })

  it('checks the rest with a free request', async () => {
    replies = [() => new Response(JSON.stringify({ data: [], has_more: false, first_id: null, last_id: null }), { headers: { 'content-type': 'application/json' } }), () => failure(401, 'authentication_error')]
    expect(await verifyClaudeKey('sk-ant-api03-x')).toBeNull()
    expect(await verifyClaudeKey('sk-ant-api03-x')).toMatch(/didn’t accept/)
    expect(sent.every((s) => new URL(s.url).pathname === '/v1/models')).toBe(true)
  })
})

describe('prices', () => {
  it('adds up and reads well', () => {
    expect(centsFor('claude-haiku-5-5', { input_tokens: 3000, output_tokens: 3000 })).toBeCloseTo(0.18)
    expect(centsFor('some-other-model', { input_tokens: 1, output_tokens: 1 })).toBeNull()
    expect([0.2, 7.2, 140].map(formatCents)).toEqual(['under 1¢', 'about 7¢', 'about $1.40'])
  })
})
