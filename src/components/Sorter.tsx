import { useRef, useState, type ReactNode } from 'react'
import { SORT_FOODS } from '../data/learn'
import { FREEZE_FOODS } from '../data/stash'
import type { Ground } from '../data/ideas'
import { useApp } from '../lib/app'
import { useCarry, type Carryable } from '../lib/useCarry'
import { Sticker } from '../stickers/Sticker'
import type { StickerName } from '../stickers/shapes'
import { Carried } from './Carry'

// Which foods pack calories in, and which just fill you up?
export const Sorter = () => (
  <SortGame foods={SORT_FOODS} ask="Which side does it go on?" ground="lilac" labels={['Packs it in', 'Fills you up']} first={(f) => f.dense} says={(f) => <>{f.name}: {f.kcal} calories per 100 g.</>} />
)
// And which are worth freezing?
export const FreezeSorter = () => (
  <SortGame foods={FREEZE_FOODS} ask="Would you freeze it?" ground="sky" labels={['Freeze it', 'Don’t bother']} first={(f) => f.freezes} says={(f) => <>{f.name}: {f.freezes ? 'freeze it' : 'don’t bother'}.</>} />
)

type Food = Carryable & { name: string; sticker: StickerName; because: string }

// Drag each food to a side, or tap the side.
function SortGame<F extends Food>({ foods: every, ask, ground, labels, first, says }: {
  foods: F[]
  ask: string
  ground: Ground
  labels: [string, string]
  first: (food: F) => boolean // whether it goes on the first side
  says: (food: F) => ReactNode
}) {
  const { prefs } = useApp()
  const foods = every.filter((f) => !prefs.avoid?.(f.name))
  const sides = labels.map((label, i) => ({ label, is: i === 0 }))
  const [guesses, setGuesses] = useState<boolean[]>([])
  const [over, setOver] = useState<boolean | null>(null)
  const bins = useRef<(HTMLButtonElement | null)[]>([])
  const food = foods[guesses.length] as F | undefined
  const last = guesses.length ? foods[guesses.length - 1] : null
  const lastRight = last ? guesses[guesses.length - 1] === first(last) : false
  const right = guesses.filter((g, i) => g === first(foods[i])).length

  const guess = (side: boolean) => { if (food) setGuesses([...guesses, side]) }
  const binAt = (x: number, y: number): boolean | null => {
    const at = bins.current.findIndex((el) => {
      const box = el?.getBoundingClientRect()
      return !!box && x > box.left && x < box.right && y > box.top && y < box.bottom
    })
    return at < 0 ? null : sides[at].is
  }

  const carry = useCarry<F>({
    width: () => 170,
    onMove: (_, at) => setOver(binAt(at.x, at.y)),
    onEnd: () => setOver(null),
    onDrop: (_, at) => {
      const side = binAt(at.x, at.y)
      if (side === null) return false
      guess(side)
      return true
    },
  })

  return (
    <div className="tool sorter" data-ground={ground}>
      <h3>{food ? ask : `${right} out of ${foods.length}`}</h3>
      <div className="sorter-food">
        {food ? (
          <>
            <span key={food.id} className={`sorter-grab slap${carry.load ? ' is-out' : ''}`} onPointerDown={(e) => carry.grab(e, { part: food })}><Sticker name={food.sticker} palette={food.palette} tilt={-5} /></span>
            <b>{food.name}</b>
          </>
        ) : (
          <button type="button" className="btn btn-big" onClick={() => setGuesses([])}>Go again</button>
        )}
      </div>
      <p className="sorter-says" role="status">
        {last ? <><b>{lastRight ? 'Yes.' : 'Other side.'} {says(last)}</b> {last.because}</> : 'Drag it over, or tap a side.'}
      </p>
      <div className="bins">
        {sides.map((b, i) => (
          <button key={b.label} ref={(el) => { bins.current[i] = el }} type="button" className={`bin${over === b.is ? ' is-over' : ''}`} aria-disabled={!food} onClick={() => guess(b.is)}>
            <b>{b.label}</b>
            <span aria-hidden="true">{foods.slice(0, guesses.length).filter((f) => first(f) === b.is).map((f, k) => <Sticker key={f.id} name={f.sticker} palette={f.palette} tilt={k % 2 ? 6 : -6} className="slap" />)}</span>
          </button>
        ))}
      </div>
      {carry.load && <Carried part={carry.load.part} width={carry.load.width} place={carry.place} />}
    </div>
  )
}
