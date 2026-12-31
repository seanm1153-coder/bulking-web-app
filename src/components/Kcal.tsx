import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { bulk, FULL } from '../lib/bulk'
import { calm } from '../lib/useRoute'

const COUNT_MS = 520

// Rolls from the old number to the new one. The timer lands it even in a
// background tab, where animation frames stop.
function useCount(target: number): number {
  const [shown, setShown] = useState(target)
  const from = useRef(target)

  useEffect(() => {
    const start = from.current
    if (start === target) return
    from.current = target
    const still = calm() || document.hidden
    const began = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - began) / COUNT_MS)
      setShown(Math.round(start + (target - start) * (1 - (1 - t) ** 3)))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    if (!still) frame = requestAnimationFrame(tick)
    const land = setTimeout(() => setShown(target), still ? 0 : COUNT_MS + 100)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(land)
    }
  }, [target])

  return shown
}

// A calorie number that gets fatter as it goes up. See lib/bulk.ts.
export function Kcal({ value, full = FULL, skinny, plus = false, className = '' }: {
  value: number
  full?: number
  skinny?: number
  plus?: boolean
  className?: string
}) {
  const shown = useCount(value)
  return (
    <span className={`kcal ${className}`} style={{ '--bulk': bulk(value, full, skinny) } as CSSProperties}>
      <span className="kcal-n" aria-hidden="true">{plus && '+'}{shown.toLocaleString('en-US')}</span>
      <span className="kcal-u" aria-hidden="true">kcal</span>
      <span className="visually-hidden">{plus && 'plus '}{value} kcal</span>
    </span>
  )
}
