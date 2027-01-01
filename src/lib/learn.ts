import { LESSON_IDS, LESSONS, SOURCES, TRAPS, type Block, type Lesson, type LessonId, type SourceId, type ToolId } from '../data/learn'
import { FREEZER_PROTEINS, STASH_IDS, type StashId } from '../data/stash'
import type { Goals } from './preferences'

// The math and the memory behind the Learn screen.

// ---------- Text with bold and links in it ----------

export type Bit = { text: string; bold?: boolean; to?: string }

const MARKS = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)]+)\)/g

export function parseRich(text: string): Bit[] {
  const bits: Bit[] = []
  let at = 0
  for (const m of text.matchAll(MARKS)) {
    if (m.index > at) bits.push({ text: text.slice(at, m.index) })
    bits.push(m[1] ? { text: m[1], bold: true } : { text: m[2], to: m[3] })
    at = m.index + m[0].length
  }
  if (at < text.length) bits.push({ text: text.slice(at) })
  return bits
}

export const plainText = (text: string) => parseRich(text).map((b) => b.text).join('')
export const isSource = (to: string): to is SourceId => to in SOURCES

// What the tools with writing in them say.
const TOOL_TEXTS: Partial<Record<ToolId, string[]>> = {
  traps: TRAPS.flatMap((t) => [t.why, t.fix]),
  proteins: FREEZER_PROTEINS.flatMap((f) => [f.cook, f.bag, f.heat, f.turns]),
}
const blockTexts = (b: Block): string[] => (typeof b === 'string' ? [b] : 'list' in b ? b.list : (TOOL_TEXTS[b.tool] ?? []))
export const lessonTexts = (l: Lesson): string[] => l.sections.flatMap((s) => s.body.flatMap(blockTexts))

// The sources a lesson links to, in the order they come up.
export function sourcesOf(lesson: Lesson): SourceId[] {
  return [...new Set(lessonTexts(lesson).flatMap((t) => parseRich(t).flatMap((b) => (b.to && isSource(b.to) ? [b.to] : []))))]
}

// ---------- Your numbers ----------

export const KG_PER_LB = 0.45359237
const CM_PER_IN = 2.54

export type Formula = 'male' | 'female' | 'both'
export type Active = 'sitting' | 'some' | 'feet' | 'very'
export type Lifted = 'new' | 'some' | 'years'

// Just what was typed in. It stays in this browser: it's about someone's
// body, and the site's data is public.
export interface Body {
  units: 'us' | 'metric'
  weight: string // lb or kg
  feet: string
  inches: string
  cm: string
  age: string
  formula: Formula | '' // not guessed
  active: Active
  lifted: Lifted
}

export const NOBODY: Body = { units: 'us', weight: '', feet: '', inches: '', cm: '', age: '', formula: '', active: 'some', lifted: 'new' }

// How many times your resting calories you burn in a day.
export const ACTIVE: { id: Active; label: string; says: string; times: number }[] = [
  { id: 'sitting', label: 'Mostly sitting', says: 'Desk job, and lifting two or three times a week', times: 1.5 },
  { id: 'some', label: 'Some walking', says: 'On your feet a bit, and lifting three or four times', times: 1.6 },
  { id: 'feet', label: 'On my feet', says: 'Standing or walking most of the day, plus lifting', times: 1.8 },
  { id: 'very', label: 'Always moving', says: 'Physical job, or hard sport most days', times: 2 },
]

// The surplus as a share of maintenance, and the weekly gain to aim for as a
// share of body weight.
export const LIFTED: { id: Lifted; label: string; surplus: number; gain: [number, number] }[] = [
  { id: 'new', label: 'Under a year', surplus: 0.15, gain: [0.0035, 0.005] },
  { id: 'some', label: 'One to three years', surplus: 0.12, gain: [0.0025, 0.004] },
  { id: 'years', label: 'Longer', surplus: 0.08, gain: [0.0015, 0.0025] },
]

const SEX: Record<Formula, number> = { male: 5, female: -161, both: -78 }
export const SURPLUS_MOST = 500
const SURPLUS_LEAST = 150

const num = (s: string) => (s.trim() === '' ? NaN : Number(s))
const to = (step: number, n: number) => Math.round(n / step) * step
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n))

export const weightKg = (b: Body) => num(b.weight) * (b.units === 'us' ? KG_PER_LB : 1)
export const heightCm = (b: Body) => (b.units === 'us' ? (num(b.feet) * 12 + (b.inches.trim() ? num(b.inches) : 0)) * CM_PER_IN : num(b.cm))

export interface Numbers {
  maintenance: number
  surplus: number
  kcal: number
  protein: number
  proteinRange: [number, number]
  carbs: number
  fat: number
  gainKg: [number, number] // a week
  bmi: number
}

export type Worked = { numbers: Numbers } | { missing: 'blank' | 'range' | 'young' }

export function workOut(b: Body): Worked {
  const kg = weightKg(b)
  const cm = heightCm(b)
  const age = num(b.age)
  if (![kg, cm, age].every(Number.isFinite) || !b.formula) return { missing: 'blank' }
  // This math comes from adults, and growing bodies need a different answer.
  if (age >= 5 && age < 18) return { missing: 'young' }
  if (kg < 35 || kg > 300 || cm < 120 || cm > 230 || age < 18 || age > 90) return { missing: 'range' }
  const resting = 10 * kg + 6.25 * cm - 5 * age + SEX[b.formula]
  const maintenance = to(50, resting * ACTIVE.find((a) => a.id === b.active)!.times)
  const { surplus: share, gain } = LIFTED.find((l) => l.id === b.lifted)!
  const surplus = clamp(to(50, maintenance * share), SURPLUS_LEAST, SURPLUS_MOST)
  const kcal = maintenance + surplus
  // Per-kilo targets come from leaner lifters, so at a high weight for the height
  // they're worked out from the weight at a BMI of 30 instead.
  const per = Math.min(kg, 30 * (cm / 100) ** 2)
  const protein = to(5, per * 1.8)
  const fat = to(5, clamp((kcal * 0.25) / 9, per * 0.5, per * 1.5))
  return {
    numbers: {
      maintenance, surplus, kcal, protein, fat,
      proteinRange: [to(5, per * 1.6), to(5, per * 2.2)],
      carbs: Math.max(0, to(5, (kcal - 4 * protein - 9 * fat) / 4)),
      gainKg: [kg * gain[0], kg * gain[1]],
      bmi: kg / (cm / 100) ** 2,
    },
  }
}

export const goalsFrom = ({ kcal, protein, carbs, fat }: Numbers): Goals => ({ kcal, protein, carbs, fat })

// A weekly gain in the units being used: "0.6 to 0.9 lb".
export function gainText([low, high]: [number, number], units: Body['units'], weeks = 1): string {
  const per = (units === 'us' ? 1 / KG_PER_LB : 1) * weeks
  const [a, b] = [low * per, high * per].map((n) => (n < 3 ? n.toFixed(1) : String(Math.round(n))))
  return `${a === b ? a : `${a} to ${b}`} ${units === 'us' ? 'lb' : 'kg'}`
}

// Switching between pounds and kilos keeps what was typed: kilos to the nearest
// 0.1 and pounds to the nearest half come back the same.
export function switchUnits(b: Body, units: Body['units']): Body {
  if (b.units === units) return b
  const kg = weightKg(b)
  const cm = heightCm(b)
  const inches = Math.round(cm / CM_PER_IN)
  return {
    ...b,
    units,
    weight: Number.isFinite(kg) ? String(units === 'us' ? Math.round((kg / KG_PER_LB) * 2) / 2 : Math.round(kg * 10) / 10) : '',
    ...(units === 'us'
      ? { feet: Number.isFinite(cm) ? String(Math.floor(inches / 12)) : '', inches: Number.isFinite(cm) ? String(inches % 12) : '' }
      : { cm: Number.isFinite(cm) ? String(Math.round(cm)) : '' }),
  }
}

// ---------- What the scale is telling you ----------

export type Scale = 'down' | 'flat' | 'right' | 'fast'
export type Lifts = 'up' | 'stuck'

export interface Verdict { title: string; text: string; kcal: number } // change per day

export const VERDICTS: Record<Scale, Record<Lifts, Verdict>> = {
  down: {
    up: { title: 'You’re under-eating', kcal: 400, text: 'Lifts can climb for a while on practice alone, but you’re losing weight, so this isn’t a bulk yet. Add a shake a day and check again in two weeks.' },
    stuck: { title: 'Eat, then worry about the rest', kcal: 400, text: 'Losing weight and stuck in the gym usually has one cause. Add a proper snack or a shake every day before you change anything about your training. If you’re already eating a lot and still losing, see a doctor.' },
  },
  flat: {
    up: { title: 'Nearly there', kcal: 200, text: 'Getting stronger at the same weight is a good place to be, and if you’re new you may be building muscle already. If you want to be bigger, add a little.' },
    stuck: { title: 'You’ve found maintenance', kcal: 250, text: 'Useful to know. What you’re eating now is what you burn. Add to it, and the lifts should start to move too.' },
  },
  right: {
    up: { title: 'It’s working. Touch nothing', kcal: 0, text: 'This is exactly what a good bulk looks like, and it’s a bit dull. Keep eating the same, keep beating your log, and check again in two weeks.' },
    stuck: { title: 'The food is right, so look at the gym', kcal: 0, text: 'You’re gaining at a good pace, but nothing is asking for muscle. Are you doing enough hard sets? Pushing them close to failure? Sleeping? Fix one of those and leave the food alone.' },
  },
  fast: {
    up: { title: 'Good, but ease off a little', kcal: -200, text: 'If this is your first two weeks, wait: it’s mostly water. After that, some of what you’re gaining is fat you don’t need. Drop one snack and keep training the same.' },
    stuck: { title: 'Too much food, not enough reason', kcal: -300, text: 'Fast gain with flat lifts is mostly fat. Take a bit off, then put your effort into the log: more hard sets, closer to failure, and more sleep.' },
  },
}

// ---------- The weigh-in chart ----------

// Eight made-up weeks that behave like real ones: a jump in the first few
// days, then about 0.6 lb a week, with weekends and salty dinners on top.
const WOBBLE = [0.3, -0.5, 0.1, -0.7, -0.2, 0.9, 1.3, 0.8, 0.1, -0.9, 0.2, -0.6, 0.6, 1.5, 0.4, -0.2, -1.1, -0.3, 0.3, 1.0, 1.1, 0.9, -0.4, -0.1, -1.0, -0.5, 0.7, 1.7, 0.2, 0.5, -0.8, -0.6, -0.1, 0.5, 1.4, 1.0, -0.3, -0.9, 0.2, -0.8, 1.2, 0.9, 0.6, -0.2, -0.6, -1.2, 0.1, 0.8, 1.6, 0.3, 0.2, -1.0, -0.4, -0.7, 1.1, 1.2]

export interface Week { days: number[]; average: number; low: number; high: number }

export const WEIGH_INS: Week[] = Array.from({ length: 8 }, (_, w) => {
  const days = Array.from({ length: 7 }, (_, d) => {
    const day = w * 7 + d
    const jump = 2.4 * (1 - Math.exp(-day / 3))
    return Math.round((168 + jump + (0.6 * day) / 7 + WOBBLE[day]) * 10) / 10
  })
  return { days, average: Math.round((days.reduce((a, b) => a + b, 0) / 7) * 10) / 10, low: Math.min(...days), high: Math.max(...days) }
})

// ---------- Protein for one meal ----------

// How much of a food has this much protein, to the nearest `step`.
export const amountFor = (grams: number, food: { each: number; step: number }) => Math.max(food.step, to(food.step, grams / food.each))

// ---------- Remembered in this browser ----------

export interface Learned {
  read: LessonId[]
  traps: string[] // the ones you said were you
  body: Body
  stash: StashId[] // what you usually have in
}

export const NEW: Learned = { read: [], traps: [], body: NOBODY, stash: [] }

const pick = <T extends string>(from: readonly T[], value: unknown, or: T): T => from.find((x) => x === value) ?? or

export function parseLearned(raw: unknown): Learned {
  const saved = (raw && typeof raw === 'object' ? raw : {}) as { read?: unknown; traps?: unknown; body?: unknown; stash?: unknown }
  const has = (list: unknown, id: string) => Array.isArray(list) && list.includes(id)
  const b = (saved.body && typeof saved.body === 'object' ? saved.body : {}) as Record<string, unknown>
  const text = (key: string) => (typeof b[key] === 'string' ? (b[key] as string).slice(0, 8) : '')
  return {
    read: LESSON_IDS.filter((id) => has(saved.read, id)),
    traps: TRAPS.map((t) => t.id).filter((id) => has(saved.traps, id)),
    stash: STASH_IDS.filter((id) => has(saved.stash, id)),
    body: {
      units: pick(['us', 'metric'], b.units, 'us'),
      weight: text('weight'), feet: text('feet'), inches: text('inches'), cm: text('cm'), age: text('age'),
      formula: pick(['male', 'female', 'both', ''], b.formula, ''),
      active: pick(ACTIVE.map((a) => a.id), b.active, 'some'),
      lifted: pick(LIFTED.map((l) => l.id), b.lifted, 'new'),
    },
  }
}

// The first lesson you haven't got to the end of.
export const nextUp = (read: LessonId[]): Lesson | null => LESSONS.find((l) => !read.includes(l.id)) ?? null
