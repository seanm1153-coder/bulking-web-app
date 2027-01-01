import { describe, expect, it } from 'vitest'
import { BASICS_STASH, QUICK_MEALS, STASH_IDS, type StashId } from '../data/stash'
import { getNext, made, mealsFrom, needs } from './stash'

describe('mealsFrom', () => {
  it('needs everything in a meal, and lists the quickest first', () => {
    expect(mealsFrom([])).toEqual([])
    expect(mealsFrom(['milk', 'oats'])).toEqual([])
    expect(mealsFrom(BASICS_STASH).map((m) => m.id)).toEqual(['shake', 'pb-sandwich', 'oats'])
    const all = mealsFrom(STASH_IDS)
    expect(all).toHaveLength(QUICK_MEALS.length)
    all.slice(1).forEach((m, i) => expect(m.mins).toBeGreaterThanOrEqual(all[i].mins))
  })

  it('adds up the portions', () => {
    expect(made(QUICK_MEALS.find((m) => m.id === 'shake')!)).toMatchObject({ kcal: 760, protein: 52 })
  })
})

describe('getNext', () => {
  it('picks what opens up the most', () => {
    // Cheese finishes the quesadilla and the eggs on toast; nothing else finishes two.
    const next = getNext(['beef', 'tortillas', 'eggs', 'bread'])!
    expect(next.ids).toEqual(['cheese'])
    expect(next.meals.map((m) => m.id).sort()).toEqual(['beef-quesadilla', 'eggs-toast'])
  })

  it('always suggests things that really make the meals it says', () => {
    let seed = 7
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let n = 0; n < 400; n++) {
      const have = STASH_IDS.filter(() => random() < n / 400)
      const next = getNext(have)
      if (!next) { expect(mealsFrom(have)).toHaveLength(QUICK_MEALS.length); continue }
      const before = mealsFrom(have).map((m) => m.id)
      const after = mealsFrom([...have, ...next.ids]).map((m) => m.id)
      expect(next.ids.some((id) => have.includes(id))).toBe(false)
      expect(next.meals.length).toBeGreaterThan(0)
      for (const m of next.meals) { expect(before).not.toContain(m.id); expect(after).toContain(m.id) }
    }
  })

  it('offers a whole meal when no single thing would do', () => {
    const next = getNext(['eggs'], QUICK_MEALS.filter((m) => m.id !== 'burrito'))!
    expect(next.ids.length).toBeGreaterThan(1)
    expect([...next.ids, 'eggs'] as StashId[]).toEqual(expect.arrayContaining(needs(next.meals[0])))
  })

  it('has nothing to add to a full kitchen', () => expect(getNext(STASH_IDS)).toBeNull())
})
