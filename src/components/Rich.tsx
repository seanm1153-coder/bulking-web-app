import { SOURCES } from '../data/learn'
import { isSource, parseRich } from '../lib/learn'

// Text from data/learn.ts, with its bold and links.
export function Rich({ text }: { text: string }) {
  return parseRich(text).map((b, i) => {
    if (b.bold) return <b key={i}>{b.text}</b>
    if (!b.to) return b.text
    if (isSource(b.to)) {
      const { by, what, url } = SOURCES[b.to]
      return <a key={i} className="cite" href={url} target="_blank" rel="noreferrer" title={`${by}. ${what}`}>{b.text}</a>
    }
    return <a key={i} href={b.to}>{b.text}</a>
  })
}
