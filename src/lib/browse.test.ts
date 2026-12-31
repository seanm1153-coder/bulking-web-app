import { describe, expect, it } from 'vitest'
import { IDEAS } from '../data/ideas'
import { browse, EVERYTHING, feedPool, firstPick, goodWith, minutes, randomIdea } from './browse'

const none = new Set<string>()
const slugs = (list: { slug: string }[]) => list.map((i) => i.slug)

describe('browse', () => {
  it('shows everything, biggest first, by default', () => {
    const all = browse(IDEAS, EVERYTHING, none)
    expect(all).toHaveLength(IDEAS.length)
    expect(all.map((i) => i.kcal)).toEqual([...IDEAS].map((i) => i.kcal).sort((a, b) => b - a))
  })

  it('does not reorder the list it was given', () => {
    const before = slugs(IDEAS)
    browse(IDEAS, { ...EVERYTHING, sort: 'protein' }, none)
    expect(slugs(IDEAS)).toEqual(before)
  })

  it('needs every search word, anywhere in the recipe', () => {
    const found = slugs(browse(IDEAS, { ...EVERYTHING, query: 'Rice chicken' }, none))
    expect(found).toContain('burrito-bowl')
    expect(found).not.toContain('smash-burger')
  })

  it('leaves anything with a wait out of quick, and sorts it last', () => {
    expect(slugs(browse(IDEAS, { ...EVERYTHING, quick: true }, none))).not.toContain('overnight-oats')
    const fastest = browse(IDEAS, { ...EVERYTHING, sort: 'fastest' }, none)
    expect(fastest[0].slug).toBe('fluffernutter-milk')
    const waits = fastest.map((i) => i.time.includes(','))
    expect(waits).toEqual([...waits].sort())
  })

  it('can show only the liked ones', () => {
    expect(slugs(browse(IDEAS, { ...EVERYTHING, liked: true }, new Set(['smash-burger'])))).toEqual(['smash-burger'])
  })
})

describe('clean, dirty and ahead', () => {
  it('sorts from either end', () => {
    const scores = (sort: 'cleanest' | 'dirtiest') => browse(IDEAS, { ...EVERYTHING, sort }, none).map((i) => i.clean.score)
    expect(scores('cleanest')).toEqual([...scores('cleanest')].sort((a, b) => b - a))
    expect(scores('dirtiest')).toEqual([...scores('dirtiest')].sort((a, b) => a - b))
  })

  it('can show only what you can make ahead', () => {
    const found = browse(IDEAS, { ...EVERYTHING, ahead: true }, none)
    expect(found.length).toBeGreaterThan(0)
    expect(found.every((i) => i.ahead)).toBe(true)
  })

  it('feeds from one end, or anything when that end is empty', () => {
    expect(feedPool(IDEAS, 'clean').every((i) => i.clean.score >= 4)).toBe(true)
    expect(feedPool(IDEAS, 'dirty').every((i) => i.clean.score < 4)).toBe(true)
    const dirty = feedPool(IDEAS, 'dirty')
    expect(feedPool(dirty, 'clean')).toEqual(dirty)
  })
})

describe('picking', () => {
  it('suits the time of day', () => {
    expect(firstPick(IDEAS, 8, () => 0)?.category).toBe('breakfast')
    expect(firstPick(IDEAS, 19, () => 0)?.category).toBe('meals')
  })

  it('falls back when nothing suits, and to null when there is nothing', () => {
    const shakes = IDEAS.filter((i) => i.category === 'shakes')
    expect(firstPick(shakes, 8, () => 0)?.category).toBe('shakes')
    expect(firstPick([], 8)).toBeNull()
  })

  it('never repeats the last one', () => {
    for (let n = 0; n < 1; n += 0.05) expect(randomIdea(IDEAS, IDEAS[3], () => n)?.slug).not.toBe(IDEAS[3].slug)
  })

  it('finds ideas for a pile of boosters, best fit first', () => {
    const found = goodWith(IDEAS, ['pb', 'pb', 'nuts'])
    expect(found[0].boost).toEqual(expect.arrayContaining(['pb', 'nuts']))
    expect(found.every((i) => i.boost.includes('pb') || i.boost.includes('nuts'))).toBe(true)
    expect(goodWith(IDEAS, [])).toEqual([])
  })
})

describe('minutes', () => {
  it('counts hours, and never quick for a long one', () => {
    expect(minutes('2 hr')).toBe(120)
    expect(minutes('1 hour 15 min')).toBe(75)
    expect(browse(IDEAS, { ...EVERYTHING, quick: true }, none).every((i) => /^\d+ min/.test(i.time))).toBe(true)
  })

  it('reads the first number', () => {
    expect(minutes('20 min')).toBe(20)
    expect(minutes('5 min, then overnight')).toBe(5)
  })
})
