import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { WEIGH_INS } from '../lib/learn'

const HEIGHT = 300
const PAD = { top: 14, right: 14, bottom: 34, left: 40 }
const LOW = 167
const HIGH = 177
const TICKS = [168, 170, 172, 174, 176]

// Daily weigh-ins next to their weekly averages. The numbers are made up, and
// it says so. Point at a week (or use the arrow keys) to read it.
export function WeighChart() {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [week, setWeek] = useState<number | null>(null)
  useEffect(() => {
    if (!box.current) return
    const size = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    size.observe(box.current)
    return () => size.disconnect()
  }, [])

  const inner = Math.max(0, width - PAD.left - PAD.right)
  const x = (day: number) => PAD.left + ((day + 0.5) / 56) * inner
  const y = (lb: number) => PAD.top + ((HIGH - lb) / (HIGH - LOW)) * (HEIGHT - PAD.top - PAD.bottom)
  const mid = (w: number) => x(w * 7 + 3)
  const point = (e: PointerEvent) => {
    const at = e.clientX - e.currentTarget.getBoundingClientRect().left - PAD.left
    setWeek(Math.max(0, Math.min(7, Math.floor((at / inner) * 8))))
  }
  const shown = week === null ? null : WEIGH_INS[week]

  return (
    <figure className="chart">
      <figcaption>
        <b>The days jump around. The average climbs.</b>
        <span>Eight made-up weeks of a good bulk, in pounds</span>
        <span className="chart-key"><i className="key-day" />Each morning<i className="key-week" />Weekly average</span>
      </figcaption>
      <div ref={box} className="chart-box">
        {width > 0 && (
          <svg
            width={width} height={HEIGHT} role="img" tabIndex={0}
            aria-label="Line chart. Daily weigh-ins swing by two or three pounds, while the weekly average climbs from about 170 to 175 pounds over eight weeks. The table below has the numbers."
            onPointerMove={point} onPointerDown={point} onPointerLeave={() => setWeek(null)} onBlur={() => setWeek(null)}
            onKeyDown={(e) => {
              const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
              if (!step) return
              e.preventDefault()
              setWeek((w) => (w === null ? (step > 0 ? 0 : 7) : Math.max(0, Math.min(7, w + step))))
            }}
          >
            {TICKS.map((t) => (
              <g key={t}><line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} className="grid" /><text x={PAD.left - 10} y={y(t) + 5} textAnchor="end">{t}</text></g>
            ))}
            {WEIGH_INS.map((_, w) => <text key={w} x={mid(w)} y={HEIGHT - 8} textAnchor="middle">{width < 460 ? w + 1 : `Week ${w + 1}`}</text>)}
            {week !== null && <line x1={mid(week)} x2={mid(week)} y1={PAD.top} y2={HEIGHT - PAD.bottom} className="cross" />}
            {WEIGH_INS.flatMap((w, i) => w.days.map((lb, d) => <circle key={`${i}-${d}`} cx={x(i * 7 + d)} cy={y(lb)} r={width < 460 ? 2.5 : 3.5} className={week === null || week === i ? 'day' : 'day is-dim'} />))}
            <polyline points={WEIGH_INS.map((w, i) => `${mid(i)},${y(w.average)}`).join(' ')} className="average" />
            {WEIGH_INS.map((w, i) => <circle key={i} cx={mid(i)} cy={y(w.average)} r={week === i ? 7.5 : 5.5} className="average-dot" />)}
          </svg>
        )}
        {shown && week !== null && (
          <p className="chart-tip" style={{ left: Math.max(84, Math.min(width - 84, mid(week))) }}>
            <b>{shown.average.toFixed(1)} lb</b> week {week + 1} average<br /><b>{shown.low.toFixed(1)} to {shown.high.toFixed(1)}</b> day to day
          </p>
        )}
      </div>
      <details>
        <summary>Show the numbers</summary>
        <table>
          <thead><tr><th scope="col">Week</th><th scope="col">Average</th><th scope="col">Lowest day</th><th scope="col">Highest day</th></tr></thead>
          <tbody>{WEIGH_INS.map((w, i) => <tr key={i}><th scope="row">{i + 1}</th><td>{w.average.toFixed(1)}</td><td>{w.low.toFixed(1)}</td><td>{w.high.toFixed(1)}</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  )
}
