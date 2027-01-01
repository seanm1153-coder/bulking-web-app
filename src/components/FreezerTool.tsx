import { useState } from 'react'
import { FREEZER_PROTEINS } from '../data/stash'
import { useApp } from '../lib/app'
import { plainText } from '../lib/learn'
import { Sticker } from '../stickers/Sticker'
import { Rich } from './Rich'

const STEPS = [['cook', 'Cook it'], ['bag', 'Bag it'], ['heat', 'Heat it'], ['turns', 'Make']] as const

// Pick a protein and see how to cook a lot of it, freeze it and use it up.
export function FreezerTool() {
  const { avoid } = useApp().prefs
  const all = FREEZER_PROTEINS.filter((f) => !avoid?.([f.name, f.makes, f.cook, f.bag, f.heat, f.turns].map(plainText).join('\n')))
  const [picked, setPicked] = useState(all[0]?.id)
  const food = all.find((f) => f.id === picked) ?? all[0]
  if (!food) return null
  return (
    <div className="tool freezer">
      <ul className="freezer-pick" aria-label="Pick a protein">
        {all.map((f, i) => (
          <li key={f.id}>
            <button type="button" aria-pressed={f === food} onClick={() => setPicked(f.id)}>
              <span className="lifts"><Sticker name={f.sticker} tilt={i % 2 ? 5 : -5} /></span>{f.name}
            </button>
          </li>
        ))}
      </ul>
      <div className="freezer-how" data-ground="sky">
        <div key={food.id}>
          <h3>{food.makes}.</h3>
          <dl>
            {STEPS.map(([key, label]) => <div key={key}><dt>{label}</dt><dd><Rich text={food[key]} /></dd></div>)}
          </dl>
        </div>
      </div>
    </div>
  )
}
