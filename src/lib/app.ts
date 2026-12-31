import { createContext, use } from 'react'
import type { Booster, BoosterId, Idea } from '../data/ideas'
import type { Link } from './links'
import type { LinksApi } from './useLinks'
import type { PreferencesApi } from './usePreferences'
import type { RecipesApi } from './useRecipes'

export interface ToastAction {
  label: string
  run: () => void
}

// How a recipe is set up right now: what's piled on it, how much of it, and
// where its clean-or-dirty slider is. Kept while you look around.
export interface Plate {
  pile: BoosterId[]
  portion: number
  notch: number // 0 is as written, up is cleaner, down is dirtier
}
export const PLAIN: Plate = { pile: [], portion: 1, notch: 0 }
export const MAX_EACH = 3 // of any one booster

// What every screen shares: the data, and the few things only the shell can
// do (dialogs, toasts, asking for the GitHub key).
export interface AppApi {
  links: LinksApi
  prefs: PreferencesApi
  recipes: RecipesApi // the ones you kept from Cook
  everything: Idea[] // kept and written, hidden or not
  ideas: Idea[] // without anything on the Never list or thumbed down
  boosters: Booster[]
  liked: Set<string> // slugs with a thumbs up
  kept: Set<string> // slugs of recipes kept from Cook
  setPlate: (slug: string, change: Partial<Plate>) => void
  toast: (text: string, action?: ToastAction) => void
  // Runs something that saves, asking for the GitHub key first if this
  // browser needs one. Resolves to false if it was cancelled or failed; the
  // person has already been told why. `note` is shown as it starts, since
  // changes appear right away.
  save: (action: (token: string) => Promise<unknown>, note?: { text: string; action?: ToastAction }) => Promise<boolean>
  openSaver: (form?: { url?: string; editing?: Link }) => void
  openSetup: () => void
  openQuiz: () => void
  openGoals: () => void
  play: (link: Pick<Link, 'url' | 'title' | 'note'>) => void
}

export const AppContext = createContext<AppApi | null>(null)

export function useApp(): AppApi {
  const app = use(AppContext)
  if (!app) throw new Error('useApp needs <App> above it')
  return app
}
