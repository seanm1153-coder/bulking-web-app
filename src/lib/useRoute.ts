import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { parseRoute, type Route } from './route'

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// The food whose sticker flies between a tile and its page. Anything that
// shows an idea's sticker marks it with data-food={slug}, and a lesson's with
// data-food="learn-<id>".
function visibleFood(slug: string): HTMLElement | undefined {
  return [...document.querySelectorAll<HTMLElement>(`[data-food="${CSS.escape(slug)}"]`)].find((el) => {
    const box = el.getBoundingClientRect()
    return box.width > 0 && box.bottom > 0 && box.top < innerHeight
  })
}

const slugOf = (r: Route) => (r.view === 'idea' ? r.slug : r.view === 'lesson' ? `learn-${r.id}` : null)

// Each history entry is stamped the first time it's seen, so coming back to
// one can be told apart from opening something new.
const stampOf = (): number | null => (history.state as { stamp?: number } | null)?.stamp ?? null
function stamp(): number {
  const now = Date.now()
  try {
    history.replaceState({ stamp: now }, '')
  } catch {
    // Not allowed here: every screen then opens at the top.
  }
  return now
}

// Follows the address bar. Going back returns to where you were scrolled, and
// where the browser supports it, moving between an idea's tile and its page
// carries the sticker across.
export function useRoute(initial: () => Route): Route {
  const [route, setRoute] = useState<Route>(initial)
  const latest = useRef(route)
  const goTo = useRef(0) // where to scroll once the next screen is up

  useEffect(() => {
    history.scrollRestoration = 'manual'
    const scrolls = new Map<number, number>()
    let here = stampOf() ?? stamp()

    const onHash = () => {
      const from = latest.current
      const to = parseRoute(location.hash)
      const seen = stampOf()
      scrolls.set(here, scrollY)
      goTo.current = seen === null ? 0 : scrolls.get(seen) ?? 0
      here = seen ?? stamp()
      latest.current = to

      const slug = slugOf(to) ?? slugOf(from)
      if (!slug || !document.startViewTransition || calm() || document.hidden) return setRoute(to)

      const before = visibleFood(slug)
      if (before) before.style.viewTransitionName = 'food'
      let after: HTMLElement | undefined
      const move = document.startViewTransition(() => {
        if (before) before.style.viewTransitionName = ''
        flushSync(() => setRoute(to))
        after = visibleFood(slug)
        if (after) after.style.viewTransitionName = 'food'
      })
      // `ready` rejects when a transition is skipped, such as by a second click.
      move.ready.catch(() => undefined)
      void move.finished.finally(() => { if (after) after.style.viewTransitionName = '' })
    }

    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])

  // Before paint, so a new screen never shows at the old scroll position.
  useLayoutEffect(() => {
    void scrollTo({ top: goTo.current, behavior: 'instant' })
  }, [route])

  return route
}
