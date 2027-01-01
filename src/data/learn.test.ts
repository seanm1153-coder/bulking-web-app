import { describe, expect, it } from 'vitest'
import saved from '../../public/data/preferences.json'
import { isSource, lessonTexts, parseRich, plainText, sourcesOf } from '../lib/learn'
import { made, needs } from '../lib/stash'
import { avoidMatcher, parsePreferences } from '../lib/preferences'
import { parseRoute, viewHref } from '../lib/route'
import { STICKERS } from '../stickers/shapes'
import { BOOSTERS, IDEAS } from './ideas'
import { BASICS, DOCTOR, GYM_DAYS, LESSON_IDS, LESSONS, MYTHS, PHASES, PILES, PROTEIN_FOODS, SORT_FOODS, SOURCES, TRAP_KINDS, TRAPS } from './learn'
import { BASICS_STASH, FREEZE_FOODS, FREEZER_PROTEINS, PLACES, QUICK_MEALS, STASH, STASH_IDS } from './stash'

// Every line on the Learn screen, tools included.
const EVERYTHING: string[] = [
  ...LESSONS.flatMap((l) => [l.title, l.blurb, ...l.short, ...l.sections.map((s) => s.title), ...lessonTexts(l)]),
  ...TRAPS.flatMap((t) => [t.title, t.why, t.fix, t.short]),
  ...MYTHS.flatMap((m) => [m.says, m.because]),
  ...PHASES.flatMap((p) => [p.when, p.title, ...p.dos]),
  ...PILES.map((p) => p.says), ...SORT_FOODS.flatMap((f) => [f.name, f.because]), ...PROTEIN_FOODS.map((f) => f.name),
  ...STASH.flatMap((i) => [i.name, i.buy]), ...QUICK_MEALS.flatMap((m) => [m.name, m.how]), ...FREEZE_FOODS.flatMap((f) => [f.name, f.because]),
  ...FREEZER_PROTEINS.flatMap((f) => [f.name, f.makes, f.cook, f.bag, f.heat, f.turns]),
  ...GYM_DAYS.flatMap((d) => d.lifts), ...DOCTOR, ...BASICS.map((b) => b.text),
]
const links = EVERYTHING.flatMap((t) => parseRich(t).flatMap((b) => (b.to ? [b.to] : [])))

describe('lessons', () => {
  it('follow preferences.json', () => {
    const avoid = avoidMatcher(parsePreferences(saved).preferences)!
    expect(EVERYTHING.map(plainText).filter((t) => avoid(t))).toEqual([])
  })

  it('has one for every address, each with something to read', () => {
    expect(LESSONS.map((l) => l.id)).toEqual([...LESSON_IDS])
    for (const l of LESSONS) {
      expect(l.sections.length, l.id).toBeGreaterThan(0)
      expect(STICKERS[l.sticker], l.id).toBeTruthy()
    }
  })

  it('links only to real sources and screens', () => {
    for (const to of links) {
      if (isSource(to)) continue
      expect(to).toMatch(/^#[a-z0-9-]+$/)
      const route = parseRoute(to)
      // Unknown addresses fall back to one of these.
      if (route.view === 'ideas' || route.view === 'learn') expect(to).toBe(viewHref(route.view))
      if (route.view === 'idea') expect(IDEAS.map((i) => i.slug)).toContain(route.slug)
    }
  })

  it('lists every source it uses, and uses every source it lists', () => {
    expect(Object.keys(SOURCES).filter((id) => !links.includes(id))).toEqual([])
    for (const s of Object.values(SOURCES)) expect(s.url).toMatch(/^https:\/\//)
    expect(sourcesOf(LESSONS.find((l) => l.id === 'traps')!)).toContain('garthe')
  })

  it('leaves no stray marks in the text', () => {
    expect(EVERYTHING.map(plainText).filter((t) => /\*\*|\]\(|'|"/.test(t))).toEqual([])
  })
})

describe('traps', () => {
  it('have their own ids and a place to go', () => {
    expect(new Set(TRAPS.map((t) => t.id)).size).toBe(TRAPS.length)
    for (const k of TRAP_KINDS) expect(TRAPS.some((t) => t.kind === k.id), k.id).toBe(true)
  })
})

describe('the numbers in the tools', () => {
  it('piles come to about what they say', () => {
    for (const { kcal, piles } of PILES) {
      for (const pile of piles) {
        const total = pile.reduce((sum, id) => sum + BOOSTERS.find((b) => b.id === id)!.kcal, 0)
        expect(Math.abs(total - kcal) / kcal, pile.join('+')).toBeLessThanOrEqual(0.06)
      }
    }
  })

  it('sorts foods by how much they pack in', () => {
    for (const f of SORT_FOODS) expect(f.dense, f.name).toBe(f.kcal > 300)
    expect(SORT_FOODS.filter((f) => f.dense)).toHaveLength(SORT_FOODS.length / 2)
  })
})

describe('the kitchen', () => {
  it('has every food once, each in a real place and in at least one meal', () => {
    expect(new Set(STASH_IDS).size).toBe(STASH.length)
    for (const i of STASH) {
      expect(PLACES.some((p) => p.id === i.place), i.id).toBe(true)
      expect(QUICK_MEALS.some((m) => needs(m).includes(i.id)), i.id).toBe(true)
    }
  })

  it('makes meals that are quick and big enough to count', () => {
    expect(new Set(QUICK_MEALS.map((m) => m.id)).size).toBe(QUICK_MEALS.length)
    for (const m of QUICK_MEALS) {
      const { kcal, protein } = made(m)
      expect(m.mins, m.id).toBeLessThanOrEqual(12)
      expect(kcal, m.id).toBeGreaterThanOrEqual(500)
      expect(kcal, m.id).toBeLessThanOrEqual(1100)
      expect(protein, m.id).toBeGreaterThanOrEqual(25)
      expect(protein * 4, m.id).toBeLessThan(kcal)
    }
  })

  it('agrees with the recipes and what the lesson promises', () => {
    const burrito = IDEAS.find((i) => i.slug === 'beef-bean-burritos')!
    expect(STASH.find((i) => i.id === 'burritos')).toMatchObject({ kcal: burrito.kcal, protein: burrito.protein })
    const basics = QUICK_MEALS.filter((m) => needs(m).every((id) => BASICS_STASH.includes(id)))
    expect(basics).toHaveLength(3)
    expect(BASICS_STASH).toHaveLength(5)
    // "about 480 calories and 49 g of protein" on a frozen pizza
    const [chicken, cheese] = ['chicken', 'cheese'].map((id) => STASH.find((i) => i.id === id)!)
    expect(chicken.kcal + 2 * cheese.kcal).toBe(480)
    expect(chicken.protein + 2 * cheese.protein).toBe(49)
  })

  it('has as many foods worth freezing as not', () => {
    expect(FREEZE_FOODS.filter((f) => f.freezes)).toHaveLength(FREEZE_FOODS.length / 2)
  })

  it('counts the traps right', () => {
    expect(TRAPS).toHaveLength(13)
    expect(LESSONS.find((l) => l.id === 'traps')!.blurb).toMatch(/^Thirteen/)
  })
})
