import { describe, expect, it } from 'vitest'
import saved from '../../public/data/preferences.json'
import { BOOSTERS, IDEAS, tweakIdea } from '../data/ideas'
import { ANYTHING, parseWant, pictureFor, replySchema, requestPrompt, retryPrompt, systemPrompt, titleSoFar, toRecipe, type Kitchen, type Reply } from './cook'
import { avoidMatcher, parsePreferences } from './preferences'

const file = parsePreferences(saved)
const kitchen: Kitchen = { prefs: file.preferences, ratings: file.ratings, goals: file.goals ?? {}, avoid: avoidMatcher(file.preferences), ideas: IDEAS, boosters: BOOSTERS }

const reply = (change: Partial<Reply> = {}): Reply => ({
  title: 'Hot honey chicken rice bowl', category: 'meals', picture: 'bowl', time: '25 min', blurb: 'Crispy chicken over buttery rice.',
  ingredients: [
    { line: '8 oz boneless chicken thighs', protein: 42, carbs: 0, fat: 20 },
    { line: '1½ cups cooked rice', protein: 6, carbs: 67, fat: 1 },
    { line: '1 tbsp honey', protein: 0, carbs: 17, fat: 0 },
    { line: '1 tbsp butter', protein: 0, carbs: 0, fat: 11 },
  ],
  steps: ['Fry the chicken for 12 minutes, until it’s cooked through.', 'Stir the butter into the rice.', 'Top with the chicken and honey.'],
  boost: ['avocado', 'oil'], clean_score: 3, clean_why: 'Good protein, with butter and honey on top.',
  cleaner: [{ to: 4, says: 'Olive oil instead of butter.', swap: [{ from: '1 tbsp butter', to: '1 tbsp olive oil' }, { from: 'Stir the butter into the rice.', to: 'Stir the olive oil into the rice.' }], add: [], protein: 0, carbs: 0, fat: 3 }],
  dirtier: [{ to: 2, says: 'Bacon on top', swap: [], add: ['3 strips bacon, cooked crisp'], protein: 9, carbs: 0, fat: 10 }],
  ...change,
})
const make = (change: Partial<Reply> = {}, want = ANYTHING) => toRecipe(reply(change), want, kitchen, 'ab12', new Date(2027, 0, 4))

describe('toRecipe', () => {
  it('adds up the ingredients itself and works out the calories', () => {
    const { recipe } = make()
    expect(recipe).toMatchObject({ slug: 'cooked-hot-honey-chicken-rice-bowl-ab12', protein: 48, carbs: 84, fat: 32, kcal: 820, added: '2027-01-04', sticker: 'bowl', boost: ['avocado', 'oil'] })
  })

  it('makes a working clean-or-dirty slider', () => {
    const { recipe } = make()
    expect(tweakIdea(recipe!, 1)).toMatchObject({ score: 4, kcal: 845, missing: [], says: ['Olive oil instead of butter'] })
    expect(tweakIdea(recipe!, -1)).toMatchObject({ score: 2, protein: 57 })
  })

  it('turns down anything on the Never list, wherever it is', () => {
    const cases: Partial<Reply>[] = [
      { title: 'Mango chicken bowl' },
      { blurb: 'Great with a squeeze of lime.' },
      { ingredients: [...reply().ingredients, { line: '¼ cup dill pickles', protein: 0, carbs: 1, fat: 0 }] },
      { steps: ['Fry it all.', 'Scatter over some olives.'] },
      { clean_why: 'No fruit, but plenty of protein.' },
    ]
    for (const c of cases) {
      const { recipe, problems } = make(c)
      expect(recipe, JSON.stringify(c)).toBeNull()
      expect(problems[0]).toMatch(/Never list/)
    }
  })

  it('lets through the phrases a Never allows', () => {
    expect(make({ steps: ['Fry in olive oil until cooked through.', 'Finish with lime juice.'] }).recipe).not.toBeNull()
  })

  it('drops a notch with a Never in it, and any after it, but keeps the recipe', () => {
    const [first] = reply().cleaner
    const { recipe } = make({ cleaner: [{ ...first, add: ['½ cup diced mango'] }, { ...first, to: 5, swap: [] }] })
    expect(recipe!.clean.cleaner).toBeUndefined()
    expect(recipe!.clean.dirtier).toHaveLength(1)
  })

  it('drops notches that swap a missing line, go the wrong way or go below zero', () => {
    const [first] = reply().cleaner
    expect(make({ cleaner: [{ ...first, swap: [{ from: '2 tbsp butter', to: null }] }] }).recipe!.clean.cleaner).toBeUndefined()
    expect(make({ cleaner: [{ ...first, to: 3 }] }).recipe!.clean.cleaner).toBeUndefined()
    expect(make({ cleaner: [{ ...first, fat: -40 }] }).recipe!.clean.cleaner).toBeUndefined()
  })

  it('turns down a recipe that’s empty, tiny or enormous', () => {
    expect(make({ steps: [] }).problems).toEqual(['It has no steps.'])
    expect(make({ ingredients: reply().ingredients.slice(1, 3).map((i) => ({ ...i, carbs: 5 })) }).problems[0]).toMatch(/add up to \d+ kcal/)
    expect(make({ ingredients: reply().ingredients.map((i) => ({ ...i, fat: 90 })) }).recipe).toBeNull()
  })

  it('files it under the kind you asked for', () => {
    expect(make({}, { ...ANYTHING, kind: 'breakfast' }).recipe!.category).toBe('breakfast')
  })
})

describe('pictures', () => {
  it('borrows an idea’s drawing, colors and all', () => {
    const colored = IDEAS.find((i) => i.palette)!
    expect(pictureFor(colored.slug, kitchen)).toEqual({ sticker: colored.sticker, palette: colored.palette })
  })

  it('never offers a drawing of a Never', () => {
    expect(pictureFor('pickle', kitchen)).toBeNull()
    expect(JSON.stringify(replySchema(kitchen))).not.toContain('"pickle"')
    expect(pictureFor('pickle', { ...kitchen, avoid: null })).toEqual({ sticker: 'pickle' })
  })
})

describe('what Claude is told', () => {
  it('includes every taste, with the Never words and what’s fine', () => {
    const text = systemPrompt(kitchen)
    for (const p of file.preferences) {
      expect(text).toContain(p.label)
      if (p.detail) expect(text).toContain(p.detail)
      for (const t of [...(p.terms ?? []), ...(p.allow ?? [])]) expect(text).toContain(t)
    }
    for (const r of file.ratings) expect(text).toContain(r.title)
    expect(text).not.toMatch(/[^.\n] Words that count|\.\. Words/)
  })

  it('asks for only what was picked', () => {
    expect(requestPrompt(ANYTHING)).toBe('Write one new recipe.\nKind: your pick.')
    const text = requestPrompt({ kind: 'shakes', moods: ['spicy', 'lazy'], time: 20, lean: 'clean', words: ' leftover rice ' }, ['Mac and cheese'])
    for (const part of ['shakes', 'properly spicy', '20 minutes or less', 'clean_score of 4 or 5', '"leftover rice"', 'Mac and cheese']) expect(text).toContain(part)
  })

  it('says what was wrong when it asks again', () => {
    expect(retryPrompt('Write one.', '{"title":"X"}', ['It has no steps.'])).toMatch(/^Write one\.[\s\S]*"title":"X"[\s\S]*- It has no steps\./)
  })
})

describe('replySchema', () => {
  it('closes every object and requires every property, as the API needs', () => {
    const check = (node: unknown) => {
      if (Array.isArray(node)) return node.forEach(check)
      if (!node || typeof node !== 'object') return
      const o = node as Record<string, unknown>
      if (o.type === 'object') {
        expect(o.additionalProperties).toBe(false)
        expect(o.required).toEqual(Object.keys(o.properties as object))
      }
      Object.values(o).forEach(check)
    }
    check(replySchema(kitchen))
  })
})

describe('titleSoFar', () => {
  it('finds the title once it’s complete', () => {
    expect(titleSoFar('{"title":"Chicken ri')).toBeNull()
    expect(titleSoFar('{"title":"Chicken \\"rice\\"","cat')).toBe('Chicken "rice"')
  })
})

describe('parseWant', () => {
  it('keeps what it knows and drops the rest', () => {
    expect(parseWant({ kind: 'meals', moods: ['spicy', 'nope'], time: 25, lean: 'dirty', words: 3 })).toEqual({ kind: 'meals', moods: ['spicy'], time: null, lean: 'dirty', words: '' })
    expect(parseWant(null)).toEqual(ANYTHING)
  })
})
