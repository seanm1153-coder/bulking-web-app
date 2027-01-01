import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { ideaText, KEEPS, tweakIdea, type Ahead, type BoosterId, type Idea, type Line } from '../data/ideas'
import { formatAmount, portionLabel, PORTIONS, scaleLine } from '../data/portion'
import { MAX_EACH, useApp, type Plate } from '../lib/app'
import { BUILT } from '../lib/build'
import { FULL_STACKED } from '../lib/bulk'
import { avoidedIn, MACROS, type Macro } from '../lib/preferences'
import { viewHref } from '../lib/route'
import { Sticker } from '../stickers/Sticker'
import { Clean } from './Clean'
import { CleanSlider } from './CleanSlider'
import { DayBars } from './DayBars'
import { Icon } from './Icon'
import { IdeaTiles } from './IdeaTiles'
import { Kcal } from './Kcal'
import { Rate } from './Rate'
import { Stage, type Piece } from './Stage'

const MORE: Record<Idea['category'], string> = { breakfast: 'More breakfasts', meals: 'More meals', shakes: 'More shakes', snacks: 'More snacks' }

export function IdeaView({ idea, plate, onAnother, canRate = true, footer }: {
  idea: Idea
  plate: Plate
  onAnother: () => void
  canRate?: boolean // not until a new recipe is saved
  footer?: ReactNode // for recipes from Cook: save or remove it
}) {
  const { boosters: all, ideas, liked, kept, prefs, play, toast, setPlate } = useApp()
  const [pieces, setPieces] = useState<Piece[]>(() => plate.pile.map((id, key) => ({ key, id })))
  const { portion, notch } = plate

  // Suggested boosters first, then the rest.
  const boosters = [...all.filter((b) => idea.boost.includes(b.id)), ...all.filter((b) => !idea.boost.includes(b.id))]
  const on = boosters.map((b) => ({ b, n: pieces.filter((p) => p.id === b.id).length })).filter((x) => x.n > 0)
  const tweaked = tweakIdea(idea, notch)
  // The recipe scales with the portion; boosters are what they say they are.
  const boosted = (m: Macro) => on.reduce((sum, { b, n }) => sum + b[m] * n, 0)
  const totals = Object.fromEntries(MACROS.map((m) => [m, Math.round(tweaked[m] * portion) + boosted(m)])) as Record<Macro, number>
  // When the recipe itself is the batch, a bigger portion is more of it, not a bigger recipe.
  const batch = idea.ahead && !idea.ahead.batch ? idea.ahead : null
  const lineText = (l: Line) => (batch ? l.text : scaleLine(l.text, portion))

  // Remembered while you look around, so coming back finds it as you left it.
  const pile = pieces.map((p) => p.id).join('.')
  useEffect(() => {
    setPlate(idea.slug, { pile: pile ? (pile.split('.') as BoosterId[]) : [] })
  }, [idea.slug, pile, setPlate])

  // A key is also a spot on the stage, so each new one takes the first free spot.
  function add(id: BoosterId) {
    setPieces((list) => {
      if (list.filter((p) => p.id === id).length >= MAX_EACH) return list
      const taken = new Set(list.map((p) => p.key))
      let key = 0
      while (taken.has(key)) key++
      return [...list, { key, id }]
    })
  }
  const takeOne = (id: BoosterId) => setPieces((list) => {
    const last = list.findLast((p) => p.id === id)
    return last ? list.filter((p) => p !== last) : list
  })

  const extra = on.map(({ b, n }) => ({ b, text: `${n > 1 ? `${n} × ` : ''}${b.amount} ${b.name.toLowerCase()}` }))
  async function copyList() {
    const lines = [...tweaked.ingredients.filter((l) => !l.gone).map(lineText), ...extra.map((x) => x.text)]
    try {
      await navigator.clipboard.writeText(`${idea.title}\n${lines.map((l) => `- ${l}`).join('\n')}`)
      toast(`Copied ${lines.length} ingredients.`)
    } catch {
      toast('Your browser didn’t allow copying.')
    }
  }

  const never = avoidedIn(ideaText(idea), prefs.prefs)
  const more = ideas.filter((i) => i.category === idea.category && i.slug !== idea.slug).sort((a, z) => z.kcal - a.kcal).slice(0, 4)
  const original = idea.source && { url: idea.source.url, title: `${idea.title}, the original` }

  return (
    <>
      <article className="idea">
        <div className="idea-stage" data-ground={idea.ground}>
          <div className="idea-total">
            <Kcal value={totals.kcal} full={FULL_STACKED} />
            <p><span><b>{totals.protein} g</b> protein</span> <span><b>{totals.carbs} g</b> carbs</span> <span><b>{totals.fat} g</b> fat</span></p>
          </div>
          <Stage idea={idea} pieces={pieces} boosters={all} onPeel={(key) => setPieces((list) => list.filter((p) => p.key !== key))} />
          <section className="tray" aria-labelledby="tray-h">
            <header>
              <h2 id="tray-h">Make it bigger</h2>
              {pieces.length > 0 && <button type="button" className="text-btn" onClick={() => setPieces([])}>Take it all off</button>}
            </header>
            <ul>
              {boosters.map((b) => {
                const n = pieces.filter((p) => p.id === b.id).length
                return (
                  <li key={b.id} className={n ? 'is-on' : ''}>
                    <button type="button" className="tray-add" aria-disabled={n >= MAX_EACH} onClick={() => add(b.id)}
                      aria-label={`Add ${b.name.toLowerCase()}, ${b.amount}, ${b.kcal} kcal${n ? `. ${n} added` : ''}`}>
                      <Sticker name={b.sticker} palette={b.palette} />
                      <b>+{b.kcal}</b>
                      <small>{b.name}</small>
                    </button>
                    {n > 0 && (
                      <button type="button" className="tray-less" aria-label={`Take off one ${b.name.toLowerCase()}`} onClick={() => takeOne(b.id)}>
                        <span>{n}</span><Icon name="minus" />
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        </div>

        <div className="idea-page">
          <nav className="idea-nav" aria-label="Recipe">
            <a className="btn btn-plain" href={viewHref('ideas')}><Icon name="back" />All ideas</a>
            <button type="button" className="btn btn-plain" onClick={onAnother}><Icon name="spin" />Another idea</button>
          </nav>

          <header className="idea-head">
            <h1 style={{ '--word': Math.max(...idea.title.split(/[\s-]+/).map((w) => w.length)) } as CSSProperties}>{idea.title}</h1>
            <p className="idea-blurb">{idea.blurb}</p>
            <p className="idea-facts">
              <b>{idea.time}</b>
              <Clean score={tweaked.score} />
              {idea.ahead && <b>{KEEPS[idea.ahead.keeps].label}</b>}
              {(kept.has(idea.slug) || !canRate) && <b>{idea.slug.startsWith(BUILT) ? 'Built by you' : 'Cooked for you'}</b>}
              {liked.has(idea.slug) && <b className="idea-liked"><Icon name="heart" fill />Liked</b>}
            </p>
            {never.length > 0 && <p className="warn">This one has something on your Never list: {never.map((p) => p.label.toLowerCase()).join(', ')}.</p>}
          </header>

          <section className="size" aria-labelledby="size-h">
            <div className="idea-row">
              <h2 id="size-h">{batch ? 'How many' : 'Portion'}</h2>
              <div className="choices" role="group" aria-labelledby="size-h">
                {PORTIONS.map((f) => (
                  <button key={f} type="button" className="chip" aria-pressed={portion === f} onClick={() => setPlate(idea.slug, { portion: f })}>
                    {batch ? formatAmount(f) : portionLabel(f)}
                  </button>
                ))}
              </div>
            </div>
            <DayBars totals={totals} />
          </section>

          <CleanSlider idea={idea} notch={notch} setNotch={(n) => setPlate(idea.slug, { notch: n })} tweaked={tweaked} boosters={boosters} portion={portion} />

          <section aria-labelledby="need-h">
            <div className="idea-row">
              <h2 id="need-h">You need{batch && <small>makes {batch.makes} {batch.unit}</small>}{!batch && portion !== 1 && <small>{portionLabel(portion)}</small>}</h2>
              <button type="button" className="text-btn" onClick={copyList}><Icon name="copy" />Copy the list</button>
            </div>
            <ul className="needs">
              {tweaked.ingredients.map((l, i) => <li key={i} className={l.gone ? 'is-gone' : l.changed ? 'is-new' : undefined}><Item line={l} text={lineText(l)} /></li>)}
              {extra.map(({ b, text }) => (
                <li key={b.id} className="needs-extra"><Tick>{text}</Tick><Sticker name={b.sticker} palette={b.palette} /></li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="do-h">
            <h2 id="do-h">Do this</h2>
            <ol className="steps-big">
              {tweaked.steps.filter((l) => !l.gone).map((l, i) => <li key={i} className={l.changed ? 'is-new' : undefined}><Tick number={i + 1}>{l.text}</Tick></li>)}
            </ol>
          </section>

          {idea.ahead && <MakeAhead ahead={idea.ahead} kcal={idea.kcal + boosted('kcal')} tweaked={notch !== 0} />}

          {canRate && <Rate idea={idea} />}

          <p className="fine">
            Calories and macros are rough estimates.
            {original && (
              <> Adapted from {idea.source!.name}’s recipe and made bigger. {IN_ARTIFACT
                ? <a className="text-btn" href={original.url} target="_blank" rel="noopener noreferrer">Watch the original</a>
                : <button type="button" className="text-btn" onClick={() => play(original)}>Watch the original</button>}</>
            )}
          </p>
          {footer}
        </div>
      </article>

      {more.length > 0 && (
        <section className="more" aria-labelledby="more-h">
          <h2 id="more-h">{MORE[idea.category]}</h2>
          <IdeaTiles ideas={more} />
        </section>
      )}
    </>
  )
}

// An ingredient, marked when the slider changed it or left it out.
function Item({ line, text }: { line: Line; text: string }) {
  if (line.gone) return <p className="gone"><s>{text}</s><span className="visually-hidden"> (left out)</span></p>
  return <Tick>{text}</Tick>
}

// Something to cross off while you cook.
function Tick({ number, children }: { number?: number; children: string }) {
  return (
    <label className="tick">
      <input type="checkbox" />
      <span className="tick-mark" aria-hidden="true">{number}<Icon name="check" /></span>
      <span className="tick-text">{children}</span>
    </label>
  )
}

// How to make it ahead: the batch (unless the recipe above already is one),
// how long it keeps, how to eat it, and what to add fresh. The total counts
// any boosters, since they go on every portion, but not the slider: the batch
// is the recipe as written.
function MakeAhead({ ahead, kcal, tweaked }: { ahead: Ahead; kcal: number; tweaked: boolean }) {
  return (
    <section className="ahead" aria-labelledby="ahead-h">
      <h2 id="ahead-h">Make it ahead</h2>
      <p className="ahead-sum"><b>{ahead.makes} {ahead.unit}</b>, {(kcal * ahead.makes).toLocaleString()} kcal in all.</p>
      <dl>
        <div><dt>Keeps</dt><dd>{ahead.lasts}</dd></div>
        <div><dt>To eat</dt><dd>{ahead.eat}</dd></div>
        {ahead.fresh && <div><dt>Add fresh</dt><dd>{ahead.fresh.join(', ')}</dd></div>}
      </dl>
      {ahead.batch && (
        <details>
          <summary>The recipe for {ahead.makes}</summary>
          <ul className="needs">{ahead.batch.ingredients.map((x) => <li key={x}><Tick>{x}</Tick></li>)}</ul>
          <ol className="steps-big">{ahead.batch.steps.map((x, i) => <li key={x}><Tick number={i + 1}>{x}</Tick></li>)}</ol>
          {tweaked && <p className="fine">This is the recipe as written, not the version on the slider.</p>}
        </details>
      )}
    </section>
  )
}
