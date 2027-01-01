import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import type { Booster, BoosterId, Idea } from '../data/ideas'
import { Sticker } from '../stickers/Sticker'
import { IdeaSticker } from './IdeaSticker'

export interface Piece {
  key: number
  id: BoosterId
}

// Where boosters land, as a percentage of the stage, working around the food
// so it stays visible. They can be dragged anywhere after that.
const SPOTS: [x: number, y: number, tilt: number][] = [
  [15, 76, -12], [86, 72, 11], [12, 42, 9], [88, 38, -9], [50, 88, 6], [31, 87, -14], [70, 88, 13], [4, 59, 14],
  [96, 55, -13], [26, 24, -7], [73, 19, 8], [50, 52, -4],
]
const DRAG_PX = 5 // less than this is a tap

// The food with its boosters stuck around it. Tap one to peel it off.
export function Stage({ idea, pieces, boosters, onPeel }: {
  idea: Idea
  pieces: Piece[]
  boosters: Booster[]
  onPeel: (key: number) => void
}) {
  const box = useRef<HTMLDivElement>(null)
  const [moved, setMoved] = useState<Record<number, { x: number; y: number }>>({})
  const drag = useRef<{ key: number; x: number; y: number; from: { x: number; y: number }; far: boolean } | null>(null)

  const spotOf = (p: Piece) => {
    const [x, y, tilt] = SPOTS[p.key % SPOTS.length]
    return { tilt, ...(moved[p.key] ?? { x, y }) }
  }

  const down = (p: Piece) => (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { key: p.key, x: e.clientX, y: e.clientY, from: spotOf(p), far: false }
  }
  const move = (e: PointerEvent) => {
    const d = drag.current
    const size = box.current?.getBoundingClientRect()
    if (!d || !size) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (!d.far && Math.hypot(dx, dy) < DRAG_PX) return
    d.far = true
    const keep = (n: number) => Math.max(0, Math.min(100, n))
    setMoved((m) => ({ ...m, [d.key]: { x: keep(d.from.x + (dx / size.width) * 100), y: keep(d.from.y + (dy / size.height) * 100) } }))
  }

  return (
    <div className="stage" ref={box}>
      <span className={`stage-food${idea.built?.kind === 'burger' ? ' is-stack' : ''}`} data-food={idea.slug}><IdeaSticker idea={idea} tilt={-5} /></span>
      {pieces.map((p) => {
        const b = boosters.find((x) => x.id === p.id)
        if (!b) return null
        const { x, y, tilt } = spotOf(p)
        return (
          <button
            key={p.key}
            type="button"
            className="piece"
            style={{ left: `${x}%`, top: `${y}%` } as CSSProperties}
            aria-label={`Peel off ${b.name.toLowerCase()}`}
            title="Drag to move, tap to peel off"
            onPointerDown={down(p)}
            onPointerMove={move}
            // The drag has to outlive the click that follows it, to tell them apart.
            onClick={() => {
              const dragged = drag.current?.far
              drag.current = null
              if (!dragged) onPeel(p.key)
            }}
            onPointerCancel={() => { drag.current = null }}
          >
            <Sticker name={b.sticker} palette={b.palette} tilt={tilt} />
          </button>
        )
      })}
    </div>
  )
}
