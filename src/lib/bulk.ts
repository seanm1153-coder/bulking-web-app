// Calorie numbers put on weight. A small meal is set in thin, narrow type and
// a huge one in wide, heavy type. `bulk` says how far along that is, from 0
// to 1, and the CSS turns it into a font weight and width.

const SKINNY = 480 // kcal, the thinnest a number gets
export const FULL = 1450 // kcal, as fat as it goes when comparing ideas
export const FULL_STACKED = 2100 // leaves room to grow once boosters go on

export const bulk = (kcal: number, full = FULL, skinny = SKINNY): number =>
  Math.round(Math.max(0, Math.min(1, (kcal - skinny) / (full - skinny))) * 1000) / 1000
