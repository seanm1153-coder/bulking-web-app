import { useRef, useState } from 'react'
import { SORT_FOODS, type SortFood } from '../data/learn'
import { useApp } from '../lib/app'
import { useCarry } from '../lib/useCarry'
import { Sticker } from '../stickers/Sticker'
import { Carried } from './Carry'

const BINS = [
  { dense: true, label: 'Packs it in' },
  { dense: false, label: 'Fills you up' },
]

// Which foods pack calories in, and which just fill you up? Drag each one to a
// side, or tap the side.
export function Sorter() {
  const { prefs } = useApp()
  const foods = SORT_FOODS.filter((f) => !prefs.avoid?.(f.name))
  const [guesses, setGuesses] = useState<boolean[]>([])
  const [over, setOver] = useState<boolean | null>(null)
  const bins = useRef<(HTMLButtonElement | null)[]>([])
  const food = foods[guesses.length] as SortFood | undefined
  const last = guesses.length ? foods[guesses.length - 1] : null
  const lastRight = last ? guesses[guesses.length - 1] === last.dense : false
  const right = guesses.filter((g, i) => g === foods[i].dense).length

  const guess = (dense: boolean) => { if (food) setGuesses([...guesses, dense]) }
  const binAt = (x: number, y: number): boolean | null => {
    const at = bins.current.findIndex((el) => {
      const box = el?.getBoundingClientRect()
      return !!box && x > box.left && x < box.right && y > box.top && y < box.bottom
    })
    return at < 0 ? null : BINS[at].dense
  }

  const carry = useCarry<SortFood>({
    width: () => 170,
    onMove: (_, at) => setOver(binAt(at.x, at.y)),
    onEnd: () => setOver(null),
    onDrop: (_, at) => {
      const dense = binAt(at.x, at.y)
      if (dense === null) return false
      guess(dense)
      return true
    },
  })

  return (
    <div className="tool sorter" data-ground="lilac">
      <h3>{food ? 'Which side does it go on?' : `${right} out of ${foods.length}`}</h3>
      <div className="sorter-food">
        {food ? (
          <>
            <span key={food.id} className={`sorter-grab slap${carry.load ? ' is-out' : ''}`} onPointerDown={(e) => carry.grab(e, { part: food })}><Sticker name={food.sticker} tilt={-5} /></span>
            <b>{food.name}</b>
          </>
        ) : (
          <button type="button" className="btn btn-big" onClick={() => setGuesses([])}>Go again</button>
        )}
      </div>
      <p className="sorter-says" role="status">
        {last ? <><b>{lastRight ? 'Yes.' : 'Other side.'} {last.name}: {last.kcal} calories per 100 g.</b> {last.because}</> : 'Drag it over, or tap a side.'}
      </p>
      <div className="bins">
        {BINS.map((b, i) => (
          <button key={b.label} ref={(el) => { bins.current[i] = el }} type="button" className={`bin${over === b.dense ? ' is-over' : ''}`} aria-disabled={!food} onClick={() => guess(b.dense)}>
            <b>{b.label}</b>
            <span aria-hidden="true">{foods.slice(0, guesses.length).filter((f) => f.dense === b.dense).map((f, k) => <Sticker key={f.id} name={f.sticker} tilt={k % 2 ? 6 : -6} className="slap" />)}</span>
          </button>
        ))}
      </div>
      {carry.load && <Carried part={carry.load.part} width={carry.load.width} place={carry.place} />}
    </div>
  )
}
