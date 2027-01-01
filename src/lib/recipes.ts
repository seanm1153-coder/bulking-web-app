import { BOOSTERS, GROUNDS, groundFor, IDEA_CATEGORIES, tweakIdea, type CleanScore, type Idea, type Tweak } from '../data/ideas'
import { BUILD_KINDS } from '../data/build'
import { STICKERS, type StickerName } from '../stickers/shapes'
import { realParts } from './build'

// Recipes from Cook me something and Build that you kept, in public/data/recipes.json.
// They have the same shape as the written ones in src/data/ideas.ts and show
// up everywhere those do. The newest is first.

export interface RecipesFile {
  recipes: Idea[]
}

type Raw = Record<string, unknown>
const isObject = (x: unknown): x is Raw => !!x && typeof x === 'object' && !Array.isArray(x)
const text = (x: unknown) => (typeof x === 'string' ? x.trim() : '')
const texts = (x: unknown) => (Array.isArray(x) ? x.map(text).filter(Boolean) : [])
const isNumber = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)
const isScore = (x: unknown): x is CleanScore => isNumber(x) && [1, 2, 3, 4, 5].includes(x)

// The boosters among some ids, in the order given.
export const realBoosters = (ids: string[]) => ids.flatMap((id) => BOOSTERS.find((b) => b.id === id)?.id ?? [])

// A notch with every part in place, or null.
function parseTweak(raw: unknown): Tweak | null {
  if (!isObject(raw) || !isScore(raw.to) || !text(raw.says)) return null
  const { to, kcal, protein, carbs, fat } = raw
  if (!isNumber(kcal) || !isNumber(protein) || !isNumber(carbs) || !isNumber(fat)) return null
  const swap = (Array.isArray(raw.swap) ? raw.swap : [])
    .filter((s): s is [string, string | null] => Array.isArray(s) && typeof s[0] === 'string' && (typeof s[1] === 'string' || s[1] === null))
    .map(([from, into]): [string, string | null] => [from, into])
  const add = texts(raw.add)
  return { to, says: text(raw.says), kcal, protein, carbs, fat, ...(swap.length ? { swap } : {}), ...(add.length ? { add } : {}) }
}

// The notches of one side of the slider, up to the first that doesn't work:
// it has to go further along the scale than the one before, find every line it
// swaps, leave real food behind and (with `ok`) say nothing it shouldn't.
export function workingNotches(idea: Idea, side: 'cleaner' | 'dirtier', notches: (Tweak | null)[], ok: (text: string) => boolean = () => true): Tweak[] {
  const good: Tweak[] = []
  const way = side === 'cleaner' ? 1 : -1
  for (const t of notches) {
    if (!t || (t.to - (good.at(-1)?.to ?? idea.clean.score)) * way <= 0) break
    if (![t.says, ...(t.add ?? []), ...(t.swap ?? []).map(([, into]) => into ?? '')].every(ok)) break
    const next = tweakIdea({ ...idea, clean: { ...idea.clean, [side]: [...good, t] } }, (good.length + 1) * way)
    if (next.missing.length || next.kcal <= 300 || Math.min(next.protein, next.carbs, next.fat) < 0) break
    good.push(t)
  }
  return good
}

// A recipe the site can show, or null if something it can't do without is
// missing. Optional parts that are broken are left out.
export function parseRecipe(raw: unknown): Idea | null {
  if (!isObject(raw) || !isObject(raw.clean)) return null
  const { kcal, protein, carbs, fat, clean } = raw
  const slug = text(raw.slug)
  const title = text(raw.title)
  const category = IDEA_CATEGORIES.find((c) => c.id === raw.category)?.id
  const sticker = typeof raw.sticker === 'string' && Object.hasOwn(STICKERS, raw.sticker) ? (raw.sticker as StickerName) : null
  const ingredients = texts(raw.ingredients)
  const steps = texts(raw.steps)
  if (!slug || !title || !category || !sticker || !ingredients.length || !steps.length) return null
  if (!isNumber(kcal) || !isNumber(protein) || !isNumber(carbs) || !isNumber(fat) || !isScore(clean.score)) return null

  const palette = isObject(raw.palette) ? Object.fromEntries(Object.entries(raw.palette).filter(([, color]) => typeof color === 'string')) : {}
  const idea: Idea = {
    slug, title, category, sticker,
    ...(Object.keys(palette).length ? { palette } : {}),
    ground: GROUNDS.find((g) => g === raw.ground) ?? groundFor(slug, sticker),
    kcal, protein, carbs, fat,
    time: text(raw.time), blurb: text(raw.blurb), ingredients, steps,
    boost: realBoosters(texts(raw.boost)),
    ...(text(raw.added) ? { added: text(raw.added) } : {}),
    clean: { score: clean.score, why: text(clean.why) },
  }
  const built = isObject(raw.built) ? raw.built : null
  const kind = BUILD_KINDS.find((k) => k === built?.kind)
  const things = kind ? realParts(kind, built?.things) : []
  if (kind && things.length) idea.built = { kind, things }
  for (const side of ['cleaner', 'dirtier'] as const) {
    const list = clean[side]
    const notches = workingNotches(idea, side, Array.isArray(list) ? list.map(parseTweak) : [])
    if (notches.length) idea.clean[side] = notches
  }
  return idea
}

export const parseRecipes = (raw: unknown): RecipesFile => {
  const list = isObject(raw) ? raw.recipes : undefined
  const recipes = (Array.isArray(list) ? list : []).map(parseRecipe).filter((r) => r !== null)
  return { recipes: recipes.filter((r, i) => recipes.findIndex((x) => x.slug === r.slug) === i) }
}

// Newest first; keeping one that's already there changes nothing.
export const keepRecipe = (list: Idea[], recipe: Idea): Idea[] => (list.some((r) => r.slug === recipe.slug) ? list : [recipe, ...list])
export const dropRecipe = (list: Idea[], slug: string): Idea[] => list.filter((r) => r.slug !== slug)
