import { describe, expect, it } from 'vitest'
import { bulk, FULL, FULL_STACKED } from './bulk'

describe('bulk', () => {
  it('runs from 0 to 1 and stops there', () => {
    expect(bulk(0)).toBe(0)
    expect(bulk(480)).toBe(0)
    expect(bulk(FULL)).toBe(1)
    expect(bulk(9000)).toBe(1)
  })

  it('gets fatter with every calorie', () => {
    const steps = [540, 770, 960, 1110, 1390].map((k) => bulk(k))
    expect(steps).toEqual([...steps].sort((a, b) => a - b))
    expect(new Set(steps).size).toBe(steps.length)
  })

  it('leaves the biggest idea room to grow on its own page', () => {
    expect(bulk(FULL, FULL_STACKED)).toBeLessThan(1)
  })
})
