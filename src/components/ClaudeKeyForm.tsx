import { useState, type FormEvent } from 'react'
import { verifyClaudeKey } from '../lib/claude'

// Asks for a Claude API key, checks it (which costs nothing) and hands it
// back. The key is kept in this browser only.
export function ClaudeKeyForm({ onConnected }: { onConnected: (key: string) => void }) {
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    const key = value.trim()
    if (!key) return
    setBusy(true)
    setError('')
    const problem = await verifyClaudeKey(key)
    setBusy(false)
    if (problem) setError(problem)
    else onConnected(key)
  }

  return (
    <form className="connect" onSubmit={submit}>
      <h2>Connect to Claude</h2>
      <p>New recipes are written by Claude, billed to your own Claude Console account at a few cents each. That’s separate from a Claude.ai plan. Give this browser an API key once.</p>
      <ol className="steps">
        <li>In the <a href="https://platform.claude.com/spending/billing" target="_blank" rel="noopener noreferrer">Claude Console</a>, add a few dollars of credit. Set a monthly spend limit while you’re there, so it can’t go past what you’re happy with.</li>
        <li><a href="https://platform.claude.com/keys/api-keys" target="_blank" rel="noopener noreferrer">Create an API key</a>, copy it, and paste it below.</li>
      </ol>
      <label className="field">
        <span>Claude API key</span>
        <input type="password" autoComplete="off" spellCheck={false} placeholder="sk-ant-…" value={value} onChange={(e) => setValue(e.target.value)} />
      </label>
      <p className="fine">The key is stored in this browser only and sent only to Claude. It never goes into the site or the repo. Your tastes, goals and what you ask for go to Claude with each request.</p>
      {error && <p className="warn" role="alert">{error}</p>}
      <button type="submit" className="btn btn-ink btn-big" disabled={busy || !value.trim()}>{busy ? 'Checking…' : 'Connect'}</button>
    </form>
  )
}
