import { groundFor, IDEA_CATEGORIES, ideaText, type Booster, type CleanScore, type Idea, type IdeaCategory, type Tweak } from '../data/ideas'
import { STICKERS, type StickerName } from '../stickers/shapes'
import { MACROS, today, type AvoidMatcher, type Goals, type Preference, type Rating } from './preferences'
import { realBoosters, workingNotches } from './recipes'

// Cook me something: what Claude is told, the shape it answers in, and the
// checks a recipe has to pass before anyone sees it. The call itself is in
// claude.ts. Nothing here trusts the answer: the Never list is checked again
// in code, and the totals are added up here, not taken from the reply.

// ---------- What you asked for ----------

export const MOODS = [
  { id: 'lazy', label: 'Lazy', ask: 'as little work as possible: few ingredients, one pan or none, hardly any washing up' },
  { id: 'spicy', label: 'Spicy', ask: 'properly spicy' },
  { id: 'cheesy', label: 'Cheesy', ask: 'very cheesy' },
  { id: 'comfort', label: 'Comfort food', ask: 'warm, filling comfort food' },
  { id: 'takeout', label: 'Takeout at home', ask: 'a homemade take on a takeout or fast-food favorite' },
  { id: 'brinner', label: 'Breakfast for dinner', ask: 'breakfast food, eaten for dinner' },
  { id: 'no-cook', label: 'No cooking', ask: 'no stove, no oven; a blender or microwave is fine' },
  { id: 'different', label: 'Something different', ask: 'a cuisine or idea unlike anything already on the site' },
] as const

export const TIMES = [10, 20, 40] as const

export interface Want {
  kind: IdeaCategory | null
  moods: string[]
  time: number | null // minutes, start to finish
  lean: 'clean' | 'dirty' | null
  words: string // anything else, as typed
}
export const ANYTHING: Want = { kind: null, moods: [], time: null, lean: null, words: '' }
export const WORDS_MAX = 240

export function parseWant(raw: unknown): Want {
  const w = (raw && typeof raw === 'object' ? raw : {}) as Partial<Want>
  return {
    kind: IDEA_CATEGORIES.find((c) => c.id === w.kind)?.id ?? null,
    moods: MOODS.filter((m) => Array.isArray(w.moods) && w.moods.includes(m.id)).map((m) => m.id),
    time: TIMES.find((t) => t === w.time) ?? null,
    lean: w.lean === 'clean' || w.lean === 'dirty' ? w.lean : null,
    words: typeof w.words === 'string' ? w.words.slice(0, WORDS_MAX) : '',
  }
}

// ---------- What Claude is told ----------

export interface Kitchen {
  prefs: Preference[]
  ratings: Rating[]
  goals: Goals
  avoid: AvoidMatcher | null
  ideas: Idea[] // everything on the site that the Never list allows
  boosters: Booster[] // the same
}

// Pictures to pick from: any idea's drawing, or a plain sticker. Nothing that
// draws or names a Never.
const pictureStickers = (k: Kitchen) => (Object.keys(STICKERS) as StickerName[]).filter((name) => name !== 'heart' && name !== 'bookmark' && !k.avoid?.(name))
export function pictureFor(name: string, k: Kitchen): Pick<Idea, 'sticker' | 'palette'> | null {
  const idea = k.ideas.find((i) => i.slug === name)
  if (idea) return { sticker: idea.sticker, ...(idea.palette ? { palette: idea.palette } : {}) }
  const sticker = pictureStickers(k).find((s) => s === name)
  return sticker ? { sticker } : null
}

const bullets = (lines: string[], none = 'Nothing yet.') => (lines.length ? lines.map((l) => `- ${l}`).join('\n') : none)
const withDetail = (p: Preference) => `${p.label}${p.detail ? `: ${p.detail}` : ''}`

export function systemPrompt(k: Kitchen): string {
  const of = (kind: Preference['kind']) => k.prefs.filter((p) => p.kind === kind)
  const rated = (thumb: Rating['thumb']) => k.ratings.filter((r) => r.thumb === thumb)
  const never = of('avoid').map((p) => [
    withDetail(p).replace(/\.?$/, '.'),
    `Words that count: ${(p.terms?.length ? p.terms : [p.label]).join(', ')}.`,
    p.allow?.length ? `Fine, written exactly like this: ${p.allow.join(', ')}.` : '',
  ].filter(Boolean).join(' '))
  const goals = MACROS.filter((m) => k.goals[m]).map((m) => (m === 'kcal' ? `${k.goals[m]} kcal` : `${k.goals[m]} g ${m}`))

  return `You write recipes for Surplus, one person's site of food ideas for gaining weight on purpose. Each recipe is one big portion for one person: everyday food from an ordinary US grocery store, high in calories without feeling like a chore to eat, and good enough to make again.

# Their tastes

## Never
${bullets(never)}

Nothing on the Never list goes in, in any form: not as an ingredient, topping, garnish, flavor or optional extra, and not in the cleaner and dirtier versions. The site searches the text for those words, so don't write them even to say something is left out.

## Love
${bullets(of('love').map(withDetail))}

Lean toward these, but a recipe needs only one or two of them. Don't pile them all in.

## Notes to follow
${bullets(of('note').map(withDetail))}

## Recipes they liked
${bullets(rated('up').map((r) => r.title))}

## Recipes they turned down
${bullets(rated('down').map((r) => `${r.title}${[...(r.reasons ?? []), r.note].filter(Boolean).length ? ` (${[...(r.reasons ?? []), r.note].filter(Boolean).join('; ')})` : ''}`))}

Steer away from what these have in common.
${goals.length ? `\nTheir daily goals are ${goals.join(', ')}.\n` : ''}
# Already on the site

As picture name: title, calories, clean score. Write something new rather than a version of one of these, and use the scores to keep yours consistent.

${bullets(k.ideas.map((i) => `${i.slug}: ${i.title}, ${i.kcal} kcal, ${i.clean.score}`))}

# How to write it

- Size: 700 to 1,200 kcal for a breakfast, meal or shake, 400 to 800 for a snack. Aim for 40 g of protein or more where the dish allows.
- title: what the dish is, in two to five plain words. No hype and no "ultimate" or "loaded" unless it is.
- blurb: one plain sentence on why it's good or easy.
- time: start to finish, like "25 min" or "5 min, then overnight".
- ingredients: four to twelve lines, everything the steps use, in US measures. Put the amount first in digits or fraction characters, then the unit: "1½ cups cooked rice", "1 scoop whey". Hyphenate package and food sizes so they aren't read as amounts: "1 15-oz can black beans", "1 12-inch tortilla". Seasonings can go without an amount: "Salt and pepper".
- For each ingredient line, give its own protein, carbs and fat in grams for the amount on that line, from typical values. The site adds them up and works out the calories.
- steps: three to six, each one or two short sentences. Give heat levels and times, and say how to tell meat, fish and eggs are cooked through.
- boost: two or three boosters that would go well on it. ${k.boosters.map((b) => `${b.id} is ${b.name.toLowerCase()}`).join(', ')}.
- picture: the picture name of the dish above that looks most like yours, or a plain drawing: ${pictureStickers(k).join(', ')}.

# Clean or dirty

clean_score runs from 1 (filthy) through 2 (dirty), 3 (middle) and 4 (mostly clean) to 5 (clean). Judge protein per calorie (6 g per 100 kcal or more is strong, under 4 is weak), whole against processed food, added sugar, fiber and vegetables, and where the fat comes from (olive oil, nuts and avocado against butter, cream, bacon and frying). Calories don't count against it. clean_why is one line on what pushes it up or down.

cleaner and dirtier are changes the reader can slide through, one or two each way, in order. Each one builds on the one before it and lands strictly further along the scale (cleaner goes up, dirtier goes down). Leave cleaner empty only at 5 and dirtier empty only at 1. For each:
- says: the change in a few words, like "Greek yogurt instead of sour cream".
- swap: lines to replace. "from" is an ingredient or step copied exactly as it reads at that point, and "to" is its replacement, or null to drop it. If a swap changes an ingredient that a step names, swap that step too.
- add: extra ingredient lines, if any.
- protein, carbs, fat: the change in grams from the version before, negative for less.`
}

export function requestPrompt(want: Want, recent: string[] = []): string {
  const kind = IDEA_CATEGORIES.find((c) => c.id === want.kind)
  const moods = MOODS.filter((m) => want.moods.includes(m.id)).map((m) => m.ask)
  const words = want.words.trim()
  return [
    'Write one new recipe.',
    `Kind: ${kind ? kind.label.toLowerCase() : 'your pick'}.`,
    moods.length ? `Mood: ${moods.join('; and ')}.` : '',
    want.time ? `Time: ready in ${want.time} minutes or less, start to finish.` : '',
    want.lean === 'clean' ? 'Make it clean: a clean_score of 4 or 5.' : want.lean === 'dirty' ? 'Make it dirty: a clean_score of 1 or 2.' : '',
    words ? `In their words: "${words}"\nIf that asks for something on the Never list, leave it out and use something they'd like instead.` : '',
    recent.length ? `They were just shown these, so make something clearly different: ${recent.join('; ')}.` : '',
  ].filter(Boolean).join('\n')
}

// Asks again with what was wrong with the last try.
export const retryPrompt = (request: string, reply: string, problems: string[]) =>
  `${request}\n\nThis was a first try:\n${reply}\n\nIt can't be used yet:\n${bullets(problems)}\n\nWrite it again with that fixed, or write a different recipe if it can't be.`

// ---------- The shape of the answer ----------

interface Grams {
  protein: number
  carbs: number
  fat: number
}
interface NotchReply extends Grams {
  to: number
  says: string
  swap: { from: string; to: string | null }[]
  add: string[]
}
export interface Reply {
  title: string
  category: IdeaCategory
  picture: string
  time: string
  blurb: string
  ingredients: ({ line: string } & Grams)[]
  steps: string[]
  boost: string[]
  clean_score: number
  clean_why: string
  cleaner: NotchReply[]
  dirtier: NotchReply[]
}

const object = (properties: Record<string, unknown>) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false })
const list = (items: unknown) => ({ type: 'array', items })
const string = { type: 'string' }
const number = { type: 'number' }
const score = { type: 'integer', enum: [1, 2, 3, 4, 5] }
const grams = { protein: number, carbs: number, fat: number }

// Title comes first so it can be shown while the rest is being written.
export function replySchema(k: Kitchen) {
  const notch = object({ to: score, says: string, swap: list(object({ from: string, to: { type: ['string', 'null'] } })), add: list(string), ...grams })
  return object({
    title: string,
    category: { type: 'string', enum: IDEA_CATEGORIES.map((c) => c.id) },
    picture: { type: 'string', enum: [...new Set([...k.ideas.map((i) => i.slug), ...pictureStickers(k)])] },
    time: string,
    blurb: string,
    ingredients: list(object({ line: string, ...grams })),
    steps: list(string),
    boost: list({ type: 'string', enum: k.boosters.map((b) => b.id) }),
    clean_score: score,
    clean_why: string,
    cleaner: list(notch),
    dirtier: list(notch),
  })
}

// The title out of a reply that's still coming in.
export function titleSoFar(partial: string): string | null {
  const found = partial.match(/"title"\s*:\s*("(?:[^"\\]|\\.)*")/)
  try {
    return found ? (JSON.parse(found[1]) as string) : null
  } catch {
    return null
  }
}

// ---------- Checking it ----------

export const kcalOf = (g: Grams) => 4 * g.protein + 4 * g.carbs + 9 * g.fat
const sum = (items: Grams[]): Grams => ({
  protein: Math.round(items.reduce((n, i) => n + i.protein, 0)),
  carbs: Math.round(items.reduce((n, i) => n + i.carbs, 0)),
  fat: Math.round(items.reduce((n, i) => n + i.fat, 0)),
})
const toNearest = (step: number, n: number) => Math.round(n / step) * step

const slugOf = (title: string) => title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40).replace(/-$/, '') || 'recipe'

// Turns a reply into a recipe, or says what's wrong with it. A slider notch
// that doesn't work is dropped; anything wrong with the recipe itself isn't
// patched over.
export function toRecipe(reply: Reply, want: Want, k: Kitchen, id = crypto.randomUUID().slice(0, 4), now = new Date()): { recipe: Idea; problems: [] } | { recipe: null; problems: string[] } {
  const problems: string[] = []
  const ingredients = reply.ingredients.filter((i) => i.line.trim())
  const steps = reply.steps.map((s) => s.trim()).filter(Boolean)
  const title = reply.title.trim()
  if (!title) problems.push('It has no title.')
  if (ingredients.length < 2) problems.push('It needs at least two ingredients.')
  if (!steps.length) problems.push('It has no steps.')
  if (ingredients.some((i) => Math.min(i.protein, i.carbs, i.fat) < 0)) problems.push('An ingredient has a negative amount of protein, carbs or fat.')

  const totals = sum(ingredients)
  const kcal = toNearest(10, kcalOf(totals))
  if (!problems.length && (kcal < 350 || kcal > 2000)) problems.push(`Its ingredients add up to ${kcal} kcal. It should be one portion between 400 and 1,200.`)

  const picture = pictureFor(reply.picture, k) ?? { sticker: 'bowl' as const }
  const slug = `cooked-${slugOf(title)}-${id}`
  const recipe: Idea = {
    slug,
    title,
    category: want.kind ?? reply.category,
    ...picture,
    ground: k.ideas.find((i) => i.slug === reply.picture)?.ground ?? groundFor(slug, picture.sticker),
    kcal, ...totals,
    time: reply.time.trim(),
    blurb: reply.blurb.trim(),
    ingredients: ingredients.map((i) => i.line.trim()),
    steps,
    boost: realBoosters(reply.boost),
    added: today(now),
    clean: { score: reply.clean_score as CleanScore, why: reply.clean_why.trim() },
  }

  const found = k.avoid?.([ideaText(recipe), recipe.time].join('\n'))
  if (found) problems.push(`It says “${found}”, which is on the Never list.`)
  if (problems.length) return { recipe: null, problems }

  for (const side of ['cleaner', 'dirtier'] as const) {
    const notches = reply[side].map((n): Tweak => {
      const change = sum([n])
      return {
        to: n.to as CleanScore, says: n.says.trim().replace(/\.$/, ''), kcal: toNearest(5, kcalOf(change)), ...change,
        ...(n.swap.length ? { swap: n.swap.map((s): [string, string | null] => [s.from.trim(), s.to?.trim() || null]) } : {}),
        ...(n.add.length ? { add: n.add.map((a) => a.trim()).filter(Boolean) } : {}),
      }
    })
    const good = workingNotches(recipe, side, notches, (text) => !k.avoid?.(text))
    if (good.length) recipe.clean[side] = good
  }
  return { recipe, problems: [] }
}
