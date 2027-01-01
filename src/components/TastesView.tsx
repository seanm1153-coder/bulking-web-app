import { useMemo, useState, type FormEvent } from 'react'
import { asPreference, FOODS, quizDeck } from '../data/foods'
import { hintDetail, tasteHints, type Hint } from '../data/hints'
import { useApp } from '../lib/app'
import { MACRO_NAMES, MACROS, type PrefKind, type Preference, type Rating } from '../lib/preferences'
import { ideaHref } from '../lib/route'
import { Sticker } from '../stickers/Sticker'
import { IdeaSticker } from './IdeaSticker'
import { Icon } from './Icon'
import { Kcal } from './Kcal'

const LIST: Record<PrefKind, string> = { avoid: 'Never', love: 'Love', note: 'Notes' }
const foodNamed = (label: string) => FOODS.find((f) => f.label.toLowerCase() === label.trim().toLowerCase())
const TILTS = [-6, 5, -3, 7, -5, 3, 6, -4]

// Suggestions you've waved off, kept in this browser only.
const SKIPPED = 'surplus:skipped-hints'
function readSkipped(): string[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(SKIPPED) ?? '[]')
    return Array.isArray(list) ? list.filter((k): k is string => typeof k === 'string') : []
  } catch {
    return []
  }
}

// A rating's why: "Too sweet, “felt like dessert”".
const whyOf = (r: Rating) => [...(r.reasons ?? []), r.note && `“${r.note}”`].filter(Boolean).join(', ')

export function TastesView() {
  const { prefs, save, openQuiz } = useApp()
  const of = (kind: PrefKind) => prefs.prefs.filter((p) => p.kind === kind)
  const deck = quizDeck(prefs.prefs)
  const loading = prefs.status === 'loading'

  const remove = (p: Preference) =>
    void save((t) => prefs.remove(p.id, t), {
      text: `Took ${p.label} off ${LIST[p.kind]}.`,
      action: { label: 'Undo', run: () => void save((t) => prefs.restore(p, t)) },
    })

  return (
    <div className="tastes">
      <header className="tastes-head">
        <div>
          <h1>Tastes</h1>
          <p className="lead">New recipes lean toward what you love. Anything you never want stays out of all of them.</p>
        </div>
        {deck.length > 0 && !loading && (
          <button type="button" className="quiz-call" onClick={openQuiz}>
            <span className="quiz-fan" aria-hidden="true">
              {deck.slice(0, 3).reverse().map((f) => <span key={f.id}><Sticker name={f.sticker} palette={f.palette} /></span>)}
            </span>
            <span className="quiz-call-text"><b>Swipe quiz</b>{deck.length} {deck.length === 1 ? 'food' : 'foods'} left to swipe</span>
          </button>
        )}
      </header>
      {prefs.status === 'error' && <p className="warn" role="alert">{prefs.error}</p>}

      {!loading && <Goals />}
      <Hints />

      <div className="tastes-split">
        <section className="love" data-ground="pink" aria-labelledby="love-h">
          <h2 id="love-h">Love</h2>
          <ul>
            {of('love').map((p, i) => {
              const food = foodNamed(p.label)
              return (
                <li key={p.id} className={food ? '' : 'is-plain'}>
                  {food && <Sticker name={food.sticker} palette={food.palette} tilt={TILTS[i % TILTS.length]} />}
                  <span>{p.label}</span>
                  <Remove pref={p} onRemove={remove} />
                </li>
              )
            })}
          </ul>
          {!loading && !of('love').length && <p className="none">Nothing yet. What could you eat every day?</p>}
          <AddTaste kind="love" placeholder="Garlic bread" />
        </section>

        <section className="never" aria-labelledby="never-h">
          <h2 id="never-h">Never</h2>
          <ul>
            {of('avoid').map((p) => (
              <li key={p.id}>
                <div className="never-row"><span className="never-name">{p.label}</span><Remove pref={p} onRemove={remove} /></div>
                {p.detail && <details><summary>What counts</summary><p>{p.detail}</p></details>}
              </li>
            ))}
          </ul>
          {!loading && !of('avoid').length && <p className="none">Nothing yet. Everything’s on the table.</p>}
          <AddTaste kind="avoid" placeholder="Mushrooms" />
        </section>
      </div>

      <div className="tastes-rest">
        <section className="notes" aria-labelledby="notes-h">
          <h2 id="notes-h">Notes</h2>
          <p className="lead">Anything else a new recipe should know.</p>
          <ul>
            {of('note').map((p) => <li key={p.id}><span>{p.label}{p.detail && <small>{p.detail}</small>}</span><Remove pref={p} onRemove={remove} /></li>)}
          </ul>
          <AddTaste kind="note" placeholder="Breakfast has to take under 10 minutes" />
        </section>

        <section className="rated" aria-labelledby="rated-h">
          <h2 id="rated-h">Ideas you rated</h2>
          {prefs.ratings.length > 0 ? (
            <ul>
              {[...prefs.ratings].sort((a, z) => Number(a.thumb === 'down') - Number(z.thumb === 'down')).map((r) => <RatedIdea key={r.idea} rating={r} />)}
            </ul>
          ) : (
            <p className="lead">None yet. Every recipe has a yes and a no at the bottom. A no hides it.</p>
          )}
        </section>
      </div>
    </div>
  )
}

// What you're aiming to eat in a day.
function Goals() {
  const { prefs, openGoals } = useApp()
  const { goals } = prefs
  const others = MACROS.filter((m) => m !== 'kcal' && goals[m])
  const any = MACROS.some((m) => goals[m])
  return (
    <section className="goals" data-ground="mint" aria-labelledby="goals-h">
      <h2 id="goals-h">Daily goals</h2>
      {goals.kcal && <Kcal value={goals.kcal} full={3600} skinny={1600} />}
      {others.length > 0 && <ul>{others.map((m) => <li key={m}><b>{goals[m]} g</b> {MACRO_NAMES[m].label.toLowerCase()}</li>)}</ul>}
      {!any && <p>Not set yet. Set them and every recipe shows what share of your day it is.</p>}
      <button type="button" className="btn" onClick={openGoals}>{any ? 'Change them' : 'Set goals'}</button>
    </section>
  )
}

// Patterns in your ratings that could become tastes.
function Hints() {
  const { prefs, everything, save } = useApp()
  const [skipped, setSkipped] = useState(readSkipped)
  const hints = useMemo(() => tasteHints(prefs.ratings, prefs.prefs, everything).filter((h) => !skipped.includes(h.key)), [prefs.ratings, prefs.prefs, everything, skipped])
  if (!hints.length) return null

  function adopt(h: Hint) {
    const detail = hintDetail(h)
    if (h.kind === 'note') return void save((t) => prefs.add('note', h.note, t, { detail }), { text: 'Added to Notes.' })
    const { terms, allow } = asPreference(h.food, h.kind)
    void save((t) => prefs.add(h.kind, h.food.label, t, { terms, allow, detail }), { text: `Added ${h.food.label} to ${LIST[h.kind]}.` })
  }
  function skip(h: Hint) {
    const next = [...skipped, h.key]
    setSkipped(next)
    try {
      localStorage.setItem(SKIPPED, JSON.stringify(next))
    } catch {
      // Storage blocked: skipped until the page closes.
    }
  }

  return (
    <section className="hints" data-ground="butter" aria-labelledby="hints-h">
      <h2 id="hints-h">Looks like a pattern</h2>
      <ul>
        {hints.map((h) => (
          <li key={h.key}>
            {h.kind !== 'note' && <Sticker name={h.food.sticker} palette={h.food.palette} />}
            <p><b>{h.kind === 'note' ? h.note : h.kind === 'love' ? `Love ${h.food.label.toLowerCase()}?` : `Never ${h.food.label.toLowerCase()}?`}</b>{hintDetail(h)}</p>
            <button type="button" className="btn" onClick={() => adopt(h)}>Add to {LIST[h.kind]}</button>
            <button type="button" className="btn btn-plain" onClick={() => skip(h)}>No thanks</button>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Remove({ pref, onRemove }: { pref: Preference; onRemove: (p: Preference) => void }) {
  return <button type="button" className="round round-small remove" aria-label={`Remove ${pref.label}`} onClick={() => onRemove(pref)}><Icon name="close" /></button>
}

function RatedIdea({ rating: r }: { rating: Rating }) {
  const { prefs, save, everything } = useApp()
  const idea = everything.find((i) => i.slug === r.idea)
  const up = r.thumb === 'up'
  const clear = () =>
    void save((t) => prefs.rate({ slug: r.idea, title: r.title }, null, t), {
      text: up ? `Cleared your thumbs up for ${r.title}.` : `${r.title} is back in your ideas.`,
      action: { label: 'Undo', run: () => void save((t) => prefs.restoreRating(r, t)) },
    })
  return (
    <li className={up ? 'is-up' : 'is-down'}>
      <Icon name={up ? 'up' : 'down'} />
      <span className="visually-hidden">{up ? 'Thumbs up:' : 'Thumbs down:'}</span>
      {idea && <IdeaSticker idea={idea} />}
      <span className="rated-name">{idea ? <a href={ideaHref(idea.slug)}>{r.title}</a> : r.title}{whyOf(r) && <small>{whyOf(r)}</small>}</span>
      <button type="button" className="round round-small" aria-label={`Clear rating for ${r.title}`} onClick={clear}><Icon name="close" /></button>
    </li>
  )
}

function AddTaste({ kind, placeholder }: { kind: PrefKind; placeholder: string }) {
  const { prefs, save, toast } = useApp()
  const [draft, setDraft] = useState('')
  const id = `add-${kind}`

  async function submit(e: FormEvent) {
    e.preventDefault()
    const label = draft.trim()
    if (!label) return
    if (prefs.prefs.some((p) => p.label.toLowerCase() === label.toLowerCase())) return toast(`${label} is already in your tastes.`)
    setDraft('')
    // A food the quiz knows brings the words that count as a match with it.
    const food = kind === 'note' ? undefined : foodNamed(label)
    const extra = food && kind === 'avoid' ? asPreference(food, kind) : undefined
    const ok = await save((t) => prefs.add(kind, food?.label ?? label, t, extra && { terms: extra.terms, allow: extra.allow }), { text: `Added to ${LIST[kind]}.` })
    if (!ok) setDraft(label)
  }

  return (
    <form className="add-taste" onSubmit={submit}>
      <label className="visually-hidden" htmlFor={id}>Add to {LIST[kind]}</label>
      <input id={id} type="text" placeholder={placeholder} autoComplete="off" value={draft} onChange={(e) => setDraft(e.target.value)} />
      <button type="submit" className="round" aria-label={`Add to ${LIST[kind]}`}><Icon name="plus" /></button>
    </form>
  )
}
