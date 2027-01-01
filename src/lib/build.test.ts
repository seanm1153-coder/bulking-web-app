import { describe, expect, it } from 'vitest'
import saved from '../../public/data/preferences.json'
import { BUILD_KINDS, BUILDS, BUN, EACH, partText, type BuildKind, type Part } from '../data/build'
import { ideaText } from '../data/ideas'
import { LAYERS } from '../stickers/layers'
import { cleanScore, lighten, mix, nameOf, nextKey, parseBuilds, storeBuilds, tally, toRecipe, totals, type Thing } from './build'
import { avoidMatcher, parsePreferences } from './preferences'
import { parseRecipe } from './recipes'
import { slotFor, stackUp } from './stack'

const avoid = avoidMatcher(parsePreferences(saved).preferences)
const every = [...BUILD_KINDS.flatMap((k) => BUILDS[k].parts.map((p) => [`${k}: ${p.name}`, p] as const)), ['burger: bun', BUN] as const]
const of = (...ids: string[]): Thing[] => ids.map((id, key) => ({ key, id }))

describe('what you can build with', () => {
  it.each(every)('%s follows the Never list', (_, part) => {
    expect(avoid?.(partText(part)) ?? null).toBeNull()
  })

  it.each(every)('%s has numbers that add up', (_, p: Part) => {
    const sum = 4 * p.protein + 4 * p.carbs + 9 * p.fat
    expect(Math.abs(sum - p.kcal)).toBeLessThanOrEqual(Math.max(12, p.kcal * 0.12))
  })

  it('has a drawing for everything, and no two with the same id', () => {
    for (const kind of BUILD_KINDS) {
      const { parts } = BUILDS[kind]
      expect(new Set(parts.map((p) => p.id)).size).toBe(parts.length)
      for (const p of parts) expect(kind === 'burger' ? p.layer && LAYERS[p.layer] : p.sticker).toBeTruthy()
    }
  })
})

describe('totals', () => {
  it('counts every one of a thing', () => {
    expect(totals('shake', of('milk', 'milk', 'pb'))).toEqual({ kcal: 490, protein: 23, carbs: 31, fat: 32 })
  })
  it('counts the bun, once', () => {
    expect(totals('burger', of('beef')).kcal).toBe(BUN.kcal + 230)
    expect(tally('burger', of('beef', 'beef')).map((t) => t.n)).toEqual([1, 2])
  })
  it('gives new things a key of their own', () => {
    expect(nextKey([])).toBe(0)
    expect(nextKey([{ key: 7, id: 'milk' }, { key: 2, id: 'pb' }])).toBe(8)
  })
})

describe('parseBuilds', () => {
  it('brings back what was stored, in order', () => {
    const builds = parseBuilds(storeBuilds({ shake: of('milk', 'pb', 'milk'), burger: [{ key: 9, id: 'beef' }], bowl: [] }))
    expect(builds).toEqual({ shake: of('milk', 'pb', 'milk'), burger: of('beef'), bowl: [] })
  })
  it('copes with anything else', () => {
    expect(parseBuilds(null)).toEqual({ shake: [], burger: [], bowl: [] })
    expect(parseBuilds({ shake: ['milk', 'a shoe', 4], burger: 'beef', bowl: Array(99).fill('rice') })).toEqual({ shake: of('milk'), burger: [], bowl: of(...Array<string>(16).fill('rice')) })
  })
})

describe('names', () => {
  const named: [BuildKind, string[], string][] = [
    ['shake', [], 'Build a shake'],
    ['shake', ['milk'], 'Glass of milk'],
    ['shake', ['ice', 'ice'], 'Cup of ice'],
    ['shake', ['milk', 'pb', 'chocolate-ice-cream'], 'Chocolate peanut butter shake'],
    ['shake', ['milk', 'milk', 'pb', 'pb', 'chocolate-ice-cream', 'chocolate-whey', 'oats'], 'Chocolate peanut butter brick'],
    ['shake', ['coffee', 'hazelnut'], 'Mocha hazelnut sipper'],
    ['shake', ['milk', 'vanilla-whey', 'honey', 'oats'], 'Vanilla honey shake'],
    ['burger', [], 'Build a burger'],
    ['burger', ['beef', 'cheddar', 'beef', 'cheddar', 'bacon'], 'Double bacon cheeseburger'],
    ['burger', ['beef', 'beef', 'beef', 'jalapenos', 'pb', 'bacon'], 'Triple spicy peanut butter burger'],
    ['burger', ['chicken', 'avocado'], 'Avocado chicken burger'],
    ['burger', ['egg', 'bacon'], 'Bacon egg sandwich'],
    ['burger', ['lettuce'], 'Salad sandwich'],
    ['bowl', ['rice', 'chicken', 'jalapenos'], 'Spicy chicken rice bowl'],
    ['bowl', ['rice', 'rice', 'steak', 'chicken', 'queso', 'avocado', 'chips', 'cheddar'], 'Cheesy steak and chicken rice mountain'],
    ['bowl', ['oil'], 'Odds and ends bowl'],
  ]
  it.each(named)('%s of %j', (kind, ids, name) => {
    expect(nameOf(kind, of(...ids))).toBe(name)
  })
})

describe('mix', () => {
  it('leans toward the stronger color', () => {
    expect(mix(of('milk'))).toBe('#fff9ec')
    expect(mix(of('ice'))).toBeNull()
    const brown = mix(of('milk', 'chocolate'))!
    expect(parseInt(brown.slice(1, 3), 16)).toBeLessThan(0xa8)
    expect(mix(of('milk', 'chocolate'), (p) => !!p.pours)).toBe('#fff9ec')
  })
  it('lightens', () => {
    expect(lighten('#000000', 0.5)).toBe('#808080')
    expect(lighten('#ffffff', 0.5)).toBe('#ffffff')
  })
})

describe('toRecipe', () => {
  // As full as they go, and each thing alone and as many as you can have.
  const builds: [BuildKind, Thing[]][] = BUILD_KINDS.flatMap((kind) => {
    const ids = BUILDS[kind].parts.map((p) => p.id)
    const most = BUILDS[kind].most
    return [ids.slice(0, most), ids.slice(-most), ...ids.map((id) => [id]), ...ids.map((id) => Array<string>(EACH).fill(id))].map((some): [BuildKind, Thing[]] => [kind, of(...some)])
  })

  it('makes a recipe that saves and loads, and follows the Never list', () => {
    for (const [kind, things] of builds) {
      const recipe = toRecipe(kind, things, 'ab12', '2026-12-31')
      expect(parseRecipe(JSON.parse(JSON.stringify(recipe)))).toEqual(recipe)
      expect(recipe.slug).toMatch(/^built-[a-z0-9-]+-ab12$/)
      expect(avoid?.(ideaText(recipe)) ?? null).toBeNull()
    }
  })

  it('drops anything from a saved build that is no longer on the shelf', () => {
    const recipe = toRecipe('burger', of('beef', 'cheddar'), 'ab12', '')
    expect(parseRecipe({ ...recipe, built: { kind: 'burger', things: ['beef', 'a shoe', 'cheddar'] } })?.built).toEqual({ kind: 'burger', things: ['beef', 'cheddar'] })
    expect(parseRecipe({ ...recipe, built: { kind: 'boat', things: ['beef'] } })?.built).toBeUndefined()
  })

  it('writes amounts the way a recipe would', () => {
    const { ingredients } = toRecipe('burger', of('beef', 'beef', 'cheddar', 'cheddar', 'chicken', 'chicken', 'rings', 'rings', 'middle', 'middle', 'avocado', 'avocado', 'egg', 'egg', 'hash', 'hash'), 'x', '')
    expect(ingredients).toEqual([
      '1 brioche bun', '2 quarter-pound 80/20 beef patties', '2 slices cheddar (2 oz)', '2 crispy chicken fillets', '4 oz crispy onion rings', '2 extra slices of bun', '1 avocado', '2 eggs, fried in butter', '2 hash brown patties',
    ])
    expect(toRecipe('shake', of('cookies', 'cookies', 'chocolate-whey', 'chocolate-whey', 'cream', 'cream'), 'x', '').ingredients).toEqual(['6 chocolate sandwich cookies', '2 scoops chocolate whey', '½ cup heavy cream'])
  })

  it('stacks a burger in the order it was built', () => {
    expect(toRecipe('burger', of('sauce', 'beef', 'cheddar', 'beef'), 'x', '').steps).toContain('Stack it from the bottom: burger sauce, beef, cheddar, beef.')
  })

  it('scores clean and dirty builds apart', () => {
    expect(cleanScore('shake', of('milk', 'oats', 'avocado', 'yogurt'))).toBeGreaterThanOrEqual(4)
    expect(cleanScore('shake', of('chocolate-ice-cream', 'cookies', 'hazelnut'))).toBe(1)
  })
})

describe('a burger stack', () => {
  const layers = [{ key: 0, rise: 20 }, { key: 1, rise: 10 }, { key: 2, rise: 30 }]
  const at = (...args: Parameters<typeof stackUp>) => stackUp(...args).placed.map((p) => p.at)

  it('rests each layer on the one below', () => {
    expect(at(layers, 5, null, null)).toEqual([5, 25, 35])
    expect(stackUp(layers, 5, null, null).top).toBe(65)
  })
  it('opens a gap where something would go', () => {
    expect(at(layers, 5, null, { at: 1, rise: 7 })).toEqual([5, 32, 42])
    expect(stackUp(layers, 5, null, { at: 3, rise: 7 }).top).toBe(72)
  })
  it('closes up behind a layer that was lifted out', () => {
    expect(at(layers, 5, 1, null)).toEqual([5, 25, 25])
    expect(at(layers, 5, 1, { at: 1, rise: 7 })).toEqual([5, 25, 32])
  })
  it('finds the gap nearest a point', () => {
    const rises = layers.map((l) => l.rise)
    expect([-50, 14, 16, 29, 31, 49, 51, 900].map((up) => slotFor(rises, 5, up))).toEqual([0, 0, 1, 1, 2, 2, 3, 3])
  })
})
