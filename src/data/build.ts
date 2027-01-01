import type { LayerName } from '../stickers/layers'
import type { Palette, StickerName } from '../stickers/shapes'
import type { CleanScore, Ground } from './ideas'

// What you can build with on the Build screen. Numbers are rough estimates for
// the amount in `line`, like everywhere else. Everything here follows the
// Never list in preferences.json (build.test.ts checks), and the site hides
// anything a newer Never covers.

export type BuildKind = 'shake' | 'burger' | 'bowl'

export interface Part {
  id: string
  name: string
  line: string // how much one of it is, as a recipe line
  kcal: number
  protein: number
  carbs: number
  fat: number
  clean: CleanScore
  sticker?: StickerName
  palette?: Palette
  layer?: LayerName // burgers are stacked from layers instead
  pours?: number // a liquid, and how many cups of it
  tint?: [color: string, strength: number] // what it does to a shake's color
  cook?: string // a step, if it needs any work first
  short?: string // what the steps call it, if not its name
}

export interface Build {
  kind: BuildKind
  label: string
  ground: Ground
  sticker: StickerName
  finish: string // the button that finishes it
  most: number // things in all
  invite: string
  parts: Part[]
}

export const EACH = 4 // of any one thing

const SHAKE: Part[] = [
  { id: 'milk', name: 'Whole milk', line: '1 cup whole milk', kcal: 150, protein: 8, carbs: 12, fat: 8, clean: 4, sticker: 'milk', pours: 1, tint: ['#FFF9EC', 0.6] },
  { id: 'chocolate-milk', name: 'Chocolate milk', line: '1 cup whole chocolate milk', kcal: 210, protein: 8, carbs: 26, fat: 8, clean: 2, sticker: 'milk', palette: { milkBlue: '#7A4128', cream: '#E9C9A6' }, pours: 1, tint: ['#A36B45', 2] },
  { id: 'cream', name: 'Heavy cream', line: '¼ cup heavy cream', kcal: 200, protein: 2, carbs: 2, fat: 22, clean: 3, sticker: 'milk', palette: { milkBlue: '#FF6FA0' }, pours: 0.35, tint: ['#FFF3DC', 0.5] },
  { id: 'coffee', name: 'Cold brew', line: '1 cup cold brew coffee', kcal: 5, protein: 0, carbs: 0, fat: 0, clean: 5, sticker: 'coffee', pours: 1, tint: ['#5B3A26', 2] },
  { id: 'pb', name: 'Peanut butter', line: '2 tbsp peanut butter', kcal: 190, protein: 7, carbs: 7, fat: 16, clean: 4, sticker: 'pbJar', tint: ['#C08A4E', 2] },
  { id: 'chocolate-whey', name: 'Chocolate whey', line: '1 scoop chocolate whey', kcal: 120, protein: 24, carbs: 4, fat: 1, clean: 4, sticker: 'tub', palette: { tub: '#7A4128' }, tint: ['#8A5634', 2] },
  { id: 'vanilla-whey', name: 'Vanilla whey', line: '1 scoop vanilla whey', kcal: 120, protein: 25, carbs: 3, fat: 1, clean: 4, sticker: 'tub', tint: ['#F7E3B5', 1] },
  { id: 'oats', name: 'Oats', line: '½ cup rolled oats', kcal: 150, protein: 5, carbs: 27, fat: 3, clean: 5, sticker: 'jar', tint: ['#E2C79A', 1] },
  { id: 'chocolate-ice-cream', name: 'Chocolate ice cream', line: '½ cup chocolate ice cream', kcal: 150, protein: 3, carbs: 19, fat: 7, clean: 1, sticker: 'iceCream', palette: { vanilla: '#A8693F' }, tint: ['#8A5634', 2] },
  { id: 'vanilla-ice-cream', name: 'Vanilla ice cream', line: '½ cup vanilla ice cream', kcal: 140, protein: 2, carbs: 16, fat: 7, clean: 1, sticker: 'iceCream', palette: { choc: '#FFF3D6' }, tint: ['#FFF0CC', 1] },
  { id: 'cookies', name: 'Cookies', line: '3 chocolate sandwich cookies', kcal: 160, protein: 1, carbs: 25, fat: 7, clean: 1, sticker: 'cookie', tint: ['#5A4038', 1] },
  { id: 'hazelnut', name: 'Hazelnut spread', line: '2 tbsp chocolate hazelnut spread', kcal: 200, protein: 2, carbs: 23, fat: 12, clean: 1, sticker: 'pbJar', palette: { pb: '#6B3A20', lid: '#FFFFFF', peanut: '#8A3B12' }, tint: ['#7A4A2C', 2] },
  { id: 'chocolate', name: 'Dark chocolate', line: '1 oz dark chocolate', kcal: 170, protein: 2, carbs: 13, fat: 12, clean: 3, sticker: 'chocolate', tint: ['#5E3420', 2] },
  { id: 'yogurt', name: 'Greek yogurt', line: '½ cup whole-milk Greek yogurt', kcal: 110, protein: 10, carbs: 5, fat: 6, clean: 5, sticker: 'dollop', tint: ['#FFFFFF', 1] },
  { id: 'honey', name: 'Honey', line: '1 tbsp honey', kcal: 64, protein: 0, carbs: 17, fat: 0, clean: 3, sticker: 'pbJar', palette: { pb: '#F2B02E', lid: '#FFD447', peanut: '#FF8A3D' }, tint: ['#F2B94A', 1] },
  { id: 'avocado', name: 'Avocado', line: '½ avocado', kcal: 120, protein: 2, carbs: 6, fat: 11, clean: 5, sticker: 'avocado', tint: ['#B9D98A', 2] },
  { id: 'oil', name: 'Olive oil', line: '1 tbsp olive oil', kcal: 120, protein: 0, carbs: 0, fat: 14, clean: 4, sticker: 'oil', pours: 0.15, tint: ['#E8DF9A', 0.4] },
  { id: 'ice', name: 'Ice', line: '1 cup ice', kcal: 0, protein: 0, carbs: 0, fat: 0, clean: 5, sticker: 'ice' },
]

const BURGER: Part[] = [
  { id: 'beef', name: 'Beef patty', line: '1 quarter-pound 80/20 beef patty', kcal: 230, protein: 20, carbs: 0, fat: 17, clean: 3, layer: 'patty', short: 'beef', cook: 'Season the beef well and cook it in a very hot pan, about 3 minutes a side.' },
  { id: 'chicken', name: 'Crispy chicken', line: '1 crispy chicken fillet', kcal: 330, protein: 25, carbs: 20, fat: 17, clean: 2, layer: 'chicken', cook: 'Bake or fry the chicken until it’s crisp and 165°F inside.' },
  { id: 'cheddar', name: 'Cheddar', line: '1 slice cheddar (1 oz)', kcal: 115, protein: 7, carbs: 1, fat: 9, clean: 3, layer: 'cheddar' },
  { id: 'bacon', name: 'Bacon', line: '2 strips bacon', kcal: 90, protein: 6, carbs: 0, fat: 7, clean: 2, layer: 'bacon', cook: 'Start the bacon in a cold pan and cook over medium until crisp.' },
  { id: 'egg', name: 'Fried egg', line: '1 egg, fried in butter', kcal: 90, protein: 6, carbs: 0, fat: 7, clean: 4, layer: 'egg', cook: 'Fry the egg in a little butter and keep the yolk soft.' },
  { id: 'onions', name: 'Grilled onions', line: '¼ cup onions, browned in butter', kcal: 50, protein: 1, carbs: 5, fat: 3, clean: 4, layer: 'onions', cook: 'Brown the onions in butter over medium-low, about 15 minutes.' },
  { id: 'jalapenos', name: 'Jalapeños', line: '1 tbsp sliced jalapeños', kcal: 5, protein: 0, carbs: 1, fat: 0, clean: 5, layer: 'jalapenos' },
  { id: 'pb', name: 'Peanut butter', line: '1 tbsp peanut butter', kcal: 95, protein: 4, carbs: 4, fat: 8, clean: 4, layer: 'peanutButter' },
  { id: 'mac', name: 'Mac and cheese', line: '½ cup mac and cheese', kcal: 200, protein: 8, carbs: 22, fat: 9, clean: 1, layer: 'mac', cook: 'Make the mac and cheese and let it cool a little so it holds its shape.' },
  { id: 'rings', name: 'Onion rings', line: '2 oz crispy onion rings', kcal: 170, protein: 2, carbs: 20, fat: 9, clean: 1, layer: 'rings', cook: 'Bake or air fry the onion rings until crisp.' },
  { id: 'hash', name: 'Hash brown', line: '1 hash brown patty', kcal: 140, protein: 1, carbs: 15, fat: 8, clean: 2, layer: 'hash', cook: 'Bake or air fry the hash brown until deep golden.' },
  { id: 'avocado', name: 'Avocado', line: '½ avocado', kcal: 120, protein: 2, carbs: 6, fat: 11, clean: 5, layer: 'avocado' },
  { id: 'sauce', name: 'Burger sauce', line: '2 tbsp burger sauce', kcal: 140, protein: 0, carbs: 4, fat: 14, clean: 2, layer: 'sauce' },
  { id: 'lettuce', name: 'Lettuce', line: '2 lettuce leaves', kcal: 5, protein: 0, carbs: 1, fat: 0, clean: 5, layer: 'lettuce' },
  { id: 'tomato', name: 'Tomato', line: '2 slices tomato', kcal: 10, protein: 0, carbs: 2, fat: 0, clean: 5, layer: 'tomato' },
  { id: 'middle', name: 'Middle bun', line: '1 extra slice of bun', kcal: 120, protein: 4, carbs: 21, fat: 2, clean: 2, layer: 'middleBun', short: 'more bun' },
]

// Every burger has one, so it isn't on the shelf.
export const BUN: Part = { id: 'bun', name: 'Brioche bun', line: '1 brioche bun', kcal: 250, protein: 8, carbs: 42, fat: 6, clean: 2, layer: 'bottomBun' }

const BOWL: Part[] = [
  { id: 'rice', name: 'Rice', line: '1 cup cooked white rice', kcal: 205, protein: 4, carbs: 45, fat: 0, clean: 4, sticker: 'riceMound', cook: 'Cook the rice, and salt it.' },
  { id: 'chicken', name: 'Chicken', line: '5 oz chicken thigh, cooked', kcal: 250, protein: 34, carbs: 0, fat: 12, clean: 5, sticker: 'drumstick', cook: 'Season the chicken, cook it in a hot pan until it’s 165°F inside, then slice.' },
  { id: 'steak', name: 'Steak', line: '5 oz sirloin steak, cooked', kcal: 290, protein: 36, carbs: 0, fat: 16, clean: 4, sticker: 'steak', cook: 'Sear the steak hot and fast, rest it 5 minutes, then slice.' },
  { id: 'beef', name: 'Taco beef', line: '4 oz taco-seasoned ground beef', kcal: 280, protein: 20, carbs: 2, fat: 21, clean: 3, sticker: 'beef', cook: 'Brown the beef with taco seasoning and a splash of water.' },
  { id: 'cheddar', name: 'Cheddar', line: '¼ cup shredded cheddar', kcal: 115, protein: 7, carbs: 1, fat: 9, clean: 3, sticker: 'cheese' },
  { id: 'queso', name: 'Cottage cheese queso', line: '½ cup blended cottage cheese queso', kcal: 110, protein: 13, carbs: 5, fat: 4, clean: 4, sticker: 'dollop', palette: { whip: '#FFC04A' }, short: 'queso', cook: 'Blend the cottage cheese with a little cheddar and hot sauce, then warm it gently.' },
  { id: 'avocado', name: 'Avocado', line: '½ avocado', kcal: 120, protein: 2, carbs: 6, fat: 11, clean: 5, sticker: 'avocado' },
  { id: 'egg', name: 'Fried egg', line: '1 egg, fried in butter', kcal: 90, protein: 6, carbs: 0, fat: 7, clean: 4, sticker: 'egg', cook: 'Fry the egg in a little butter and keep the yolk soft.' },
  { id: 'bacon', name: 'Bacon', line: '2 strips bacon', kcal: 90, protein: 6, carbs: 0, fat: 7, clean: 2, sticker: 'bacon', cook: 'Start the bacon in a cold pan and cook over medium until crisp.' },
  { id: 'beans', name: 'Black beans', line: '½ cup black beans', kcal: 115, protein: 8, carbs: 20, fat: 1, clean: 5, sticker: 'beans', cook: 'Warm the beans with a pinch of cumin and salt.' },
  { id: 'corn', name: 'Buttered corn', line: '½ cup buttered corn', kcal: 100, protein: 2, carbs: 16, fat: 4, clean: 4, sticker: 'corn' },
  { id: 'onions', name: 'Grilled onions', line: '¼ cup onions, browned in butter', kcal: 50, protein: 1, carbs: 5, fat: 3, clean: 4, sticker: 'onion', cook: 'Brown the onions in butter over medium-low, about 15 minutes.' },
  { id: 'jalapenos', name: 'Jalapeños', line: '1 tbsp sliced jalapeños', kcal: 5, protein: 0, carbs: 1, fat: 0, clean: 5, sticker: 'chili', palette: { chili: '#4FAE4A' } },
  { id: 'salsa', name: 'Salsa', line: '¼ cup salsa', kcal: 20, protein: 1, carbs: 4, fat: 0, clean: 5, sticker: 'tomato' },
  { id: 'peanut-sauce', name: 'Peanut sauce', line: '2 tbsp peanut sauce', kcal: 140, protein: 4, carbs: 6, fat: 11, clean: 3, sticker: 'pbJar' },
  { id: 'yogurt', name: 'Greek yogurt', line: '¼ cup whole-milk Greek yogurt', kcal: 55, protein: 5, carbs: 2, fat: 3, clean: 5, sticker: 'dollop' },
  { id: 'chips', name: 'Tortilla chips', line: '1 oz tortilla chips', kcal: 140, protein: 2, carbs: 19, fat: 7, clean: 2, sticker: 'nacho' },
  { id: 'oil', name: 'Olive oil', line: '1 tbsp olive oil', kcal: 120, protein: 0, carbs: 0, fat: 14, clean: 4, sticker: 'oil' },
]

export const BUILDS: Record<BuildKind, Build> = {
  shake: { kind: 'shake', label: 'Shake', ground: 'pink', sticker: 'shake', finish: 'Blend', most: 16, invite: 'Drag things into the blender. Milk pours, the rest floats.', parts: SHAKE },
  burger: { kind: 'burger', label: 'Burger', ground: 'tomato', sticker: 'burger', finish: 'Serve', most: 16, invite: 'Drag layers in wherever you want them. Go tall.', parts: BURGER },
  bowl: { kind: 'bowl', label: 'Bowl', ground: 'mint', sticker: 'bowl', finish: 'Serve', most: 16, invite: 'Drag things in and heap it up. Nothing falls out.', parts: BOWL },
}

export const BUILD_KINDS: BuildKind[] = ['shake', 'burger', 'bowl']

export const partText = (p: Part) => [p.name, p.line, p.cook ?? '', p.short ?? ''].join('\n')
