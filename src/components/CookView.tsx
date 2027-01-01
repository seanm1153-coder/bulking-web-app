import type { CSSProperties, FormEvent, ReactNode } from 'react'
import { FOODS, type Food } from '../data/foods'
import { IDEA_CATEGORIES, ideaText, type Idea } from '../data/ideas'
import { useApp } from '../lib/app'
import { FULL_STACKED } from '../lib/bulk'
import { formatCents, guessCents, WRITERS, type WriterId } from '../lib/claude'
import { ANYTHING, MOODS, TIMES, WORDS_MAX, type Kitchen, type Want } from '../lib/cook'
import { ideaHref } from '../lib/route'
import type { CookApi } from '../lib/useCook'
import type { LoadStatus } from '../lib/useRepoFile'
import { Sticker } from '../stickers/Sticker'
import { IdeaSticker } from './IdeaSticker'
import { IdeaTiles } from './IdeaTiles'
import { Kcal } from './Kcal'

const LEANS = [{ id: 'clean', label: 'Clean' }, { id: 'dirty', label: 'Dirty' }] as const

// What goes in the pot: foods you love, or a few easy ones. Never a Never.
function potFoods(kitchen: Kitchen): Food[] {
  const fine = FOODS.filter((f) => !kitchen.avoid?.(f.label))
  const loved = fine.filter((f) => kitchen.prefs.some((p) => p.kind === 'love' && p.label.toLowerCase() === f.label.toLowerCase()))
  return (loved.length >= 3 ? loved : fine).slice(0, 5)
}

// Say what you're after (or nothing at all) and Claude writes a new recipe
// that follows your tastes. The other half of the screen shows it cooking,
// then the recipe.
export function CookView({ cook, kitchen, tastes, onCook, onKey }: {
  cook: CookApi
  kitchen: Kitchen
  tastes: LoadStatus // nothing gets cooked until the Never list is known
  onCook: () => void
  onKey: () => void
}) {
  const { recipes, kept } = useApp()
  const { want, setWant, cooking, error } = cook
  const set = (change: Partial<Want>) => setWant((w) => ({ ...w, ...change }))
  const fine = (r: Idea) => !kitchen.avoid?.(ideaText(r)) // something in it may have gone on the Never list since
  const [latest, ...earlier] = cook.drafts.map((d) => d.recipe).filter(fine)
  const cents = cook.drafts.find((d) => d.recipe === latest)?.cents ?? null
  const before = [...earlier, ...recipes.recipes.filter((r) => fine(r) && r.slug !== latest?.slug && !earlier.some((e) => e.slug === r.slug))]
  const picky = JSON.stringify({ ...want, words: want.words.trim() }) !== JSON.stringify(ANYTHING)

  function submit(e: FormEvent) {
    e.preventDefault()
    onCook()
  }

  return (
    <>
      <div className="cook">
        <form className="cook-form" onSubmit={submit}>
          <header>
            <h1>Cook me something</h1>
            <p className="lead">A brand-new recipe, written around your tastes. Pick what you’re after, or leave it all and be surprised.</p>
          </header>

          <Pick label="What">
            {IDEA_CATEGORIES.map((c) => <Chip key={c.id} on={want.kind === c.id} onClick={() => set({ kind: want.kind === c.id ? null : c.id })}>{c.label}</Chip>)}
          </Pick>
          <Pick label="In the mood for">
            {MOODS.map((m) => (
              <Chip key={m.id} on={want.moods.includes(m.id)} onClick={() => set({ moods: want.moods.includes(m.id) ? want.moods.filter((x) => x !== m.id) : [...want.moods, m.id] })}>{m.label}</Chip>
            ))}
          </Pick>
          <div className="cook-pair">
            <Pick label="Ready in">
              {TIMES.map((t) => <Chip key={t} on={want.time === t} onClick={() => set({ time: want.time === t ? null : t })}>{t} min</Chip>)}
            </Pick>
            <Pick label="Clean or dirty">
              {LEANS.map((l) => <Chip key={l.id} on={want.lean === l.id} onClick={() => set({ lean: want.lean === l.id ? null : l.id })}>{l.label}</Chip>)}
            </Pick>
          </div>
          <label className="field">
            <span>Anything else? <i>Something to use up, a craving, a cuisine</i></span>
            <input type="text" maxLength={WORDS_MAX} placeholder="leftover rice and ground beef" value={want.words} onChange={(e) => set({ words: e.target.value })} />
          </label>

          <div className="cook-go">
            <button type="submit" className="btn btn-ink btn-big" disabled={tastes !== 'ready' || cooking !== null}>{cooking ? 'Cooking…' : 'Cook it up'}</button>
            {picky && <button type="button" className="text-btn" onClick={() => setWant(ANYTHING)}>Clear my picks</button>}
          </div>
          {tastes === 'error' && <p className="warn" role="alert">Your tastes haven’t loaded, so nothing can be cooked yet. Reload the page to try again.</p>}
          {IN_ARTIFACT ? (
            <p className="fine">Claude writes it with your own Claude account. Your tastes, goals and what you ask for go along with it.</p>
          ) : (
            <div className="cook-writer">
              <label className="select">
                <span className="visually-hidden">Recipe writer</span>
                <select value={cook.writer} onChange={(e) => cook.setWriter(e.target.value as WriterId)}>
                  {WRITERS.map((w) => <option key={w.id} value={w.id}>Claude {w.label}: {w.note}, {formatCents(guessCents(w))} each</option>)}
                </select>
              </label>
              {cook.key
                ? <p className="fine">Key ending in <code>{cook.key.slice(-4)}</code> <button type="button" className="text-btn" onClick={() => cook.setKey('')}>Forget it</button></p>
                : <button type="button" className="text-btn" onClick={onKey}>Connect to Claude</button>}
            </div>
          )}
        </form>

        <div className="cook-stage" id="cook-stage" data-ground={!cooking && latest ? latest.ground : 'lilac'}>
          {cooking ? (
            <>
              <Pot foods={potFoods(kitchen)} busy />
              <p className="cook-status" role="status">{cooking.title ? <>Writing up <b>{cooking.title}</b></> : <b>Thinking of something good…</b>}</p>
              <p>Have a look around. It’ll be here when it’s ready.</p>
              <button type="button" className="btn" onClick={cook.cancel}>Cancel</button>
            </>
          ) : (
            <>
              {error && (
                <div className="warn" role="alert">
                  <p>{error.message}</p>
                  {error.badKey && <button type="button" className="text-btn" onClick={onKey}>Add a new key</button>}
                </div>
              )}
              {latest ? (
                <div className="cook-done">
                  <Kcal value={latest.kcal} full={FULL_STACKED} />
                  <a className="cook-food" href={ideaHref(latest.slug)} tabIndex={-1} aria-hidden="true" data-food={latest.slug}><IdeaSticker idea={latest} tilt={-5} className="slap" /></a>
                  <h2>{latest.title}</h2>
                  <p>{latest.blurb}</p>
                  <p className="cook-facts"><span><b>{latest.protein} g</b> protein</span> <b>{latest.time}</b>{kept.has(latest.slug) && <b>In your ideas</b>}</p>
                  <a className="btn btn-ink btn-big" href={ideaHref(latest.slug)}>Get the recipe</a>
                  {cents !== null && <p className="cook-cents">That one cost {formatCents(cents)}.</p>}
                </div>
              ) : (
                !error && <Pot foods={potFoods(kitchen)} />
              )}
            </>
          )}
        </div>
      </div>

      {before.length > 0 && (
        <section className="more" aria-labelledby="before-h">
          <h2 id="before-h">Cooked before</h2>
          <IdeaTiles ideas={before} />
        </section>
      )}
    </>
  )
}

function Pick({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="field">
      <legend>{label}</legend>
      <div className="choices">{children}</div>
    </fieldset>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" className="chip" aria-pressed={on} onClick={onClick}>{children}</button>
}

// The pot, with food floating over it, or dropping in while it cooks.
function Pot({ foods, busy = false }: { foods: Food[]; busy?: boolean }) {
  return (
    <div className={`pot${busy ? ' is-busy' : ''}`} aria-hidden="true">
      {foods.map((f, i) => (
        <span key={f.id} className="pot-food" style={{ '--i': i, '--n': foods.length } as CSSProperties}>
          <Sticker name={f.sticker} palette={f.palette} tilt={[-12, 8, -5, 14, -9][i % 5]} />
        </span>
      ))}
      <Sticker name="pot" className="pot-pot" />
    </div>
  )
}
