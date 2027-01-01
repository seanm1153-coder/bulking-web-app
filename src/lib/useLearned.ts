import { useEffect, useState } from 'react'
import { parseLearned, type Learned } from './learn'

const STORE = 'surplus:learned'

function restore(): Learned {
  try {
    return parseLearned(JSON.parse(localStorage.getItem(STORE) ?? 'null'))
  } catch {
    return parseLearned(null)
  }
}

// Which lessons you've read, the traps you ticked, what's in your kitchen and
// the numbers you typed in. Only ever kept in this browser.
export function useLearned(before?: Learned) {
  const [learned, setLearned] = useState<Learned>(() => (before ? parseLearned(before) : restore()))
  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(learned))
    } catch {
      // Storage blocked: forgotten on reload.
    }
  }, [learned])
  return [learned, setLearned] as const
}
