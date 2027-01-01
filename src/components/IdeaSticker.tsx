import type { CSSProperties } from 'react'
import { BUILDS } from '../data/build'
import type { Idea } from '../data/ideas'
import { stackUp } from '../lib/stack'
import { heap } from '../lib/tumble'
import { LAYERS } from '../stickers/layers'
import { STICKERS } from '../stickers/shapes'
import { Border, Face, Sticker } from '../stickers/Sticker'
import { BOWL_BACK, BOWL_FRONT } from '../stickers/vessels'

// An idea's sticker. Burgers and bowls you built look like the one you built.
export function IdeaSticker({ idea, tilt = 0, className = '' }: { idea: Pick<Idea, 'sticker' | 'palette' | 'built'>; tilt?: number; className?: string }) {
  const { built } = idea
  if (!built || built.kind === 'shake') return <Sticker name={idea.sticker} palette={idea.palette} tilt={tilt} className={className} />
  return (
    <svg className={`sticker ${className}`} viewBox="-18 -18 236 236" style={{ '--tilt': `${tilt}deg` } as CSSProperties} aria-hidden="true">
      {built.kind === 'burger' ? <Burger ids={built.things} /> : <Bowl ids={built.things} />}
    </svg>
  )
}

const partsOf = (kind: 'burger' | 'bowl', ids: string[]) => ids.flatMap((id) => BUILDS[kind].parts.find((p) => p.id === id) ?? [])

// The outline stays about as thick as on every other sticker, however tall.
function Burger({ ids }: { ids: string[] }) {
  const layers = partsOf('burger', ids).flatMap((p, key) => (p.layer ? [{ key, name: p.layer, rise: LAYERS[p.layer].rise }] : []))
  const { placed, top } = stackUp(layers, LAYERS.bottomBun.rise, null, null)
  const all = [{ name: 'bottomBun' as const, at: 0 }, ...placed, { name: 'topBun' as const, at: top }]
  const height = top + LAYERS.topBun.up
  const scale = Math.min(0.98, 182 / height)
  const at = (y: number) => `translate(${100 - 100 * scale} ${100 + (height * scale) / 2 - y * scale}) scale(${scale})`
  return (
    <>
      {all.map((l, i) => <g key={i} transform={at(l.at)}><Border shapes={LAYERS[l.name].shapes} cut={5 + 17 / scale} /></g>)}
      {all.map((l, i) => <g key={i} transform={at(l.at)}><Face shapes={LAYERS[l.name].shapes} ink={2 + 3 / scale} /></g>)}
    </>
  )
}

function Bowl({ ids }: { ids: string[] }) {
  const parts = partsOf('bowl', ids)
  const { r, spots } = heap(parts.length)
  const size = (r * 3) / 236
  const high = Math.min(200, ...spots.map((s) => s.y - r * 1.3))
  const scale = Math.min(0.5, 184 / (408 - high))
  return (
    <g transform={`translate(${100 - 200 * scale} ${100 - ((408 + high) / 2) * scale}) scale(${scale})`}>
      <Border shapes={BOWL_BACK} cut={44} />
      <Face shapes={BOWL_BACK} ink={10} />
      {/* The back of the heap first, so the front row overlaps it. */}
      {parts.map((p, i) => ({ p, i })).reverse().map(({ p, i }) => p.sticker && (
        <g key={i} transform={`translate(${spots[i].x} ${spots[i].y}) rotate(${((i * 37) % 25) - 12}) scale(${size}) translate(-100 -100)`}>
          <Border shapes={STICKERS[p.sticker]} />
          <Face shapes={STICKERS[p.sticker]} palette={p.palette} ink={6} />
        </g>
      ))}
      <Face shapes={BOWL_FRONT} ink={10} />
    </g>
  )
}
