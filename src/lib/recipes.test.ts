import { describe, expect, it } from 'vitest'
import published from '../../public/data/recipes.json'
import { IDEAS } from '../data/ideas'
import { dropRecipe, keepRecipe, parseRecipe, parseRecipes } from './recipes'

const plain = IDEAS.find((i) => !i.ahead && i.clean.cleaner && i.clean.dirtier)!

describe('parseRecipe', () => {
  it('reads back what was saved', () => {
    const kept = { ...plain, added: '2027-01-04' }
    expect(parseRecipe(JSON.parse(JSON.stringify(kept)))).toEqual(kept)
  })

  it('is null without the parts it can’t do without', () => {
    for (const part of ['slug', 'title', 'category', 'sticker', 'kcal', 'fat', 'ingredients', 'steps', 'clean']) {
      expect(parseRecipe({ ...plain, [part]: undefined }), part).toBeNull()
    }
    expect(parseRecipe({ ...plain, sticker: 'toString' })).toBeNull()
    expect(parseRecipe('nope')).toBeNull()
  })

  it('leaves out broken optional parts', () => {
    const r = parseRecipe({ ...plain, boost: ['pb', 'gravel'], palette: { bowl: 3 }, clean: { ...plain.clean, cleaner: [{ to: 9 }], dirtier: 'x' } })!
    expect(r.boost).toEqual(['pb'])
    expect(r.palette).toBeUndefined()
    expect(r.clean).toEqual({ score: plain.clean.score, why: plain.clean.why })
  })
})

describe('parseRecipes', () => {
  it('copes with a missing or odd file, bad entries and repeats', () => {
    expect(parseRecipes(undefined)).toEqual({ recipes: [] })
    expect(parseRecipes({ recipes: 'x' })).toEqual({ recipes: [] })
    expect(parseRecipes({ recipes: [plain, null, { title: 'Half a recipe' }, plain] }).recipes).toHaveLength(1)
  })

  it('loads the published file', () => {
    expect(Array.isArray(parseRecipes(published).recipes)).toBe(true)
  })
})

describe('keeping and removing', () => {
  const [a, b] = IDEAS
  it('puts the newest first, once, and can take it out again', () => {
    expect(keepRecipe([a], b)).toEqual([b, a])
    expect(keepRecipe([b, a], a)).toEqual([b, a])
    expect(dropRecipe([b, a], b.slug)).toEqual([a])
  })
})
