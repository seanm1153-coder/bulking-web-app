import { BASICS, DOCTOR, LESSONS, type LessonId } from '../data/learn'
import { nextUp, workOut, type Learned } from '../lib/learn'
import { lessonHref } from '../lib/route'
import { mealsFrom } from '../lib/stash'
import { Sticker } from '../stickers/Sticker'
import type { StickerName } from '../stickers/shapes'
import { Icon } from './Icon'
import { Myths } from './Myths'

const TILTS = [-5, 4, -3, 6, -4, 5, -4, 3, -6]
const STOCK: StickerName[] = ['burrito', 'drumstick', 'bacon', 'loaf', 'meatballs']

// The list of lessons, with the short version for anyone in a hurry.
export function LearnView({ learned }: { learned: Learned }) {
  const { read, traps, body, stash } = learned
  const next = nextUp(read)
  const worked = workOut(body)
  const meals = mealsFrom(stash).length

  // What a tile can say about you.
  const yours: Partial<Record<LessonId, string>> = {
    ...('numbers' in worked ? { numbers: `Yours: ${worked.numbers.kcal.toLocaleString('en-US')} a day` } : {}),
    ...(meals ? { cheats: `${meals} ${meals === 1 ? 'meal' : 'meals'} ready in your kitchen` } : {}),
    ...(traps.length ? { traps: `${traps.length} to fix` } : {}),
  }

  return (
    <div className="learn">
      <section className="learn-top" data-ground="mint">
        <div className="learn-intro">
          <h1>Learn to bulk</h1>
          <p className="lead">How to gain weight that’s mostly worth having: what to eat, how to train, what goes wrong, and how to tell if it’s working.</p>
          <p className="learn-go">
            <a className="btn btn-ink btn-big" href={lessonHref(next?.id ?? 'surplus')}>
              {!read.length ? 'Start at the beginning' : next ? `Next: ${next.title}` : 'Read it again'}
            </a>
            {next?.id !== 'numbers' && <a className="btn btn-big" href={lessonHref('numbers')}>{'numbers' in worked ? 'See your numbers' : 'Get your numbers'}</a>}
          </p>
        </div>
        <div className="basics">
          <h2>The short version</h2>
          <ol>
            {BASICS.map((b, i) => (
              <li key={b.text}><a href={lessonHref(b.lesson)}><span aria-hidden="true">{i + 1}</span>{b.text}<Icon name="next" /></a></li>
            ))}
          </ol>
        </div>
      </section>

      <ol className="lessons" aria-label="Lessons">
        {LESSONS.map((l, i) => (
          <li key={l.id} className={l.id === 'cheats' ? 'is-wide' : ''}>
            <a className="lesson-tile" data-ground={l.ground} href={lessonHref(l.id)}>
              <span className="lesson-title">{l.title}</span>
              <span className="lesson-blurb">{l.blurb}</span>
              <span className="lesson-art" data-food={`learn-${l.id}`}><Sticker name={l.sticker} tilt={TILTS[i]} /></span>
              {l.id === 'cheats' && <span className="lesson-stock">{STOCK.map((name, k) => <Sticker key={name} name={name} tilt={TILTS[k] * 2} />)}</span>}
              {(yours[l.id] || read.includes(l.id)) && (
                <span className="lesson-note">
                  {read.includes(l.id) && <><Icon name="check" /><span className={yours[l.id] ? 'visually-hidden' : ''}>Read</span></>}
                  {yours[l.id]}
                </span>
              )}
            </a>
          </li>
        ))}
      </ol>

      <div className="learn-end">
        <Myths />
        <section className="doctor" data-ground="butter" aria-labelledby="doctor-h">
          <h2 id="doctor-h">See a doctor first if</h2>
          <ul>{DOCTOR.map((d) => <li key={d}>{d}</li>)}</ul>
          <p>This is general information for healthy adults, not medical advice.</p>
        </section>
      </div>
    </div>
  )
}
