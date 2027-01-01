import { TRAP_KINDS, TRAPS } from '../data/learn'
import { Icon } from './Icon'
import { Rich } from './Rich'

// The mistakes, each with a way out. Tick the ones that are you and their
// fixes collect in a list.
export function Traps({ picked, setTrap }: { picked: string[]; setTrap: (id: string, on: boolean) => void }) {
  return TRAP_KINDS.map((k) => (
    <section key={k.id} className="traps">
      <h2>{k.title}</h2>
      <ul>
        {TRAPS.filter((t) => t.kind === k.id).map((t) => {
          const on = picked.includes(t.id)
          return (
            <li key={t.id} className={on ? 'is-me' : ''}>
              <div className="trap-head">
                <h3>{t.title}</h3>
                <button type="button" className="chip" aria-pressed={on} aria-label={`That’s me: ${t.title}`} onClick={() => setTrap(t.id, !on)}>
                  {on && <Icon name="check" />}That’s me
                </button>
              </div>
              <p><Rich text={t.why} /></p>
              <p className="trap-fix"><b>Instead</b> <Rich text={t.fix} /></p>
            </li>
          )
        })}
      </ul>
    </section>
  ))
}

export function FixList({ picked, setTrap }: { picked: string[]; setTrap: (id: string, on: boolean) => void }) {
  const mine = TRAPS.filter((t) => picked.includes(t.id))
  return (
    <div className="in-short fixes">
      <h2>Your fix list</h2>
      {mine.length === 0 ? <p>Tap “That’s me” on any you recognize, and what to do about it lands here.</p> : (
        <>
          <ul>
            {mine.map((t) => (
              <li key={t.id}>
                <span>{t.short}</span>
                <button type="button" aria-label={`Done with: ${t.short}`} title="Done with this one" onClick={() => setTrap(t.id, false)}><Icon name="check" /></button>
              </li>
            ))}
          </ul>
          {mine.length > 3 && <p>Start with the top one or two. Fixing everything at once is a trap as well.</p>}
        </>
      )}
    </div>
  )
}
