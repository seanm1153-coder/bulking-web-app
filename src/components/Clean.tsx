import { CLEAN_LEVELS, type CleanScore } from '../data/ideas'

const STEPS: CleanScore[] = [1, 2, 3, 4, 5]

// Five dots from dirty to clean, filled up to the score, and what that's called.
export function Clean({ score }: { score: CleanScore }) {
  return (
    <span className="clean">
      <span className="clean-dots" role="img" aria-label={`${score} of 5 from dirty to clean:`}>
        {STEPS.map((n) => <i key={n} className={n <= score ? 'on' : undefined} />)}
      </span>
      <b>{CLEAN_LEVELS[score]}</b>
    </span>
  )
}
