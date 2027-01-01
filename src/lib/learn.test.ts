import { describe, expect, it } from 'vitest'
import { LESSONS } from '../data/learn'
import { amountFor, gainText, goalsFrom, NEW, nextUp, NOBODY, parseLearned, parseRich, switchUnits, VERDICTS, WEIGH_INS, workOut, type Body } from './learn'

const body = (change: Partial<Body> = {}): Body => ({ ...NOBODY, weight: '170', feet: '5', inches: '10', age: '28', formula: 'male', ...change })
const numbers = (change: Partial<Body> = {}) => {
  const w = workOut(body(change))
  if (!('numbers' in w)) throw new Error(`no numbers: ${w.missing}`)
  return w.numbers
}

describe('parseRich', () => {
  it('splits out bold and links', () => {
    expect(parseRich('Eat **more** of [this](#day).')).toEqual([{ text: 'Eat ' }, { text: 'more', bold: true }, { text: ' of ' }, { text: 'this', to: '#day' }, { text: '.' }])
    expect(parseRich('Plain')).toEqual([{ text: 'Plain' }])
  })
})

describe('workOut', () => {
  it('follows the formula', () => {
    // 77.1 kg, 177.8 cm, 28: 771 + 1111 - 140 + 5 = 1747 resting, times 1.6.
    const n = numbers()
    expect(n.maintenance).toBe(2800)
    expect(n.surplus).toBe(400)
    expect(n.kcal).toBe(3200)
    expect(n.protein).toBe(140)
    expect(n.proteinRange).toEqual([125, 170])
  })

  it('gives macros that add up to the calories', () => {
    for (const weight of ['110', '170', '260']) {
      for (const active of ['sitting', 'very'] as const) {
        const { kcal, protein, carbs, fat } = goalsFrom(numbers({ weight, active }))
        expect(Math.abs(4 * protein! + 4 * carbs! + 9 * fat! - kcal!)).toBeLessThan(60)
      }
    }
  })

  it('asks less of people who have lifted for years, and never more than 500 extra', () => {
    expect(numbers({ lifted: 'years' }).surplus).toBeLessThan(numbers({ lifted: 'some' }).surplus)
    expect(numbers({ lifted: 'some' }).surplus).toBeLessThan(numbers({ lifted: 'new' }).surplus)
    expect(numbers({ weight: '300', active: 'very' }).surplus).toBe(500)
  })

  it('sets protein from a lower weight when someone is heavy for their height', () => {
    const n = numbers({ weight: '290', feet: '5', inches: '8' })
    expect(n.protein).toBe(160)
    expect(n.proteinRange).toEqual([145, 195])
    expect(numbers({ weight: '200' }).protein).toBe(165) // under a BMI of 30, so all of it counts
  })

  it('says why when it can’t', () => {
    expect(workOut(NOBODY)).toEqual({ missing: 'blank' })
    expect(workOut(body({ age: '16' }))).toEqual({ missing: 'young' })
    expect(workOut(body({ weight: '17' }))).toEqual({ missing: 'range' })
    expect(workOut(body({ age: '2' }))).toEqual({ missing: 'range' })
    expect(workOut(body({ weight: 'lots' }))).toEqual({ missing: 'blank' })
    expect(workOut(body({ formula: '' }))).toEqual({ missing: 'blank' })
  })

  it('takes a height with no inches', () => {
    expect(numbers({ feet: '6', inches: '' }).maintenance).toBeGreaterThan(numbers().maintenance)
  })
})

describe('units', () => {
  it('switches there and back', () => {
    const metric = switchUnits(body(), 'metric')
    expect(metric).toMatchObject({ units: 'metric', weight: '77.1', cm: '178' })
    expect(switchUnits(metric, 'us')).toMatchObject({ weight: '170', feet: '5', inches: '10' })
    for (let lb = 90; lb <= 400; lb += 0.5) {
      const there = switchUnits({ ...body(), weight: String(lb) }, 'metric')
      expect(switchUnits(there, 'us').weight).toBe(String(lb))
    }
    expect(switchUnits(NOBODY, 'metric')).toMatchObject({ weight: '', cm: '' })
  })

  it('writes a weekly gain', () => {
    expect(gainText(numbers().gainKg, 'us')).toBe('0.6 to 0.8 lb')
    expect(gainText(numbers().gainKg, 'metric')).toBe('0.3 to 0.4 kg')
    expect(gainText(numbers().gainKg, 'us', 12)).toBe('7 to 10 lb')
  })
})

describe('the scale', () => {
  it('adds food when you’re not gaining, and takes it off when it’s too fast', () => {
    for (const lifts of ['up', 'stuck'] as const) {
      expect(VERDICTS.down[lifts].kcal).toBeGreaterThan(VERDICTS.flat[lifts].kcal)
      expect(VERDICTS.flat[lifts].kcal).toBeGreaterThan(0)
      expect(VERDICTS.right[lifts].kcal).toBe(0)
      expect(VERDICTS.fast[lifts].kcal).toBeLessThan(0)
    }
  })

  it('draws weeks that rise steadily under days that don’t', () => {
    WEIGH_INS.slice(1).forEach((w, i) => expect(w.average).toBeGreaterThan(WEIGH_INS[i].average))
    const days = WEIGH_INS.flatMap((w) => w.days)
    expect(days.filter((d, i) => i > 0 && d < days[i - 1]).length).toBeGreaterThan(15)
  })
})

describe('amountFor', () => {
  it('rounds to something you could measure', () => {
    expect(amountFor(40, { each: 8.8, step: 0.5 })).toBe(4.5)
    expect(amountFor(40, { each: 6.3, step: 1 })).toBe(6)
    expect(amountFor(1, { each: 25, step: 0.25 })).toBe(0.25)
  })
})

describe('what’s remembered', () => {
  it('survives garbage', () => {
    for (const bad of [null, 'x', 4, [], { read: 'all', traps: [1], body: 'me', stash: 'milk' }]) expect(parseLearned(bad)).toEqual(NEW)
  })

  it('keeps what it knows and drops the rest', () => {
    const l = parseLearned({ read: ['food', 'juggling', 'surplus'], traps: ['guessing', 'nope'], body: { units: 'metric', weight: '80', active: 'very', age: 30 } })
    expect(l.read).toEqual(['surplus', 'food'])
    expect(l.traps).toEqual(['guessing'])
    expect(l.stash).toEqual([]) // saved before there was a kitchen
    expect(parseLearned({ stash: ['milk', 'gold', 'bread'] }).stash).toEqual(['bread', 'milk'])
    expect(l.body).toMatchObject({ units: 'metric', weight: '80', active: 'very', age: '' })
  })

  it('knows what’s next', () => {
    expect(nextUp([])?.id).toBe('surplus')
    expect(nextUp(['surplus', 'food'])?.id).toBe('numbers')
    expect(nextUp(LESSONS.map((l) => l.id))).toBeNull()
  })
})
