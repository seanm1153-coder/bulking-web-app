import { useMemo } from 'react'
import { DATA_FILES } from '../config'
import { avoidMatcher, cleanGoals, newPreference, parsePreferences, rate, type Feedback, type Goals, type Preference, type PrefKind, type Rating, type Thumb } from './preferences'
import { useRepoFile } from './useRepoFile'

const VERBS: Record<PrefKind, string> = { avoid: 'Avoid', love: 'Love', note: 'Note' }

type Item = Pick<Preference, 'kind' | 'label' | 'terms' | 'allow'>
// Made before the change that adds them, so replaying it gives the same ids.
const make = (items: Item[]): Preference[] => items.map(({ kind, label, ...extra }) => ({ ...newPreference(kind, label), ...extra }))
// Leaves out labels that are already there, whatever the case.
const withNew = (list: Preference[], made: Preference[]): Preference[] => {
  const have = new Set(list.map((p) => p.label.toLowerCase()))
  return [...list, ...made.filter((p) => !have.has(p.label.toLowerCase()))]
}

export function usePreferences(token: string) {
  const file = useRepoFile(token, DATA_FILES.preferences, parsePreferences)
  const { preferences: prefs, ratings, goals = {} } = file.data
  const avoid = useMemo(() => avoidMatcher(prefs), [prefs])

  return {
    prefs,
    ratings,
    goals,
    avoid,
    status: file.status,
    error: file.error,
    // `extra` carries the matching words for an avoid picked from a list, and
    // where a suggested preference came from.
    add: (kind: PrefKind, label: string, withToken?: string, extra?: Pick<Preference, 'terms' | 'allow' | 'detail'>) => {
      const pref = { ...newPreference(kind, label), ...extra }
      return file.commit((d) => ({ ...d, preferences: [...d.preferences, pref] }), `${VERBS[kind]}: ${pref.label}`, withToken)
    },
    // Several at once, in one commit. Labels already in the file are skipped.
    addMany: (items: Item[], message: string, withToken?: string) => {
      const made = make(items)
      return file.commit((d) => ({ ...d, preferences: withNew(d.preferences, made) }), message, withToken)
    },
    // Puts back one that was just removed, exactly as it was.
    restore: (pref: Preference, withToken?: string) =>
      file.commit((d) => ({ ...d, preferences: [...d.preferences.filter((p) => p.id !== pref.id), pref] }), `${VERBS[pref.kind]}: ${pref.label}`, withToken),
    remove: (id: string, withToken?: string) => {
      const label = prefs.find((p) => p.id === id)?.label ?? id
      return file.commit((d) => ({ ...d, preferences: d.preferences.filter((p) => p.id !== id) }), `Remove preference: ${label}`, withToken)
    },
    rate: (idea: { slug: string; title: string }, thumb: Thumb | null, withToken?: string) => {
      const message = thumb ? `Thumbs ${thumb}: ${idea.title}` : `Clear rating: ${idea.title}`
      return file.commit((d) => ({ ...d, ratings: rate(d.ratings, idea, thumb) }), message, withToken)
    },
    // Puts a rating back as it was, reasons and all.
    restoreRating: (rating: Rating, withToken?: string) =>
      file.commit((d) => ({ ...d, ratings: [...d.ratings.filter((r) => r.idea !== rating.idea), rating] }), `Thumbs ${rating.thumb}: ${rating.title}`, withToken),
    // Replaces the daily goals; empty ones are left out.
    setGoals: (next: Goals, withToken?: string) => {
      const clean = cleanGoals(next)
      const parts = [clean.kcal && `${clean.kcal.toLocaleString()} kcal`, ...(['protein', 'carbs', 'fat'] as const).map((k) => clean[k] && `${clean[k]} g ${k}`)].filter(Boolean)
      return file.commit((d) => {
        const { goals: _old, ...rest } = d
        return Object.keys(clean).length ? { ...rest, goals: clean } : rest
      }, parts.length ? `Daily goals: ${parts.join(', ')}` : 'Clear daily goals', withToken)
    },
    // A thumbs down with the why behind it, and any foods from it to add to
    // Never, in one commit.
    thumbsDown: (idea: { slug: string; title: string }, feedback: Feedback, never: Pick<Preference, 'label' | 'terms' | 'allow'>[], withToken?: string) => {
      const made = make(never.map((n) => ({ kind: 'avoid' as const, ...n })))
      const why = [
        ...(feedback.reasons ?? []).map((r) => r.toLowerCase()),
        never.length > 0 && `never: ${never.map((n) => n.label.toLowerCase()).join(', ')}`,
      ].filter(Boolean)
      const message = `Thumbs down: ${idea.title}${why.length ? ` (${why.join('; ')})` : ''}`
      return file.commit((d) => ({
        ...d,
        preferences: withNew(d.preferences, made),
        ratings: rate(d.ratings, idea, 'down', feedback),
      }), message, withToken)
    },
  }
}

export type PreferencesApi = ReturnType<typeof usePreferences>
