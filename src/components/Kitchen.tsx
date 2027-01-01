import { useMemo, useRef, useState } from 'react'
import { BASICS_STASH, PLACES, QUICK_MEALS, STASH, type Place, type StashId, type StashItem } from '../data/stash'
import { useApp } from '../lib/app'
import { getNext, mealsFrom, needs } from '../lib/stash'
import { useCarry } from '../lib/useCarry'
import { calm } from '../lib/useRoute'
import { Sticker } from '../stickers/Sticker'
import { Carried } from './Carry'
import { Icon } from './Icon'
import { Kcal } from './Kcal'

type Item = StashItem & { id: StashId }
export type SetStash = (change: (have: StashId[]) => StashId[]) => void

const add = (ids: StashId[]) => (have: StashId[]) => [...have.filter((id) => !ids.includes(id)), ...ids]
const drop = (id: StashId) => (have: StashId[]) => have.filter((i) => i !== id)
const labelOf = (place: Place) => PLACES.find((p) => p.id === place)!.label.toLowerCase()

// The foods and meals without anything on the Never list.
function useFood() {
  const { avoid } = useApp().prefs
  return useMemo(() => {
    const items = STASH.filter((i) => !avoid?.(`${i.name}\n${i.buy}`))
    const meals = QUICK_MEALS.filter((m) => needs(m).every((id) => items.some((i) => i.id === id)) && !avoid?.(`${m.name}\n${m.how}`))
    return { items, meals }
  }, [avoid])
}

// Fill a kitchen with what you usually have in. Drag something in or tap it,
// and it goes where it keeps best.
export function Kitchen({ stash, setStash }: { stash: StashId[]; setStash: SetStash }) {
  const { items, meals } = useFood()
  const ready = mealsFrom(stash, meals).length
  const basics = BASICS_STASH.filter((id) => items.some((i) => i.id === id))
  const [says, setSays] = useState('')
  const [over, setOver] = useState<Place | null>(null)
  const places = useRef<(HTMLElement | null)[]>([])
  const tool = useRef<HTMLDivElement>(null)

  const placeAt = (x: number, y: number): Place | null => {
    const at = places.current.findIndex((el) => {
      const box = el?.getBoundingClientRect()
      return !!box && x > box.left && x < box.right && y > box.top && y < box.bottom
    })
    return at < 0 ? null : PLACES[at].id
  }
  function put(item: Item, where: Place = item.place) {
    setStash(add([item.id]))
    setSays(where === item.place ? `${item.name}: in the ${labelOf(item.place)}.` : `${item.name}: better in the ${labelOf(item.place)}, so that’s where it went.`)
  }
  function start() {
    const n = mealsFrom(basics, meals).length
    setStash(add(basics))
    setSays(`The basics are in.${n ? ` That’s ${n === 1 ? 'one meal' : `${n} meals`} already.` : ''}`)
  }
  function take(item: Item) {
    setStash(drop(item.id))
    setSays(`${item.name}: out.`)
  }

  const carry = useCarry<Item>({
    width: () => 104,
    onMove: (_, at) => setOver(placeAt(at.x, at.y)),
    onEnd: () => setOver(null),
    onDrop: ({ part, key }, at) => {
      const where = placeAt(at.x, at.y)
      if (key !== undefined) { // it was already in the kitchen
        if (!where) take(part)
        return !!where
      }
      if (where) put(part, where)
      return !!where
    },
  })
  const held = (id: StashId, inside: boolean) => carry.load?.part.id === id && (carry.load.key !== undefined) === inside
  const tap = (item: Item) => {
    if (carry.wasDragged()) return
    if (stash.includes(item.id)) take(item)
    else put(item)
  }

  return (
    <div className="tool kitchen" ref={tool}>
      <div className="tool-head">
        <h3>What have you usually got?</h3>
        {/* On a phone the meals are further down, so say here how it's going. */}
        {ready > 0 && <button type="button" className="text-btn kitchen-count" onClick={() => tool.current?.nextElementSibling?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' })}>{ready} {ready === 1 ? 'meal' : 'meals'} ready</button>}
        {stash.length > 0
          ? <button type="button" className="text-btn" onClick={() => { setStash(() => []); setSays('All out.') }}>Empty it</button>
          : <button type="button" className="chip" onClick={start}>Start with {basics.length} basics</button>}
      </div>
      <ul className="got">
        {items.map((item, i) => {
          const on = stash.includes(item.id)
          return (
            <li key={item.id}>
              <button type="button" aria-pressed={on} className={held(item.id, false) ? 'is-out' : ''} onPointerDown={(e) => { if (!on) carry.grab(e, { part: item }) }} onClick={() => tap(item)}>
                <span className="lifts"><Sticker name={item.sticker} palette={item.palette} tilt={i % 2 ? 5 : -5} />{on && <Icon name="check" />}</span>
                {item.name}
              </button>
            </li>
          )
        })}
      </ul>
      <div className="places">
        {PLACES.map((p, i) => (
          <section key={p.id} ref={(el) => { places.current[i] = el }} className={over ? (over === p.id ? 'is-over' : '') : ''} data-place={p.id} aria-label={p.label}>
            <h4>{p.label}</h4>
            <div>
              {items.filter((item) => item.place === p.id && stash.includes(item.id)).map((item, k) => (
                <button key={item.id} type="button" className={`slap${held(item.id, true) ? ' is-out' : ''}`} aria-label={`Take out: ${item.name}`} title={item.name} onPointerDown={(e) => carry.grab(e, { part: item, key: 0 })} onClick={() => tap(item)}>
                  <Sticker name={item.sticker} palette={item.palette} tilt={k % 2 ? -4 : 6} />
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
      <p className="kitchen-says" role="status">{says || 'Drag things in, or just tap them. This stays in your browser.'}</p>
      {carry.load && <Carried part={carry.load.part} width={carry.load.width} place={carry.place} />}
    </div>
  )
}

const FIRST = 6 // meals listed before "Show all"

// What the kitchen comes to: the meals you could have in a few minutes, and
// the next thing worth buying.
export function ReadyToEat({ stash, setStash }: { stash: StashId[]; setStash: SetStash }) {
  const { toast } = useApp()
  const { items, meals } = useFood()
  const [open, setOpen] = useState('')
  const [all, setAll] = useState(false)
  const ready = mealsFrom(stash, meals)
  const next = getNext(stash, meals)
  const nameOf = (id: StashId) => items.find((i) => i.id === id)!.name.toLowerCase()
  const out = items.filter((i) => !stash.includes(i.id))

  async function copy() {
    try {
      await navigator.clipboard.writeText(out.map((i) => `- ${i.buy}`).join('\n'))
      toast(`Copied ${out.length === 1 ? 'one thing' : `${out.length} things`} to buy or cook.`)
    } catch {
      toast('Your browser didn’t allow copying.')
    }
  }

  return (
    <div className="in-short ready">
      <h2>{ready.length ? `${ready.length} ${ready.length === 1 ? 'meal' : 'meals'}, ready in minutes` : 'Ready to eat'}</h2>
      {ready.length === 0 && <p>{stash.length ? 'Nothing yet. You’re close, though.' : 'Nothing yet. Put in what you’ve usually got, and the meals it makes show up here.'}</p>}
      {ready.length > 0 && (
        <ul>
          {(all ? ready : ready.slice(0, FIRST)).map((m) => (
            <li key={m.id}>
              <button type="button" aria-expanded={open === m.id} onClick={() => setOpen(open === m.id ? '' : m.id)}>
                <span><b>{m.name}</b> {m.mins} min, {m.protein} g protein</span>
                <Kcal value={m.kcal} full={1000} skinny={500} />
              </button>
              {open === m.id && <p>{m.how}</p>}
            </li>
          ))}
        </ul>
      )}
      {ready.length > FIRST && <button type="button" className="text-btn" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${ready.length}`}</button>}
      {stash.length > 0 && next && (
        <p className="ready-next">
          <span><b>Get {next.ids.map(nameOf).join(' and ')} next.</b> {next.meals.length === 1 ? `That gets you the ${next.meals[0].name.toLowerCase()}.` : `That’s ${next.meals.length} more meals.`}</span>
          <button type="button" className="chip" onClick={() => setStash(add(next.ids))}>Got {next.ids.length > 1 ? 'them' : 'it'}</button>
        </p>
      )}
      {!next && ready.length > 0 && <p>That’s everything. There’s no night you can’t eat well on.</p>}
      {stash.length > 0 && <p className="ready-end">{out.length > 0 && <button type="button" className="text-btn" onClick={copy}>Copy what you’re missing</button>}<span>Calories are rough estimates.</span></p>}
    </div>
  )
}
