import { describe, expect, it } from 'vitest'
import saved from '../../public/data/preferences.json'
import { isSource, lessonTexts, parseRich, plainText, sourcesOf } from '../lib/learn'
import { avoidMatcher, parsePreferences } from '../lib/preferences'
import { parseRoute, viewHref } from '../lib/route'
import { STICKERS } from '../stickers/shapes'
import { BOOSTERS } from './ideas'
import { BASICS, DOCTOR, GYM_DAYS, LESSON_IDS, LESSONS, MYTHS, PHASES, PILES, PROTEIN_FOODS, SORT_FOODS, SOURCES, TRAP_KINDS, TRAPS } from './learn'

// Every line on the Learn screen, tools included.
const EVERYTHING: string[] = [
  ...LESSONS.flatMap((l) => [l.title, l.blurb, ...l.short, ...l.sections.map((s) => s.title), ...lessonTexts(l)]),
  ...TRAPS.flatMap((t) => [t.title, t.why, t.fix, t.short]),
  ...MYTHS.flatMap((m) => [m.says, m.because]),
  ...PHASES.flatMap((p) => [p.when, p.title, ...p.dos]),
  ...PILES.map((p) => p.says), ...SORT_FOODS.flatMap((f) => [f.name, f.because]), ...PROTEIN_FOODS.map((f) => f.name),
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
      const { view } = parseRoute(to)
      // Unknown addresses fall back to one of these.
      if (view === 'ideas' || view === 'learn') expect(to).toBe(viewHref(view))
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
