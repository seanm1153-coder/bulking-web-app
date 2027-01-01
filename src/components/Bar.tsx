import type { CSSProperties } from 'react'
import type { Route, ViewId } from '../lib/route'
import { viewHref } from '../lib/route'
import { Sticker } from '../stickers/Sticker'
import type { StickerName } from '../stickers/shapes'
import { Icon } from './Icon'

// `short` is for the phone tab bar, where eight have to fit.
const VIEWS: { id: ViewId; label: string; short?: string; sticker: StickerName }[] = [
  { id: 'ideas', label: 'Ideas', sticker: 'burger' },
  { id: 'cook', label: 'Cook', sticker: 'pot' },
  { id: 'build', label: 'Build', sticker: 'shake' },
  { id: 'day', label: 'Day', sticker: 'egg' },
  { id: 'boosters', label: 'Boosters', short: 'Boost', sticker: 'pbJar' },
  { id: 'learn', label: 'Learn', sticker: 'book' },
  { id: 'tastes', label: 'Tastes', sticker: 'heart' },
  { id: 'saved', label: 'Saved', sticker: 'bookmark' },
]

// The name puts on weight from S to s, like everything else here.
export function Logo() {
  const letters = [...'Surplus']
  return (
    <span className="logo" aria-hidden="true">
      {letters.map((l, i) => <span key={i} style={{ '--bulk': i / (letters.length - 1), '--i': i } as CSSProperties}>{l}</span>)}
    </span>
  )
}

// The header. On a phone its links move to a tab bar at the bottom.
export function Bar({ route, connected, onSave, onSetup }: {
  route: Route
  connected: boolean
  onSave: () => void
  onSetup: () => void
}) {
  const here: ViewId = route.view === 'idea' ? 'ideas' : route.view === 'lesson' ? 'learn' : route.view
  return (
    <header className="bar">
      <a className="bar-logo" href={viewHref('ideas')} aria-label="Surplus, home"><Logo /></a>
      <nav className="nav" aria-label="Main">
        {VIEWS.map((v) => (
          <a key={v.id} href={viewHref(v.id)} aria-current={here === v.id ? 'page' : undefined}>
            <Sticker name={v.sticker} />
            <span className="nav-label" data-label={v.label} data-short={v.short}>{v.short ? <><span className="nav-long">{v.label}</span><span className="nav-short">{v.short}</span></> : v.label}</span>
          </a>
        ))}
      </nav>
      <div className="bar-actions">
        {!IN_ARTIFACT && (
          <button type="button" className="btn btn-plain btn-setup" onClick={onSetup}>
            <Icon name="gear" /><span>Setup</span>
            {!connected && <i className="dot" title="Not connected to GitHub yet" />}
          </button>
        )}
        <button type="button" className="btn btn-ink" onClick={onSave}><Icon name="plus" />Save a link</button>
      </div>
    </header>
  )
}
