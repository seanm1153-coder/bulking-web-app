// Where the layers of a burger rest, from the bottom up. One being carried
// away doesn't count, and a gap opens where the one being carried would go.

export interface Layered {
  key: number
  rise: number
}
export interface Gap {
  at: number // how many layers are under it
  rise: number
}

export function stackUp<T extends Layered>(layers: T[], base: number, lifted: number | null, gap: Gap | null): { placed: (T & { at: number })[]; top: number } {
  const placed: (T & { at: number })[] = []
  let y = base
  let under = 0
  for (const l of layers) {
    const here = l.key !== lifted
    if (here && gap?.at === under) y += gap.rise
    placed.push({ ...l, at: y })
    if (!here) continue
    y += l.rise
    under++
  }
  return { placed, top: gap && gap.at >= under ? y + gap.rise : y }
}

// How many layers are under a point `up` from the bottom.
export function slotFor(rises: number[], base: number, up: number): number {
  let top = base
  for (const [i, rise] of rises.entries()) {
    if (up < top + rise / 2) return i
    top += rise
  }
  return rises.length
}
