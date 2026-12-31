import { ideaText, isClean, type BoosterId, type Idea, type IdeaCategory } from '../data/ideas'

// Filtering, sorting and picking ideas.

export type SortId = 'biggest' | 'protein' | 'fastest' | 'cleanest' | 'dirtiest'
export const SORTS: { id: SortId; label: string }[] = [
  { id: 'biggest', label: 'Biggest first' },
  { id: 'protein', label: 'Most protein' },
  { id: 'fastest', label: 'Fastest first' },
  { id: 'cleanest', label: 'Cleanest first' },
  { id: 'dirtiest', label: 'Dirtiest first' },
]

export interface Browse {
  category: IdeaCategory | 'all'
  sort: SortId
  query: string
  quick: boolean // 15 minutes or less, start to finish
  liked: boolean // only thumbs up
  ahead: boolean // only ones you can make ahead
}

export const EVERYTHING: Browse = { category: 'all', sort: 'biggest', query: '', quick: false, liked: false, ahead: false }
export const QUICK_MINUTES = 15

// "20 min" → 20, "1 hr 15 min" → 75. Times such as "5 min, then overnight" have a wait after the
// comma, so they never count as quick and sort after the ones you can eat now.
export function minutes(time: string): number {
  const [now] = time.split(',')
  const hours = Number(/([\d.]+)\s*h/i.exec(now)?.[1] ?? 0)
  const mins = Number(/(\d+)\s*m/i.exec(now)?.[1] ?? 0)
  return hours * 60 + mins
}
const waits = (time: string) => time.includes(',')

export function browse(ideas: Idea[], b: Browse, liked: Set<string>): Idea[] {
  const words = b.query.toLowerCase().split(/\s+/).filter(Boolean)
  const found = ideas.filter((i) => {
    if (b.category !== 'all' && i.category !== b.category) return false
    if (b.quick && (waits(i.time) || minutes(i.time) > QUICK_MINUTES)) return false
    if (b.liked && !liked.has(i.slug)) return false
    if (b.ahead && !i.ahead) return false
    if (!words.length) return true
    const text = ideaText(i).toLowerCase()
    return words.every((w) => text.includes(w))
  })
  const by: Record<SortId, (a: Idea, z: Idea) => number> = {
    biggest: (a, z) => z.kcal - a.kcal,
    protein: (a, z) => z.protein - a.protein,
    fastest: (a, z) => Number(waits(a.time)) - Number(waits(z.time)) || minutes(a.time) - minutes(z.time) || z.kcal - a.kcal,
    cleanest: (a, z) => z.clean.score - a.clean.score || z.kcal - a.kcal,
    dirtiest: (a, z) => a.clean.score - z.clean.score || z.kcal - a.kcal,
  }
  return found.sort(by[b.sort])
}

// What makes sense at this hour.
export function mealsFor(hour: number): IdeaCategory[] {
  if (hour >= 5 && hour < 11) return ['breakfast']
  if (hour >= 11 && hour < 15) return ['meals']
  if (hour >= 15 && hour < 17) return ['shakes', 'snacks']
  if (hour >= 17 && hour < 21) return ['meals']
  return ['shakes', 'snacks']
}

export function randomIdea(ideas: Idea[], except?: Idea | null, random = Math.random): Idea | null {
  const pool = ideas.length > 1 ? ideas.filter((i) => i.slug !== except?.slug) : ideas
  return pool.length ? pool[Math.floor(random() * pool.length)] : null
}

// "Feed me" clean, dirty or whatever comes. If that end is empty (all
// hidden), anything goes.
export type Feed = 'any' | 'clean' | 'dirty'
export function feedPool(ideas: Idea[], feed: Feed): Idea[] {
  if (feed === 'any') return ideas
  const pool = ideas.filter((i) => isClean(i) === (feed === 'clean'))
  return pool.length ? pool : ideas
}

export function firstPick(ideas: Idea[], hour: number, random = Math.random): Idea | null {
  const fits = ideas.filter((i) => mealsFor(hour).includes(i.category))
  return randomIdea(fits.length ? fits : ideas, null, random)
}

// Ideas that suit a pile of boosters, best fit first, then biggest.
export function goodWith(ideas: Idea[], pile: BoosterId[]): Idea[] {
  const kinds = [...new Set(pile)]
  const fit = (i: Idea) => kinds.filter((id) => i.boost.includes(id)).length
  return ideas.filter((i) => fit(i) > 0).sort((a, z) => fit(z) - fit(a) || z.kcal - a.kcal)
}
