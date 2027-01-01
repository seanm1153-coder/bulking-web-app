import { createElement, type CSSProperties } from 'react'
import { LAYERS, type LayerName } from './layers'
import { PALETTE, STICKERS, type Palette, type Shape, type StickerName } from './shapes'

const DIE_CUT = 22 // width of the white border, in sticker units

function paint(s: Shape, pal: typeof PALETTE, key: number) {
  if (s.line) {
    return createElement(s.el, { key, ...s.a, fill: 'none', stroke: pal[s.line], strokeWidth: s.w ?? 5, strokeDasharray: s.dash })
  }
  return createElement(s.el, { key, ...s.a, fill: pal[s.fill ?? 'white'], ...(s.flat ? { stroke: 'none' } : {}) })
}

// The two halves of a sticker: a white border, and the drawing that goes on it.
export function Border({ shapes, cut = DIE_CUT }: { shapes: Shape[]; cut?: number }) {
  return (
    <g fill="#fff" stroke="#fff" strokeWidth={cut} strokeLinejoin="round" strokeLinecap="round">
      {shapes.filter((s) => !s.flat).map((s, i) => createElement(s.el, { key: i, ...s.a, ...(s.line ? { fill: 'none' } : {}) }))}
    </g>
  )
}
export function Face({ shapes, palette, ink = 5 }: { shapes: Shape[]; palette?: Palette; ink?: number }) {
  const pal = { ...PALETTE, ...palette }
  return (
    <g stroke={pal.ink} strokeWidth={ink} strokeLinejoin="round" strokeLinecap="round">
      {shapes.map((s, i) => paint(s, pal, i))}
    </g>
  )
}

// A list of shapes as a sticker. `cut={0}` leaves the border off, for something
// in front of its other half.
export function Art({ shapes, box, palette, ink = 5, cut = DIE_CUT, face = true, tilt = 0, title, className = '' }: {
  shapes: Shape[]
  box: string
  palette?: Palette
  ink?: number // width of the outline
  cut?: number
  face?: boolean // the drawing itself; without it there's only the border
  tilt?: number
  title?: string
  className?: string
}) {
  return (
    <svg
      className={className}
      viewBox={box}
      style={{ '--tilt': `${tilt}deg` } as CSSProperties}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {cut > 0 && <Border shapes={shapes} cut={cut} />}
      {face && <Face shapes={shapes} palette={palette} ink={ink} />}
    </svg>
  )
}

export function Sticker({ name, palette, tilt, title, className = '' }: {
  name: StickerName
  palette?: Palette
  tilt?: number
  title?: string
  className?: string
}) {
  return <Art shapes={STICKERS[name]} box="-18 -18 236 236" palette={palette} tilt={tilt} title={title} className={`sticker ${className}`} />
}

export const LAYER_EDGE = 18 // room around a layer for its white border

// `only` draws just the white border or just the layer, so a whole stack can
// share one border.
export function LayerSticker({ name, tilt, only }: { name: LayerName; tilt?: number; only?: 'border' | 'face' }) {
  const { shapes, up, down } = LAYERS[name]
  return <Art shapes={shapes} cut={only === 'face' ? 0 : undefined} face={only !== 'border'} box={`${-LAYER_EDGE} ${-up - LAYER_EDGE} ${200 + 2 * LAYER_EDGE} ${up + down + 2 * LAYER_EDGE}`} tilt={tilt} className="sticker" />
}
