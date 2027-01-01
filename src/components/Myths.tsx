import { useEffect, useRef, useState } from 'react'
import { MYTHS } from '../data/learn'
import { Icon } from './Icon'
import { Rich } from './Rich'

// True or false, one at a time.
export function Myths() {
  const [answers, setAnswers] = useState<boolean[]>([])
  const [at, setAt] = useState(0)
  const top = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  // The button that was pressed is gone, so the focus goes to what's new.
  useEffect(() => { if (moved.current) top.current?.focus({ preventScroll: true }) }, [at])

  const go = (n: number) => { moved.current = true; setAt(n) }
  const right = answers.filter((a, i) => a === MYTHS[i].answer).length
  const myth = MYTHS[at]
  const answer = answers[at]
  const ok = answer === myth?.answer

  return (
    <section className="myths" aria-label="True or false">
      <p className="myths-count">
        <b>True or false?</b>
        <span className="myth-dots" aria-hidden="true">
          {MYTHS.map((m, i) => <i key={m.says} className={i < answers.length ? (answers[i] === m.answer ? 'is-right' : 'is-wrong') : i === at ? 'is-here' : ''} />)}
        </span>
        <span className="visually-hidden">{myth ? `${at + 1} of ${MYTHS.length}` : 'Done'}</span>
      </p>
      {myth ? (
        <>
          <h2 ref={top} tabIndex={-1} key={at}>{myth.says}</h2>
          {answer === undefined ? (
            <div className="myth-btns">
              {[true, false].map((a) => <button key={String(a)} type="button" className="btn btn-big" onClick={() => setAnswers([...answers, a])}>{a ? 'True' : 'False'}</button>)}
            </div>
          ) : (
            <div className="myth-says">
              <p role="status"><b className="myth-verdict"><Icon name={ok ? 'check' : 'close'} />{ok ? 'Right.' : 'Not quite.'} It’s {myth.answer ? 'true' : 'false'}.</b> <Rich text={myth.because} /></p>
              <button type="button" className="btn btn-ink btn-big" onClick={() => go(at + 1)}>{at + 1 < MYTHS.length ? 'Next one' : 'See how you did'}</button>
            </div>
          )}
        </>
      ) : (
        <>
          <h2 ref={top} tabIndex={-1}>{right} out of {MYTHS.length}</h2>
          <div className="myth-says">
            <p>{right === MYTHS.length ? 'Nothing left to teach you here. Go and eat something.' : right >= MYTHS.length - 2 ? 'You know your stuff. The lessons fill in the gaps.' : 'Most of these fool most people. The lessons above explain every one.'}</p>
            <button type="button" className="btn btn-big" onClick={() => { setAnswers([]); go(0) }}>Go again</button>
          </div>
        </>
      )}
    </section>
  )
}
