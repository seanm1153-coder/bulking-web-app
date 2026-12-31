import type { CSSProperties } from 'react'
import { CLEAN_LEVELS, type Idea } from '../data/ideas'
import { useApp } from '../lib/app'
import { bulk } from '../lib/bulk'
import { ideaHref } from '../lib/route'
import { Sticker } from '../stickers/Sticker'
import { Icon } from './Icon'
import { Kcal } from './Kcal'

const TILTS = [-5, 4, -3, 6, -6, 3]

// A wall of color. Bigger meals take up more of it: each tile's width follows
// its calories, and every row stretches to fill the screen.
export function IdeaTiles({ ideas }: { ideas: Idea[] }) {
  const { liked } = useApp()
  return (
    <ul className="tiles">
      {ideas.map((idea, n) => (
        <li key={idea.slug} style={{ '--bulk': bulk(idea.kcal) } as CSSProperties}>
          <a className="tile" data-ground={idea.ground} href={ideaHref(idea.slug)}>
            <Kcal value={idea.kcal} />
            {liked.has(idea.slug) && <span className="tile-liked"><Icon name="heart" fill /><span className="visually-hidden">Liked</span></span>}
            <span className="tile-food" data-food={idea.slug}><Sticker name={idea.sticker} palette={idea.palette} tilt={TILTS[n % TILTS.length]} /></span>
            <span className="tile-text">
              <span className="tile-title">{idea.title}</span>
              <span className="tile-facts"><span>{idea.protein} g protein</span> <span>{CLEAN_LEVELS[idea.clean.score]}</span> <span>{idea.time}</span></span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}
