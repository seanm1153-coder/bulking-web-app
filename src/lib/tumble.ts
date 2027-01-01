// Just enough physics for stickers to tumble into a blender or a bowl, pile up
// and float. Every sticker is a circle, and what holds them is a set of
// straight edges with an inside, so nothing can ever get out. Distances are in
// the drawing's own units.

export interface Body {
  key: number
  x: number
  y: number
  vx: number
  vy: number
  r: number
  lean: number // radians; what it wobbles back to
  turn: number
  spin: number
  held: boolean // it goes where the pointer does, and pushes the rest
}

export interface Edge {
  nx: number
  ny: number
  at: number
}

export interface World {
  edges: Edge[]
  surface: number | null // where a liquid starts; things float at it
}

const GRAVITY = 1700
const STEPS = 8
const DT = 1 / 60
const FASTEST = 1500
const BOUNCE = 0.28
const STILL = 7 // slower than this is as good as stopped

// The edge from one point to another. The inside is on your right as you go,
// with y pointing down.
export function edge(x1: number, y1: number, x2: number, y2: number): Edge {
  const length = Math.hypot(x2 - x1, y2 - y1)
  const nx = -(y2 - y1) / length
  const ny = (x2 - x1) / length
  return { nx, ny, at: nx * x1 + ny * y1 }
}

const gap = (e: Edge, b: Body) => e.nx * b.x + e.ny * b.y - e.at - b.r

// Moves something to the nearest place inside.
export function putInside(b: Body, edges: Edge[]) {
  for (let i = 0; i < 12; i++) {
    let out = false
    for (const e of edges) {
      const d = gap(e, b)
      if (d >= -0.01) continue
      b.x -= e.nx * d
      b.y -= e.ny * d
      out = true
    }
    if (!out) return
  }
}

// One frame. Returns the fastest anything is still going.
export function step(bodies: Body[], world: World): number {
  const h = DT / STEPS
  for (let s = 0; s < STEPS; s++) {
    const from = bodies.map((b) => {
      if (!b.held) {
        const under = world.surface === null ? 0 : Math.max(0, Math.min(1, (b.y + b.r - world.surface) / (2 * b.r)))
        b.vy += (GRAVITY - GRAVITY * 1.55 * under) * h
        const drag = 1 - 3.2 * under * h
        b.vx *= drag
        b.vy *= drag
      }
      const at = { x: b.x, y: b.y, vx: b.vx, vy: b.vy, touching: false, bx: 0, by: 0 }
      if (!b.held) {
        b.x += b.vx * h
        b.y += b.vy * h
      }
      return at
    })

    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i]
        const b = bodies[j]
        let dx = b.x - a.x
        let dy = b.y - a.y
        const reach = a.r + b.r
        if (Math.abs(dx) >= reach || Math.abs(dy) >= reach) continue
        let d = Math.hypot(dx, dy)
        if (d >= reach) continue
        if (d < 0.01) { dx = j % 2 ? 0.7 : -0.7; dy = -0.7; d = 1 } // exactly on top of each other
        const nx = dx / d
        const ny = dy / d
        const push = reach - d
        const share = a.held && b.held ? 0 : a.held ? 0 : b.held ? 1 : 0.5
        if (!a.held) { a.x -= nx * push * share; a.y -= ny * push * share }
        if (!b.held) { b.x += nx * push * (1 - share); b.y += ny * push * (1 - share) }
        from[i].touching = from[j].touching = true
        const closing = (from[i].vx - from[j].vx) * nx + (from[i].vy - from[j].vy) * ny
        if (closing > 90) {
          from[i].bx -= nx * closing * BOUNCE * 0.5; from[i].by -= ny * closing * BOUNCE * 0.5
          from[j].bx += nx * closing * BOUNCE * 0.5; from[j].by += ny * closing * BOUNCE * 0.5
        }
      }
    }

    bodies.forEach((b, i) => {
      if (b.held) return
      const was = from[i]
      for (const e of world.edges) {
        const d = gap(e, b)
        if (d >= 0) continue
        b.x -= e.nx * d
        b.y -= e.ny * d
        was.touching = true
        const into = -(was.vx * e.nx + was.vy * e.ny)
        if (into > 90) { was.bx += e.nx * into * BOUNCE; was.by += e.ny * into * BOUNCE }
      }
      const slow = was.touching ? 1 - 5 * h : 1
      b.vx = ((b.x - was.x) / h) * slow + was.bx
      b.vy = ((b.y - was.y) / h) * slow + was.by
      const speed = Math.hypot(b.vx, b.vy)
      if (speed > FASTEST) { b.vx *= FASTEST / speed; b.vy *= FASTEST / speed }
      // They roll a little, then stand back up so you can tell what they are.
      if (was.touching) b.spin += (b.vx / b.r - b.spin) * 7 * h
      b.spin += (-(b.turn - b.lean) * 46 - b.spin * 4.5) * h
      b.turn += b.spin * h
    })
  }
  return bodies.reduce((most, b) => Math.max(most, Math.hypot(b.vx, b.vy), Math.abs(b.spin) * b.r), 0)
}

export const isStill = (speed: number) => speed < STILL

// Runs until nothing moves, for people who'd rather not watch it.
export function settle(bodies: Body[], world: World, most = 600) {
  for (let i = 0, quiet = 0; i < most && quiet < 10; i++) quiet = isStill(step(bodies, world)) ? quiet + 1 : 0
}

// What each drawing holds: the inside of the jar and of the bowl, in their
// 400-wide boxes. Above the rim the bowl's sides lean in, so it heaps, and it's
// shallow enough that the bottom row still shows over the front.
export const JAR: Edge[] = [edge(124, 296, 94, 46), edge(306, 46, 276, 296), edge(276, 292, 124, 292), edge(90, 46, 90, -400), edge(310, -400, 310, 46)]
export const RIM = 232
export function dishFor(r: number): Edge[] {
  const floor = RIM + r * 0.62
  return [edge(336, floor, 64, floor), edge(64, floor, 28, floor - 60), edge(372, floor - 60, 336, floor), edge(28, RIM, 124, -110), edge(276, -110, 372, RIM)]
}

// The more there is, the smaller it's drawn, so there's always room.
export const sizeFor = (count: number, roomy: number, tight: number, fits: number) =>
  Math.max(tight, Math.min(roomy, roomy * Math.sqrt(fits / Math.max(1, count))))

// Where to draw a bowl's worth without anything falling: rows that get shorter
// as they go up.
export function heap(count: number): { r: number; spots: { x: number; y: number }[] } {
  const base = Math.max(3, Math.ceil((Math.sqrt(8 * count + 1) - 1) / 2))
  const r = Math.min(52, 168 / base)
  const spots: { x: number; y: number }[] = []
  for (let row = 0; spots.length < count; row++) {
    const wide = Math.min(Math.max(1, base - row), count - spots.length)
    for (let i = 0; i < wide; i++) spots.push({ x: 200 + (i - (wide - 1) / 2) * 2 * r * (wide < 3 && row === 0 ? 1.1 : 1), y: RIM - r * 0.42 - row * r * 1.6 })
  }
  return { r, spots }
}
