import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App, { type Kept } from './App.tsx'
import './styles.css'
import './styles/ideas.css'
import './styles/idea.css'
import './styles/cook.css'
import './styles/build.css'
import './styles/day.css'
import './styles/boosters.css'
import './styles/learn.css'
import './styles/kitchen.css'
import './styles/tastes.css'
import './styles/saved.css'
import './styles/dialogs.css'

// On claude.ai a new version of the page takes over from the old one while
// it's open, and hands over whatever the old one was asked to keep.
const hot = window.claude?.hot
let latest: Kept | undefined
hot?.snapshot?.(() => latest)

function start(data: unknown) {
  const kept = data && typeof data === 'object' ? (data as Partial<Kept>) : undefined
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App kept={kept} keep={(next) => { latest = next }} />
    </StrictMode>,
  )
}
if (hot?.ready) hot.ready(start)
else start(hot?.data)
