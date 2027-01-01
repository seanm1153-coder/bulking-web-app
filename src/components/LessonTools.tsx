import { useState } from 'react'
import { GYM_DAYS, PHASES, PILES, PROTEIN_FOODS } from '../data/learn'
import { formatAmount } from '../data/portion'
import { useApp } from '../lib/app'
import { amountFor, gainText, VERDICTS, workOut, type Body, type Lifts, type Scale } from '../lib/learn'
import { Sticker } from '../stickers/Sticker'
import { Kcal } from './Kcal'
import { Rich } from './Rich'

// What a surplus looks like as food.
export function PilesTool() {
  const { boosters } = useApp()
  const [kcal, setKcal] = useState(PILES[0].kcal)
  const { says, piles } = PILES.find((p) => p.kcal === kcal)!
  const foods = piles.map((ids) => ids.map((id) => boosters.find((b) => b.id === id)))
  return (
    <div className="tool tool-piles" data-ground="butter">
      <div className="tool-head">
        <h3>What does it look like?</h3>
        <div className="chips">
          {PILES.map((p) => <button key={p.kcal} type="button" className="chip" aria-pressed={p.kcal === kcal} onClick={() => setKcal(p.kcal)}>{p.kcal.toLocaleString('en-US')} extra</button>)}
        </div>
      </div>
      <p>{says}</p>
      <ul>
        {foods.map((pile) => {
          const have = pile.flatMap((b) => b ?? [])
          if (have.length < pile.length) return null // something in it is on the Never list
          const names = [...new Set(have)].map((b) => {
            const n = have.filter((x) => x === b).length
            return `${b.amount} ${b.name.toLowerCase()}${n > 1 ? ` ×${n}` : ''}`
          })
          return (
            <li key={`${kcal}-${names.join()}`}>
              <span className="pile-art">{have.map((b, i) => <Sticker key={i} name={b.sticker} palette={b.palette} tilt={i % 2 ? 7 : -7} />)}</span>
              <span>{names.join(', ')}</span>
              <Kcal value={have.reduce((sum, b) => sum + b.kcal, 0)} plus full={1000} skinny={150} />
            </li>
          )
        })}
      </ul>
    </div>
  )
}

// Your protein, split over the day, and how much food each share is.
export function ProteinTool({ body }: { body: Body }) {
  const { prefs } = useApp()
  const [meals, setMeals] = useState(4)
  const worked = workOut(body)
  const day = prefs.goals.protein ?? ('numbers' in worked ? worked.numbers.protein : 150)
  const each = Math.round(day / meals)
  const foods = PROTEIN_FOODS.filter((f) => !prefs.avoid?.(f.name))
  return (
    <div className="tool tool-protein" data-ground="pink">
      <div className="tool-head">
        <h3>{day} g over {meals} meals is {each} g each</h3>
        <div className="chips" role="group" aria-label="Meals a day">
          {[3, 4, 5, 6].map((m) => <button key={m} type="button" className="chip" aria-pressed={m === meals} aria-label={`${m} meals`} onClick={() => setMeals(m)}>{m}</button>)}
        </div>
      </div>
      <p>{prefs.goals.protein ? 'That’s from your goals. ' : ''}Any one of these is about {each} g on its own. In a real meal you’d mix two or three.</p>
      <ul>
        {foods.map((f) => {
          const n = amountFor(each, f)
          return <li key={f.name}><Sticker name={f.sticker} /><span><b>{formatAmount(n)}{f.many && ` ${n > 1 ? f.many : f.one}`}</b> {f.name}</span></li>
        })}
      </ul>
    </div>
  )
}

export function GymTool() {
  return (
    <div className="tool tool-gym" data-ground="cobalt">
      {GYM_DAYS.map((d) => (
        <div key={d.name}>
          <h3>{d.name}</h3>
          <ul>{d.lifts.map((l) => <li key={l}>{l}</li>)}</ul>
        </div>
      ))}
    </div>
  )
}

export function PhasesTool() {
  return (
    <ol className="phases">
      {PHASES.map((p) => (
        <li key={p.when}>
          <p>{p.when}</p>
          <div>
            <h3>{p.title}</h3>
            <ul className="points">{p.dos.map((d) => <li key={d}><Rich text={d} /></li>)}</ul>
          </div>
        </li>
      ))}
    </ol>
  )
}

// Two questions about the last two weeks, and what to do next.
export function ScaleTool({ body }: { body: Body }) {
  const [scale, setScale] = useState<Scale | null>(null)
  const [lifts, setLifts] = useState<Lifts | null>(null)
  const worked = workOut(body)
  const pace = 'numbers' in worked ? gainText(worked.numbers.gainKg, body.units) : 'about half a pound to a pound'
  const verdict = scale && lifts && VERDICTS[scale][lifts]
  const pick = <T extends string>(options: [T, string][], now: T | null, set: (v: T) => void) => (
    <div className="chips">{options.map(([id, label]) => <button key={id} type="button" className="chip" aria-pressed={now === id} onClick={() => set(id)}>{label}</button>)}</div>
  )
  return (
    <div className="tool tool-scale" data-ground="mint">
      <h3 id="scale-q">My average weight is</h3>
      <div role="group" aria-labelledby="scale-q">{pick<Scale>([['down', 'Going down'], ['flat', 'Flat, or barely up'], ['right', `Up ${pace} a week`], ['fast', 'Up faster than that']], scale, setScale)}</div>
      <h3 id="lifts-q">My lifts are</h3>
      <div role="group" aria-labelledby="lifts-q">{pick<Lifts>([['up', 'Going up'], ['stuck', 'Stuck']], lifts, setLifts)}</div>
      <div className="verdict" role="status">
        {verdict ? (
          <div key={`${scale}${lifts}`}>
            <h3>{verdict.title}</h3>
            <p><b>{verdict.kcal > 0 ? `Add ${verdict.kcal} calories a day.` : verdict.kcal < 0 ? `Take off ${-verdict.kcal} calories a day.` : 'Eat the same.'}</b> {verdict.text}</p>
          </div>
        ) : <p>{scale || lifts ? 'One more.' : 'Pick one of each to see what to do.'}</p>}
      </div>
    </div>
  )
}
