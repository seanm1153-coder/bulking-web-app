import { describe, expect, it } from 'vitest'
import { dishFor, edge, heap, JAR, putInside, settle, sizeFor, step, type Body, type Edge } from './tumble'

const body = (key: number, x: number, y: number, r = 34): Body => ({ key, x, y, vx: 0, vy: 0, r, lean: 0, turn: 0, spin: 0, held: false })
const inside = (b: Body, edges: Edge[]) => edges.every((e) => e.nx * b.x + e.ny * b.y - e.at >= b.r - 1)

describe('edge', () => {
  it('has its inside on the right', () => {
    const floor = edge(100, 50, 0, 50)
    expect(floor.nx).toBeCloseTo(0)
    expect(floor.ny).toBeCloseTo(-1)
    expect(floor.nx * 50 + floor.ny * 20 - floor.at).toBeCloseTo(30)
  })
})

describe.each([['the jar', JAR], ['the bowl', dishFor(32)]] as const)('in %s', (_, edges) => {
  it.each([1, 6, 16])('%i things fall in, stay in and come to rest without overlapping', (count) => {
    const r = sizeFor(count, 38, 27, 7)
    const bodies = Array.from({ length: count }, (_, i) => body(i, 150 + ((i * 47) % 100), -50 - i * 62, r))
    settle(bodies, { edges, surface: null }, 1200)
    for (const b of bodies) expect(inside(b, edges)).toBe(true)
    for (const a of bodies) for (const b of bodies) if (a.key < b.key) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(2 * r - 3)
    expect(step(bodies, { edges, surface: null })).toBeLessThan(25)
  })

  it('brings back something let go outside', () => {
    for (const [x, y] of [[-200, 100], [900, 280], [200, 900]]) {
      const b = body(0, x, y)
      putInside(b, edges)
      expect(inside(b, edges)).toBe(true)
    }
  })

  it('keeps hold of things thrown hard', () => {
    const b = { ...body(0, 200, 100), vx: 1500, vy: 900 }
    for (let i = 0; i < 200; i++) step([b], { edges, surface: null })
    expect(inside(b, edges)).toBe(true)
  })
})

it('heaps a bowl without crowding or spilling', () => {
  for (let n = 1; n <= 16; n++) {
    const { r, spots } = heap(n)
    expect(spots).toHaveLength(n)
    for (const s of spots) expect(s.x > 20 && s.x < 380).toBe(true)
    spots.forEach((a, i) => spots.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(r * 1.5)))
  }
})

it('floats', () => {
  const b = body(0, 200, 60)
  settle([b], { edges: JAR, surface: 170 }, 1200)
  expect(b.y).toBeGreaterThan(150)
  expect(b.y).toBeLessThan(200)
})

it('leaves what is held where it is, and moves the rest out of its way', () => {
  const held = { ...body(0, 200, 250), held: true }
  const other = body(1, 205, 245)
  for (let i = 0; i < 30; i++) step([held, other], { edges: JAR, surface: null })
  expect(held).toMatchObject({ x: 200, y: 250 })
  expect(Math.hypot(held.x - other.x, held.y - other.y)).toBeGreaterThan(60)
})
