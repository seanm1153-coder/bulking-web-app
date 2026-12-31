import { useState } from 'react'
import { ideaFrom } from '../data/ideas'
import { useApp } from '../lib/app'
import { categoryById, displayTitle, isVideo, siteLabel, thumbnail, youtube, type Link } from '../lib/links'
import { ideaHref } from '../lib/route'
import { Sticker } from '../stickers/Sticker'
import { Icon } from './Icon'

// A saved link as a photo sticker. Shorts are tall, everything else is wide.
export function LinkCard({ link, tilt, onEdit, onFavorite }: {
  link: Link
  tilt: number
  onEdit: (link: Link) => void
  onFavorite: (link: Link) => void
}) {
  const { play } = useApp()
  const [imageFailed, setImageFailed] = useState(false)
  const cat = categoryById(link.category)
  const thumb = imageFailed || IN_ARTIFACT ? null : thumbnail(link) // other sites' pictures can't load there
  const yt = youtube(link.url)
  const idea = ideaFrom(link.url)
  // Until its real title arrives, a link that became an idea borrows its name.
  const title = link.title || !idea ? displayTitle(link) : idea.title
  const waiting = !IN_ARTIFACT && !link.title && !link.fetched && !idea

  return (
    <article className={`reel-card${yt?.short && !IN_ARTIFACT ? ' is-tall' : ''}`}>
      <a
        className="reel-media"
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        {...(idea ? { 'data-ground': idea.ground } : { style: { background: cat.color } })}
        aria-label={`${yt && !IN_ARTIFACT ? 'Play' : 'Open'} ${title}`}
        onClick={(e) => {
          if (!yt || IN_ARTIFACT || e.metaKey || e.ctrlKey || e.shiftKey) return
          e.preventDefault()
          play({ ...link, title })
        }}
      >
        {thumb
          ? <img src={thumb} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setImageFailed(true)} />
          : <Sticker name={idea?.sticker ?? cat.sticker} palette={idea?.palette} tilt={tilt} />}
        {isVideo(link) && <span className="play" aria-hidden="true"><Icon name="play" fill /></span>}
      </a>
      <div className="reel-text">
        <h2>{title}</h2>
        <p className="reel-site">{siteLabel(link)}, {cat.label.toLowerCase()}</p>
        {link.note && !(idea && link.note.startsWith('Made bigger in Ideas')) && <p className="reel-note">{link.note}</p>}
        {waiting && <p className="reel-note">Its picture is on the way.</p>}
        {idea && <a className="reel-idea" href={ideaHref(idea.slug)} data-ground={idea.ground}><Sticker name={idea.sticker} palette={idea.palette} />See the recipe</a>}
        <div className="reel-btns">
          <button type="button" className="round round-small star" aria-pressed={!!link.favorite}
            aria-label={`${link.favorite ? 'Remove from favorites' : 'Add to favorites'}: ${title}`} onClick={() => onFavorite(link)}><Icon name="star" fill={!!link.favorite} /></button>
          <button type="button" className="round round-small" aria-label={`Edit ${title}`} onClick={() => onEdit(link)}><Icon name="edit" /></button>
          <a className="round round-small" href={link.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${title} on ${siteLabel(link)}`}><Icon name="out" /></a>
        </div>
      </div>
    </article>
  )
}
