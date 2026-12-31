import { useState, type FormEvent } from 'react'
import { useApp } from '../lib/app'
import { MACRO_NAMES, MACROS, type Goals, type Macro } from '../lib/preferences'
import { Modal } from './Modal'

const toText = (goals: Goals) => Object.fromEntries(MACROS.map((m) => [m, goals[m] ? String(goals[m]) : ''])) as Record<Macro, string>

// Daily calories and macros, saved with your tastes. Any can be left blank.
export function GoalsDialog({ onClose }: { onClose: () => void }) {
  const { prefs, save } = useApp()
  const [draft, setDraft] = useState(() => toText(prefs.goals))

  const num = (m: Macro) => Number(draft[m]) || 0
  const fromMacros = 4 * num('protein') + 4 * num('carbs') + 9 * num('fat')
  const off = MACROS.every((m) => num(m) > 0) && Math.abs(fromMacros - num('kcal')) / num('kcal') > 0.05

  // From calories and protein: a quarter of the calories from fat, the rest carbs.
  function splitRest() {
    const fat = Math.round((num('kcal') * 0.25) / 9)
    const carbs = Math.max(0, Math.round((num('kcal') - 4 * num('protein') - 9 * fat) / 4))
    setDraft((d) => ({ ...d, carbs: String(carbs), fat: String(fat) }))
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const before = prefs.goals
    onClose()
    void save((t) => prefs.setGoals(Object.fromEntries(MACROS.map((m) => [m, num(m)])), t), {
      text: 'Goals saved.',
      action: { label: 'Undo', run: () => void save((t) => prefs.setGoals(before, t)) },
    })
  }

  return (
    <Modal label="Daily goals" onClose={onClose} className="goals-modal">
      <form className="link-form" onSubmit={submit}>
        <h2>Daily goals</h2>
        <p>What you’re aiming to eat in a day. Each recipe shows what share of it that is. Leave any of them blank.</p>
        <div className="goals-grid">
          {MACROS.map((m) => (
            <label key={m} className="field">
              <span>{MACRO_NAMES[m].label} <i>{MACRO_NAMES[m].unit}</i></span>
              <input type="number" inputMode="numeric" min={0} step={1} value={draft[m]} onChange={(e) => setDraft((d) => ({ ...d, [m]: e.target.value }))} />
            </label>
          ))}
        </div>
        {num('kcal') > 0 && num('protein') > 0 && (
          <p><button type="button" className="text-btn" onClick={splitRest}>Work out carbs and fat</button> with a quarter of the calories from fat.</p>
        )}
        {off && <p className="warn" role="status">Those add up to {fromMacros.toLocaleString()} kcal, not {num('kcal').toLocaleString()}. That’s fine if you meant it.</p>}
        <div className="form-actions">
          <button type="button" className="btn btn-plain" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-ink btn-big">Save goals</button>
        </div>
      </form>
    </Modal>
  )
}
