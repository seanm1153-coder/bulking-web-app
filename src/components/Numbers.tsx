import type { ReactNode } from 'react'
import { useApp } from '../lib/app'
import { ACTIVE, gainText, goalsFrom, LIFTED, switchUnits, workOut, type Body, type Formula } from '../lib/learn'
import { MACROS } from '../lib/preferences'
import { lessonHref, viewHref } from '../lib/route'
import { Kcal } from './Kcal'

const DAY = { full: 3800, skinny: 1500 } // kcal, for a whole day of food

const FORMULAS: { id: Formula; label: string }[] = [{ id: 'male', label: 'Male' }, { id: 'female', label: 'Female' }, { id: 'both', label: 'Halfway between' }]

function Choice({ name, on, onPick, children }: { name: string; on: boolean; onPick: () => void; children: ReactNode }) {
  return <label className="chip"><input type="radio" name={name} checked={on} onChange={onPick} />{children}</label>
}

// Weight, height and the rest. Nothing typed here leaves this browser.
export function NumbersForm({ body, setBody }: { body: Body; setBody: (b: Body) => void }) {
  const set = (change: Partial<Body>) => setBody({ ...body, ...change })
  const field = (key: 'weight' | 'feet' | 'inches' | 'cm' | 'age', label: string, unit: string) => (
    <label className="field">
      <span>{label || <span className="visually-hidden">Height</span>} {unit && <i>{unit}</i>}</span>
      <input type="number" inputMode="decimal" min={0} value={body[key]} onChange={(e) => set({ [key]: e.target.value })} />
    </label>
  )
  const us = body.units === 'us'
  return (
    <form className="numbers" onSubmit={(e) => e.preventDefault()}>
      <fieldset>
        <legend className="visually-hidden">Units</legend>
        <div className="chips">
          <Choice name="units" on={us} onPick={() => setBody(switchUnits(body, 'us'))}>Pounds and feet</Choice>
          <Choice name="units" on={!us} onPick={() => setBody(switchUnits(body, 'metric'))}>Kilos and cm</Choice>
        </div>
      </fieldset>
      <div className={`numbers-row${us ? ' is-us' : ''}`}>
        {field('weight', 'Weight', us ? 'lb' : 'kg')}
        {us ? <>{field('feet', 'Height', 'ft')}{field('inches', '', 'in')}</> : field('cm', 'Height', 'cm')}
        {field('age', 'Age', '')}
      </div>
      <fieldset>
        <legend>Sex <small>The formula has two versions</small></legend>
        <div className="chips">{FORMULAS.map((f) => <Choice key={f.id} name="formula" on={body.formula === f.id} onPick={() => set({ formula: f.id })}>{f.label}</Choice>)}</div>
      </fieldset>
      <fieldset>
        <legend>A normal day <small>If you’re between two, pick the lower</small></legend>
        <div className="options">
          {ACTIVE.map((a) => (
            <label key={a.id} className="option">
              <input type="radio" name="active" checked={body.active === a.id} onChange={() => set({ active: a.id })} />
              <b>{a.label}</b><span>{a.says}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Lifting regularly for</legend>
        <div className="chips">{LIFTED.map((l) => <Choice key={l.id} name="lifted" on={body.lifted === l.id} onPick={() => set({ lifted: l.id })}>{l.label}</Choice>)}</div>
      </fieldset>
      <p className="fine">What you type stays in this browser. Only the goals are saved, and only if you say so.</p>
    </form>
  )
}

const WHY = {
  blank: 'Fill this in and your calories, protein and pace show up here.',
  range: 'One of those doesn’t look right. Check the weight, height and age.',
  young: 'This math is for adults. If you’re under 18 you’re still growing, so skip the numbers: eat plenty, train with someone who can coach you, and ask a doctor or dietitian if you’re worried about your weight.',
}

export function NumbersResult({ body }: { body: Body }) {
  const { prefs, save } = useApp()
  const worked = workOut(body)
  if ('missing' in worked) return <p className="numbers-wait">{WHY[worked.missing]}</p>
  const { numbers: n } = worked
  const goals = goalsFrom(n)
  const same = MACROS.every((m) => prefs.goals[m] === goals[m])

  function keep() {
    const before = prefs.goals
    void save((t) => prefs.setGoals(goals, t), {
      text: 'Goals saved.',
      action: { label: 'Undo', run: () => void save((t) => prefs.setGoals(before, t)) },
    })
  }

  return (
    <div className="numbers-result">
      <p>Eat about</p>
      <Kcal value={n.kcal} full={DAY.full} skinny={DAY.skinny} />
      <p>a day. That’s <b>{n.surplus}</b> over the <b>{n.maintenance.toLocaleString('en-US')}</b> you likely burn.</p>
      <dl>
        <div><dt>Protein</dt><dd><b>{n.protein} g</b> <span>anywhere from {n.proteinRange[0]} to {n.proteinRange[1]} works</span></dd></div>
        <div><dt>Carbs</dt><dd><b>{n.carbs} g</b></dd></div>
        <div><dt>Fat</dt><dd><b>{n.fat} g</b></dd></div>
        <div><dt>Gain</dt><dd><b>{gainText(n.gainKg, body.units)} a week</b> <span>{gainText(n.gainKg, body.units, 12)} in 12 weeks</span></dd></div>
      </dl>
      {n.bmi < 18.5 && <p className="numbers-note">That’s a low weight for your height. Gaining should do you good, but see a doctor first, especially if you’ve lost weight without trying.</p>}
      {n.bmi >= 30 && <p className="numbers-note">You may not need a surplus yet. With more body fat to draw on, you can often build muscle eating around {n.maintenance.toLocaleString('en-US')} or less. Protein is set from a lower weight, since it’s muscle that needs it. <a href={lessonHref('surplus')}>Here’s why</a>.</p>}
      <p className="numbers-keep">
        {same ? <><b>These are your goals.</b> <a href={viewHref('day')}>Build a day around them</a></> : (
          <>
            <button type="button" className="btn btn-ink btn-big" onClick={keep}>Use these as my goals</button>
            {prefs.goals.kcal ? <span>Now set to {prefs.goals.kcal.toLocaleString('en-US')} kcal</span> : null}
          </>
        )}
      </p>
    </div>
  )
}
