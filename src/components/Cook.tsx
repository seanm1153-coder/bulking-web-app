import type { CSSProperties, FormEvent, ReactNode } from 'react'
import { FOODS, type Food } from '../data/foods'
import { IDEA_CATEGORIES, ideaText, type Idea } from '../data/ideas'
import { formatCents, guessCents, WRITERS, type WriterId } from '../lib/claude'
import { ANYTHING, MOODS, TIMES, WORDS_MAX, type Kitchen, type Want } from '../lib/cook'
import type { CookApi } from '../lib/useCook'
import type { LoadStatus } from '../lib/useRepoFile'
import { Sticker } from '../stickers/Sticker'

const LEANS = [{ id: 'clean', label: '🥦 Clean' }, { id: 'dirty', label: '🍔 Dirty' }] as const

// What goes in the pot: foods you love, or a few easy ones. Never a Never.
function potFoods(kitchen: Kitchen): Food[] {
  const fine = FOODS.filter((f) => !kitchen.avoid?.(f.label))
  const loved = fine.filter((f) => kitchen.prefs.some((p) => p.kind === 'love' && p.label.toLowerCase() === f.label.toLowerCase()))
  return (loved.length >= 3 ? loved : fine).slice(0, 5)
}

// Cook me something: say what you're after (or nothing at all) and Claude
// writes a new recipe that follows your tastes. The pot on the right shows
// it cooking, then the recipe.
export function Cook({ cook, kitchen, tastes, kept, onCook, onOpen, onKey }: {
  cook: CookApi
  kitchen: Kitchen
  tastes: LoadStatus // nothing gets cooked until the Never list is known
  kept: Set<string> // slugs saved to Ideas
  onCook: () => void
  onOpen: (recipe: Idea) => void
  onKey: () => void
}) {
  const { want, setWant, cooking, error } = cook
  const set = (change: Partial<Want>) => setWant((w) => ({ ...w, ...change }))
  // A recipe cooked before something in it went on the Never list.
  const drafts = cook.drafts.filter((d) => !kitchen.avoid?.(ideaText(d.recipe)))
  const [latest, ...earlier] = drafts
  const picky = JSON.stringify({ ...want, words: want.words.trim() }) !== JSON.stringify(ANYTHING)

  function submit(e: FormEvent) {
    e.preventDefault()
    onCook()
  }

  return (
    <section className="section cook" id="cook" aria-labelledby="cook-h">
      <form className="cook-form" onSubmit={submit}>
        <header className="section-head">
          <div>
            <h2 id="cook-h">Cook me something</h2>
            <p className="section-sub">A brand-new recipe, written around your tastes. Pick what you’re after, or leave it all and be surprised.</p>
          </div>
        </header>

        <Pick label="What">
          {IDEA_CATEGORIES.map((c) => <Pill key={c.id} on={want.kind === c.id} onClick={() => set({ kind: want.kind === c.id ? null : c.id })}>{c.label}</Pill>)}
        </Pick>
        <Pick label="In the mood for">
          {MOODS.map((m) => (
            <Pill key={m.id} on={want.moods.includes(m.id)} onClick={() => set({ moods: want.moods.includes(m.id) ? want.moods.filter((x) => x !== m.id) : [...want.moods, m.id] })}>{m.label}</Pill>
          ))}
        </Pick>
        <div className="cook-row">
          <Pick label="Ready in">
            {TIMES.map((t) => <Pill key={t} on={want.time === t} onClick={() => set({ time: want.time === t ? null : t })}>{t} min</Pill>)}
          </Pick>
          <Pick label="Clean or dirty">
            {LEANS.map((l) => <Pill key={l.id} on={want.lean === l.id} onClick={() => set({ lean: want.lean === l.id ? null : l.id })}>{l.label}</Pill>)}
          </Pick>
        </div>
        <label className="field cook-words">
          <span>Anything else? <i>Something to use up, a craving, a cuisine</i></span>
          <input type="text" maxLength={WORDS_MAX} placeholder="leftover rice and ground beef" value={want.words} onChange={(e) => set({ words: e.target.value })} />
        </label>

        <div className="cook-go">
          <button type="submit" className="btn btn-tomato" disabled={tastes !== 'ready' || cooking !== null}>{cooking ? 'Cooking…' : '🍳 Cook it up'}</button>
          {picky && <button type="button" className="link-btn" onClick={() => setWant(ANYTHING)}>Clear my picks</button>}
        </div>
        {tastes === 'error' && <p className="error" role="alert">Your tastes didn’t load, so nothing can be cooked yet. Reload the page to try again.</p>}
        <div className="cook-writer">
          <label className="pill pill-select">
            <span className="visually-hidden">Recipe writer</span>
            <select value={cook.writer} onChange={(e) => cook.setWriter(e.target.value as WriterId)}>
              {WRITERS.map((w) => <option key={w.id} value={w.id}>Claude {w.label}: {w.note}, {formatCents(guessCents(w))} each</option>)}
            </select>
          </label>
          {cook.key ? (
            <span>Key ending in <code>{cook.key.slice(-4)}</code> <button type="button" className="link-btn" onClick={() => cook.setKey('')}>Forget it</button></span>
          ) : (
            <button type="button" className="link-btn" onClick={onKey}>Connect to Claude</button>
          )}
        </div>
      </form>

      <div className="cook-stage" id="cook-stage">
        {cooking ? (
          <>
            <Pot foods={potFoods(kitchen)} busy />
            <p className="cook-status" role="status">{cooking.title ? <>Writing up <b>{cooking.title}</b></> : <b>Thinking of something good…</b>}</p>
            <p className="cook-hint">Have a look around. It’ll open when it’s ready.</p>
            <button type="button" className="btn btn-quiet" onClick={cook.cancel}>Cancel</button>
          </>
        ) : (
          <>
            {error && (
              <div className="error cook-error" role="alert">
                <p>{error.message}</p>
                {error.badKey && <button type="button" className="link-btn" onClick={onKey}>Add a new key</button>}
              </div>
            )}
            {latest ? (
              <>
                <article className="idea-card cook-card">
                  <span className="liked-tag">{kept.has(latest.recipe.slug) ? 'Saved' : 'Just cooked'}</span>
                  <Sticker name={latest.recipe.sticker} palette={latest.recipe.palette} tilt={-4} className="pop" />
                  <button type="button" className="idea-open idea-title" onClick={() => onOpen(latest.recipe)}>{latest.recipe.title}</button>
                  <span className="idea-stats"><b>{latest.recipe.kcal.toLocaleString()}</b> kcal · {latest.recipe.protein} g protein · {latest.recipe.time}</span>
                </article>
                {latest.cents !== null && <p className="cook-hint">That one cost {formatCents(latest.cents)}.</p>}
                {earlier.length > 0 && (
                  <div className="cook-earlier">
                    <h3>Cooked before that</h3>
                    <ul>
                      {earlier.map(({ recipe }) => (
                        <li key={recipe.slug}>
                          <button type="button" className="boost-chip" onClick={() => onOpen(recipe)}>
                            <Sticker name={recipe.sticker} palette={recipe.palette} />
                            <span>{recipe.title}{kept.has(recipe.slug) && <span className="visually-hidden"> (saved)</span>}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ) : (
              !error && <Pot foods={potFoods(kitchen)} />
            )}
          </>
        )}
      </div>
    </section>
  )
}

function Pick({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="day-field cook-pick">
      <legend>{label}</legend>
      <div className="pills">{children}</div>
    </fieldset>
  )
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" className="pill" aria-pressed={on} onClick={onClick}>{children}</button>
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
