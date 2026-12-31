import type { DataFile } from '../config'
import type { Parse } from './github'
import type { Db } from './host'

// The site's data when it runs as an artifact. Each of the JSON files is kept
// as separate documents, one for each link, taste, rating and recipe, so a
// change writes only what changed. The rest of the site still sees whole
// files: they're put together here on the way in and taken apart on the way
// out.

type Doc = Record<string, unknown>
export type Docs = Map<string, Doc> // by path, "tastes/avoid-fruit"

interface Shelf {
  list: string // its name in the file, and the collection
  in: string
  id: string // the field that names a document
}
const SHELVES: Record<DataFile, Shelf[]> = {
  'links.json': [{ list: 'links', in: 'links', id: 'id' }],
  'preferences.json': [{ list: 'preferences', in: 'tastes', id: 'id' }, { list: 'ratings', in: 'ratings', id: 'idea' }],
  'recipes.json': [{ list: 'recipes', in: 'recipes', id: 'slug' }],
}
const GOALS = 'settings/goals'

const isDoc = (x: unknown): x is Doc => !!x && typeof x === 'object' && !Array.isArray(x)

// A list straight inside a list (the pairs in a recipe's swaps) is wrapped,
// since a document can't be relied on to hold one. Empty fields are dropped.
export function pack(value: unknown, inList = false): unknown {
  if (Array.isArray(value)) {
    const items = value.map((v) => pack(v, true))
    return inList ? { __list: items } : items
  }
  if (!isDoc(value)) return value
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined).map(([k, v]) => [k, pack(v)]))
}
export function unpack(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(unpack)
  if (!isDoc(value)) return value
  if (Array.isArray(value.__list)) return value.__list.map(unpack)
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, unpack(v)]))
}

// The same text for the same content, whatever order its fields come in.
const print = (value: unknown): string =>
  JSON.stringify(value, (_, v: unknown) => (isDoc(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v))

const placeOf = (doc: Doc | undefined) => (typeof doc?.place === 'number' ? doc.place : null)

// One file's documents, put back together in order.
export function assemble(file: DataFile, docs: Docs): Doc {
  const out: Doc = {}
  for (const s of SHELVES[file]) {
    out[s.list] = [...docs]
      .filter(([path]) => path.startsWith(`${s.in}/`))
      .sort(([, a], [, b]) => (placeOf(a) ?? 0) - (placeOf(b) ?? 0))
      .map(([, doc]) => {
        const { place: _place, ...item } = doc
        return unpack(item)
      })
  }
  const goals = docs.get(GOALS)
  if (file === 'preferences.json' && goals) out.goals = unpack(goals)
  return out
}

// `place` keeps a list's order. Items hold on to theirs; new ones get one
// between their neighbors.
function places(items: { path: string }[], docs: Docs): number[] {
  let last = -Infinity
  const known = items.map(({ path }) => {
    const at = placeOf(docs.get(path))
    if (at === null || at <= last) return null
    last = at
    return at
  })
  const out: number[] = []
  for (let i = 0; i < known.length; i++) {
    const here = known[i]
    if (here !== null) {
      out.push(here)
      continue
    }
    let end = i
    while (end < known.length && known[end] === null) end++
    const before = i > 0 ? out[i - 1] : null
    const after = known[end] ?? null
    const gap = end - i + 1
    for (let k = 1; i < end; i++, k++) {
      out.push(before !== null && after !== null ? before + ((after - before) * k) / gap : before !== null ? before + k : after !== null ? after - gap + k : k)
    }
    i--
  }
  return out
}

// What to write so the documents match the file.
export function changes(file: DataFile, docs: Docs, next: Doc): { set: [string, Doc][]; drop: string[] } {
  const want: Docs = new Map()
  for (const s of SHELVES[file]) {
    const items = (Array.isArray(next[s.list]) ? (next[s.list] as unknown[]) : []).filter(isDoc)
      .map((item) => ({ path: `${s.in}/${String(item[s.id])}`, item }))
    const at = places(items, docs)
    items.forEach(({ path, item }, i) => want.set(path, { ...(pack(item) as Doc), place: at[i] }))
  }
  if (file === 'preferences.json' && isDoc(next.goals) && Object.keys(next.goals).length) want.set(GOALS, pack(next.goals) as Doc)
  return {
    set: [...want].filter(([path, doc]) => !docs.has(path) || print(docs.get(path)) !== print(doc)),
    drop: [...docs.keys()].filter((path) => !want.has(path)),
  }
}

// ---------- Reading and writing ----------

const WAIT_MS = 10_000
const LATE = 'Your saved data is taking a while to open. Still trying.'

function inTime<T>(work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout>
  const late = new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error(LATE)), WAIT_MS) })
  return Promise.race([work, late]).finally(() => clearTimeout(timer))
}

async function open(): Promise<Db> {
  const db = await window.claude?.use('db')
  if (!db) throw new Error('Your saved data isn’t available here. Sign in to Claude and open this page again.')
  return db
}

async function readDocs(db: Db, file: DataFile): Promise<Docs> {
  const names = SHELVES[file].map((s) => s.in)
  if (file === 'preferences.json') names.push('settings')
  const lists = await Promise.all(names.map(async (name) => {
    const { docs } = await db.collection(name).get()
    return docs.flatMap((d): [string, Doc][] => {
      const data = d.data()
      return data ? [[`${name}/${d.id}`, data]] : []
    })
  }))
  return new Map(lists.flat())
}

export async function loadPantry<T>(file: DataFile, parse: Parse<T>): Promise<T> {
  return inTime(open().then((db) => readDocs(db, file)).then((docs) => parse(assemble(file, docs))))
}

const plain = (e: unknown) => {
  const { code, message } = (e ?? {}) as { code?: string; message?: string }
  if (e instanceof Error && !code) return e
  return new Error(code === 'permission_denied' ? 'You can look at this page but not change it.' : `Couldn’t save that${message ? ` (${message})` : ''}. Try again.`)
}

// Applies the change to what's stored now and writes the difference.
export async function commitPantry<T>(file: DataFile, parse: Parse<T>, change: (data: T) => T): Promise<T> {
  try {
    const db = await inTime(open())
    const docs = await inTime(readDocs(db, file))
    const next = change(parse(assemble(file, docs)))
    const { set, drop } = changes(file, docs, next as Doc)
    for (const [path, doc] of set) await db.doc(path).set(doc)
    for (const path of drop) await db.doc(path).delete()
    return next
  } catch (e) {
    throw plain(e)
  }
}
