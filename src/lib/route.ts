import { LESSON_IDS, type LessonId } from '../data/learn'

// Each screen has its own address, kept in the hash: #boosters, #build,
// #idea-<slug> for a recipe and #learn-<id> for a lesson. Anything else is the
// ideas. They're plain names
// because that's all a page on claude.ai can have, and GitHub Pages doesn't
// mind either way.

const VIEWS = ['ideas', 'cook', 'build', 'day', 'boosters', 'learn', 'tastes', 'saved'] as const
export type ViewId = (typeof VIEWS)[number]
export type Route = { view: ViewId } | { view: 'idea'; slug: string } | { view: 'lesson'; id: LessonId }

export function parseRoute(hash: string): Route {
  const name = hash.replace(/^#\/?/, '')
  const slug = /^idea[-/]([a-z0-9-]+)/i.exec(name)?.[1]
  if (slug) return { view: 'idea', slug }
  const lesson = /^learn[-/](.+)/.exec(name)?.[1]
  if (lesson) {
    const id = LESSON_IDS.find((l) => l === lesson)
    return id ? { view: 'lesson', id } : { view: 'learn' }
  }
  return { view: VIEWS.find((v) => v === name) ?? 'ideas' }
}

export const ideaHref = (slug: string) => `#idea-${slug}`
export const viewHref = (view: ViewId) => `#${view}`
export const lessonHref = (id: LessonId) => `#learn-${id}`
