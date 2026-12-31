import { replySchema, requestPrompt, retryPrompt, systemPrompt, titleSoFar, toRecipe, type Kitchen, type Reply, type Want } from './cook'
import type { Idea } from '../data/ideas'

// Talks to Claude from the browser with your own API key. The key is kept in
// this browser only and goes nowhere but api.anthropic.com. The SDK is loaded
// the first time it's needed, so the page doesn't wait for it.

const KEY = 'surplus:anthropic-key'
const WRITER = 'surplus:recipe-writer'

function read(key: string): string {
  try {
    return localStorage.getItem(key) ?? ''
  } catch {
    return ''
  }
}
function write(key: string, value: string) {
  try {
    if (value) localStorage.setItem(key, value)
    else localStorage.removeItem(key)
  } catch {
    // Storage blocked: it lasts until the page closes.
  }
}
export const readClaudeKey = () => read(KEY)
export const writeClaudeKey = (key: string) => write(KEY, key)

// ---------- Which model writes, and what it costs ----------

// Prices are dollars per million tokens in and out, from December 2026.
// `fallback` has another Claude model take over if this one declines; Haiku
// doesn't offer it.
export const WRITERS = [
  { id: 'claude-opus-5-6', label: 'Opus', note: 'best recipes', input: 4, output: 20, fallback: true },
  { id: 'claude-sonnet-5-6', label: 'Sonnet', note: 'half the price', input: 2, output: 10, fallback: true },
  { id: 'claude-haiku-5-5', label: 'Haiku', note: 'nearly free', input: 0.1, output: 0.5, fallback: false },
] as const
export type Writer = (typeof WRITERS)[number]
export type WriterId = Writer['id']

export const readWriter = (): WriterId => WRITERS.find((w) => w.id === read(WRITER))?.id ?? WRITERS[0].id
export const writeWriter = (id: WriterId) => write(WRITER, id)

interface Usage {
  input_tokens: number
  output_tokens: number
}
// In cents, or null for a model whose price isn't listed above.
export function centsFor(model: string, usage: Usage): number | null {
  const w = WRITERS.find((x) => x.id === model)
  return w ? (usage.input_tokens * w.input + usage.output_tokens * w.output) / 10_000 : null
}
export const formatCents = (cents: number) => (cents < 1 ? 'under 1¢' : cents < 100 ? `about ${Math.round(cents)}¢` : `about $${(cents / 100).toFixed(2)}`)

// A guess to choose by: about 3,000 tokens each way. The real cost is shown
// after each recipe.
export const guessCents = (w: Writer) => centsFor(w.id, { input_tokens: 3000, output_tokens: 3000 })!

// ---------- Calling it ----------

export class CookError extends Error {
  badKey: boolean // the key needs replacing
  constructor(message: string, badKey = false) {
    super(message)
    this.badKey = badKey
  }
}

const load = async (key: string) => {
  const { default: Anthropic } = await import('@anthropic-ai/sdk').catch(() => {
    // Offline, or the site was updated while this page was open.
    throw new CookError('Couldn’t load the part of the site that talks to Claude. Reload the page and try again.')
  })
  // Safe here because the key belongs to whoever is using the page: nothing
  // is shared, and it was pasted into this browser by them.
  return { Anthropic, client: new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true }) }
}
type Sdk = Awaited<ReturnType<typeof load>>['Anthropic']

// What went wrong, in plain words. Null when it was cancelled.
function explain(e: unknown, Anthropic: Sdk): CookError | null {
  if (e instanceof CookError) return e
  if (e instanceof Anthropic.APIUserAbortError) return null
  if (e instanceof Anthropic.APIConnectionError) return new CookError('Couldn’t reach Claude. Check your connection and try again.')
  if (e instanceof Anthropic.AuthenticationError) return new CookError('Claude didn’t accept the API key. It may have been deleted. Add a new one.', true)
  if (e instanceof Anthropic.PermissionDeniedError) return new CookError('That API key isn’t allowed to do this. Make one in the Claude Console with the usual access.', true)
  if (e instanceof Anthropic.RateLimitError) return new CookError('Claude is turning requests away for now: either too many at once, or your monthly spend limit is used up. Wait a minute and try again.')
  if (e instanceof Anthropic.APIError) {
    if (e.type === 'billing_error') return new CookError('Your Claude Console account can’t pay for this. Check its credits and card under Billing.')
    if (e.status && e.status >= 500) return new CookError('Claude is busy right now. Try again in a moment.')
    return new CookError(`Claude couldn’t take that request${e.apiMessage ? `: ${e.apiMessage}` : '.'}`)
  }
  return new CookError('Something went wrong while cooking. Try again.')
}

// Checks a new key before keeping it, with a request that costs nothing.
// Null means it works.
export async function verifyClaudeKey(key: string): Promise<string | null> {
  if (key.startsWith('sk-ant-admin')) return 'That’s an admin key, which can manage your whole account. Make an ordinary API key instead.'
  if (!key.startsWith('sk-ant-')) return 'That doesn’t look like a Claude API key. They start with “sk-ant-”.'
  try {
    const { Anthropic, client } = await load(key)
    try {
      await client.models.list({ limit: 1 })
      return null
    } catch (e) {
      return explain(e, Anthropic)?.message ?? null
    }
  } catch (e) {
    return e instanceof Error ? e.message : 'Couldn’t check that key. Try again.'
  }
}

export interface Cooked {
  recipe: Idea
  cents: number | null
}

const TRIES = 2

// One new recipe, checked. If the first doesn't pass, Claude gets one chance
// to fix it. Null when cancelled. `onTitle` hears the name of the dish as
// soon as it's written.
export async function cook({ key, writer, want, kitchen, recent, signal, onTitle }: {
  key: string
  writer: WriterId
  want: Want
  kitchen: Kitchen
  recent: string[]
  signal: AbortSignal
  onTitle: (title: string | null) => void
}): Promise<Cooked | null> {
  const { Anthropic, client } = await load(key)
  const { fallback } = WRITERS.find((w) => w.id === writer)!
  const request = requestPrompt(want, recent)
  let content = request
  let cents: number | null = 0
  let why = ''

  try {
    for (let attempt = 0; attempt < TRIES; attempt++) {
      onTitle(null)
      const stream = client.beta.messages.stream({
        model: writer,
        max_tokens: 16_000, // several times what a recipe takes, thinking included
        system: systemPrompt(kitchen),
        messages: [{ role: 'user', content }],
        output_config: { effort: 'medium', format: { type: 'json_schema', schema: replySchema(kitchen) } },
        ...(fallback ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
      }, { signal })
      stream.on('text', (_, soFar) => {
        const title = titleSoFar(soFar)
        if (title && !kitchen.avoid?.(title)) onTitle(title)
      })
      const message = await stream.finalMessage()
      const spent = centsFor(message.model, message.usage)
      cents = cents === null || spent === null ? null : cents + spent

      if (message.stop_reason === 'refusal') throw new CookError('Claude wouldn’t write that one. Try asking for something else.')
      const reply = message.stop_reason === 'end_turn' ? parseReply(message.content.findLast((b) => b.type === 'text')?.text) : null
      if (!reply) {
        why = 'The recipe came back unfinished.'
        continue
      }
      const { recipe, problems } = toRecipe(reply, want, kitchen)
      if (recipe) return { recipe, cents }
      why = problems.join(' ')
      content = retryPrompt(request, JSON.stringify(reply), problems)
    }
  } catch (e) {
    const error = explain(e, Anthropic)
    if (!error) return null
    throw error
  }
  throw new CookError(`Two tries, and neither was right. ${why} Try again, or ask for something a little different.`)
}

// At a normal finish the reply matches the schema, so this only guards
// against one that isn't JSON at all.
function parseReply(text: string | undefined): Reply | null {
  try {
    const reply: unknown = JSON.parse(text ?? '')
    return reply && typeof reply === 'object' && Array.isArray((reply as Reply).ingredients) ? (reply as Reply) : null
  } catch {
    return null
  }
}
