import { useCallback, useEffect, useMemo, useRef } from 'react'
import { BUILD_KINDS, BUILDS, EACH, partText, type BuildKind, type Part } from '../data/build'
import { useApp } from '../lib/app'
import { countOf, nameOf, nextKey, shakePalette, toRecipe, totals as totalsOf, type Thing } from '../lib/build'
import { today } from '../lib/preferences'
import { ideaHref } from '../lib/route'
import type { Building } from '../lib/useBuilding'
import { useCarry, type Load, type Spot } from '../lib/useCarry'
import { calm } from '../lib/useRoute'
import { Sticker } from '../stickers/Sticker'
import { Carried, PartArt } from './Carry'
import { Clean } from './Clean'
import { DayBars } from './DayBars'
import { Icon } from './Icon'
import { Kcal } from './Kcal'
import { StackStage } from './StackStage'
import { MIX_MS, TumbleStage, type StageApi } from './TumbleStage'

const FAT = 1900 // kcal, where the number is as fat as it goes
const FINISH_MS: Record<BuildKind, number> = { shake: MIX_MS, burger: 620, bowl: 620 }

// Build your own: drag stickers into a blender, onto a burger or into a bowl,
// then save what you made as a recipe.
export function BuildView({ building, setBuilding }: { building: Building; setBuilding: (change: (b: Building) => Building) => void }) {
  const { prefs, recipes, kept, save, toast } = useApp()
  const { kind } = building
  const { ground, finish, most, invite, parts: all } = BUILDS[kind]
  const { avoid } = prefs
  const parts = useMemo(() => all.filter((p) => !avoid?.(partText(p))), [all, avoid])
  const things = useMemo(() => building.things[kind].filter((t) => parts.some((p) => p.id === t.id)), [building.things, kind, parts])
  const finished = building.finished[kind]
  const phase = !finished ? 'open' : finished.ready ? 'done' : 'finishing'

  const stage = useRef<StageApi>(null)
  const landings = useRef(new Map<number, Spot>())
  const setThings = useCallback((next: Thing[]) => setBuilding((b) => ({ ...b, things: { ...b.things, [b.kind]: next } })), [setBuilding])
  const setFinished = useCallback((of: BuildKind, next: Building['finished'][BuildKind]) => setBuilding((b) => ({ ...b, finished: { ...b.finished, [of]: next } })), [setBuilding])

  const full = things.length >= most
  function add(part: Part, at?: number): number | null {
    if (phase !== 'open') return null
    if (full || countOf(things, part.id) >= EACH) {
      toast(full ? `That’s as much as fits in one ${kind}.` : `${EACH} is the most of any one thing.`)
      return null
    }
    const key = nextKey(things)
    setThings(at === undefined ? [...things, { key, id: part.id }] : [...things.slice(0, at), { key, id: part.id }, ...things.slice(at)])
    return key
  }
  const take = (key: number) => setThings(things.filter((t) => t.key !== key))
  const takeOne = (id: string) => { const last = things.findLast((t) => t.id === id); if (last) take(last.key) }

  const carry = useCarry({
    width: (part) => stage.current?.width(part) ?? 100,
    onMove: ({ part }, at) => stage.current?.hover(at, part),
    onEnd: () => stage.current?.hover(null),
    onDrop: ({ part, key }: Load, at) => {
      const where = stage.current?.over(at.x, at.y) ?? false
      const slot = stage.current?.slot() ?? undefined
      if (key !== undefined) {
        // A layer that was already in the burger: move it, or lose it.
        const moved = things.find((t) => t.key === key)
        const rest = things.filter((t) => t.key !== key)
        setThings(where && moved ? [...rest.slice(0, slot), moved, ...rest.slice(slot ?? rest.length)] : rest)
        return where
      }
      if (!where) return false
      const added = add(part, slot)
      if (added === null) return false
      landings.current.set(added, at)
      return true
    },
  })

  const recipe = useMemo(() => (finished && things.length ? toRecipe(kind, things, finished.id, finished.added) : null), [finished, kind, things])
  const totals = totalsOf(kind, things)
  const name = nameOf(kind, things)

  function done() {
    setFinished(kind, { id: crypto.randomUUID().slice(0, 4), added: today(), ready: calm() })
  }
  const waiting = phase === 'finishing' ? finished : undefined
  useEffect(() => {
    if (!waiting) return
    const timer = setTimeout(() => setFinished(kind, { ...waiting, ready: true }), FINISH_MS[kind])
    return () => clearTimeout(timer)
  }, [waiting, kind, setFinished])

  function startOver() {
    const before = building
    setBuilding((b) => ({ ...b, things: { ...b.things, [kind]: [] }, finished: { ...b.finished, [kind]: undefined } }))
    if (!recipe || !kept.has(recipe.slug)) toast(`Cleared the ${kind}.`, { label: 'Undo', run: () => setBuilding((b) => ({ ...b, things: { ...b.things, [kind]: before.things[kind] }, finished: { ...b.finished, [kind]: before.finished[kind] } })) })
  }
  const keep = () => {
    if (!recipe) return
    void save((t) => recipes.keep(recipe, t), { text: 'Saved. It’s in with your ideas now.', action: { label: 'See it', run: () => { location.hash = ideaHref(recipe.slug) } } })
  }

  const button = phase !== 'done' && (
    <button type="button" className="btn btn-big build-finish" disabled={!things.length || phase === 'finishing'} onClick={done}>{finish}</button>
  )

  return (
    <div className={`build is-${phase}`} data-ground={ground}>
      <section className="build-side" aria-labelledby="build-h">
        <div className="tabs build-kinds" role="group" aria-label="What to build">
          {BUILD_KINDS.map((k) => (
            <button key={k} type="button" className="tab" aria-pressed={k === kind} onClick={() => setBuilding((b) => ({ ...b, kind: k }))}>
              <span className="nav-label" data-label={BUILDS[k].label}>{BUILDS[k].label}</span>
            </button>
          ))}
        </div>
        <div className="build-total" aria-live="polite">
          <Kcal key={kind} value={things.length ? totals.kcal : 0} full={FAT} skinny={0} />
        </div>
        <h1 id="build-h">{name}</h1>
        {things.length > 0
          ? <p className="build-facts"><span><b>{totals.protein} g</b> protein</span> <span><b>{totals.carbs} g</b> carbs</span> <span><b>{totals.fat} g</b> fat</span></p>
          : <p className="lead">{invite}</p>}
        {phase === 'done' && recipe ? (
          <>
            <div className="build-btns">
              {kept.has(recipe.slug)
                ? <a className="btn btn-ink btn-big" href={ideaHref(recipe.slug)}>Open the recipe</a>
                : <button type="button" className="btn btn-ink btn-big" onClick={keep}><Icon name="plus" />Save to your ideas</button>}
              <button type="button" className="btn btn-big" onClick={() => setFinished(kind, undefined)}>Keep building</button>
            </div>
            <button type="button" className="text-btn" onClick={startOver}>Start a new {kind}</button>
          </>
        ) : things.length > 0 && <button type="button" className="text-btn" disabled={phase !== 'open'} onClick={startOver}>Start over</button>}
      </section>

      <div className="build-stage">
        {kind === 'burger' ? (
          <StackStage ref={stage} things={things} parts={parts} phase={phase} lifted={carry.load?.key ?? null} wasDragged={carry.wasDragged}
            onGrab={(e, thing, part) => carry.grab(e, { part, key: thing.key })} onTake={take}>{button}</StackStage>
        ) : kind === 'shake' && phase === 'done' ? (
          <span className="build-made slap" data-food={recipe?.slug}><Sticker name="shake" palette={shakePalette(things)} tilt={-4} /></span>
        ) : (
          <TumbleStage key={kind} ref={stage} kind={kind} things={things} parts={parts} phase={phase} landings={landings} onTake={take}>{button}</TumbleStage>
        )}
      </div>

      {phase === 'done' && recipe ? (
        <section className="build-card" aria-label={`${recipe.title}, the recipe`}>
          <p className="build-meta"><b>{recipe.time}</b><Clean score={recipe.clean.score} /></p>
          <h2>What’s in it</h2>
          <ul className="build-lines">{recipe.ingredients.map((l) => <li key={l}>{l}</li>)}</ul>
          <h2>How to make it</h2>
          <ol className="build-steps">{recipe.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          <DayBars totals={totals} />
        </section>
      ) : (
        <ul className={`build-shelf shelf-${kind}`} aria-label={`Things to put in the ${kind}`}>
          {parts.map((p, i) => {
            const n = countOf(things, p.id)
            return (
              <li key={p.id} className={n ? 'is-on' : ''}>
                <button type="button" className="build-add" aria-disabled={full || n >= EACH || phase !== 'open'}
                  onPointerDown={(e) => { if (phase === 'open') carry.grab(e, { part: p }) }}
                  onClick={() => { if (!carry.wasDragged()) add(p) }}
                  aria-label={`Add ${p.name.toLowerCase()}, ${p.line}, ${p.kcal} kcal${n ? `. ${n} in` : ''}`}>
                  <span className="build-art"><PartArt part={p} tilt={i % 2 ? 4 : -4} /></span>
                  <small>{p.name}</small>
                  <b>{p.kcal ? `+${p.kcal}` : '0'}</b>
                </button>
                {n > 0 && phase === 'open' && (
                  <button type="button" className="tray-less" aria-label={`Take out one ${p.name.toLowerCase()}`} onClick={() => takeOne(p.id)}>
                    <span>{n}</span><Icon name="minus" />
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {carry.load && <Carried part={carry.load.part} width={carry.load.width} place={carry.place} />}
    </div>
  )
}
