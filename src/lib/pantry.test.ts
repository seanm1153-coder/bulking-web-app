import { afterEach, describe, expect, it, vi } from 'vitest'
import links from '../../public/data/links.json'
import tastes from '../../public/data/preferences.json'
import { IDEAS } from '../data/ideas'
import { assemble, changes, commitPantry, loadPantry, pack, unpack, type Docs } from './pantry'
import { addPreferences, parsePreferences } from './preferences'
import { keepRecipe, parseRecipes } from './recipes'

const store = (docs: Docs = new Map()) => {
  const writes: string[] = []
  const copy = (x: unknown) => JSON.parse(JSON.stringify(x)) as Record<string, unknown>
  vi.stubGlobal('window', {
    claude: {
      use: async () => ({
        doc: (path: string) => ({
          set: async (data: Record<string, unknown>) => { writes.push(`set ${path}`); docs.set(path, copy(data)) },
          delete: async () => { writes.push(`delete ${path}`); docs.delete(path) },
        }),
        collection: (name: string) => ({
          get: async () => ({ docs: [...docs].filter(([p]) => p.startsWith(`${name}/`)).map(([p, d]) => ({ id: p.slice(name.length + 1), exists: true, data: () => copy(d) })) }),
        }),
      }),
    },
  })
  return { docs, writes }
}
const filled = (file: Parameters<typeof changes>[0], data: object): Docs => new Map(changes(file, new Map(), data as Record<string, unknown>).set)
afterEach(() => vi.unstubAllGlobals())

describe('the pantry', () => {
  it('gives back the same files it was filled with', () => {
    expect(assemble('links.json', filled('links.json', links))).toEqual(links)
    expect(assemble('preferences.json', filled('preferences.json', tastes))).toEqual(tastes)
    const kept = { recipes: IDEAS.slice(0, 5) }
    expect(parseRecipes(assemble('recipes.json', filled('recipes.json', kept))).recipes.map((r) => r.clean)).toEqual(kept.recipes.map((r) => r.clean))
  })

  it('wraps lists inside lists, and drops what is empty', () => {
    const value = { swap: [['a', 'b'], ['c', null]], none: undefined }
    expect(pack(value)).toEqual({ swap: [{ __list: ['a', 'b'] }, { __list: ['c', null] }] })
    expect(unpack(pack(value))).toEqual({ swap: value.swap })
  })

  it('writes only what changed', async () => {
    const { docs, writes } = store(filled('preferences.json', tastes))
    await commitPantry('preferences.json', parsePreferences, (d) => ({ ...d, preferences: addPreferences(d.preferences, [{ kind: 'love', label: 'Naan' }]) }))
    expect(writes).toHaveLength(1)
    expect(writes[0]).toMatch(/^set tastes\/love-naan-/)
    const after = await loadPantry('preferences.json', parsePreferences)
    expect(after.preferences.map((p) => p.label)).toEqual([...tastes.preferences.map((p) => p.label), 'Naan'])
    await commitPantry('preferences.json', parsePreferences, (d) => ({ ...d, preferences: d.preferences.filter((p) => p.label !== 'Naan') }))
    expect(writes[1]).toMatch(/^delete tastes\/love-naan-/)
    expect(docs.size).toBe(tastes.preferences.length + tastes.ratings.length + 1)
  })

  it('keeps the newest recipe first, between and around others', async () => {
    store()
    for (const r of IDEAS.slice(0, 3)) await commitPantry('recipes.json', parseRecipes, (d) => ({ ...d, recipes: keepRecipe(d.recipes, r) }))
    const order = (await loadPantry('recipes.json', parseRecipes)).recipes.map((r) => r.slug)
    expect(order).toEqual([IDEAS[2].slug, IDEAS[1].slug, IDEAS[0].slug])
    await commitPantry('recipes.json', parseRecipes, (d) => ({ ...d, recipes: [d.recipes[0], IDEAS[4], IDEAS[5], ...d.recipes.slice(1)] }))
    expect((await loadPantry('recipes.json', parseRecipes)).recipes.map((r) => r.slug)).toEqual([order[0], IDEAS[4].slug, IDEAS[5].slug, order[1], order[2]])
  })

  it('takes goals out when they are cleared', async () => {
    const { docs } = store(filled('preferences.json', tastes))
    expect(docs.has('settings/goals')).toBe(true)
    await commitPantry('preferences.json', parsePreferences, ({ goals: _goals, ...rest }) => rest)
    expect(docs.has('settings/goals')).toBe(false)
    expect((await loadPantry('preferences.json', parsePreferences)).goals).toBeUndefined()
  })

  it('starts empty, and says so when there is no database', async () => {
    store()
    expect(await loadPantry('recipes.json', parseRecipes)).toEqual({ recipes: [] })
    vi.stubGlobal('window', { claude: { use: async () => null } })
    await expect(loadPantry('recipes.json', parseRecipes)).rejects.toThrow('Sign in to Claude')
    await expect(commitPantry('recipes.json', parseRecipes, (d) => d)).rejects.toThrow('Sign in to Claude')
  })
})
