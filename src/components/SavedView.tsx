import { useState, type FormEvent } from 'react'
import { ideaFrom } from '../data/ideas'
import { useApp } from '../lib/app'
import { CATEGORIES, displayTitle, findUrl, normalizeUrl, siteLabel, type CategoryId, type Link } from '../lib/links'
import { Sticker } from '../stickers/Sticker'
import { Icon } from './Icon'
import { LinkCard } from './LinkCard'

type Filter = CategoryId | 'all' | 'favorites'

export function SavedView() {
  const { links: api, save, openSaver, openSetup } = useApp()
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')

  const count = (f: Filter) => api.links.filter((l) => matches(l, f)).length
  const q = query.trim().toLowerCase()
  const shown = api.links
    .filter((l) => matches(l, filter))
    .filter((l) => !q || [displayTitle(l), ideaFrom(l.url)?.title ?? '', l.note ?? '', siteLabel(l), l.url].some((s) => s.toLowerCase().includes(q)))

  const favorite = (link: Link) => void save((t) => api.update(link.id, { favorite: link.favorite ? undefined : true }, t))

  const filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All' },
    ...CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
    { id: 'favorites', label: 'Favorites' },
  ]
  const useful = filters.filter((f) => f.id === 'all' || f.id === filter || count(f.id) > 0)

  return (
    <div className="saved" data-ground="cobalt">
      <header className="saved-head">
        <h1>Saved</h1>
        <PasteBox onSave={(url) => openSaver({ url })} />
      </header>

      {api.links.length > 0 && (
        <div className="saved-tools">
          <div className="tabs" role="group" aria-label="Filter saved links">
            {useful.map((f) => (
              <button key={f.id} type="button" className="tab" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                <span className="nav-label" data-label={f.label}>{f.label}</span> <small>{count(f.id)}</small>
              </button>
            ))}
          </div>
          <label className="search">
            <Icon name="search" />
            <span className="visually-hidden">Search saved links</span>
            <input type="search" placeholder="Search saved" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        </div>
      )}

      {api.status === 'error' && <p className="warn" role="alert">{api.error} {!IN_ARTIFACT && <button type="button" className="text-btn" onClick={openSetup}>Check the setup</button>}</p>}

      {api.status === 'loading' ? (
        <div className="reels" aria-label="Loading saved links">{[0, 1, 2].map((i) => <div key={i} className="ghost" />)}</div>
      ) : shown.length > 0 ? (
        <div className="reels">
          {shown.map((link, i) => <LinkCard key={link.id} link={link} tilt={i % 2 ? 6 : -6} onEdit={(l) => openSaver({ editing: l })} onFavorite={favorite} />)}
        </div>
      ) : (
        <div className="nothing">
          <Sticker name="bookmark" tilt={-8} />
          <div>
            <h2>{api.links.length ? 'Nothing saved fits that.' : 'Nothing saved yet.'}</h2>
            {api.links.length
              ? <button type="button" className="btn" onClick={() => { setFilter('all'); setQuery('') }}>Show everything</button>
              : <p>Found a recipe video or a good post? Copy its link and paste it above.</p>}
          </div>
        </div>
      )}

      {!IN_ARTIFACT && (
        <aside className="saved-from">
          <p>Save from YouTube, TikTok or any website without opening this page.</p>
          <button type="button" className="btn" onClick={openSetup}>Set it up</button>
        </aside>
      )}
    </div>
  )
}

function PasteBox({ onSave }: { onSave: (url: string) => void }) {
  const [text, setText] = useState('')
  const [wrong, setWrong] = useState(false)

  function submit(e: FormEvent) {
    e.preventDefault()
    const url = findUrl(text) ?? normalizeUrl(text)
    setWrong(!url)
    if (!url) return
    setText('')
    onSave(url)
  }

  return (
    <form className="paste" onSubmit={submit}>
      <label htmlFor="paste">Paste a link to a recipe, video or post</label>
      <div>
        <input id="paste" type="text" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="youtube.com/shorts/…" value={text}
          aria-invalid={wrong} aria-describedby={wrong ? 'paste-wrong' : undefined} onChange={(e) => { setText(e.target.value); setWrong(false) }} />
        <button type="submit" className="btn btn-ink">Save it</button>
      </div>
      {wrong && <p id="paste-wrong" role="alert">That doesn’t look like a link. Paste the full web address.</p>}
    </form>
  )
}

function matches(link: Link, filter: Filter): boolean {
  if (filter === 'all') return true
  if (filter === 'favorites') return !!link.favorite
  return link.category === filter
}
