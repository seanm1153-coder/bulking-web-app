// Each screen has its own address, kept in the hash: #boosters, #day, and
// #idea-<slug> for a recipe. Anything else is the ideas. They're plain names
// because that's all a page on claude.ai can have, and GitHub Pages doesn't
// mind either way.

const VIEWS = ['ideas', 'cook', 'day', 'boosters', 'tastes', 'saved'] as const
export type ViewId = (typeof VIEWS)[number]
export type Route = { view: ViewId } | { view: 'idea'; slug: string }

export function parseRoute(hash: string): Route {
  const name = hash.replace(/^#\/?/, '')
  const slug = /^idea[-/]([a-z0-9-]+)/i.exec(name)?.[1]
  if (slug) return { view: 'idea', slug }
  return { view: VIEWS.find((v) => v === name) ?? 'ideas' }
}

export const ideaHref = (slug: string) => `#idea-${slug}`
export const viewHref = (view: ViewId) => `#${view}`
