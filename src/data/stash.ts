import type { Palette, StickerName } from '../stickers/shapes'
import type { SortFood } from './learn'

// The Cheat codes lesson: what's worth keeping in, the quick meals it makes,
// and how to fill a freezer with cooked protein. learn.test.ts checks it all
// against the Never list.

export type Place = 'freezer' | 'fridge' | 'cupboard'
export const PLACES: { id: Place; label: string }[] = [
  { id: 'freezer', label: 'Freezer' },
  { id: 'fridge', label: 'Fridge' },
  { id: 'cupboard', label: 'Cupboard' },
]

export interface StashItem {
  id: string
  name: string
  buy: string // on a shopping list
  place: Place
  sticker: StickerName
  palette?: Palette
  kcal: number // in one portion
  protein: number
}

// Rough numbers for one portion, in the comment beside each.
const ITEMS = [
  { id: 'chicken', name: 'Shredded chicken', buy: 'Chicken thighs, to cook, shred and freeze', place: 'freezer', sticker: 'drumstick', kcal: 250, protein: 35 }, // 5 oz cooked thigh
  { id: 'beef', name: 'Taco beef', buy: 'Ground beef, to brown and freeze', place: 'freezer', sticker: 'beef', kcal: 380, protein: 38 }, // 5 oz cooked 80/20
  { id: 'meatballs', name: 'Meatballs', buy: 'Meatballs, or ground beef to make them', place: 'freezer', sticker: 'meatballs', kcal: 450, protein: 30 }, // 6
  { id: 'bacon', name: 'Cooked bacon', buy: 'Bacon, to bake and freeze', place: 'freezer', sticker: 'bacon', kcal: 135, protein: 9 }, // 3 strips
  { id: 'burritos', name: 'Burritos', buy: 'Freezer burritos, or what you need to roll some', place: 'freezer', sticker: 'burrito', kcal: 870, protein: 42 }, // 1 of ours
  { id: 'bread', name: 'Sliced bread', buy: 'Sliced bread', place: 'freezer', sticker: 'loaf', kcal: 160, protein: 6 }, // 2 slices
  { id: 'tortillas', name: 'Tortillas', buy: 'Large flour tortillas', place: 'freezer', sticker: 'tortillas', kcal: 220, protein: 6 }, // 1 large
  { id: 'eggs', name: 'Eggs', buy: 'Eggs', place: 'fridge', sticker: 'egg', kcal: 180, protein: 12 }, // 2, in a little butter
  { id: 'cheese', name: 'Shredded cheddar', buy: 'Shredded cheddar', place: 'fridge', sticker: 'cheese', kcal: 115, protein: 7 }, // ¼ cup
  { id: 'milk', name: 'Whole milk', buy: 'Whole milk', place: 'fridge', sticker: 'milk', kcal: 150, protein: 8 }, // 1 cup
  { id: 'cottage', name: 'Cottage cheese', buy: 'Cottage cheese', place: 'fridge', sticker: 'dollop', kcal: 110, protein: 13 }, // ½ cup
  { id: 'rice', name: 'Microwave rice', buy: 'Microwave rice pouches', place: 'cupboard', sticker: 'riceMound', kcal: 205, protein: 4 }, // 1 cup cooked
  { id: 'pasta', name: 'Pasta', buy: 'Pasta', place: 'cupboard', sticker: 'pastaBox', kcal: 315, protein: 11 }, // 3 oz dry
  { id: 'sauce', name: 'Tomato sauce', buy: 'Jar of tomato sauce', place: 'cupboard', sticker: 'sauceJar', kcal: 70, protein: 2 }, // ½ cup
  { id: 'beans', name: 'Canned beans', buy: 'Canned black or refried beans', place: 'cupboard', sticker: 'beans', kcal: 115, protein: 8 }, // ½ cup
  { id: 'pb', name: 'Peanut butter', buy: 'Peanut butter', place: 'cupboard', sticker: 'pbJar', kcal: 190, protein: 7 }, // 2 tbsp
  { id: 'oats', name: 'Oats', buy: 'Rolled oats', place: 'cupboard', sticker: 'jar', kcal: 150, protein: 5 }, // ½ cup
  { id: 'whey', name: 'Protein powder', buy: 'Protein powder', place: 'cupboard', sticker: 'tub', kcal: 120, protein: 24 }, // 1 scoop
] as const satisfies StashItem[]

export type StashId = (typeof ITEMS)[number]['id']
export const STASH: (StashItem & { id: StashId })[] = [...ITEMS]
export const STASH_IDS: StashId[] = STASH.map((i) => i.id)

// No stove, no skill, and a shake, a sandwich and a hot breakfast out of it.
export const BASICS_STASH: StashId[] = ['bread', 'milk', 'pb', 'oats', 'whey']

export interface QuickMeal {
  id: string
  name: string
  mins: number
  uses: Partial<Record<StashId, number>> // portions of each
  how: string
}

export const QUICK_MEALS: QuickMeal[] = [
  { id: 'shake', name: 'Peanut butter oat shake', mins: 2, uses: { milk: 2, oats: 1, pb: 1, whey: 1 }, how: 'Blend two cups of milk, half a cup of oats, two spoons of peanut butter and a scoop of protein.' },
  { id: 'pb-sandwich', name: 'Peanut butter sandwich and milk', mins: 2, uses: { bread: 1, pb: 1.5, milk: 2 }, how: 'Toast the bread from frozen, spread it thick, and drink two cups of milk with it.' },
  { id: 'burrito', name: 'Freezer burrito', mins: 3, uses: { burritos: 1 }, how: 'Take the foil off, wrap it in a damp paper towel and microwave it, turning once.' },
  { id: 'oats', name: 'Peanut butter oats', mins: 4, uses: { oats: 1.5, milk: 1.5, pb: 1.5 }, how: 'Microwave the oats in milk, not water, and stir the peanut butter in while it’s hot.' },
  { id: 'chicken-bowl', name: 'Chicken burrito bowl', mins: 5, uses: { chicken: 1, rice: 1.5, beans: 1, cheese: 1.5 }, how: 'Microwave the chicken with a splash of water, then the rice and beans. Cheese on top while it’s hot.' },
  { id: 'bean-burritos', name: 'Two bean and cheese burritos', mins: 5, uses: { tortillas: 2, beans: 2, cheese: 2 }, how: 'Heat the beans with hot sauce, roll them up with the cheese, and crisp them in a dry pan.' },
  { id: 'eggs-toast', name: 'Cheesy eggs on toast', mins: 5, uses: { eggs: 1.5, bread: 1, cheese: 1 }, how: 'Scramble three eggs in butter and melt the cheese in at the end.' },
  { id: 'meatball-melt', name: 'Meatball melt', mins: 5, uses: { meatballs: 1, bread: 1, sauce: 0.5, cheese: 1 }, how: 'Microwave the meatballs in the sauce, pile them on toast, and melt the cheese over them.' },
  { id: 'beef-quesadilla', name: 'Taco beef quesadilla', mins: 6, uses: { beef: 1, tortillas: 1, cheese: 2 }, how: 'Warm the beef, fold it into the tortilla with the cheese, and toast both sides in a pan.' },
  { id: 'buffalo-quesadilla', name: 'Buffalo chicken quesadilla', mins: 6, uses: { chicken: 1, tortillas: 1, cheese: 2 }, how: 'Warm the chicken with butter and hot sauce, then fold and toast it with the cheese.' },
  { id: 'bec', name: 'Bacon, egg and cheese', mins: 6, uses: { bacon: 1, eggs: 1, cheese: 1, bread: 1 }, how: 'Fry two eggs while the bread toasts. The bacon takes 20 seconds in the microwave.' },
  { id: 'beef-rice-egg', name: 'Beef and rice with fried eggs', mins: 6, uses: { beef: 1, rice: 1.5, eggs: 1 }, how: 'Microwave the beef and rice together and put two fried eggs on top. Chili crisp, if you have it.' },
  { id: 'queso-bowl', name: 'Beef and queso bowl', mins: 6, uses: { beef: 1, rice: 1, cottage: 1, cheese: 1 }, how: 'Blend the cottage cheese and cheddar with a little chili powder, heat it gently, and pour it over the beef and rice.' },
  { id: 'breakfast-burrito', name: 'Breakfast burrito', mins: 7, uses: { eggs: 1.5, bacon: 1, cheese: 1, tortillas: 1 }, how: 'Scramble three eggs with the bacon and cheese and roll it up.' },
  { id: 'fried-rice', name: 'Bacon fried rice', mins: 8, uses: { bacon: 1, rice: 1.5, eggs: 1 }, how: 'Fry the rice hard in the bacon and some butter, push it aside, scramble the eggs in the gap, and add soy sauce.' },
  { id: 'meatball-pasta', name: 'Meatballs and pasta', mins: 12, uses: { meatballs: 1, pasta: 1, sauce: 1.5 }, how: 'Simmer the frozen meatballs in the sauce while the pasta boils.' },
  { id: 'creamy-pasta', name: 'Creamy chicken pasta', mins: 12, uses: { chicken: 1, pasta: 1, cottage: 1.5, cheese: 1 }, how: 'Blend the cottage cheese and cheddar with hot pasta water until it’s smooth, then toss it all together.' },
  { id: 'taco-pasta', name: 'Taco beef pasta', mins: 12, uses: { beef: 1, pasta: 1, sauce: 1, cheese: 1 }, how: 'Stir the beef and sauce into the drained pasta and melt the cheese over it.' },
]

// ---------- Cooked protein for the freezer ----------

export interface FreezerProtein {
  id: string
  name: string
  sticker: StickerName
  makes: string
  cook: string
  bag: string
  heat: string
  turns: string
}

export const FREEZER_PROTEINS: FreezerProtein[] = [
  {
    id: 'chicken', name: 'Shredded chicken', sticker: 'drumstick', makes: '3 lb of thighs makes about 7 meals, 35 g of protein each',
    cook: 'Put boneless thighs in a covered dish with a cup of broth or salsa and plenty of salt. Bake at 325°F for about an hour and a half, or leave them in a slow cooker all day, until they fall apart. Shred them in the juices.',
    bag: 'A packed cup (5 oz) to a bag, with a spoonful of the juices so it doesn’t dry out.',
    heat: 'Microwave from frozen with a splash of water, or tip it straight into a hot pan or a simmering sauce.',
    turns: 'A [burrito bowl](#idea-burrito-bowl), a buffalo quesadilla, creamy pasta, a topping for frozen pizza.',
  },
  {
    id: 'beef', name: 'Taco beef', sticker: 'beef', makes: '3 lb of beef makes about 6 meals, 38 g of protein each',
    cook: 'Brown ground beef and a couple of onions in your widest pan. Don’t stir for the first few minutes, so it gets some color. Then chili powder, cumin, garlic, salt and a splash of water.',
    bag: 'About a cup (5 oz) to a bag, pressed flat. Snap off a corner if you only want a bit.',
    heat: 'Two or three minutes in the microwave, or break it into a hot pan.',
    turns: 'Tacos, quesadillas, a [beef and rice bowl](#idea-beef-rice-bowl), loaded fries, eggs for breakfast.',
  },
  {
    id: 'meatballs', name: 'Meatballs', sticker: 'meatballs', makes: '3 lb of beef makes about 48, or 8 meals at 30 g or more of protein',
    cook: 'Mix ground beef with eggs, breadcrumbs, parmesan, garlic and salt. Roll them, then bake at 400°F for about 20 minutes, until they’re 160°F in the middle. One bowl, two pans, no frying.',
    bag: 'Freeze them on a tray for an hour first, then bag them. They won’t stick, so you can take out as many as you like.',
    heat: 'Drop them frozen into simmering sauce for 10 minutes, or microwave them in it.',
    turns: '[Spaghetti](#idea-spaghetti-meatballs), a meatball melt, rice with gochujang and butter.',
  },
  {
    id: 'bacon', name: 'Bacon', sticker: 'bacon', makes: 'Two packs makes about 10 servings, and the kitchen only gets greasy once',
    cook: 'Lay it out on lined sheet pans and bake at 400°F for 15 to 20 minutes. No flipping, no spitting.',
    bag: 'Layer it with parchment in one bag and pull out strips as you need them. It loses its flavor sooner than the rest, so use it within a month.',
    heat: '20 seconds in the microwave.',
    turns: 'A [bacon, egg and cheese](#idea-bacon-egg-cheese), fried rice, burgers, [mac and cheese](#idea-bacon-mac-cheese).',
  },
  {
    id: 'patties', name: 'Burger patties', sticker: 'burger', makes: '3 lb of beef makes 9, at about 26 g of protein each',
    cook: 'These go in raw. Press ground beef into thin, wide patties and don’t salt them until they hit the pan.',
    bag: 'Stack them with [two layers of freezer paper](freezemeat) between each, so they come apart.',
    heat: 'Cook from frozen in a hot pan. They take longer than fresh ones, and they’re done at [160°F](cold).',
    turns: 'A double cheeseburger on toast in about 12 minutes. [Build a better one](#build) when you have the time.',
  },
]

// ---------- Freeze it or don't ----------

export type FreezeFood = Omit<SortFood, 'kcal' | 'dense'> & { freezes: boolean; palette?: Palette }
export const FREEZE_FOODS: FreezeFood[] = [
  { id: 'chili', name: 'Chili', freezes: true, sticker: 'pot', because: 'Anything saucy freezes well. Leave some room at the top, since it swells.' },
  { id: 'sour-cream', name: 'Sour cream', freezes: false, sticker: 'dollop', because: 'It splits and goes watery. Add it after.' },
  { id: 'boiled-eggs', name: 'Hard-boiled eggs', freezes: false, sticker: 'egg', because: 'The whites turn to rubber. They keep for a week in the fridge instead.' },
  { id: 'bread', name: 'Sliced bread', freezes: true, sticker: 'loaf', because: 'Toast it straight from frozen. You’ll never throw half a loaf out again.' },
  { id: 'onions', name: 'Diced raw onions', freezes: true, sticker: 'onion', because: 'Dice six at once and cook them from frozen. They go soft, which is what you wanted.' },
  { id: 'pasta', name: 'Plain cooked pasta', freezes: false, sticker: 'noodles', because: 'It goes mushy on its own. Baked in sauce and cheese, it’s fine.' },
  { id: 'burritos', name: 'Burritos', freezes: true, sticker: 'burrito', because: 'The best thing you can put in there. Leave out the salsa and avocado.' },
  { id: 'fried-chicken', name: 'Leftover fried chicken', freezes: false, sticker: 'drumstick', because: 'The crust goes soggy. Pull the meat off and freeze that.' },
  { id: 'cottage', name: 'Cottage cheese', freezes: false, sticker: 'dollop', palette: { whip: '#FFF3C4' }, because: 'It doesn’t come back well. Blend it into a sauce the day you need it.' },
  { id: 'cheddar', name: 'Cheddar', freezes: true, sticker: 'cheese', because: 'It gets crumbly but keeps its flavor, and you were going to melt it anyway.' },
]
