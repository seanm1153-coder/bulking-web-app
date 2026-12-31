import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { DataFile } from '../config'
import { commitData, loadData, readToken, writeToken, type Parse } from './github'
import { commitPantry, loadPantry } from './pantry'

export type LoadStatus = 'loading' | 'ready' | 'error'

const HERE = 'artifact' // stands in for a key where none is needed
const RETRY_MS = 5000

// The GitHub access key for this browser, shared by every data file.
export function useToken() {
  const [token, setTokenState] = useState(() => (IN_ARTIFACT ? HERE : readToken()))
  const setToken = useCallback((next: string) => {
    if (IN_ARTIFACT) return
    writeToken(next.trim())
    setTokenState(next.trim())
  }, [])
  return [token, setToken] as const
}

type Change<T> = (data: T) => T

// One JSON data file from the repo (or, in an artifact, its database): loaded
// on mount and whenever the tab regains focus, and saved back with `commit`.
// `parse` must be a stable (module-level) function.
//
// A change shows up right away and is taken back if saving fails. Changes are
// replayed on top of whatever is stored, so they must give the same result
// each time they run (make new ids outside the change, not in it).
export function useRepoFile<T>(token: string, file: DataFile, parse: Parse<T>) {
  const [saved, setSaved] = useState<T>(() => parse(undefined))
  const [unsaved, setUnsaved] = useState<Change<T>[]>([])
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0) // bump to load again
  const queue = useRef<Promise<unknown>>(Promise.resolve())
  const commits = useRef(0) // how many have finished

  const data = useMemo(() => unsaved.reduce((d, change) => change(d), saved), [saved, unsaved])
  const reload = useCallback(() => setVersion((v) => v + 1), [])

  useEffect(() => {
    let live = true
    let again: ReturnType<typeof setTimeout> | undefined
    const load = () => {
      // Read before a save that has finished since: what's here is newer.
      const before = commits.current
      const stale = () => !live || commits.current !== before
      ;(IN_ARTIFACT ? loadPantry(file, parse) : loadData(token, file, parse)).then(
        (next) => {
          if (stale()) return
          setSaved(next)
          setStatus('ready')
          setError('')
        },
        (e: unknown) => {
          if (stale()) return
          setStatus('error')
          setError(e instanceof Error ? e.message : `Couldn’t load ${file}.`)
          clearTimeout(again)
          if (IN_ARTIFACT) again = setTimeout(load, RETRY_MS)
        },
      )
    }
    load()
    window.addEventListener('focus', load)
    return () => {
      live = false
      clearTimeout(again)
      window.removeEventListener('focus', load)
    }
  }, [token, file, parse, version])

  // `withToken` lets a caller commit with a key it was just handed, before
  // the new key has reached this hook. Commits go one at a time, so quick
  // taps don't race each other.
  const commit = useCallback(async (change: Change<T>, message: string, withToken = token) => {
    if (!withToken) throw new Error('Connect to GitHub first.')
    setUnsaved((list) => [...list, change])
    const turn = queue.current.then(() => (IN_ARTIFACT ? commitPantry(file, parse, change) : commitData(withToken, file, parse, change, message)))
    queue.current = turn.catch(() => undefined)
    try {
      const next = await turn
      commits.current += 1
      setSaved(next)
      setStatus('ready')
      setError('')
      return next
    } finally {
      setUnsaved((list) => list.filter((c) => c !== change))
    }
  }, [token, file, parse])

  return { data, status, error, reload, commit }
}
