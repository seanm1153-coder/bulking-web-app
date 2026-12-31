import { useRef, useState } from 'react'
import { asPreference, foodsIn, type Food } from '../data/foods'
import { ideaText, type Idea } from '../data/ideas'
import { useApp } from '../lib/app'
import { REASONS, type Rating } from '../lib/preferences'
import { Sticker } from '../stickers/Sticker'
import { Icon } from './Icon'

const toggle = (list: string[], item: string) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item])

// Yes or no, then why. A yes offers the foods in the recipe for Love. A no
// hides the recipe right away and asks what put you off, so new recipes know:
// quick reasons, a note, and any food in it you never want.
export function Rate({ idea }: { idea: Idea }) {
  const { prefs, save } = useApp()
  const rating = prefs.ratings.find((r) => r.idea === idea.slug)
  const thumb = rating?.thumb ?? null
  const [note, setNote] = useState(rating?.note ?? '')
  const last = useRef<Rating | undefined>(undefined) // before the latest tap, for Undo

  const back = () => void save((t) => (last.current ? prefs.restoreRating(last.current, t) : prefs.rate(idea, null, t)))
  const set = (next: 'up' | 'down' | null) => {
    last.current = rating
    const text = next === 'up' ? 'Liked. New recipes will lean this way.' : next === 'down' ? 'Hidden from your ideas.' : 'Rating cleared.'
    void save((t) => prefs.rate(idea, next, t), { text, action: { label: 'Undo', run: back } })
  }
  const why = (change: { reasons?: string[]; note?: string }) =>
    void save((t) => prefs.thumbsDown(idea, { reasons: rating?.reasons, note: rating?.note, ...change }, [], t))
  const pick = (food: Food, kind: 'love' | 'avoid') => {
    const { terms, allow } = asPreference(food, kind)
    void save((t) => prefs.add(kind, food.label, t, { terms, allow }), { text: `${food.label} is on your ${kind === 'love' ? 'Love' : 'Never'} list.` })
  }
  const keepNote = () => { if (note.trim() !== (rating?.note ?? '')) why({ note: note.trim() }) }

  const foods = thumb ? foodsIn(ideaText(idea), prefs.prefs) : []
  const kind = thumb === 'up' ? 'love' : 'avoid'

  return (
    <section className="rate" aria-labelledby="rate-h">
      <div className="rate-row">
        <h2 id="rate-h">Would you make it again?</h2>
        <div className="rate-btns" role="group" aria-label="Rate this idea">
          <button type="button" className="rate-btn rate-up" aria-pressed={thumb === 'up'} onClick={() => set(thumb === 'up' ? null : 'up')}><Icon name="up" />Yes</button>
          <button type="button" className="rate-btn rate-down" aria-pressed={thumb === 'down'} onClick={() => set(thumb === 'down' ? null : 'down')}><Icon name="down" />No</button>
        </div>
      </div>
      {thumb === 'down' && (
        <div className="rate-more">
          <p>What put you off? New recipes will steer away from it.</p>
          <div className="choices">
            {REASONS.map((r) => {
              const on = !!rating?.reasons?.includes(r.label)
              return <button key={r.label} type="button" className="chip" aria-pressed={on} onClick={() => why({ reasons: toggle(rating?.reasons ?? [], r.label) })}>{r.label}</button>
            })}
          </div>
          <form className="rate-note" onSubmit={(e) => { e.preventDefault(); keepNote() }}>
            <label className="visually-hidden" htmlFor="rate-note">Anything else?</label>
            <input id="rate-note" type="text" maxLength={200} placeholder="Anything else? Felt like dessert" value={note} onChange={(e) => setNote(e.target.value)} onBlur={keepNote} />
          </form>
        </div>
      )}
      {foods.length > 0 && (
        <div className="rate-more">
          <p>{thumb === 'up' ? 'What did you love about it?' : 'Anything in it you never want?'} Tap to add it to {thumb === 'up' ? 'Love' : 'Never'}.</p>
          <div className="food-chips">
            {foods.map((f) => (
              <button key={f.id} type="button" className={`food-chip food-${kind}`} onClick={() => pick(f, kind)}>
                <Sticker name={f.sticker} palette={f.palette} />{f.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
