import { useEffect, useRef } from 'react'
import { LESSONS, SOURCES, type Block, type Lesson } from '../data/learn'
import { sourcesOf, type Learned } from '../lib/learn'
import { lessonHref, viewHref } from '../lib/route'
import { Sticker } from '../stickers/Sticker'
import { Icon } from './Icon'
import { FreezerTool } from './FreezerTool'
import { Kitchen, ReadyToEat, type SetStash } from './Kitchen'
import { GymTool, PhasesTool, PilesTool, ProteinTool, ScaleTool } from './LessonTools'
import { NumbersForm, NumbersResult } from './Numbers'
import { Rich } from './Rich'
import { FreezeSorter, Sorter } from './Sorter'
import { FixList, Traps } from './Traps'
import { WeighChart } from './WeighChart'

export type SetLearned = (change: (l: Learned) => Learned) => void

// One lesson: the gist on a flat color that stays put, and the detail beside
// it. Your numbers, the traps and the kitchen put what you've filled in there
// instead.
export function LessonView({ lesson, learned, setLearned }: { lesson: Lesson; learned: Learned; setLearned: SetLearned }) {
  const n = LESSONS.indexOf(lesson)
  const next = LESSONS[n + 1]
  const sources = sourcesOf(lesson)

  // Getting to the end counts as reading it.
  const end = useRef<HTMLAnchorElement>(null)
  const { id } = lesson
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setLearned((l) => (l.read.includes(id) ? l : { ...l, read: [...l.read, id] }))
    }, { threshold: 0.3 })
    if (end.current) seen.observe(end.current)
    return () => seen.disconnect()
  }, [id, setLearned])

  const setBody = (body: Learned['body']) => setLearned((l) => ({ ...l, body }))
  const setStash: SetStash = (change) => setLearned((l) => ({ ...l, stash: change(l.stash) }))
  const setTrap = (trap: string, on: boolean) => setLearned((l) => ({ ...l, traps: [...l.traps.filter((t) => t !== trap), ...(on ? [trap] : [])] }))

  function show(block: Block, i: number) {
    if (typeof block === 'string') return <p key={i}><Rich text={block} /></p>
    if ('list' in block) return <ul key={i} className="points">{block.list.map((t) => <li key={t}><Rich text={t} /></li>)}</ul>
    switch (block.tool) {
      case 'numbers': return (
        <div key={i}>
          <NumbersForm body={learned.body} setBody={setBody} />
          <div className="side-on-phone" data-ground={lesson.ground}><NumbersResult body={learned.body} /></div>
        </div>
      )
      case 'traps': return (
        <div key={i}>
          <Traps picked={learned.traps} setTrap={setTrap} />
          <div className="side-on-phone" data-ground={lesson.ground}><FixList picked={learned.traps} setTrap={setTrap} /></div>
        </div>
      )
      case 'stash': return (
        <div key={i}>
          <Kitchen stash={learned.stash} setStash={setStash} />
          <div className="side-on-phone" data-ground={lesson.ground}><ReadyToEat stash={learned.stash} setStash={setStash} /></div>
        </div>
      )
      case 'proteins': return <FreezerTool key={i} />
      case 'freezes': return <FreezeSorter key={i} />
      case 'piles': return <PilesTool key={i} />
      case 'protein': return <ProteinTool key={i} body={learned.body} />
      case 'sorter': return <Sorter key={i} />
      case 'gym': return <GymTool key={i} />
      case 'chart': return <WeighChart key={i} />
      case 'scale': return <ScaleTool key={i} body={learned.body} />
      case 'phases': return <PhasesTool key={i} />
    }
  }

  return (
    <article className="lesson" data-lesson={id}>
      <header className="lesson-side" data-ground={lesson.ground}>
        <a className="text-btn lesson-back" href={viewHref('learn')}><Icon name="back" />All lessons</a>
        <h1>{lesson.title}</h1>
        <span className="lesson-big" data-food={`learn-${id}`}><Sticker name={lesson.sticker} tilt={-4} /></span>
        {id === 'numbers' && <div className="side-on-desktop"><NumbersResult body={learned.body} /></div>}
        {id === 'traps' && <div className="side-on-desktop"><FixList picked={learned.traps} setTrap={setTrap} /></div>}
        {id === 'cheats' && <div className="side-on-desktop"><ReadyToEat stash={learned.stash} setStash={setStash} /></div>}
        {lesson.short.length > 0 && (
          <div className="in-short">
            <h2>In short</h2>
            <ul>{lesson.short.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
        )}
      </header>

      <div className="lesson-page">
        {lesson.sections.map((s) => (
          <section key={s.title}>
            {s.title && <h2>{s.title}</h2>}
            {s.body.map(show)}
          </section>
        ))}
        {sources.length > 0 && (
          <details className="sources">
            <summary>Where this comes from<Icon name="plus" /></summary>
            <ul>
              {sources.map((s) => <li key={s}><a href={SOURCES[s].url} target="_blank" rel="noreferrer">{SOURCES[s].by}</a> {SOURCES[s].what}</li>)}
            </ul>
            <p>Studies describe averages, and you’re one person. Trust your own scale and log over any of them.</p>
          </details>
        )}
      </div>

      <a ref={end} className="next-lesson" data-ground={next?.ground ?? 'mint'} href={next ? lessonHref(next.id) : viewHref('learn')}>
        <span className="next-text"><b>{next ? 'Next' : 'That’s all of it'}</b><span className="next-title">{next?.title ?? 'Back to all lessons'}</span></span>
        <span className="next-art" data-food={next && `learn-${next.id}`}><Sticker name={next?.sticker ?? 'book'} tilt={5} /></span>
      </a>
    </article>
  )
}
