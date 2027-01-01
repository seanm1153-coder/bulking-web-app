import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { CLEAN_LEVELS, IDEA_CATEGORIES, type Idea } from '../data/ideas'
import { useApp } from '../lib/app'
import { browse, EVERYTHING, feedPool, QUICK_MINUTES, randomIdea, SORTS, type Browse, type Feed, type SortId } from '../lib/browse'
import { ideaHref, viewHref } from '../lib/route'
import { calm } from '../lib/useRoute'
import { Sticker } from '../stickers/Sticker'
import { IdeaSticker } from './IdeaSticker'
import { Icon } from './Icon'
import { IdeaTiles } from './IdeaTiles'
import { Kcal } from './Kcal'

type Hidden = { count: number; labels: string[]; down: number }

export function IdeasView({ pick, onPick, feed, setFeed, filters, setFilters, hidden }: {
  pick: Idea | null
  onPick: (idea: Idea) => void
  feed: Feed
  setFeed: (feed: Feed) => void
  filters: Browse
  setFilters: (next: Browse) => void
  hidden: Hidden
}) {
  const { ideas, liked } = useApp()
  const shown = browse(ideas, filters, liked)
  const set = (patch: Partial<Browse>) => setFilters({ ...filters, ...patch })
  const inCategory = (id: Browse['category']) => browse(ideas, { ...filters, category: id }, liked).length

  return (
    <>
      <Featured idea={pick} ideas={ideas} onPick={onPick} feed={feed} setFeed={setFeed} />

      <section aria-labelledby="ideas-h">
        <h2 id="ideas-h" className="visually-hidden">All ideas</h2>
        <div className="shelf-bar">
          <div className="tabs" role="group" aria-label="Kind of meal">
            {[{ id: 'all' as const, label: 'All' }, ...IDEA_CATEGORIES].map((c) => (
              <button key={c.id} type="button" className="tab" aria-pressed={filters.category === c.id} onClick={() => set({ category: c.id })}>
                <span className="nav-label" data-label={c.label}>{c.label}</span> <small>{inCategory(c.id)}</small>
              </button>
            ))}
          </div>
          <div className="shelf-tools">
            {(liked.size > 0 || filters.liked) && (
              <button type="button" className="chip" aria-pressed={filters.liked} onClick={() => set({ liked: !filters.liked })}><Icon name="heart" fill={filters.liked} />Liked</button>
            )}
            <button type="button" className="chip" aria-pressed={filters.quick} onClick={() => set({ quick: !filters.quick })}>{QUICK_MINUTES} min or less</button>
            <button type="button" className="chip" aria-pressed={filters.ahead} onClick={() => set({ ahead: !filters.ahead })}>Make ahead</button>
            <label className="select">
              <span className="visually-hidden">Sort by</span>
              <select value={filters.sort} onChange={(e) => set({ sort: e.target.value as SortId })}>
                {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </label>
            <label className="search">
              <Icon name="search" />
              <span className="visually-hidden">Search ideas</span>
              <input type="search" placeholder="Chicken, rice, eggs" value={filters.query} onChange={(e) => set({ query: e.target.value })} />
            </label>
          </div>
        </div>

        <p className="visually-hidden" role="status">{shown.length} {shown.length === 1 ? 'idea' : 'ideas'}</p>
        {shown.length > 0 ? (
          <IdeaTiles ideas={shown} />
        ) : (
          <div className="nothing">
            <Sticker name="jar" tilt={-8} />
            <div>
              <h3>Nothing here fits that.</h3>
              <button type="button" className="btn btn-ink" onClick={() => setFilters({ ...EVERYTHING, sort: filters.sort })}>Show every idea</button>
            </div>
          </div>
        )}
        <HiddenNote hidden={hidden} />
      </section>
    </>
  )
}

function HiddenNote({ hidden }: { hidden: Hidden }) {
  if (!hidden.count && !hidden.down) return null
  const parts = [
    hidden.count > 0 && `${hidden.count} with ${hidden.labels.join(', ').toLowerCase()}`,
    hidden.down > 0 && `${hidden.down} you gave a thumbs down`,
  ].filter(Boolean)
  return <p className="hidden-note">Not showing {parts.join(' or ')}. <a href={viewHref('tastes')}>Change your tastes</a></p>
}

const FEEDS: { id: Feed; label: string }[] = [{ id: 'any', label: 'Anything' }, { id: 'clean', label: 'Clean' }, { id: 'dirty', label: 'Dirty' }]
const FLY_PAST = 7 // stickers that go by before it stops
const SPIN_MS = 1250

// One idea, as big as it goes. "Feed me another" spins the food like a slot
// machine: the number starves while it spins and swells when it lands.
function Featured({ idea, ideas, onPick, feed, setFeed }: { idea: Idea | null; ideas: Idea[]; onPick: (idea: Idea) => void; feed: Feed; setFeed: (feed: Feed) => void }) {
  const [reel, setReel] = useState<Idea[] | null>(null)
  const landing = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(landing.current), [])

  function spin(from: Feed) {
    const pool = feedPool(ideas, from)
    const next = randomIdea(pool, idea)
    if (!next || !idea || reel) return
    if (calm() || document.hidden) return onPick(next)
    const strip = [idea]
    while (strip.length < FLY_PAST) strip.push(randomIdea(pool, strip.at(-1)) ?? next)
    setReel([...strip, next])
    landing.current = setTimeout(() => {
      onPick(next)
      setReel(null)
    }, SPIN_MS)
  }

  if (!idea) return <section className="featured" aria-hidden="true" />
  const foods = reel ?? [idea]

  return (
    <section className={`featured${reel ? ' is-spinning' : ''}`} data-ground={idea.ground} aria-labelledby="featured-h">
      <Kcal value={reel ? 0 : idea.kcal} className={`featured-kcal${idea.kcal >= 1000 ? ' is-long' : ''}`} />
      <div className="reel" aria-hidden="true">
        <div className="reel-strip" style={{ '--steps': foods.length - 1, animationDuration: `${SPIN_MS}ms` } as CSSProperties}>
          {[...foods].reverse().map((food, i) => (
            <a key={`${food.slug}-${foods.length - i}`} className="reel-food" href={ideaHref(food.slug)} tabIndex={-1} {...(reel ? {} : { 'data-food': food.slug })}>
              <IdeaSticker idea={food} tilt={-6} />
            </a>
          ))}
        </div>
      </div>
      <div className="featured-text">
        <h1 id="featured-h" key={idea.slug} style={{ '--fit': Math.max(0.62, Math.min(1, 24 / idea.title.length)) } as CSSProperties}>{idea.title}</h1>
        <p className="featured-facts"><span><b>{idea.protein} g</b> protein</span> <b>{idea.time}</b> <b>{CLEAN_LEVELS[idea.clean.score]}</b></p>
        <div className="featured-btns">
          <a className="btn btn-ink btn-big" href={ideaHref(idea.slug)}>Get the recipe</a>
          <button type="button" className="btn btn-big" aria-disabled={!!reel} onClick={() => spin(feed)}><Icon name="spin" />Feed me another</button>
        </div>
        <div className="feeds" role="group" aria-label="What to feed you">
          {FEEDS.map((f) => (
            <button key={f.id} type="button" className="tab" aria-pressed={feed === f.id} onClick={() => { if (reel) return; setFeed(f.id); if (f.id !== feed) spin(f.id) }}>
              <span className="nav-label" data-label={f.label}>{f.label}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
