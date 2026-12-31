import { useCallback, useEffect, useRef, useState } from 'react'
import type { Idea } from '../data/ideas'
import { cook, readClaudeKey, readWriter, writeClaudeKey, writeWriter, type WriterId } from './claude'
import { parseWant, type Kitchen, type Want } from './cook'
import { CookError, type Cooked } from './cooking'
import { parseRecipe } from './recipes'
import { cookHere } from './sample'

// The last few recipes cooked and what was asked for, kept in this browser
// only, so closing one (or the page) doesn't lose it before you decide.
const STORE = 'surplus:cooked'
const REMEMBER = 6

function restore(): { drafts: Cooked[]; want: Want } {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) ?? 'null') as { drafts?: unknown; want?: unknown } | null
    const drafts = (Array.isArray(saved?.drafts) ? saved.drafts : []).flatMap((d: Partial<Cooked> | null): Cooked[] => {
      const recipe = parseRecipe(d?.recipe)
      return recipe ? [{ recipe, cents: typeof d?.cents === 'number' ? d.cents : null }] : []
    })
    return { drafts, want: parseWant(saved?.want) }
  } catch {
    return { drafts: [], want: parseWant(null) }
  }
}

// Cook me something: the key, the ask, the recipe being written and the last
// few that were. It lives above the screen so a recipe keeps cooking while
// you look around.
export function useCook() {
  const [saved] = useState(restore)
  const [key, setKeyState] = useState(readClaudeKey)
  const [writer, setWriterState] = useState(readWriter)
  const [want, setWant] = useState(saved.want)
  const [drafts, setDrafts] = useState(saved.drafts)
  const [cooking, setCooking] = useState<{ title: string | null } | null>(null)
  const [error, setError] = useState<CookError | null>(null)
  const running = useRef<AbortController | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify({ drafts, want }))
    } catch {
      // Storage blocked: forgotten on reload.
    }
  }, [drafts, want])
  useEffect(() => () => running.current?.abort(), [])

  const setKey = useCallback((next: string) => {
    writeClaudeKey(next)
    setKeyState(next)
    setError(null)
  }, [])
  const setWriter = useCallback((next: WriterId) => {
    writeWriter(next)
    setWriterState(next)
  }, [])

  // Resolves to the recipe, or null if it didn't work out (see `error`) or
  // was cancelled. `withKey` is a key that was just added.
  async function start(kitchen: Kitchen, withKey = key): Promise<Idea | null> {
    if (running.current) return null
    const controller = new AbortController()
    running.current = controller
    setError(null)
    setCooking({ title: null })
    try {
      const order = {
        want, kitchen, signal: controller.signal,
        recent: drafts.map((d) => d.recipe.title),
        onTitle: (title: string | null) => setCooking({ title }),
      }
      const cooked = await (IN_ARTIFACT ? cookHere(order) : cook({ key: withKey, writer, ...order }))
      if (!cooked) return null
      setDrafts((list) => [cooked, ...list].slice(0, REMEMBER))
      return cooked.recipe
    } catch (e) {
      setError(e instanceof CookError ? e : new CookError('Something went wrong while cooking. Try again.'))
      return null
    } finally {
      running.current = null
      setCooking(null)
    }
  }

  return { key, setKey, writer, setWriter, want, setWant, drafts, cooking, error, start, cancel: () => running.current?.abort() }
}

export type CookApi = ReturnType<typeof useCook>
