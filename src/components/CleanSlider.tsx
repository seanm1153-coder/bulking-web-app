import { CLEAN_LEVELS, tweakIdea, type Booster, type BoosterId, type Idea, type Tweaked } from '../data/ideas'

const orList = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} or ${items.at(-1)}`)
const signed = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : '±'}${Math.abs(n).toLocaleString()}`
const CLEAN_BOOSTERS: BoosterId[] = ['oil', 'avocado', 'nuts']

// Where the recipe sits from dirty to clean, and a slider that changes it:
// each notch is one of the idea's tweaks, applied to the recipe below it.
export function CleanSlider({ idea, notch, setNotch, tweaked, boosters, portion }: {
  idea: Idea
  notch: number
  setNotch: (n: number) => void
  tweaked: Tweaked
  boosters: Booster[]
  portion: number
}) {
  const min = -(idea.clean.dirtier?.length ?? 0)
  const max = idea.clean.cleaner?.length ?? 0
  const notches = Array.from({ length: max - min + 1 }, (_, i) => min + i)
  const cleanBoosters = boosters.filter((b) => CLEAN_BOOSTERS.includes(b.id)).map((b) => b.name.toLowerCase())

  // What each notch says. They're all laid out in the same spot with only the
  // current one visible, so nothing below jumps while you drag.
  const say = (n: number) => {
    if (n === 0) return <p>{idea.clean.why}</p>
    const t = tweakIdea(idea, n)
    const kcal = Math.round((t.kcal - idea.kcal) * portion)
    const grams = (['protein', 'carbs', 'fat'] as const).map((key) => `${signed(Math.round((t[key] - idea[key]) * portion))} g ${key}`)
    // Cleaner usually means fewer calories; point at the clean way back up.
    const makeUp = n > 0 && kcal <= -50 ? cleanBoosters : []
    return (
      <>
        <p><b>{t.says.join('. ')}.</b></p>
        <p>{signed(kcal)} kcal, {grams.join(', ')}.{makeUp.length > 0 && ` Add ${orList(makeUp)} to win them back.`}</p>
      </>
    )
  }

  return (
    <section className="dirt" aria-labelledby="dirt-h">
      <div className="idea-row">
        <h2 id="dirt-h">Clean or dirty</h2>
        {notch !== 0 && <button type="button" className="text-btn" onClick={() => setNotch(0)}>Back to as written</button>}
      </div>
      {min < max && (
        <div className="slider">
          <input type="range" min={min} max={max} step={1} value={notch} onChange={(e) => setNotch(Number(e.target.value))}
            aria-label="Make it dirtier or cleaner"
            aria-valuetext={`${CLEAN_LEVELS[tweaked.score]}${notch === 0 ? ', as written' : `: ${tweaked.says.join(', ')}`}`} />
          <div className="slider-marks" aria-hidden="true">{notches.map((n) => <i key={n} className={n === 0 ? 'is-home' : undefined} />)}</div>
          <p className="slider-ends" aria-hidden="true"><span>Dirtier</span><span>Cleaner</span></p>
        </div>
      )}
      <div className="slider-says">
        {notches.map((n) => <div key={n} className={n === notch ? undefined : 'is-off'} aria-hidden={n !== notch}>{say(n)}</div>)}
      </div>
    </section>
  )
}
