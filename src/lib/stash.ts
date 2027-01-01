import { QUICK_MEALS, STASH, type QuickMeal, type StashId } from '../data/stash'

// What a kitchen can make, and what to get for it next.

export interface Made extends QuickMeal { kcal: number; protein: number }

const KNOWN = new Map(STASH.map((i) => [i.id, i]))
export const needs = (m: QuickMeal) => Object.keys(m.uses) as StashId[]

export function made(m: QuickMeal): Made {
  const sum = (what: 'kcal' | 'protein') => needs(m).reduce((n, id) => n + KNOWN.get(id)![what] * m.uses[id]!, 0)
  return { ...m, kcal: Math.round(sum('kcal') / 10) * 10, protein: Math.round(sum('protein')) }
}

const missing = (m: QuickMeal, have: StashId[]) => needs(m).filter((id) => !have.includes(id))

// Everything you could eat now, quickest first.
export const mealsFrom = (have: StashId[], from: QuickMeal[] = QUICK_MEALS): Made[] =>
  from.filter((m) => !missing(m, have).length).map(made).sort((a, b) => a.mins - b.mins)

// The one thing that opens up the most meals, or of two that open as many, the
// one more meals use. If no single thing opens any, it's whatever finishes the
// meal you're closest to.
export function getNext(have: StashId[], from: QuickMeal[] = QUICK_MEALS): { ids: StashId[]; meals: QuickMeal[] } | null {
  const short = from.map((meal) => ({ meal, ids: missing(meal, have) })).filter((s) => s.ids.length)
  if (!short.length) return null
  const fewest = Math.min(...short.map((s) => s.ids.length))
  if (fewest > 1) {
    const { meal, ids } = short.find((s) => s.ids.length === fewest)!
    return { ids, meals: [meal] }
  }
  const best = STASH.map((i) => {
    const using = short.filter((s) => s.ids.includes(i.id))
    return { ids: [i.id], meals: using.filter((s) => s.ids.length === 1).map((s) => s.meal), using: using.length }
  }).sort((a, b) => b.meals.length - a.meals.length || b.using - a.using)[0]
  return { ids: best.ids, meals: best.meals }
}
