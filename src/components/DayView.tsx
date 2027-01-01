import { useEffect, useState, type CSSProperties } from 'react'
import { fillDay, fitPortions, formatTime, fromClock, layoutFor, MEAL_COUNTS, SLOT_LABEL, slotTimes, swapSlot, toClock, totalsOf, type DaySlot, type Lean, type Totals } from '../data/day'
import type { Idea } from '../data/ideas'
import { formatAmount, portionLabel, PORTIONS } from '../data/portion'
import { useApp } from '../lib/app'
import { bulk } from '../lib/bulk'
import { MACROS, type Goals } from '../lib/preferences'
import { ideaHref } from '../lib/route'
import { Sticker } from '../stickers/Sticker'
import { DayBars } from './DayBars'
import { IdeaSticker } from './IdeaSticker'
import { Icon } from './Icon'
import { Kcal } from './Kcal'

const TILTS = [-5, 4, -3, 6, -4, 3]
const LEANS: { id: Lean; label: string }[] = [{ id: 'any', label: 'Any' }, { id: 'clean', label: 'Cleaner' }, { id: 'dirty', label: 'Dirtier' }]

// The last day built, the meal count and times, kept in this browser only.
const KEY = 'surplus:day'
interface Saved {
  meals: number
  wake: number
  bed: number
  lean: Lean
  slots: Pick<DaySlot, 'slug' | 'portion' | 'locked'>[]
}

function readSaved(): Partial<Saved> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return saved && typeof saved === 'object' ? (saved as Partial<Saved>) : {}
  } catch {
    return {}
  }
}

function writeSaved(saved: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(saved))
  } catch {
    // Storage blocked: the day is forgotten on reload.
  }
}

const isMinutes = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < 1440
const empty = (meals: number): DaySlot[] => layoutFor(meals).map((kind) => ({ kind, slug: null, portion: 1, locked: false }))

// The saved day, if it still fits the layout.
function restore(saved: Partial<Saved>, meals: number): DaySlot[] {
  const slots = empty(meals)
  if (!Array.isArray(saved.slots) || saved.slots.length !== slots.length) return slots
  return slots.map((s, i) => {
    const old = saved.slots![i]
    const portion = PORTIONS.find((p) => p === old?.portion)
    return typeof old?.slug === 'string' && portion ? { ...s, slug: old.slug, portion, locked: !!old.locked } : s
  })
}

// One or two things that stand out about the day against the goals.
function standouts(totals: Totals, goals: Goals): string[] {
  const off = (m: keyof Totals) => (goals[m] ? Math.round(((totals[m] - goals[m]!) / goals[m]!) * 100) : 0)
  const notes: string[] = []
  if (off('protein') <= -10) notes.push(`Protein comes out ${-off('protein')}% short. Go up a portion on a high-protein meal, or swap a snack for a shake or the protein pudding.`)
  if (off('fat') >= 15) notes.push(`Fat comes out ${off('fat')}% over. Most of these recipes get a lot of their calories from fat, even the clean ones (olive oil, avocado, nuts), so carb-heavy picks like rice, oats, pasta and shakes bring it closer.`)
  if (off('carbs') <= -15) notes.push(`Carbs come out ${-off('carbs')}% under, so there’s room for more rice, oats or bread.`)
  if (off('kcal') <= -10) notes.push(`That’s ${-off('kcal')}% short on calories. Try more meals, or bigger portions.`)
  if (off('kcal') >= 8) notes.push(`That’s ${off('kcal')}% over on calories, even with smaller portions. These recipes are big; try fewer meals.`)
  return notes.slice(0, 2)
}

const DAY_FULL = 3200 // kcal, where the day's total is at its fattest

// A sample day of meals at real times that adds up to the daily goals, to see
// what hitting them looks like. Each meal is as wide as its calories. Shuffle
// for another day; keep the meals you like first.
export function DayView() {
  const { ideas, prefs, recipes, openGoals, setPlate } = useApp()
  const { goals } = prefs
  const ready = prefs.status !== 'loading' && recipes.status !== 'loading'
  const [saved] = useState(readSaved)
  const [meals, setMeals] = useState<number>(() => MEAL_COUNTS.find((n) => n === saved.meals) ?? 4)
  const [wake, setWake] = useState(isMinutes(saved.wake) ? saved.wake : 7 * 60)
  const [bed, setBed] = useState(isMinutes(saved.bed) ? saved.bed : 23 * 60)
  const [lean, setLean] = useState<Lean>(LEANS.find((l) => l.id === saved.lean)?.id ?? 'any')
  const [slots, setSlots] = useState<DaySlot[]>(() => restore(saved, meals))
  const hasGoals = MACROS.some((m) => goals[m])

  // Fill the day once there are goals, and replace any meal that's since
  // been hidden (a Never or a thumbs down), keeping the rest as they are.
  // Checked whenever the ideas or goals arrive or change, during render
  // rather than in an effect, so there's no flash of the old day.
  // Goals compared by value: the file reloads whenever the tab regains focus.
  const goalsKey = MACROS.map((m) => goals[m] ?? 0).join(',')
  const [checked, setChecked] = useState<{ ideas: Idea[]; goalsKey: string } | null>(null)
  if (ready && hasGoals && ideas.length && (checked?.ideas !== ideas || checked.goalsKey !== goalsKey)) {
    setChecked({ ideas, goalsKey })
    const there = (slot: DaySlot) => !!slot.slug && ideas.some((i) => i.slug === slot.slug)
    if (!slots.every(there)) {
      const filled = fillDay(slots.map((slot) => (there(slot) ? { ...slot, locked: true } : { ...slot, slug: null, locked: false })), ideas, goals, lean)
      setSlots(filled.map((slot, n) => ({ ...slot, locked: there(slots[n]) && slots[n].locked })))
    } else if (checked && checked.goalsKey !== goalsKey) {
      setSlots(fitPortions(slots, ideas, goals)) // new goals: same meals, new portions
    }
  }

  useEffect(() => writeSaved({ meals, wake, bed, lean, slots: slots.map(({ slug, portion, locked }) => ({ slug, portion, locked })) }), [meals, wake, bed, lean, slots])

  const shuffle = () => setSlots(fillDay(slots, ideas, goals, lean))
  const changeMeals = (n: number) => {
    setMeals(n)
    setSlots(fillDay(empty(n), ideas, goals, lean))
  }
  const changeLean = (next: Lean) => {
    setLean(next)
    setSlots(fillDay(slots, ideas, goals, next))
  }
  const update = (index: number, change: Partial<DaySlot>) => setSlots((list) => list.map((s, i) => (i === index ? { ...s, ...change } : s)))
  const step = (index: number, by: number) => {
    const at = PORTIONS.findIndex((p) => p === slots[index].portion)
    update(index, { portion: PORTIONS[Math.min(PORTIONS.length - 1, Math.max(0, at + by))] })
  }

  const bedtime = bed <= wake ? bed + 1440 : bed // after midnight
  const times = slotTimes(layoutFor(meals), wake, bedtime)
  const totals = totalsOf(slots, ideas)
  const gapHours = meals > 1 ? Math.round(((times.at(-1)! - times[0]) / (meals - 1) / 60) * 4) / 4 : 0
  const notes = standouts(totals, goals)
  const kcalOf = slots.map((slot) => {
    const idea = ideas.find((x) => x.slug === slot.slug)
    return idea ? Math.round(idea.kcal * slot.portion) : 0
  })
  const soFar = kcalOf.map((_, i) => kcalOf.slice(0, i + 1).reduce((a, b) => a + b, 0))

  return (
    <div className="day">
      <header className="day-head">
        <div>
          <h1>Build a day</h1>
          <p className="lead">What hitting your goals could look like, meal by meal. Keep the ones you like, then shuffle the rest.</p>
        </div>
        <div className="day-setup">
          <Choice label="Meals" options={MEAL_COUNTS.map((n) => ({ id: n, label: String(n) }))} value={meals} onPick={changeMeals} />
          <Choice label="Lean" options={LEANS} value={lean} onPick={changeLean} />
          <div className="day-times">
            <label className="field">
              <span>Up at</span>
              <input type="time" value={toClock(wake)} onChange={(e) => { const m = fromClock(e.target.value); if (m !== null) setWake(m) }} />
            </label>
            <label className="field">
              <span>Bed at</span>
              <input type="time" value={toClock(bed)} onChange={(e) => { const m = fromClock(e.target.value); if (m !== null) setBed(m) }} />
            </label>
          </div>
          <button type="button" className="btn btn-ink btn-big" disabled={!hasGoals} onClick={shuffle}><Icon name="spin" />Shuffle</button>
        </div>
      </header>

      {!ready ? (
        <p className="day-wait">Loading your goals…</p>
      ) : !hasGoals ? (
        <div className="nothing day-none">
          <Sticker name="egg" tilt={-8} />
          <div>
            <h2>Set your daily goals first.</h2>
            <p>Then this builds a day of meals that adds up to them.</p>
            <button type="button" className="btn btn-ink btn-big" onClick={openGoals}>Set daily goals</button>
          </div>
        </div>
      ) : (
        <>
          <ol className="meals">
            {slots.map((s, i) => {
              const idea = ideas.find((x) => x.slug === s.slug)
              const kcal = kcalOf[i]
              return (
                <li key={i} data-ground={idea?.ground ?? 'butter'} style={{ '--kcal': Math.max(kcal, 300), '--bulk': bulk(kcal) } as CSSProperties}>
                  <p className="meal-when"><b>{formatTime(times[i])}</b> {SLOT_LABEL[s.kind]}</p>
                  {idea ? (
                    <>
                      <a className="meal-food" href={ideaHref(idea.slug)} tabIndex={-1} aria-hidden="true" data-food={idea.slug} onClick={() => setPlate(idea.slug, { portion: s.portion })}>
                        <IdeaSticker key={idea.slug} idea={idea} tilt={TILTS[i % TILTS.length]} className="slap" />
                      </a>
                      <div className="meal-text">
                        <Kcal value={kcal} />
                        <a className="meal-title" href={ideaHref(idea.slug)} onClick={() => setPlate(idea.slug, { portion: s.portion })}>{idea.title}</a>
                        <p>{Math.round(idea.protein * s.portion)} g protein</p>
                        {goals.kcal && <p>{Math.round((soFar[i] / goals.kcal) * 100)}% of the day so far</p>}
                      </div>
                      <div className="meal-btns">
                        <div className="stepper" role="group" aria-label={`Portion of ${idea.title}`}>
                          <button type="button" aria-label="Smaller portion" disabled={s.portion === PORTIONS[0]} onClick={() => step(i, -1)}><Icon name="minus" /></button>
                          <span>{portionLabel(s.portion)}</span>
                          <button type="button" aria-label="Bigger portion" disabled={s.portion === PORTIONS.at(-1)} onClick={() => step(i, 1)}><Icon name="plus" /></button>
                        </div>
                        <button type="button" className="chip" aria-label={`Swap ${idea.title} for something else`} onClick={() => setSlots(swapSlot(slots, i, ideas, goals, lean))}>Swap</button>
                        <button type="button" className="chip" aria-pressed={s.locked} aria-label={`Keep ${idea.title} when shuffling`} onClick={() => update(i, { locked: !s.locked })}>{s.locked ? 'Kept' : 'Keep'}</button>
                      </div>
                    </>
                  ) : (
                    <p>Nothing fits here.</p>
                  )}
                </li>
              )
            })}
          </ol>

          <section className="day-sum" aria-labelledby="day-sum-h">
            <div>
              <h2 id="day-sum-h">The whole day</h2>
              <Kcal value={totals.kcal} full={DAY_FULL} skinny={1200} />
              <p>
                {meals} meals from {formatTime(times[0])} to {formatTime(times.at(-1)!)}{gapHours > 0 && `, about every ${formatAmount(gapHours)} hours`}.
                {goals.kcal && <> To hit your goal, each one has to average about <b>{(Math.round(goals.kcal / meals / 10) * 10).toLocaleString()} kcal</b>{goals.protein && <> and <b>{Math.round(goals.protein / meals)} g protein</b></>}.</>}
              </p>
            </div>
            <div>
              <DayBars totals={totals} title="Of your goals" amounts />
              {notes.map((note) => <p key={note} className="day-note">{note}</p>)}
              <p className="fine">Calories and macros are rough estimates.</p>
            </div>
          </section>
        </>
      )}
    </div>
  )
}

function Choice<T extends string | number>({ label, options, value, onPick }: { label: string; options: { id: T; label: string }[]; value: T; onPick: (id: T) => void }) {
  return (
    <fieldset className="field">
      <legend>{label}</legend>
      <div className="choices">
        {options.map((o) => <button key={o.id} type="button" className="chip" aria-pressed={value === o.id} onClick={() => onPick(o.id)}>{o.label}</button>)}
      </div>
    </fieldset>
  )
}
