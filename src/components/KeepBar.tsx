import { useState } from 'react'
import type { Idea } from '../data/ideas'
import type { RecipesApi } from '../lib/useRecipes'
import { ConnectForm } from './ConnectForm'
import { Modal } from './Modal'

// Along the bottom of a recipe from Cook me something: save it to Ideas, or
// take it out again, and ask for another one.
export function KeepBar({ recipe, recipes, kept, token, setToken, onAnother, onRemoved }: {
  recipe: Idea
  recipes: RecipesApi
  kept: boolean
  token: string
  setToken: (token: string) => void
  onAnother?: () => void // only right after cooking
  onRemoved: () => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [connecting, setConnecting] = useState(false)

  async function run(action: () => Promise<unknown>) {
    setBusy(true)
    setError('')
    try {
      await action()
      return true
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Couldn’t save that. Try again.')
      return false
    } finally {
      setBusy(false)
    }
  }

  const keep = (withToken = token) => (withToken ? void run(() => recipes.keep(recipe, withToken)) : setConnecting(true))
  async function remove() {
    if (!window.confirm(`Remove “${recipe.title}” from Ideas?`)) return
    if (await run(() => recipes.remove(recipe, token))) onRemoved()
  }

  return (
    <div className="keep-bar">
      {error && <p className="error" role="alert">{error}</p>}
      {kept ? (
        <>
          <p role="status"><b>In your Ideas.</b></p>
          {token && <button type="button" className="link-btn" disabled={busy} onClick={() => void remove()}>{busy ? 'Removing…' : 'Remove'}</button>}
        </>
      ) : (
        <button type="button" className="btn btn-mint" disabled={busy} onClick={() => keep()}>{busy ? 'Saving…' : 'Save to Ideas'}</button>
      )}
      {onAnother && <button type="button" className="btn btn-tomato" disabled={busy} onClick={onAnother}>Another one</button>}

      {connecting && (
        <Modal label="Connect to GitHub" onClose={() => setConnecting(false)} className="link-modal">
          <ConnectForm onConnected={(t) => { setToken(t); setConnecting(false); keep(t) }} />
        </Modal>
      )}
    </div>
  )
}
