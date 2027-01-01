import { c, e, line, p, r, seeds, type Shape } from './shapes'

// Burger layers, seen from the side and 200 wide. y = 0 is where a layer rests
// on the one below, so what's above it is negative and anything that hangs
// down is positive.

export interface Layer {
  shapes: Shape[]
  up: number // how far it reaches above where it rests
  down: number // and how far it hangs below
  rise: number // how much it lifts the next one
}

const drips = (fall: number[]) => {
  // A flat top, then rounded drips along the front.
  const wide = 176 / fall.length
  const front = fall.map((d, i) => {
    const x = 188 - i * wide
    return `Q${x} ${d} ${x - wide / 2} ${d} Q${x - wide} ${d} ${x - wide} ${i === fall.length - 1 ? -6 : 2}`
  })
  return `M12 -6 Q12 -14 24 -14 H176 Q188 -14 188 -6 ${front.join(' ')} Z`
}

const row = (n: number, from: number, to: number) => Array.from({ length: n }, (_, i) => from + ((to - from) * i) / (n - 1))

export const LAYERS = {
  bottomBun: { up: 34, down: 0, rise: 32, shapes: [p('M16 -34 H184 V-18 Q184 0 160 0 H40 Q16 0 16 -18 Z', 'bun'), line('M34 -24 H166', 'crumb', 6)] },
  topBun: { up: 88, down: 6, rise: 80, shapes: [p('M14 -4 C12 -62 52 -88 100 -88 C148 -88 188 -62 186 -4 Q186 6 174 6 H26 Q14 6 14 -4 Z', 'bun'), ...seeds(-74), e(48, -48, 6, 12, 'crumb', { transform: 'rotate(34 48 -48)' }, true)] },
  middleBun: { up: 28, down: 0, rise: 26, shapes: [r(16, -28, 168, 28, 12, 'bun'), line('M32 -14 H168', 'crumb', 9)] },
  patty: { up: 32, down: 2, rise: 29, shapes: [
    p('M12 -14 Q12 -32 34 -31 Q66 -34 100 -31 Q136 -34 168 -31 Q188 -32 188 -14 Q188 2 166 1 Q134 4 100 1 Q64 4 34 1 Q12 2 12 -14 Z', 'patty'),
    ...[[40, -20], [68, -10], [96, -22], [126, -9], [154, -20]].map(([x, y]) => e(x, y, 8, 3, 'chocDark', {}, true)),
  ] },
  chicken: { up: 36, down: 6, rise: 31, shapes: [
    p('M8 -12 Q4 -30 26 -28 Q36 -40 56 -32 Q78 -42 98 -33 Q120 -42 140 -32 Q164 -40 174 -27 Q198 -28 192 -10 Q196 6 172 3 Q156 12 134 4 Q112 12 92 4 Q68 12 50 4 Q24 10 22 0 Q4 2 8 -12 Z', 'crisp'),
    ...[[34, -16], [62, -22], [84, -8], [112, -20], [142, -10], [166, -18]].map(([x, y]) => e(x, y, 9, 5, 'crispLight', { transform: `rotate(-14 ${x} ${y})` }, true)),
  ] },
  cheddar: { up: 9, down: 28, rise: 8, shapes: [p('M10 -9 H190 V2 H172 L152 28 L132 2 H92 L74 22 L56 2 H10 Z', 'cheese')] },
  bacon: { up: 20, down: 14, rise: 17, shapes: [
    p('M2 -8 Q28 -26 52 -11 Q76 4 100 -11 Q124 -26 148 -11 Q172 4 198 -10 L198 6 Q172 22 148 7 Q124 -8 100 7 Q76 22 52 7 Q28 -8 2 10 Z', 'bacon'),
    line('M10 -1 Q28 -13 52 0 Q76 14 100 0 Q124 -14 148 0 Q172 14 190 1', 'baconFat', 5),
  ] },
  egg: { up: 34, down: 14, rise: 18, shapes: [
    p('M4 0 Q6 -14 36 -10 Q66 -20 100 -14 Q140 -20 166 -10 Q196 -14 196 2 Q194 14 172 8 Q150 20 124 8 Q98 16 74 8 Q48 18 30 8 Q6 12 4 0 Z', 'egg'),
    p('M66 -10 Q68 -34 98 -34 Q128 -34 130 -10 Q98 -2 66 -10 Z', 'yolk'),
    e(86, -24, 7, 4, 'white', { transform: 'rotate(-24 86 -24)' }, true),
  ] },
  onions: { up: 18, down: 8, rise: 15, shapes: [
    p('M8 -2 Q10 -16 32 -12 Q48 -22 70 -14 Q94 -22 114 -13 Q140 -21 158 -12 Q190 -16 192 -1 Q188 10 164 5 Q144 12 120 5 Q96 12 74 5 Q48 12 34 5 Q10 9 8 -2 Z', 'onion'),
    line('M22 -4 Q44 -16 64 -3 T106 -4 T148 -5 T180 -3', 'onionLine', 4),
    line('M46 4 Q66 -8 90 3 T136 2', 'onionLine', 4),
  ] },
  jalapenos: { up: 20, down: 6, rise: 17, shapes: row(5, 32, 168).flatMap((x, i) => [
    e(x, -7 - (i % 2) * 2, 22, 12, 'lettuce'), e(x, -8 - (i % 2) * 2, 12, 5.5, 'avoFlesh', {}, true), c(x - 4, -8 - (i % 2) * 2, 1.8, 'leaf', {}, true), c(x + 4, -7 - (i % 2) * 2, 1.8, 'leaf', {}, true),
  ]) },
  avocado: { up: 20, down: 6, rise: 17, shapes: row(5, 38, 162).flatMap((x) => [
    e(x, -7, 27, 12, 'avoSkin', { transform: `rotate(-12 ${x} -7)` }), e(x - 1, -8, 20, 7.5, 'avoFlesh', { transform: `rotate(-12 ${x} -7)` }, true),
  ]) },
  peanutButter: { up: 14, down: 26, rise: 12, shapes: [p(drips([14, 26, 10, 22, 12]), 'drip'), line('M34 -5 H112 M128 -5 H140', 'dripLight', 5)] },
  sauce: { up: 14, down: 20, rise: 12, shapes: [p(drips([12, 8, 20, 10, 16, 8]), 'stew'), ...[[40, -4], [78, 0], [112, -5], [150, -2]].map(([x, y]) => c(x, y, 2.6, 'chili', {}, true))] },
  mac: { up: 36, down: 8, rise: 31, shapes: [
    p('M8 -4 Q6 -24 32 -24 Q42 -38 66 -31 Q86 -42 108 -32 Q134 -40 150 -27 Q190 -30 192 -6 Q194 8 168 4 Q148 12 124 5 Q98 12 74 5 Q48 12 32 4 Q10 8 8 -4 Z', 'cheeseLight'),
    ...[[40, -8], [72, -18], [100, -6], [130, -18], [160, -8]].map(([x, y]) => line(`M${x - 11} ${y + 3} A11 10 0 0 1 ${x + 11} ${y + 3}`, 'cheeseHole', 6)),
  ] },
  rings: { up: 26, down: 4, rise: 24, shapes: row(3, 46, 154).flatMap((x, i) => [
    e(x, -11 - (i % 2) * 2, 36, 15, 'ring'), e(x, -12 - (i % 2) * 2, 19, 6, 'cream'), e(x - 24, -14, 5, 3, 'crumb', {}, true),
  ]) },
  hash: { up: 24, down: 2, rise: 23, shapes: [
    r(14, -24, 172, 26, 11, 'nachoSpot'),
    line('M32 -14 L46 -10 M60 -17 L76 -14 M88 -8 L104 -12 M116 -17 L130 -12 M142 -8 L158 -13', 'crumb', 5),
  ] },
  lettuce: { up: 18, down: 12, rise: 14, shapes: [p('M4 -2 Q12 -18 26 -8 Q38 -20 52 -8 Q66 -20 80 -8 Q92 -20 106 -8 Q120 -20 134 -8 Q146 -20 160 -8 Q180 -20 196 -2 Q192 12 176 4 Q162 16 148 5 Q134 16 120 5 Q106 16 92 5 Q78 16 64 5 Q48 16 34 5 Q14 14 4 -2 Z', 'lettuce'), line('M28 -2 H60 M84 -2 H116 M140 -2 H168', 'leaf', 3.5)] },
  tomato: { up: 16, down: 2, rise: 15, shapes: [
    r(12, -16, 86, 18, 8, 'tomato'), r(102, -16, 86, 18, 8, 'tomato'),
    line('M26 -7 H44 M56 -7 H82 M116 -7 H138 M150 -7 H174', 'baconFat', 4),
  ] },
} satisfies Record<string, Layer>

export type LayerName = keyof typeof LAYERS
