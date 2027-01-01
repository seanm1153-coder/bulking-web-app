import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { Part } from '../data/build'
import { calm } from './useRoute'

// Picking a sticker up and carrying it across the page. It follows the pointer
// and swings as it goes; dropped somewhere that doesn't want it, it flies back.
// <Carried> draws it.

export interface Spot {
  x: number // on the page
  y: number
  vx: number // and how fast it was going, in pixels a second
  vy: number
}

const DRAG_PX = 5 // less than this is a tap
export const LIFT = 34 // px above a finger, so it isn't hidden under it
const STALE = 90 // ms without moving before a throw is just a drop

// Keeps track of how fast a pointer is moving.
export function tracker() {
  let last = { x: 0, y: 0, at: 0 }
  let v = { x: 0, y: 0 }
  return {
    start(x: number, y: number, at: number) { last = { x, y, at }; v = { x: 0, y: 0 } },
    move(x: number, y: number, at: number) {
      const dt = Math.max(1, at - last.at) / 1000
      v = { x: v.x * 0.45 + ((x - last.x) / dt) * 0.55, y: v.y * 0.45 + ((y - last.y) / dt) * 0.55 }
      last = { x, y, at }
    },
    spot(at: number): Spot { return at - last.at > STALE ? { x: last.x, y: last.y, vx: 0, vy: 0 } : { x: last.x, y: last.y, vx: v.x, vy: v.y } },
  }
}

// Anything with a picture can be carried.
export type Carryable = Pick<Part, 'id' | 'sticker' | 'palette' | 'layer'>

export interface Load<P extends Carryable = Part> {
  part: P
  key?: number // the layer it was, if it came off the stack
}

export function useCarry<P extends Carryable = Part>({ width, onMove, onDrop, onEnd }: {
  width: (part: P) => number // how big to draw it while it's carried
  onMove: (load: Load<P>, at: Spot) => void
  onDrop: (load: Load<P>, at: Spot) => boolean // false if it can't go there
  onEnd: () => void
}) {
  const [load, setLoad] = useState<(Load<P> & { width: number }) | null>(null)
  const ghost = useRef<HTMLDivElement>(null)
  const at = useRef({ x: 0, y: 0 })
  const dragged = useRef(false)
  const stop = useRef<(() => void) | null>(null)
  const calls = useRef({ width, onMove, onDrop, onEnd })
  useEffect(() => { calls.current = { width, onMove, onDrop, onEnd } })
  useEffect(() => () => stop.current?.(), [])

  const place = useCallback((node: HTMLDivElement | null) => {
    ghost.current = node
    if (node) node.style.transform = `translate(${at.current.x}px, ${at.current.y}px)`
  }, [])

  const grab = useCallback((e: ReactPointerEvent<HTMLElement>, next: Load<P>) => {
    if (e.button !== 0 || stop.current) return
    const { pointerId, clientX, clientY } = e
    const lift = e.pointerType === 'touch' ? LIFT : 0
    const home = e.currentTarget.getBoundingClientRect()
    const track = tracker()
    track.start(clientX, clientY - lift, e.timeStamp)
    dragged.current = false

    const finish = () => {
      stop.current?.()
      stop.current = null
      calls.current.onEnd()
      // The click that follows a drag comes first, so it can be told apart.
      setTimeout(() => { dragged.current = false })
    }
    const move = (m: PointerEvent) => {
      if (m.pointerId !== pointerId) return
      if (!dragged.current) {
        if (Math.hypot(m.clientX - clientX, m.clientY - clientY) < DRAG_PX) return
        dragged.current = true
        at.current = { x: m.clientX, y: m.clientY - lift }
        setLoad({ ...next, width: calls.current.width(next.part) })
      }
      track.move(m.clientX, m.clientY - lift, m.timeStamp)
      const spot = track.spot(m.timeStamp)
      at.current = spot
      if (ghost.current) {
        ghost.current.style.transform = `translate(${spot.x}px, ${spot.y}px)`
        ghost.current.style.setProperty('--swing', `${Math.max(-26, Math.min(26, spot.vx * 0.022)).toFixed(1)}deg`)
      }
      calls.current.onMove(next, spot)
    }
    const up = (u: PointerEvent) => {
      if (u.pointerId !== pointerId) return
      const wanted = dragged.current && u.type === 'pointerup' ? calls.current.onDrop(next, track.spot(u.timeStamp)) : false
      const node = ghost.current
      if (!dragged.current || wanted || !node || calm()) setLoad(null)
      else {
        const { x, y } = at.current
        const back = next.key === undefined
        // Back to the shelf, or off the table if it came from the stack.
        const to = back ? `translate(${home.x + home.width / 2}px, ${home.y + home.height / 2}px) scale(0.6)` : `translate(${x}px, ${y + 220}px) rotate(50deg)`
        const flight = node.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: to, opacity: 0.2 }], { duration: back ? 260 : 320, easing: back ? 'cubic-bezier(0.3, 0, 0.2, 1)' : 'cubic-bezier(0.5, 0, 0.9, 0.6)', fill: 'forwards' })
        const land = () => setLoad((now) => (now?.part === next.part && now.key === next.key ? null : now))
        flight.finished.then(land, land)
      }
      finish()
    }
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
    stop.current = () => {
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
    }
  }, [])

  return { grab, load, place, wasDragged: () => dragged.current }
}
