import type { Ref } from 'react'
import type { Carryable } from '../lib/useCarry'
import { LayerSticker, Sticker } from '../stickers/Sticker'

export function PartArt({ part, tilt }: { part: Carryable; tilt?: number }) {
  if (part.layer) return <LayerSticker name={part.layer} tilt={tilt} />
  return part.sticker ? <Sticker name={part.sticker} palette={part.palette} tilt={tilt} /> : null
}

// Whatever is being carried right now, under the pointer. See lib/useCarry.ts.
export function Carried({ part, width, place }: { part: Carryable; width: number; place: Ref<HTMLDivElement> }) {
  return (
    <div className="carried" ref={place} aria-hidden="true">
      <div style={{ width }}><PartArt part={part} /></div>
    </div>
  )
}
