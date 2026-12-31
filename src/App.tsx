import { useEffect, useMemo, useState } from 'react'
import { Boosters } from './components/Boosters'
import { BuildDay } from './components/BuildDay'
import { ClaudeKeyForm } from './components/ClaudeKeyForm'
import { Cook } from './components/Cook'
import { GoalsDialog } from './components/GoalsDialog'
import { Hero } from './components/Hero'
import { IdeaDialog } from './components/IdeaDialog'
import { Ideas } from './components/Ideas'
import { KeepBar } from './components/KeepBar'
import { Library } from './components/Library'
import { LinkDialog } from './components/LinkDialog'
import { Modal } from './components/Modal'
import { SetupDialog } from './components/SetupDialog'
import { SwipeQuiz } from './components/SwipeQuiz'
import { Tastes } from './components/Tastes'
import { VideoDialog } from './components/VideoDialog'
import { BOOSTERS, boosterText, IDEAS, ideaText, isClean, type Idea } from './data/ideas'
import type { Kitchen } from './lib/cook'
import { findUrl, normalizeUrl, type Link } from './lib/links'
import { avoidedIn } from './lib/preferences'
import { useCook } from './lib/useCook'
import { useLinks } from './lib/useLinks'
import { usePreferences } from './lib/usePreferences'
import { useRecipes } from './lib/useRecipes'
import { useToken } from './lib/useRepoFile'

const SHARE_PARAMS = ['add', 'url', 'text']

// A link handed over by the bookmarklet or the iPhone Shortcut, as ?add=<url>.
function sharedUrl(): string | null {
  const params = new URLSearchParams(location.search)
  for (const key of SHARE_PARAMS) {
    const value = params.get(key)
    const url = value && (findUrl(value) ?? normalizeUrl(value))
    if (url) return url
  }
  return null
}

type FeedMode = 'clean' | 'dirty'

function randomIdea(ideas: Idea[], except?: Idea): Idea | null {
  const pool = ideas.length > 1 ? ideas.filter((i) => i !== except) : ideas
  return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null
}

type LinkForm = { url?: string; editing?: Link }

export default function App() {
  const [token, setToken] = useToken()
  const api = useLinks(token, setToken)
  const prefs = usePreferences(token)
  const saved = useRecipes(token)
  const cook = useCook()

  // The recipes you kept come before the written ones.
  const everything = useMemo(() => [...saved.recipes, ...IDEAS], [saved.recipes])
  const kept = useMemo(() => new Set(saved.recipes.map((r) => r.slug)), [saved.recipes])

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
  // Clean picks from Clean and Mostly clean; dirty from everything else. If
  // that end is empty (all hidden), anything goes.
  const feedMe = (mode: FeedMode, except?: Idea) => {
    const pool = ideas.filter((i) => isClean(i) === (mode === 'clean'))
    const next = randomIdea(pool.length ? pool : ideas, except)
    setIdea(next ? { idea: next, random: mode } : null)
  }
  const kitchen: Kitchen = { prefs: prefList, ratings, goals, avoid, ideas: allowed, boosters }
  const [idea, setIdea] = useState<{ idea: Idea; random: FeedMode | null; portion?: number } | null>(null)
  const [linkForm, setLinkForm] = useState<LinkForm | null>(() => {
    const url = sharedUrl()
    return url ? { url } : null
  })
  const [setupOpen, setSetupOpen] = useState(false)
  const [goalsOpen, setGoalsOpen] = useState(false)
  const [quizOpen, setQuizOpen] = useState(false)
  const [video, setVideo] = useState<Link | null>(null)
  const [keyFor, setKeyFor] = useState<'cooking' | 'later' | null>(null) // asking for a Claude key

  // Cooks a new recipe, asking for a Claude key first if there isn't one, and
  // opens it when it's done unless something else is open by then.
  const cookUp = async (withKey = cook.key) => {
    if (!withKey) return setKeyFor('cooking')
    setIdea(null)
    document.getElementById('cook-stage')?.scrollIntoView({ block: 'center' })
    const made = await cook.start(kitchen, withKey)
    if (made && !document.querySelector('dialog[open]')) setIdea({ idea: made, random: null })
  }
  const isDraft = (i: Idea) => cook.drafts.some((d) => d.recipe.slug === i.slug)

  // Drop ?add= from the address bar once it has been read, so a reload
  // doesn't offer to save the same link again.
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (!SHARE_PARAMS.some((k) => params.has(k))) return
    SHARE_PARAMS.forEach((k) => params.delete(k))
    const rest = params.toString()
    history.replaceState(null, '', `${location.pathname}${rest ? `?${rest}` : ''}${location.hash}`)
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

  return (
    <>
      <header className="top">
        <div className="wrap top-inner">
          <a className="logo" href="#top">Surplus<i aria-hidden="true" /></a>
          <nav className="top-nav" aria-label="Sections">
            <a href="#cook">Cook</a>
            <a href="#ideas">Ideas</a>
            <a href="#day">Day</a>
            <a href="#boosters">Boosters</a>
            <a href="#tastes">Tastes</a>
            <a href="#saved">Saved</a>
          </nav>
          <div className="top-actions">
            <button type="button" className="btn btn-quiet" onClick={() => setGoalsOpen(true)}>Goals</button>
            <button type="button" className="btn btn-quiet" onClick={() => setSetupOpen(true)}>Setup</button>
            <button type="button" className="btn btn-tomato" onClick={() => setLinkForm({})}>+ Save a link</button>
          </div>
        </div>
      </header>

      <main className="wrap" id="top">
        <Hero onIdea={(mode) => feedMe(mode)} onSave={() => setLinkForm({})} />
        <Cook
          cook={cook}
          kitchen={kitchen}
          tastes={prefList.length > 0 ? 'ready' : prefs.status}
          kept={kept}
          onCook={() => void cookUp()}
          onOpen={(i) => setIdea({ idea: i, random: null })}
          onKey={() => setKeyFor('later')}
        />
        <Ideas ideas={ideas} hidden={hidden} liked={liked} kept={kept} goals={prefs.goals} onOpen={(i) => setIdea({ idea: i, random: null })} />
        <BuildDay ideas={ideas} goals={prefs.goals} ready={prefs.status !== 'loading'} onOpen={(i, portion) => setIdea({ idea: i, random: null, portion })} onGoals={() => setGoalsOpen(true)} />
        <Boosters boosters={boosters} />
        <Tastes prefs={prefs} ideas={everything} token={token} setToken={setToken} onQuiz={() => setQuizOpen(true)} onGoals={() => setGoalsOpen(true)} />
        <Library
          api={api}
          onAdd={() => setLinkForm({})}
          onEdit={(link) => setLinkForm({ editing: link })}
          onPlay={setVideo}
          onSetup={() => setSetupOpen(true)}
        />
      </main>

      <footer className="foot">
        <div className="wrap foot-inner">
          <span>Surplus · eat more, on purpose</span>
          <span>Calories and macros are rough estimates. Stickers are drawn in code.</span>
        </div>
      </footer>

      <div className="drop-hint" aria-hidden="true"><span>Drop to save this link</span></div>

      {idea && (
        <IdeaDialog
          key={`${idea.idea.slug}-${idea.portion ?? 1}`}
          startPortion={idea.portion}
          idea={idea.idea}
          boosters={boosters}
          prefs={prefs}
          token={token}
          setToken={setToken}
          onClose={() => setIdea(null)}
          onAnother={idea.random ? () => feedMe(idea.random!, idea.idea) : undefined}
          anotherLabel={idea.random === 'clean' ? 'Another clean one' : idea.random === 'dirty' ? 'Another dirty one' : undefined}
          onGoals={() => setGoalsOpen(true)}
          canRate={kept.has(idea.idea.slug) || !isDraft(idea.idea)}
          footer={(kept.has(idea.idea.slug) || isDraft(idea.idea)) && (
            <KeepBar
              recipe={idea.idea}
              recipes={saved}
              kept={kept.has(idea.idea.slug)}
              token={token}
              setToken={setToken}
              onAnother={isDraft(idea.idea) && !cook.cooking ? () => void cookUp() : undefined}
              onRemoved={() => { if (!isDraft(idea.idea)) setIdea(null) }}
            />
          )}
        />
      )}
      {linkForm && <LinkDialog api={api} initialUrl={linkForm.url} editing={linkForm.editing} onClose={() => setLinkForm(null)} />}
      {quizOpen && <SwipeQuiz prefs={prefs} token={token} setToken={setToken} onClose={() => setQuizOpen(false)} />}
      {setupOpen && <SetupDialog api={api} onClose={() => setSetupOpen(false)} />}
      {/* After the idea dialog, so it opens on top of it. */}
      {goalsOpen && <GoalsDialog prefs={prefs} token={token} setToken={setToken} onClose={() => setGoalsOpen(false)} />}
      {keyFor && (
        <Modal label="Connect to Claude" onClose={() => setKeyFor(null)} className="link-modal">
          <ClaudeKeyForm onConnected={(key) => { cook.setKey(key); setKeyFor(null); if (keyFor === 'cooking') void cookUp(key) }} />
        </Modal>
      )}
      {video && <VideoDialog link={video} onClose={() => setVideo(null)} />}
    </>
  )
}
