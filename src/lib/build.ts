import { BUILD_KINDS, BUILDS, BUN, type BuildKind, type Part } from '../data/build'
import type { CleanScore, Idea } from '../data/ideas'
import { scaleLine } from '../data/portion'
import type { Palette } from '../stickers/shapes'
import { MACROS, type Macro } from './preferences'

// What a build adds up to: its numbers, its name, the color of a shake, and
// the recipe it turns into when you save it.

export interface Thing {
  key: number
  id: string
}
export type Builds = Record<BuildKind, Thing[]>

const partOf = (kind: BuildKind, id: string) => BUILDS[kind].parts.find((p) => p.id === id)

// A list of parts, as it was stored. Anything that isn't on the shelf any more
// is left out.
export const realParts = (kind: BuildKind, raw: unknown): string[] =>
  (Array.isArray(raw) ? (raw as unknown[]) : []).filter((id): id is string => typeof id === 'string' && !!partOf(kind, id)).slice(0, BUILDS[kind].most)

// What's been built so far, as it was stored.
export function parseBuilds(raw: unknown): Builds {
  const from = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  return Object.fromEntries(BUILD_KINDS.map((kind) => [kind, realParts(kind, from[kind]).map((id, key) => ({ key, id }))])) as Builds
}
export const storeBuilds = (builds: Builds) => Object.fromEntries(BUILD_KINDS.map((kind) => [kind, builds[kind].map((t) => t.id)]))

export const nextKey = (things: Thing[]) => things.reduce((most, t) => Math.max(most, t.key), -1) + 1
export const countOf = (things: Thing[], id: string) => things.filter((t) => t.id === id).length

// The parts used, in the order they first went in, with how many of each. A
// burger always has its bun.
export function tally(kind: BuildKind, things: Thing[]): { part: Part; n: number }[] {
  const ids = [...new Set(things.map((t) => t.id))]
  const used = ids.flatMap((id) => {
    const part = partOf(kind, id)
    return part ? [{ part, n: countOf(things, id) }] : []
  })
  return kind === 'burger' ? [{ part: BUN, n: 1 }, ...used] : used
}

export function totals(kind: BuildKind, things: Thing[]): Record<Macro, number> {
  const used = tally(kind, things)
  return Object.fromEntries(MACROS.map((m) => [m, used.reduce((sum, { part, n }) => sum + part[m] * n, 0)])) as Record<Macro, number>
}

// ---------- Its name ----------

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const below = (n: number, steps: [number, string][], top: string) => steps.find(([limit]) => n < limit)?.[1] ?? top

// A shake is named after its two strongest flavors, and what it's called gets
// heavier as it does.
function nameShake(has: (...ids: string[]) => boolean, kcal: number, ids: string[]): string {
  if (ids.every((id) => id === 'ice')) return 'Cup of ice'
  if (ids.every((id) => id === 'milk' || id === 'ice')) return kcal > 450 ? 'Jug of milk' : 'Glass of milk'
  const chocolate = has('chocolate-milk', 'chocolate-whey', 'chocolate-ice-cream', 'chocolate')
  const main = has('coffee') ? (chocolate || has('hazelnut') ? 'mocha' : 'coffee') : chocolate ? 'chocolate' : null
  const strongest = [
    has('pb') && 'peanut butter', main, has('cookies') && 'cookie', has('hazelnut') && 'hazelnut',
    has('honey') && 'honey', !main && has('vanilla-whey', 'vanilla-ice-cream') && 'vanilla', has('avocado') && 'avocado', has('oats') && 'oat',
  ].filter((f): f is string => !!f).slice(0, 2)
  const order = ['vanilla', 'chocolate', 'mocha', 'coffee', 'honey', 'avocado', 'hazelnut', 'peanut butter', 'cookie', 'oat']
  const flavor = strongest.sort((a, z) => order.indexOf(a) - order.indexOf(z)).join(' ') || (has('yogurt') ? 'yogurt' : 'plain')
  return `${flavor} ${below(kcal, [[300, 'sipper'], [700, 'shake'], [1000, 'thickshake'], [1400, 'brick'], [1900, 'cement mixer']], 'wrecking ball')}`
}

const TIMES = ['', '', 'double', 'triple', 'quadruple', 'five-story', 'six-story', 'seven-story', 'eight-story']

function nameBurger(has: (...ids: string[]) => boolean, things: Thing[]): string {
  if (!things.length) return 'Just a bun'
  const beef = countOf(things, 'beef')
  const chicken = countOf(things, 'chicken')
  const extras = [
    has('jalapenos') && 'spicy', has('pb') && 'peanut butter', has('mac') && 'mac', has('bacon') && 'bacon', has('avocado') && 'avocado',
    has('egg') && 'egg', has('rings') && 'onion ring', has('hash') && 'hash brown',
  ].filter((x): x is string => !!x).slice(0, 2)
  if (beef + chicken === 0) return `${[...extras, !extras.length && has('cheddar') && 'cheese'].filter(Boolean).join(' ') || 'salad'} sandwich`
  const meat = beef && chicken ? 'beef and chicken burger' : chicken ? 'chicken burger' : has('cheddar') ? 'cheeseburger' : 'burger'
  return [TIMES[beef + chicken], ...extras, meat].filter(Boolean).join(' ')
}

function nameBowl(has: (...ids: string[]) => boolean, kcal: number): string {
  const mains = [has('steak') && 'steak', has('chicken') && 'chicken', has('beef') && 'taco beef'].filter((m): m is string => !!m).slice(0, 2)
  const style = [has('jalapenos') && 'spicy', has('peanut-sauce') && 'peanut', has('queso', 'cheddar') && 'cheesy', has('bacon') && 'bacon', has('egg') && 'egg', has('avocado') && 'avocado', has('beans') && 'black bean', has('chips') && 'nacho', has('corn') && 'corn']
    .filter((s): s is string => !!s).slice(0, mains.length ? 1 : 2)
  const what = [...style, mains.join(' and '), has('rice') && 'rice'].filter(Boolean).join(' ')
  return `${what || 'odds and ends'} ${below(kcal, [[1200, 'bowl'], [1900, 'mountain']], 'volcano')}`
}

export function nameOf(kind: BuildKind, things: Thing[]): string {
  if (!things.length) return `Build a ${kind}`
  const ids = [...new Set(things.map((t) => t.id))]
  const has = (...some: string[]) => some.some((id) => ids.includes(id))
  const { kcal } = totals(kind, things)
  return sentence(kind === 'shake' ? nameShake(has, kcal, ids) : kind === 'burger' ? nameBurger(has, things) : nameBowl(has, kcal))
}

// ---------- The color of a shake ----------

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const toHex = (rgb: number[]) => `#${rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`

// Everything stirred together. Null if there's nothing with a color.
export function mix(things: Thing[], which: (p: Part) => boolean = () => true): string | null {
  const tints = things.flatMap((t) => {
    const part = partOf('shake', t.id)
    return part?.tint && which(part) ? [part.tint] : []
  })
  const all = tints.reduce((sum, [, strength]) => sum + strength, 0)
  if (!all) return null
  return toHex([0, 1, 2].map((i) => tints.reduce((sum, [color, strength]) => sum + channels(color)[i] * strength, 0) / all))
}

export const lighten = (hex: string, by: number) => toHex(channels(hex).map((v) => v + (255 - v) * by))

export function shakePalette(things: Thing[]): Palette {
  const shake = mix(things) ?? '#FFF9EC'
  return { shake, shakeLight: lighten(shake, 0.35) }
}

// ---------- The recipe ----------

const list = (words: string[]) => (words.length < 3 ? words.join(' and ') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`)
const called = (p: Part) => p.short ?? p.name.toLowerCase()

export function cleanScore(kind: BuildKind, things: Thing[]): CleanScore {
  const used = tally(kind, things)
  const kcal = used.reduce((sum, { part, n }) => sum + part.kcal * n, 0)
  if (!kcal) return 5
  return Math.max(1, Math.min(5, Math.round(used.reduce((sum, { part, n }) => sum + part.clean * part.kcal * n, 0) / kcal))) as CleanScore
}

function whyClean(kind: BuildKind, things: Thing[], score: CleanScore): string {
  const byKcal = tally(kind, things).sort((a, z) => z.part.kcal * z.n - a.part.kcal * a.n)
  const names = (which: (p: Part) => boolean) => list(byKcal.filter(({ part }) => part.kcal > 0 && which(part)).slice(0, 2).map(({ part }) => called(part)))
  const good = names((p) => p.clean >= 4)
  const bad = names((p) => p.clean <= 2)
  if (score >= 4) return good ? `Mostly whole foods, led by ${good}.` : 'Nothing in it is very processed.'
  if (good && bad) return `${sentence(good)} on one side, ${bad} on the other.`
  return bad ? `That’s the ${bad}.` : 'A bit of everything.'
}

function stepsOf(kind: BuildKind, things: Thing[]): string[] {
  const used = tally(kind, things)
  const cooking = used.flatMap(({ part }) => (part.cook ? [part.cook] : []))
  if (kind === 'shake') {
    const wet = used.filter(({ part }) => part.pours).map(({ part }) => called(part))
    const dry = used.filter(({ part }) => !part.pours && part.id !== 'ice').map(({ part }) => called(part))
    return [
      wet.length ? `Pour the ${list(wet)} into the blender first, so nothing sticks.` : 'Start with a splash of water in the blender, so nothing sticks.',
      ...(dry.length ? [`Add the ${list(dry)}.`] : []),
      `${used.some(({ part }) => part.id === 'ice') ? 'Add the ice last and blend' : 'Blend'} on high for about 45 seconds, until smooth.`,
      'Pour into the biggest glass you own.',
    ]
  }
  if (kind === 'burger') {
    const order = things.flatMap((t) => partOf(kind, t.id) ?? []).map(called)
    return [...cooking, 'Toast the bun.', `Stack it from the bottom: ${order.join(', ')}.`, 'Put the lid on, press down gently, and use both hands.']
  }
  const rest = used.filter(({ part }) => part.id !== 'rice').map(({ part }) => called(part))
  const rice = used.some(({ part }) => part.id === 'rice')
  return [...cooking, rice ? `Start with the rice${rest.length ? `, then pile on the ${list(rest)}` : ''}.` : `Pile the ${list(rest)} into a big bowl.`, 'Season it, and eat it while it’s hot.']
}

const BOOST: Record<BuildKind, Idea['boost']> = { shake: ['pb', 'milk', 'cream'], burger: ['cheese', 'butter', 'avocado'], bowl: ['oil', 'avocado', 'cheese'] }
const TIME: Record<BuildKind, string> = { shake: '5 min', burger: '20 min', bowl: '25 min' }

export const BUILT = 'built-' // how a recipe's slug says you built it

// A finished build as a recipe, the same shape as every other one. `id` and
// `added` come from outside so that making it twice gives the same recipe.
export function toRecipe(kind: BuildKind, things: Thing[], id: string, added: string): Idea {
  const { ground, sticker } = BUILDS[kind]
  const title = nameOf(kind, things)
  const used = tally(kind, things)
  const score = cleanScore(kind, things)
  const biggest = [...used].sort((a, z) => z.part.kcal * z.n - a.part.kcal * a.n)[0]
  return {
    slug: `${BUILT}${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${id}`,
    title, category: kind === 'shake' ? 'shakes' : 'meals', sticker, ground,
    ...(kind === 'shake' ? { palette: shakePalette(things) } : {}),
    ...totals(kind, things),
    time: TIME[kind],
    blurb: `You built this one. The ${called(biggest.part)} ${biggest.part.name.endsWith('s') ? 'do' : 'does'} most of the heavy lifting.`,
    ingredients: used.map(({ part, n }) => scaleLine(part.line, n)),
    steps: stepsOf(kind, things),
    boost: BOOST[kind],
    added,
    built: { kind, things: things.map((t) => t.id) },
    clean: { score, why: whyClean(kind, things, score) },
  }
}
