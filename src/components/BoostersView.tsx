import type { CSSProperties } from 'react'
import type { BoosterId } from '../data/ideas'
import { MAX_EACH, useApp } from '../lib/app'
import { goodWith } from '../lib/browse'
import { bulk, FULL_STACKED } from '../lib/bulk'
import { ideaHref } from '../lib/route'
import { Sticker } from '../stickers/Sticker'
import { IdeaSticker } from './IdeaSticker'
import { Icon } from './Icon'
import { Kcal } from './Kcal'

const PILE_FULL = 1000 // kcal, where the pile's number is at its fattest

// Ready-made piles, for a head start.
const STARTERS: { name: string; pile: BoosterId[] }[] = [
  { name: 'For a shake', pile: ['pb', 'milk', 'nuts'] },
  { name: 'For a bowl', pile: ['avocado', 'cheese', 'oil'] },
  { name: 'For toast', pile: ['butter', 'pb', 'honey'] },
]

// A shop shelf of easy add-ons. Tapping them builds a pile, and the pile
// finds the ideas it suits.
export function BoostersView({ pile, setPile }: { pile: BoosterId[]; setPile: (pile: BoosterId[]) => void }) {
  const { boosters, ideas, setPlate } = useApp()
  const countOf = (id: BoosterId) => pile.filter((x) => x === id).length
  const on = boosters.filter((b) => pile.includes(b.id))
  const kcal = on.reduce((sum, b) => sum + b.kcal * countOf(b.id), 0)
  const protein = on.reduce((sum, b) => sum + b.protein * countOf(b.id), 0)
  const kept = pile.filter((id) => boosters.some((b) => b.id === id))
  const matches = goodWith(ideas, kept).slice(0, 5)

  const add = (id: BoosterId) => { if (countOf(id) < MAX_EACH) setPile([...pile, id]) }
  const takeOne = (id: BoosterId) => { const at = pile.lastIndexOf(id); if (at >= 0) setPile(pile.filter((_, i) => i !== at)) }

  return (
    <div className="boosters" data-ground="butter">
      <section className="pile" aria-labelledby="boost-h">
        <h1 id="boost-h">Boosters</h1>
        <p className="lead">Small things that add a lot. Tap them to build a pile, then see what to put it on.</p>
        <div className="pile-total" aria-live="polite">
          <Kcal value={kcal} plus full={PILE_FULL} skinny={0} />
          {protein > 0 && <p><b>{protein} g</b> protein</p>}
        </div>
        {kept.length === 0 && (
          <div className="pile-on">
            <h2>Or start with one of these</h2>
            <ul>
              {STARTERS.map((s) => {
                const parts = s.pile.flatMap((id) => boosters.find((b) => b.id === id) ?? [])
                if (!parts.length) return null
                return (
                  <li key={s.name}>
                    <button type="button" className="starter" onClick={() => setPile(parts.map((b) => b.id))}>
                      <span className="starter-foods">{parts.map((b, i) => <Sticker key={b.id} name={b.sticker} palette={b.palette} tilt={i % 2 ? 7 : -7} />)}</span>
                      <span className="pile-name">{s.name}</span>
                      <Kcal value={parts.reduce((sum, b) => sum + b.kcal, 0)} plus full={600} skinny={100} />
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
        {kept.length > 0 && (
          <div className="pile-on">
            <h2>Put it on</h2>
            <ul>
              {matches.map((i) => (
                <li key={i.slug}>
                  <a href={ideaHref(i.slug)} data-ground={i.ground} onClick={() => setPlate(i.slug, { pile: kept })}>
                    <span className="pile-food" data-food={i.slug}><IdeaSticker idea={i} /></span>
                    <span className="pile-name">{i.title}</span>
                    <Kcal value={i.kcal + kcal} full={FULL_STACKED} />
                  </a>
                </li>
              ))}
            </ul>
            <button type="button" className="text-btn" onClick={() => setPile([])}>Clear the pile</button>
          </div>
        )}
      </section>

      <ul className="shelf" aria-label="Boosters">
        {boosters.map((b, i) => {
          const n = countOf(b.id)
          return (
            <li key={b.id} className={n ? 'is-on' : ''}>
              <button type="button" className="shelf-food" aria-disabled={n >= MAX_EACH} onClick={() => add(b.id)}
                aria-label={`Add ${b.name.toLowerCase()}, ${b.amount}, ${b.kcal} kcal${n ? `. ${n} added` : ''}`}>
                {Array.from({ length: Math.max(1, n) }, (_, k) => <Sticker key={k} name={b.sticker} palette={b.palette} tilt={(i % 2 ? 4 : -4) + k * 7} />)}
              </button>
              <div className="shelf-edge">
                <b className="shelf-kcal" style={{ '--bulk': bulk(b.kcal, 280, 60) } as CSSProperties}>+{b.kcal}</b>
                {n > 0 && (
                  <button type="button" className="shelf-less" aria-label={`Take off one ${b.name.toLowerCase()}`} onClick={() => takeOne(b.id)}>
                    <span>{n}</span><Icon name="minus" />
                  </button>
                )}
              </div>
              <div className="shelf-text">
                <h2>{b.name}</h2>
                <p className="shelf-amount">{b.amount}{b.protein > 0 && `, ${b.protein} g protein`}</p>
                <p>{b.tip}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
