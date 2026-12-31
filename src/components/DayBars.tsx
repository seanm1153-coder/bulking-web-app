import { useApp } from '../lib/app'
import { MACRO_NAMES, MACROS, type Macro } from '../lib/preferences'

// What share of the day's goals some food covers, one bar for each goal that's
// set. `amounts` adds the numbers ("2,580 of 2,600 kcal"). Without goals, a
// way to set them.
export function DayBars({ totals, title = 'Of your day', amounts = false }: { totals: Record<Macro, number>; title?: string; amounts?: boolean }) {
  const { prefs, openGoals } = useApp()
  const { goals } = prefs
  const set = MACROS.filter((m) => goals[m])
  if (prefs.status === 'loading') return null
  if (!set.length) {
    return <p className="share-none">How much of your day is this? <button type="button" className="text-btn" onClick={openGoals}>Set daily goals</button></p>
  }
  return (
    <div className={`share${amounts ? ' share-amounts' : ''}`}>
      <p className="share-head"><b>{title}</b><button type="button" className="text-btn" onClick={openGoals}>Edit goals</button></p>
      <ul>
        {set.map((m) => {
          const part = Math.round((totals[m] / goals[m]!) * 100)
          const text = `${totals[m].toLocaleString()} of ${goals[m]!.toLocaleString()} ${MACRO_NAMES[m].unit}`
          return (
            <li key={m} title={text}>
              <span>{MACRO_NAMES[m].label}</span>
              <span className={`share-bar${part > 110 ? ' is-over' : ''}`} aria-hidden="true"><i style={{ width: `${Math.min(part, 100)}%` }} /></span>
              <b>{part}%</b>
              <span className={amounts ? 'share-text' : 'visually-hidden'}>{text}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
