import { afterEach, describe, expect, it, vi } from 'vitest'
import { BOOSTERS, IDEAS } from '../data/ideas'
import { ANYTHING, type Kitchen } from './cook'
import { readReply } from './cooking'
import { avoidMatcher, type Preference } from './preferences'
import { cookHere } from './sample'

const prefs: Preference[] = [{ id: 'x', kind: 'avoid', label: 'Mango' }]
const kitchen: Kitchen = { prefs, ratings: [], goals: {}, avoid: avoidMatcher(prefs), ideas: IDEAS, boosters: BOOSTERS }
const good = {
  title: 'Chicken rice', category: 'meals', picture: 'rice', time: '20 min', blurb: 'Easy.',
  ingredients: [{ line: '8 oz chicken', protein: 45, carbs: 0, fat: 20 }, { line: '2 cups cooked rice', protein: 8, carbs: 90, fat: 1 }],
  steps: ['Cook it through.'], boost: [], clean_score: 4, clean_why: 'Chicken and rice.', cleaner: [], dirtier: [],
}
type Reply = () => unknown
const claude = (...replies: Reply[]) => {
  const asked: string[] = []
  vi.stubGlobal('window', { claude: { use: async () => ({
    json: async (input: string, opts: { onText: (t: { text: string; delta: string }) => void }) => {
      asked.push(input)
      const reply = replies.shift()!()
      opts.onText({ text: JSON.stringify(reply), delta: '' })
      return reply
    },
  }) } })
  return asked
}
const fail = (error: object): Reply => () => { throw error }
const titles: (string | null)[] = []
const run = (signal = new AbortController().signal) => {
  titles.length = 0
  return cookHere({ want: ANYTHING, kitchen, recent: [], signal, onTitle: (t) => titles.push(t) })
}
afterEach(() => vi.unstubAllGlobals())

describe('cooking in an artifact', () => {
  it('returns a checked recipe, and says nothing about cost', async () => {
    const asked = claude(() => good)
    expect(await run()).toMatchObject({ recipe: { title: 'Chicken rice', kcal: 760, sticker: 'rice' }, cents: null })
    expect(titles).toContain('Chicken rice')
    expect(asked[0]).toContain('## Never\n- Mango.')
    expect(asked[0]).toContain('JSON Schema')
  })

  it('asks again when the Never list is broken or the answer isn’t a recipe', async () => {
    const asked = claude(() => ({ ...good, title: 'Mango chicken' }), () => good)
    expect((await run())!.recipe.title).toBe('Chicken rice')
    expect(titles).not.toContain('Mango chicken')
    expect(asked[1]).toContain('which is on the Never list')
    claude(fail({ code: 'invalid_json' }), () => good)
    expect((await run())!.recipe.title).toBe('Chicken rice')
    claude(() => 'no', () => ({}))
    await expect(run()).rejects.toThrow('Two tries')
  })

  it('explains what went wrong, and nothing when cancelled', async () => {
    claude(fail({ code: 'not_granted' }))
    await expect(run()).rejects.toThrow('allow it')
    claude(fail({ code: 'rate_limited', reason: 'usage_limit' }))
    await expect(run()).rejects.toThrow('usage limit')
    claude(fail({ code: 'upstream_error' }))
    await expect(run()).rejects.toThrow('Couldn’t reach Claude')
    claude(fail({ code: 'cancelled' }))
    expect(await run()).toBeNull()
    vi.stubGlobal('window', { claude: { use: async () => null } })
    await expect(run()).rejects.toThrow('isn’t available here')
  })
})

describe('readReply', () => {
  it('fills in or drops parts with the wrong shape', () => {
    const odd = { ...good, category: 'brunch', clean_score: 9, boost: 'pb', steps: ['Cook.', 3], cleaner: [{ to: 5, says: 'Less oil', swap: [{ from: 'a' }, 'b'], protein: '4' }], dirtier: null }
    expect(readReply(JSON.stringify(odd))).toMatchObject({
      category: 'meals', clean_score: 3, boost: [], steps: ['Cook.'], dirtier: [],
      cleaner: [{ to: 5, says: 'Less oil', swap: [{ from: 'a', to: null }], add: [], protein: 0, carbs: 0, fat: 0 }],
    })
    expect(readReply('[]')).toBeNull()
    expect(readReply('not json')).toBeNull()
  })
})
