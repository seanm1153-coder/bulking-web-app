import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Bar, Logo } from './components/Bar'
import { BoostersView } from './components/BoostersView'
import { BuildView } from './components/BuildView'
import { ClaudeKeyForm } from './components/ClaudeKeyForm'
import { ConnectForm } from './components/ConnectForm'
import { CookView } from './components/CookView'
import { DayView } from './components/DayView'
import { GoalsDialog } from './components/GoalsDialog'
import { IdeasView } from './components/IdeasView'
import { IdeaView } from './components/IdeaView'
import { KeepBar } from './components/KeepBar'
import { LearnView } from './components/LearnView'
import { LessonView } from './components/LessonView'
import { LinkDialog } from './components/LinkDialog'
import { Modal } from './components/Modal'
import { SavedView } from './components/SavedView'
import { SetupDialog } from './components/SetupDialog'
import { SwipeQuiz } from './components/SwipeQuiz'
import { TastesView } from './components/TastesView'
import { Toast, type ToastMessage } from './components/Toast'
import { VideoDialog } from './components/VideoDialog'
import { BUILDS } from './data/build'
import { BOOSTERS, boosterText, IDEAS, ideaText, type BoosterId, type Ground, type Idea } from './data/ideas'
import { AppContext, PLAIN, type AppApi, type Plate } from './lib/app'
import { EVERYTHING, firstPick, randomIdea, type Browse, type Feed } from './lib/browse'
import type { Kitchen } from './lib/cook'
import { findUrl, normalizeUrl, type Link } from './lib/links'
import { lessonOf } from './data/learn'
import type { Learned } from './lib/learn'
import { avoidedIn } from './lib/preferences'
import { ideaHref, parseRoute, type Route } from './lib/route'
import { useBuilding, type Building } from './lib/useBuilding'
import { useCook } from './lib/useCook'
import { useLearned } from './lib/useLearned'
import { useLinks } from './lib/useLinks'
import { usePreferences } from './lib/usePreferences'
import { useRecipes } from './lib/useRecipes'
import { useToken } from './lib/useRepoFile'
import { useRoute } from './lib/useRoute'

const SHARE_PARAMS = ['add', 'url', 'text']

// A link handed over by the bookmarklet or the iPhone Shortcut, as ?add=<url>.
function sharedUrl(): string | null {
  if (IN_ARTIFACT) return null
  const params = new URLSearchParams(location.search)
  for (const key of SHARE_PARAMS) {
    const value = params.get(key)
    const url = value && (findUrl(value) ?? normalizeUrl(value))
    if (url) return url
  }
  return null
}

const TITLES: Record<Exclude<Route['view'], 'idea' | 'lesson'>, string> = { ideas: 'Surplus', cook: 'Cook · Surplus', build: 'Build · Surplus', day: 'Build a day · Surplus', boosters: 'Boosters · Surplus', learn: 'Learn · Surplus', tastes: 'Tastes · Surplus', saved: 'Saved · Surplus' }

const GROUND_OF: Record<Exclude<Route['view'], 'idea' | 'ideas' | 'build' | 'lesson'>, Ground> = { cook: 'lilac', day: 'sky', boosters: 'butter', learn: 'mint', tastes: 'pink', saved: 'cobalt' }

type LinkForm = { url?: string; editing?: Link }

// What's kept when claude.ai swaps in a newer version of the page: anything
// chosen but not saved anywhere else.
export interface Kept {
  filters: Browse
  feed: Feed
  pile: BoosterId[]
  plates: Record<string, Plate>
  building: Building
  learned: Learned
}

export default function App({ kept: before, keep }: { kept?: Partial<Kept>; keep?: (kept: Kept) => void }) {
  const [token, setToken] = useToken()
  const links = useLinks(token, setToken)
  const prefs = usePreferences(token)
  const recipes = useRecipes(token)
  const cook = useCook()

  // The recipes you kept come before the written ones.
  const everything = useMemo(() => [...recipes.recipes, ...IDEAS], [recipes.recipes])
  const kept = useMemo(() => new Set(recipes.recipes.map((r) => r.slug)), [recipes.recipes])

  const [linkForm, setLinkForm] = useState<LinkForm | null>(() => {
    const url = sharedUrl()
    return url ? { url } : null
  })
  // A shared link opens over Saved, where it's about to land.
  const route = useRoute(() => (sharedUrl() ? { view: 'saved' } : parseRoute(location.hash)))

  // Leave out anything that mentions a food on the Never list, and ideas
  // you gave a thumbs down.
  const { avoid, prefs: prefList, ratings, goals } = prefs
  const { ideas, allowed, boosters, hidden } = useMemo(() => {
    const ok = (text: string) => !avoid?.(text)
    const down = new Set(ratings.filter((r) => r.thumb === 'down').map((r) => r.idea))
    const allowed = everything.filter((i) => ok(ideaText(i)))
    const left = everything.filter((i) => !allowed.includes(i))
    const labels = [...new Set(left.flatMap((i) => avoidedIn(ideaText(i), prefList).map((p) => p.label)))]
    const ideas = allowed.filter((i) => !down.has(i.slug))
    return {
      ideas,
      allowed,
      boosters: BOOSTERS.filter((b) => ok(boosterText(b))),
      hidden: { count: left.length, labels, down: allowed.length - ideas.length },
    }
  }, [everything, avoid, prefList, ratings])
  const liked = useMemo(() => new Set(ratings.filter((r) => r.thumb === 'up').map((r) => r.idea)), [ratings])

  // Kept here so they're still there after opening a recipe and coming back.
  const [filters, setFilters] = useState<Browse>({ ...EVERYTHING, ...before?.filters })
  const [feed, setFeed] = useState<Feed>(before?.feed ?? 'any')
  const [pile, setPile] = useState<BoosterId[]>(before?.pile ?? [])
  const [plates, setPlates] = useState<Record<string, Plate>>(before?.plates ?? {})
  const [building, setBuilding] = useBuilding(before?.building)
  const [learned, setLearned] = useLearned(before?.learned)
  const setPlate = useCallback<AppApi['setPlate']>((slug, change) => setPlates((all) => ({ ...all, [slug]: { ...PLAIN, ...all[slug], ...change } })), [])
  useEffect(() => keep?.({ filters, feed, pile, plates, building, learned }), [keep, filters, feed, pile, plates, building, learned])
  const [pickSlug, setPickSlug] = useState<string | null>(null)
  const [luck] = useState(Math.random) // so the first pick stays put between renders
  const [hour] = useState(() => new Date().getHours())
  const ready = prefs.status !== 'loading'
  const pick = ideas.find((i) => i.slug === pickSlug) ?? (ready ? firstPick(ideas, hour, () => luck) : null)

  const [setupOpen, setSetupOpen] = useState(false)
  const [goalsOpen, setGoalsOpen] = useState(false)
  const [keyFor, setKeyFor] = useState<'cooking' | 'later' | null>(null) // asking for a Claude key
  const [quizOpen, setQuizOpen] = useState(false)
  const [video, setVideo] = useState<Pick<Link, 'url' | 'title' | 'note'> | null>(null)
  const [message, setMessage] = useState<ToastMessage | null>(null)
  const clearMessage = useCallback(() => setMessage(null), [])
  const toast = useCallback<AppApi['toast']>((text, action) => setMessage({ id: Date.now() + Math.random(), text, action }), [])

  // Asking for the GitHub key: whoever asks waits until it's given or the
  // dialog is closed.
  const [asking, setAsking] = useState<((token: string | null) => void) | null>(null)
  const key = useRef(token)
  useEffect(() => { key.current = token }, [token])
  const save = useCallback<AppApi['save']>(async (action, note) => {
    const withKey = key.current || (await new Promise<string | null>((resolve) => setAsking(() => resolve)))
    setAsking(null)
    if (!withKey) return false
    if (note) toast(note.text, note.action)
    try {
      await action(withKey)
      return true
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Couldn’t save that. Try again.')
      return false
    }
  }, [toast])

  // Drop ?add= from the address bar once it has been read, so a reload
  // doesn't offer to save the same link again.
  useEffect(() => {
    if (IN_ARTIFACT) return
    const params = new URLSearchParams(location.search)
    if (!SHARE_PARAMS.some((k) => params.has(k))) return
    SHARE_PARAMS.forEach((k) => params.delete(k))
    const rest = params.toString()
    history.replaceState(history.state, '', `${location.pathname}${rest ? `?${rest}` : ''}#saved`)
  }, [])

  // Paste or drop a link anywhere on the page to save it.
  useEffect(() => {
    const busy = () => document.querySelector('dialog[open]') !== null
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null
      if (busy() || target?.closest('input, textarea, [contenteditable="true"]')) return
      const url = findUrl(e.clipboardData?.getData('text') ?? '')
      if (!url) return
      e.preventDefault()
      setLinkForm({ url })
    }
    const isLinkDrag = (e: DragEvent) => !busy() && !!e.dataTransfer && [...e.dataTransfer.types].some((t) => t === 'text/uri-list' || t === 'text/plain')
    const onDragOver = (e: DragEvent) => {
      if (!isLinkDrag(e)) return
      e.preventDefault()
      document.body.classList.add('is-dropping')
    }
    const onDragLeave = (e: DragEvent) => {
      if (!e.relatedTarget) document.body.classList.remove('is-dropping')
    }
    const onDrop = (e: DragEvent) => {
      document.body.classList.remove('is-dropping')
      if (!isLinkDrag(e)) return
      const raw = e.dataTransfer?.getData('text/uri-list') || e.dataTransfer?.getData('text/plain') || ''
      const url = findUrl(raw.split(/\r?\n/).find((line) => line && !line.startsWith('#')) ?? '')
      if (!url) return
      e.preventDefault()
      setLinkForm({ url })
    }
    document.addEventListener('paste', onPaste)
    document.addEventListener('dragover', onDragOver)
    document.addEventListener('dragleave', onDragLeave)
    document.addEventListener('drop', onDrop)
    return () => {
      document.removeEventListener('paste', onPaste)
      document.removeEventListener('dragover', onDragOver)
      document.removeEventListener('dragleave', onDragLeave)
      document.removeEventListener('drop', onDrop)
    }
  }, [])

  // A recipe from Cook has its own page before it's saved, too.
  const draft = route.view === 'idea' ? cook.drafts.find((d) => d.recipe.slug === route.slug)?.recipe ?? null : null
  const idea = route.view === 'idea' ? everything.find((i) => i.slug === route.slug) ?? draft : null
  // A kept recipe can't be told from a wrong address until they've loaded.
  const waiting = route.view === 'idea' && !idea && recipes.status === 'loading'
  const lost = route.view === 'idea' && !idea && !waiting
  const ground: Ground = idea?.ground ?? (route.view === 'idea' || route.view === 'ideas' ? pick?.ground ?? 'butter' : route.view === 'build' ? BUILDS[building.kind].ground : route.view === 'lesson' ? lessonOf(route.id).ground : GROUND_OF[route.view])

  // Cooks a new recipe, asking for a Claude key first if this copy of the
  // site needs one. It opens when it's done if you're still watching.
  const kitchen: Kitchen = { prefs: prefList, ratings, goals, avoid, ideas: allowed, boosters }
  const cookUp = async (withKey = cook.key) => {
    if (!IN_ARTIFACT && !withKey) return setKeyFor('cooking')
    location.hash = 'cook'
    requestAnimationFrame(() => document.getElementById('cook-stage')?.scrollIntoView({ block: 'nearest' }))
    const made = await cook.start(kitchen, withKey)
    if (made && parseRoute(location.hash).view !== 'cook') toast(`${made.title} is ready.`, { label: 'See it', run: () => { location.hash = ideaHref(made.slug) } })
  }

  // The title and, for screen readers, the focus follow the screen.
  const main = useRef<HTMLElement>(null)
  const title = idea ? `${idea.title} · Surplus` : route.view === 'lesson' ? `${lessonOf(route.id).title} · Surplus` : TITLES[route.view === 'idea' ? 'ideas' : route.view]
  const place = route.view === 'idea' ? route.slug : route.view === 'lesson' ? `learn-${route.id}` : route.view
  const wasAt = useRef(place)
  useEffect(() => { document.title = title }, [title])
  useEffect(() => { document.documentElement.dataset.ground = ground }, [ground])
  useEffect(() => {
    if (wasAt.current === place) return
    wasAt.current = place
    main.current?.focus({ preventScroll: true })
  }, [place])

  const another = (except: Idea | null) => {
    const next = randomIdea(ideas, except)
    if (next) location.hash = ideaHref(next.slug)
  }

  const app = useMemo<AppApi>(() => ({
    links, prefs, recipes, everything, ideas, boosters, liked, kept, setPlate, toast, save,
    openSaver: (form = {}) => setLinkForm(form),
    openSetup: () => setSetupOpen(true),
    openQuiz: () => setQuizOpen(true),
    openGoals: () => setGoalsOpen(true),
    play: setVideo,
  }), [links, prefs, recipes, everything, ideas, boosters, liked, kept, setPlate, toast, save])

  return (
    <AppContext value={app}>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus() }}>Skip to content</a>
      <Bar route={route} connected={!!token} onSave={() => setLinkForm({})} onSetup={() => setSetupOpen(true)} />

      <main ref={main} id="main" tabIndex={-1}>
        {(route.view === 'ideas' || lost) && (
          <IdeasView pick={pick} onPick={(i) => setPickSlug(i.slug)} feed={feed} setFeed={setFeed} filters={filters} setFilters={setFilters} hidden={hidden} />
        )}
        {idea && route.view === 'idea' && (
          <IdeaView
            key={idea.slug}
            idea={idea}
            plate={plates[idea.slug] ?? PLAIN}
            onAnother={() => another(idea)}
            canRate={!draft || kept.has(idea.slug)}
            footer={(draft || kept.has(idea.slug)) && <KeepBar recipe={idea} onAnother={draft && !cook.cooking ? () => void cookUp() : undefined} />}
          />
        )}
        {waiting && <p className="day-wait">Finding that recipe…</p>}
        {route.view === 'cook' && <CookView cook={cook} kitchen={kitchen} tastes={prefList.length > 0 ? 'ready' : prefs.status} onCook={() => void cookUp()} onKey={() => setKeyFor('later')} />}
        {route.view === 'build' && <BuildView building={building} setBuilding={setBuilding} />}
        {route.view === 'day' && <DayView />}
        {route.view === 'boosters' && <BoostersView pile={pile} setPile={setPile} />}
        {route.view === 'learn' && <LearnView learned={learned} />}
        {route.view === 'lesson' && <LessonView key={route.id} lesson={lessonOf(route.id)} learned={learned} setLearned={setLearned} />}
        {route.view === 'tastes' && <TastesView />}
        {route.view === 'saved' && <SavedView />}
      </main>

      <footer className="foot">
        <p className="foot-line" aria-hidden="true">
          {['Eat', 'more,', 'on', 'purpose.'].map((w, i) => <span key={w} style={{ '--bulk': i / 3 } as CSSProperties}>{w} </span>)}
        </p>
        <p className="foot-note"><Logo /> Calories and macros are rough estimates. Every sticker is drawn in code.</p>
      </footer>

      <div className="drop-hint" aria-hidden="true"><span>Drop it to save it</span></div>

      {linkForm && <LinkDialog key={linkForm.editing?.id ?? linkForm.url ?? 'new'} api={links} initialUrl={linkForm.url} editing={linkForm.editing} onClose={() => setLinkForm(null)} />}
      {quizOpen && <SwipeQuiz prefs={prefs} token={token} setToken={setToken} onClose={() => setQuizOpen(false)} />}
      {goalsOpen && <GoalsDialog onClose={() => setGoalsOpen(false)} />}
      {!IN_ARTIFACT && setupOpen && <SetupDialog api={links} onClose={() => setSetupOpen(false)} />}
      {!IN_ARTIFACT && video && <VideoDialog link={video} onClose={() => setVideo(null)} />}
      {!IN_ARTIFACT && keyFor && (
        <Modal label="Connect to Claude" onClose={() => setKeyFor(null)} className="link-modal">
          <ClaudeKeyForm onConnected={(key) => { cook.setKey(key); setKeyFor(null); if (keyFor === 'cooking') void cookUp(key) }} />
        </Modal>
      )}
      {!IN_ARTIFACT && asking && (
        <Modal label="Connect to GitHub" onClose={() => asking(null)} className="link-modal">
          <ConnectForm onConnected={(t) => { setToken(t); asking(t) }} />
        </Modal>
      )}
      <Toast message={message} onDone={clearMessage} />
    </AppContext>
  )
}
