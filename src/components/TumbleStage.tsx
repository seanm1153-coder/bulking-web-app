import { Fragment, useCallback, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode, type Ref, type RefObject } from 'react'
import type { Part } from '../data/build'
import { mix, type Thing } from '../lib/build'
import { dishFor, isStill, JAR, putInside, settle, sizeFor, step, type Body, type World } from '../lib/tumble'
import { LIFT, tracker, type Spot } from '../lib/useCarry'
import { calm } from '../lib/useRoute'
import { Art } from '../stickers/Sticker'
import { PALETTE } from '../stickers/shapes'
import { BLENDER_BACK, BLENDER_FRONT, BLENDER_LID, BOWL_BACK, BOWL_FRONT, JAR_INSIDE, VESSEL_BOX } from '../stickers/vessels'
import { PartArt } from './Carry'

export type Phase = 'open' | 'finishing' | 'done'
export const MIX_MS = 1900

// What the Build screen can ask of whatever is being built in.
export interface StageApi {
  over: (x: number, y: number) => boolean // is this somewhere to drop things?
  hover: (at: Spot | null, part?: Part) => void // something is being carried over it
  slot: () => number | null // where it would go, if the order matters
  width: (part: Part) => number // how big it will be once it's in, in pixels
}

const WIDE = 400 // the drawing's own width
const ROOMY = { shake: 42, bowl: 44 }
const FITS = { shake: 6, bowl: 7 }
const TIGHT = 27
const SPREAD = { shake: 2.6, bowl: 3.05 } // a sticker's width for its radius; in a bowl they overlap
const FLOOR = 296 // the bottom of the jar
const BRIM = 66

type Bit = Body & { grow: number; ox: number; oy: number; orbit: number }

const cupsIn = (things: Thing[], parts: Part[]) => things.reduce((sum, t) => sum + (parts.find((p) => p.id === t.id)?.pours ?? 0), 0)

// How high the liquid comes: every cup adds a bit less than the last, and
// anything else in there pushes it up.
function surfaceFor(cups: number, solids: number) {
  return cups ? Math.max(BRIM, FLOOR - 215 * (1 - Math.exp(-cups / 2.6)) - 14 - solids * 5) : null
}

// A blender or a bowl that stickers tumble into. What's in it is `things`;
// where each one has rolled to is only known here.
export function TumbleStage({ kind, things, parts, phase, landings, onTake, ref, children }: {
  kind: 'shake' | 'bowl'
  things: Thing[]
  parts: Part[]
  phase: Phase
  landings: RefObject<Map<number, Spot>> // where new things were let go
  onTake: (key: number) => void
  ref: Ref<StageApi>
  children?: ReactNode
}) {
  const clip = useId()
  const box = useRef<HTMLDivElement>(null)
  const gone = useRef<HTMLDivElement>(null)
  const liquid = useRef<(SVGPathElement | null)[]>([])
  const nodes = useRef(new Map<number, HTMLElement>())
  const bits = useRef(new Map<number, Bit>())
  const guest = useRef<Bit | null>(null) // what's being carried over, pushing the rest aside
  const world = useRef<World>({ edges: JAR, surface: null })
  const level = useRef({ now: FLOOR + 14, to: FLOOR + 14, wave: 0 })
  const frame = useRef(0)
  const mixing = useRef(0)
  const wake = useRef(() => {})

  const poured = things.filter((t) => parts.find((p) => p.id === t.id)?.pours)
  const solid = things.filter((t) => !poured.includes(t))
  const size = sizeFor(solid.length, ROOMY[kind], TIGHT, FITS[kind])
  const color = kind === 'shake' ? mix(things, phase === 'open' ? (p) => !!p.pours : undefined) : null

  const toUnits = useCallback((x: number, y: number) => {
    const r = box.current!.getBoundingClientRect()
    const k = WIDE / r.width
    return { x: (x - r.x) * k, y: (y - r.y) * k, k }
  }, [])

  const paint = useCallback(() => {
    if (!box.current) return
    const k = box.current.clientWidth / WIDE
    for (const [key, b] of bits.current) {
      const node = nodes.current.get(key)
      if (!node) continue
      node.style.transform = `translate(${((b.x + b.ox) * k).toFixed(2)}px, ${((b.y + b.oy) * k).toFixed(2)}px) translate(-50%, -50%) rotate(${b.turn.toFixed(3)}rad) scale(${(b.r / ROOMY[kind]).toFixed(3)})`
    }
    const { now, wave } = level.current
    const t = performance.now() / 1000
    const top = Array.from({ length: 21 }, (_, i) => {
      const x = 80 + i * 12
      return `${x} ${(now + wave * Math.sin(x * 0.043 + t * 8) + wave * 0.4 * Math.sin(x * 0.09 - t * 11)).toFixed(1)}`
    }).join(' L')
    liquid.current.forEach((p, i) => p?.setAttribute('d', i === 2 ? `M${top}` : `M${top} L330 320 L70 320 Z`))
  }, [kind])

  // The loop only runs while something is moving.
  useEffect(() => {
    let before = 0
    let quiet = 0
    const tick = (now: number) => {
      const dt = Math.min(0.04, before ? (now - before) / 1000 : 1 / 60)
      before = now
      const all = [...bits.current.values()]
      const lv = level.current
      let fastest = 0

      if (mixing.current) {
        const t = Math.min(1, (now - mixing.current) / MIX_MS)
        const n = Math.max(1, all.length)
        all.forEach((b, i) => {
          b.orbit += (9 + 20 * t) * dt
          const y = 120 + (i / n) * 130 + Math.sin(b.orbit * 0.7) * 20
          const half = 70 - (y - 120) * 0.12
          const pull = Math.min(1, dt * (4 + 14 * t))
          b.x += (200 + Math.cos(b.orbit) * half - b.x) * pull
          b.y += (y - b.y) * pull
          b.turn += dt * 9 * (i % 2 ? 1 : -1)
          b.r = Math.max(0.01, b.grow * (1 - Math.max(0, (t - 0.45) / 0.5)) * (0.86 + 0.14 * Math.sin(b.orbit)))
        })
        lv.to = BRIM + 6
        lv.wave = 4 + 11 * Math.sin(Math.PI * t)
        fastest = 999
      } else {
        for (const b of all) b.r += (b.grow - b.r) * Math.min(1, dt * 9)
        const wasAbove = all.map((b) => lv.now < FLOOR && b.y < lv.now)
        const moving = guest.current ? [...all, guest.current] : all
        fastest = Math.max(step(moving, world.current), dt > 0.025 ? step(moving, world.current) : 0)
        all.forEach((b, i) => { if (wasAbove[i] && b.y >= lv.now) lv.wave = Math.min(11, lv.wave + 2 + Math.abs(b.vy) / 260) })
      }
      for (const b of all) {
        const ease = Math.exp(-14 * dt)
        b.ox *= ease
        b.oy *= ease
      }
      lv.now += (lv.to - lv.now) * Math.min(1, dt * (mixing.current ? 3 : 4.5))
      lv.wave *= Math.exp(-1.7 * dt)
      world.current.surface = kind === 'shake' && lv.now < FLOOR ? lv.now : null
      paint()

      const busy = !isStill(fastest) || guest.current || all.some((b) => b.held) || Math.abs(lv.to - lv.now) > 0.4 || lv.wave > 0.25
      quiet = busy ? 0 : quiet + 1
      if (quiet < 20) frame.current = requestAnimationFrame(tick)
      else frame.current = before = quiet = 0
    }
    wake.current = () => {
      quiet = 0
      if (!frame.current) frame.current = requestAnimationFrame(tick)
    }
    wake.current()
    return () => {
      cancelAnimationFrame(frame.current)
      frame.current = 0
      wake.current = () => {}
    }
  }, [kind, paint])

  // Match what's in here to `things`: new ones fall in from where they were
  // let go, or from above.
  const list = solid.map((t) => t.key).join('.')
  const cups = cupsIn(things, parts)
  useLayoutEffect(() => {
    const keys = list ? list.split('.').map(Number) : []
    if (kind === 'bowl') world.current.edges = dishFor(size)
    const now = bits.current
    for (const key of now.keys()) if (!keys.includes(key)) now.delete(key)
    keys.filter((key) => !now.has(key)).forEach((key, i) => {
      const spot = landings.current.get(key)
      landings.current.delete(key)
      const lean = (((key * 37) % 9) - 4) * 0.045
      const b: Bit = { key, x: 150 + ((key * 47) % 100), y: -50 - i * 62, vx: 0, vy: 0, r: size, grow: size, lean, turn: lean, spin: 0, held: false, ox: 0, oy: 0, orbit: key * 2.1 }
      if (spot) {
        const at = toUnits(spot.x, spot.y)
        Object.assign(b, { x: at.x, y: at.y, vx: spot.vx * at.k * 0.6, vy: spot.vy * at.k * 0.6 })
        putInside(b, world.current.edges)
        b.ox = at.x - b.x
        b.oy = at.y - b.y
      }
      now.set(key, b)
    })
    for (const b of now.values()) b.grow = size
    const lv = level.current
    const to = surfaceFor(cups, keys.length) ?? FLOOR + 14
    if (to < lv.to - 8 && cups) lv.wave = Math.min(11, lv.wave + 5)
    lv.to = to
    if (calm() || document.hidden) {
      lv.now = to
      lv.wave = 0
      world.current.surface = cups ? to : null
      for (const b of now.values()) Object.assign(b, { r: b.grow, ox: 0, oy: 0 })
      settle([...now.values()], world.current)
    }
    paint()
    wake.current()
  }, [kind, list, cups, size, landings, paint, toUnits])

  useEffect(() => {
    mixing.current = kind === 'shake' && phase === 'finishing' ? performance.now() : 0
    wake.current()
  }, [kind, phase])

  // The drawing changes size with the window.
  useEffect(() => {
    const watch = new ResizeObserver(paint)
    if (box.current) watch.observe(box.current)
    return () => watch.disconnect()
  }, [paint])

  const over = useCallback((x: number, y: number) => {
    const at = toUnits(x, y)
    return at.x > 10 && at.x < WIDE - 10 && at.y < 372
  }, [toUnits])
  useImperativeHandle(ref, () => ({
    over,
    slot: () => null,
    width: () => (box.current ? (box.current.clientWidth / WIDE) * size * SPREAD[kind] : 100),
    hover: (spot, part) => {
      if (!spot || !part || part.pours || !over(spot.x, spot.y)) guest.current = null
      else {
        const at = toUnits(spot.x, spot.y)
        guest.current = { key: -1, x: at.x, y: at.y, vx: 0, vy: 0, r: size * 0.92, grow: size, lean: 0, turn: 0, spin: 0, held: true, ox: 0, oy: 0, orbit: 0 }
      }
      wake.current()
    },
  }), [kind, over, size, toUnits])

  // Dragging something that's already in.
  const drag = useRef<{ key: number; dx: number; dy: number; x: number; y: number; far: boolean; lift: number; track: ReturnType<typeof tracker> } | null>(null)
  const tapped = useRef(false)

  function takeOut(key: number, thrown: Spot | null) {
    const node = nodes.current.get(key)
    if (node && gone.current && !calm()) {
      const copy = node.cloneNode(true) as HTMLElement
      copy.classList.add('is-gone')
      gone.current.append(copy)
      const from = node.style.transform
      const to = thrown ? `translate(${thrown.vx * 0.12}px, ${200 + thrown.vy * 0.12}px) ${from} rotate(50deg)` : `translate(0, -34px) ${from} scale(0.2)`
      const flight = copy.animate([{ transform: from }, { transform: to, opacity: 0 }], { duration: thrown ? 420 : 220, easing: thrown ? 'cubic-bezier(0.4, 0, 0.9, 0.6)' : 'ease-in' })
      const clear = () => copy.remove()
      flight.finished.then(clear, clear)
    }
    onTake(key)
  }

  const down = (key: number) => (e: PointerEvent<HTMLElement>) => {
    const b = bits.current.get(key)
    if (e.button !== 0 || !b || phase !== 'open') return
    e.currentTarget.setPointerCapture(e.pointerId)
    const at = toUnits(e.clientX, e.clientY)
    const track = tracker()
    track.start(e.clientX, e.clientY, e.timeStamp)
    drag.current = { key, dx: b.x - at.x, dy: b.y - at.y, x: e.clientX, y: e.clientY, far: false, lift: e.pointerType === 'touch' ? LIFT : 0, track }
  }
  const move = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current
    const b = d && bits.current.get(d.key)
    if (!d || !b) return
    if (!d.far) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return
      d.far = true
      b.held = true
      e.currentTarget.classList.add('is-held')
    }
    d.track.move(e.clientX, e.clientY, e.timeStamp)
    const at = toUnits(e.clientX, e.clientY - d.lift)
    b.x = at.x + d.dx
    b.y = at.y + d.dy
    b.vx = b.vy = 0
    b.turn = Math.max(-0.5, Math.min(0.5, d.track.spot(e.timeStamp).vx * 0.0004))
    wake.current()
  }
  const up = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current
    const b = d && bits.current.get(d.key)
    drag.current = null
    tapped.current = !!d && !d.far
    if (!d || !b || !d.far) return
    e.currentTarget.classList.remove('is-held')
    b.held = false
    const spot = d.track.spot(e.timeStamp)
    if (e.type === 'pointerup' && !over(e.clientX, e.clientY - d.lift)) return takeOut(d.key, spot)
    const { k } = toUnits(0, 0)
    const was = { x: b.x, y: b.y }
    putInside(b, world.current.edges)
    Object.assign(b, { ox: was.x - b.x, oy: was.y - b.y, vx: spot.vx * k * 0.6, vy: spot.vy * k * 0.6 })
    wake.current()
  }

  const shake = kind === 'shake'
  return (
    <div className={`vessel vessel-${kind} is-${phase}`} ref={box}>
      <Art shapes={shake ? BLENDER_BACK : BOWL_BACK} box={VESSEL_BOX} ink={8} cut={36} className="sticker vessel-back" />
      {shake && (
        <svg className="liquid" viewBox={VESSEL_BOX} aria-hidden="true">
          <clipPath id={clip}><path d={JAR_INSIDE} /></clipPath>
          <g clipPath={`url(#${clip})`}>
            <path ref={(p) => { liquid.current[0] = p }} fill={color ?? PALETTE.jar} />
            <path className="liquid-line" ref={(p) => { liquid.current[2] = p }} />
          </g>
        </svg>
      )}
      <div className="bits">
        {solid.map((t) => {
          const part = parts.find((p) => p.id === t.id)
          if (!part) return null
          return (
            <button
              key={t.key}
              ref={(n) => { if (n) nodes.current.set(t.key, n); else nodes.current.delete(t.key) }}
              type="button"
              className="bit"
              style={{ width: `${((ROOMY[kind] * SPREAD[kind]) / WIDE) * 100}%` }}
              aria-label={`Take out ${part.name.toLowerCase()}`}
              title={`${part.name}. Drag it around, or tap to take it out`}
              onPointerDown={down(t.key)}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
              // A tap or a key; a drag ends with a click too.
              onClick={(e) => { if (phase === 'open' && (tapped.current || e.detail === 0)) takeOut(t.key, null) }}
            >
              <PartArt part={part} />
            </button>
          )
        })}
      </div>
      {shake && (
        <svg className="liquid liquid-front" viewBox={VESSEL_BOX} aria-hidden="true">
          <path ref={(p) => { liquid.current[1] = p }} clipPath={`url(#${clip})`} fill={color ?? PALETTE.jar} />
        </svg>
      )}
      <Art shapes={shake ? BLENDER_FRONT : BOWL_FRONT} box={VESSEL_BOX} ink={8} cut={0} className="vessel-front" />
      {shake && phase !== 'open' && <Art shapes={BLENDER_LID} box={VESSEL_BOX} ink={8} cut={36} className="sticker vessel-lid slap" />}
      {poured.map((t) => {
        const part = parts.find((p) => p.id === t.id)
        // It pours once, as it goes in, then hides.
        return part && (
          <Fragment key={t.key}>
            <i className={`stream${t.key % 2 ? ' from-right' : ''}`} style={{ '--liquid': part.tint?.[0], '--fall': `${((surfaceFor(cups, solid.length) ?? FLOOR) / 420) * 100 + 7}%` } as CSSProperties} aria-hidden="true" />
            <span className={`pour${t.key % 2 ? ' from-right' : ''}`} aria-hidden="true"><PartArt part={part} /></span>
          </Fragment>
        )
      })}
      <div className="bits bits-gone" ref={gone} aria-hidden="true" />
      {children}
    </div>
  )
}
