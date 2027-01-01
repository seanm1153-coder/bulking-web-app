import { useEffect, useState } from 'react'
import { BUILD_KINDS, type BuildKind } from '../data/build'
import { parseBuilds, storeBuilds, type Builds } from './build'

// What's on the Build screen: what you're building, what's in each one, and
// which are finished. Remembered in this browser, so closing the page doesn't
// knock over your burger.
export interface Building {
  kind: BuildKind
  things: Builds
  // Set once one is finished. The id and date go into its recipe.
  finished: Partial<Record<BuildKind, { id: string; added: string; ready: boolean }>>
}

const STORE = 'surplus:building'

function restore(): Building {
  let saved: { kind?: unknown; things?: unknown } | null = null
  try {
    saved = JSON.parse(localStorage.getItem(STORE) ?? 'null')
  } catch {
    // Storage blocked or garbled: start fresh.
  }
  return { kind: BUILD_KINDS.find((k) => k === saved?.kind) ?? 'shake', things: parseBuilds(saved?.things), finished: {} }
}

export function useBuilding(before?: Building) {
  const [building, setBuilding] = useState<Building>(() => before ?? restore())
  const { kind, things } = building
  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify({ kind, things: storeBuilds(things) }))
    } catch {
      // Storage blocked: forgotten on reload.
    }
  }, [kind, things])
  return [building, setBuilding] as const
}
