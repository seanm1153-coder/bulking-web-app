import type { Idea } from '../data/ideas'
import { requestPrompt, retryPrompt, titleSoFar, toRecipe, type Kitchen, type Reply, type Want } from './cook'

// Cooking one recipe, whichever way Claude is reached: ask, check the answer,
// and give it one chance to fix what's wrong.

export class CookError extends Error {
  badKey: boolean // the key needs replacing
  constructor(message: string, badKey = false) {
    super(message)
    this.badKey = badKey
  }
}

export interface Cooked {
  recipe: Idea
  cents: number | null // null when it isn't known or there's no bill
}

export interface Order {
  want: Want
  kitchen: Kitchen
  recent: string[]
  signal: AbortSignal
  onTitle: (title: string | null) => void // the name of the dish, as soon as it's written
}

// Sends one request. `text` is the answer, or null if it came back unfinished.
export type Ask = (content: string, onText: (soFar: string) => void) => Promise<{ text: string | null; cents: number | null }>

const TRIES = 2

export async function cookWith(ask: Ask, { want, kitchen, recent, onTitle }: Order): Promise<Cooked> {
  const request = requestPrompt(want, recent)
  let content = request
  let cents: number | null = 0
  let why = ''
  for (let attempt = 0; attempt < TRIES; attempt++) {
    onTitle(null)
    const answer = await ask(content, (soFar) => {
      const title = titleSoFar(soFar)
      if (title && !kitchen.avoid?.(title)) onTitle(title)
    })
    cents = cents === null || answer.cents === null ? null : cents + answer.cents
    const reply = readReply(answer.text)
    if (!reply) {
      why = 'The recipe came back unfinished.'
      continue
    }
    const { recipe, problems } = toRecipe(reply, want, kitchen)
    if (recipe) return { recipe, cents }
    why = problems.join(' ')
    content = retryPrompt(request, JSON.stringify(reply), problems)
  }
  throw new CookError(`Two tries, and neither was right. ${why} Try again, or ask for something a little different.`)
}

// ---------- Reading the answer ----------

type Raw = Record<string, unknown>
const isObject = (x: unknown): x is Raw => !!x && typeof x === 'object' && !Array.isArray(x)
const text = (x: unknown) => (typeof x === 'string' ? x : '')
const texts = (x: unknown) => (Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string') : [])
const objects = (x: unknown) => (Array.isArray(x) ? x.filter(isObject) : [])
const number = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : 0)
const grams = (x: Raw) => ({ protein: number(x.protein), carbs: number(x.carbs), fat: number(x.fat) })
const score = (x: unknown) => (typeof x === 'number' && x >= 1 && x <= 5 ? Math.round(x) : null)
const notch = (x: Raw) => ({
  to: score(x.to) ?? 0, says: text(x.says), add: texts(x.add), ...grams(x),
  swap: objects(x.swap).flatMap((s) => (text(s.from) ? [{ from: text(s.from), to: typeof s.to === 'string' ? s.to : null }] : [])),
})

// The answer as a Reply with every part the right shape, or null if it isn't
// a recipe at all. Through the API the shape is guaranteed; elsewhere it's
// only asked for.
export function readReply(answer: string | null | undefined): Reply | null {
  let raw: unknown
  try {
    raw = JSON.parse(answer ?? '')
  } catch {
    return null
  }
  if (!isObject(raw) || !Array.isArray(raw.ingredients)) return null
  const category = (['breakfast', 'meals', 'shakes', 'snacks'] as const).find((c) => c === raw.category) ?? 'meals'
  return {
    title: text(raw.title), category, picture: text(raw.picture), time: text(raw.time), blurb: text(raw.blurb),
    ingredients: objects(raw.ingredients).map((i) => ({ line: text(i.line), ...grams(i) })),
    steps: texts(raw.steps), boost: texts(raw.boost),
    clean_score: score(raw.clean_score) ?? 3, clean_why: text(raw.clean_why),
    cleaner: objects(raw.cleaner).map(notch), dirtier: objects(raw.dirtier).map(notch),
  }
}
