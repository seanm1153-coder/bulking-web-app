import { useCallback, useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode, type Ref } from 'react'
import type { Part } from '../data/build'
import type { Thing } from '../lib/build'
import { slotFor, stackUp, type Gap } from '../lib/stack'
import { Art, LAYER_EDGE, LayerSticker } from '../stickers/Sticker'
import { LAYERS, type LayerName } from '../stickers/layers'
import { BOARD, BOARD_BOX } from '../stickers/vessels'
import type { Phase, StageApi } from './TumbleStage'

const WIDTH = 200 + 2 * LAYER_EDGE
const OPEN = 30 // how far the top bun floats while you build
const TALL = 330 // when it starts to sway

const leanOf = (key: number) => (((key * 37) % 5) - 2) * 0.5

// A burger, stacked from the side. Layers can go in anywhere: the ones above
// lift out of the way of whatever is being carried.
export function StackStage({ things, parts, phase, lifted, onGrab, onTake, wasDragged, ref, children }: {
  things: Thing[]
  parts: Part[]
  phase: Phase
  lifted: number | null // the layer being carried, if it came from here
  onGrab: (e: PointerEvent<HTMLElement>, thing: Thing, part: Part) => void
  onTake: (key: number) => void
  wasDragged: () => boolean
  ref: Ref<StageApi>
  children?: ReactNode
}) {
  const box = useRef<HTMLDivElement>(null)
  const stack = useRef<HTMLDivElement>(null)
  const [room, setRoom] = useState<{ width: number; height: number } | null>(null) // not measured yet
  const [gap, setGap] = useState<Gap | null>(null)
  useEffect(() => {
    const el = stack.current
    if (!el) return
    const watch = new ResizeObserver(() => setRoom({ width: el.clientWidth, height: el.clientHeight }))
    watch.observe(el)
    return () => watch.disconnect()
  }, [])

  const layers = things.flatMap((t) => {
    const part = parts.find((p) => p.id === t.id)
    return part?.layer ? [{ key: t.key, thing: t, part, name: part.layer, rise: LAYERS[part.layer].rise }] : []
  })
  const base = LAYERS.bottomBun.rise
  const open = phase === 'open' && things.length > 0
  const { placed, top } = stackUp(layers, base, lifted, gap)
  const rises = layers.filter((l) => l.key !== lifted).map((l) => l.rise)
  const lid = top + (open ? OPEN : 0)
  const height = lid + LAYERS.topBun.up + 2 * LAYER_EDGE
  const scale = room ? Math.min((room.width * 0.94) / WIDTH, room.height / height) : 1

  const live = useRef({ rises, scale })
  useEffect(() => { live.current = { rises, scale } })
  const slotAt = useCallback((y: number) => {
    const { rises, scale } = live.current
    return slotFor(rises, LAYERS.bottomBun.rise, (stack.current!.getBoundingClientRect().bottom - y) / scale)
  }, [])
  const slot = useRef<number | null>(null)
  const over = useCallback((x: number, clientY: number) => {
    const r = box.current!.getBoundingClientRect()
    return x > r.left && x < r.right && clientY > r.top - 40 && clientY < r.bottom
  }, [])
  useImperativeHandle(ref, () => ({
    over,
    slot: () => slot.current,
    width: () => live.current.scale * WIDTH,
    hover: (spot, part) => {
      const at = spot && part?.layer && over(spot.x, spot.y) ? slotAt(spot.y) : null
      slot.current = at
      const rise = part?.layer ? LAYERS[part.layer].rise + 14 : 0
      setGap((g) => (at === null ? null : g?.at === at && g.rise === rise ? g : { at, rise }))
    },
  }), [over, slotAt])

  // An element's bottom edge is a little below where the layer rests. Nothing
  // lands quite straight, except the buns.
  const place = (name: LayerName, at: number, key = 0): CSSProperties => ({
    width: WIDTH * scale,
    translate: `calc(-50% + ${key && (((key * 53) % 7) - 3) * 0.7 * scale}px) ${-(at - LAYERS[name].down - LAYER_EDGE) * scale}px`,
  })

  return (
    <div className={`vessel-stack is-${phase}`} ref={box}>
      <div className={`stack${top > TALL ? ' is-tall' : ''}`} ref={stack}>
        {room && <>
        {/* One white border around the lot, then the layers on top of it. It stops
            at the board, which has its own. */}
        <span className="layer" style={{ ...place('bottomBun', 0), clipPath: `inset(0 0 ${(LAYERS.bottomBun.down + LAYER_EDGE) * scale}px)` }}><LayerSticker name="bottomBun" only="border" /></span>
        {placed.map(({ key, name, at }) => (
          <span key={key} className={`layer layer-in${key === lifted ? ' is-up' : ''}`} style={place(name, at, key + 1)}><LayerSticker name={name} tilt={leanOf(key)} only="border" /></span>
        ))}
        <span className="layer" style={place('topBun', lid)}><LayerSticker name="topBun" tilt={open ? -5 : 0} only="border" /></span>
        <span className="layer layer-face" style={{ ...place('bottomBun', 0), zIndex: 1 }}><LayerSticker name="bottomBun" only="face" /></span>
        {placed.map(({ key, thing, part, name, at }, i) => (
          <button
            key={key}
            type="button"
            className={`layer layer-face layer-in${key === lifted ? ' is-up' : ''}`}
            style={{ ...place(name, at, key + 1), zIndex: i + 2 }}
            aria-label={`Take out ${part.name.toLowerCase()}, layer ${i + 1}`}
            title={`${part.name}. Drag it somewhere else, or tap to take it out`}
            onPointerDown={(e) => { if (phase === 'open') onGrab(e, thing, part) }}
            onClick={() => { if (phase === 'open' && !wasDragged()) onTake(key) }}
          >
            <LayerSticker name={name} tilt={leanOf(key)} only="face" />
          </button>
        ))}
        <span className="layer layer-face" style={{ ...place('topBun', lid), zIndex: placed.length + 2 }}><LayerSticker name="topBun" tilt={open ? -5 : 0} only="face" /></span>
        </>}
      </div>
      <div className="board">
        <Art shapes={BOARD} box={BOARD_BOX} ink={8} cut={36} className="sticker" />
        {children}
      </div>
    </div>
  )
}
