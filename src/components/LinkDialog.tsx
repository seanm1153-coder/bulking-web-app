import { useRef, useState, type FormEvent } from 'react'
import { useApp } from '../lib/app'
import { CATEGORIES, categoryById, displayTitle, findDuplicate, newLink, normalizeUrl, siteLabel, thumbnail, type CategoryId, type Link } from '../lib/links'
import type { LinksApi } from '../lib/useLinks'
import { Sticker } from '../stickers/Sticker'
import { ConnectForm } from './ConnectForm'
import { Icon } from './Icon'
import { Modal } from './Modal'

// Saves a new link, or edits one when `editing` is set. Without an access key
// it asks for one first, then carries on with the same link.
export function LinkDialog({ api, initialUrl = '', editing, onClose }: {
  api: LinksApi
  initialUrl?: string
  editing?: Link
  onClose: () => void
}) {
  const { save: saveInBackground, toast } = useApp()
  const [url, setUrl] = useState(editing?.url ?? initialUrl)
  const [title, setTitle] = useState(editing?.title ?? '')
  const [category, setCategory] = useState<CategoryId>(editing?.category ?? 'inbox')
  const [note, setNote] = useState(editing?.note ?? '')
  const [favorite, setFavorite] = useState(!!editing?.favorite)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const urlRef = useRef<HTMLInputElement>(null)

  const normalized = normalizeUrl(url)
  const duplicate = normalized && normalized !== editing?.url ? findDuplicate(api.links, normalized) : undefined
  const thumb = normalized && !IN_ARTIFACT ? thumbnail({ url: normalized, image: normalized === editing?.url ? editing.image : undefined }) : null
  const cat = categoryById(category)

  async function run(action: () => Promise<unknown>, done: string) {
    setBusy(true)
    setError('')
    try {
      await action()
      onClose()
      toast(done)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.')
      setBusy(false)
    }
  }

  function save(e: FormEvent) {
    e.preventDefault()
    if (!normalized) {
      setError('That doesn’t look like a link. Paste a full web address.')
      urlRef.current?.focus()
      return
    }
    if (duplicate) return
    if (editing) {
      const patch: Partial<Link> = { url: normalized, category, note: note.trim() || undefined, favorite: favorite || undefined }
      // A new address needs its details looked up again.
      if (normalized !== editing.url) Object.assign(patch, { title: undefined, image: undefined, site: undefined, kind: undefined, fetched: undefined })
      if (IN_ARTIFACT) patch.title = title.trim() || undefined
      void run(() => api.update(editing.id, patch), 'Link updated.')
    } else {
      const link = newLink(normalized, category, note)
      if (favorite) link.favorite = true
      if (IN_ARTIFACT && title.trim()) link.title = title.trim()
      void run(() => api.add(link), IN_ARTIFACT ? 'Saved.' : 'Saved. Its title and picture will show up in a minute or so.')
    }
  }

  function remove() {
    if (!editing) return
    onClose()
    void saveInBackground((t) => api.remove(editing.id, t), {
      text: `Removed ${displayTitle(editing)}.`,
      action: { label: 'Undo', run: () => void saveInBackground((t) => api.add(editing, t)) },
    })
  }

  return (
    <Modal label={editing ? 'Edit link' : 'Save a link'} onClose={onClose} className="link-modal">
      {!IN_ARTIFACT && !api.token ? (
        <ConnectForm onConnected={api.setToken} />
      ) : (
        <form className="link-form" onSubmit={save}>
          <h2>{editing ? 'Edit link' : 'Save a link'}</h2>

          <div className="link-preview" style={{ background: cat.color }}>
            {thumb ? <img src={thumb} alt="" referrerPolicy="no-referrer" /> : <Sticker key={cat.id} name={cat.sticker} tilt={-6} className="slap" />}
          </div>

          <label className="field">
            <span>Link {normalized && <i>on {siteLabel({ url: normalized })}</i>}</span>
            <input ref={urlRef} type="url" inputMode="url" {...(initialUrl || editing ? {} : { 'data-autofocus': true })} placeholder="https://www.youtube.com/watch?v=…"
              value={url} onChange={(e) => setUrl(e.target.value)} />
          </label>
          {duplicate && <p className="warn" role="alert">Already saved, in {categoryById(duplicate.category).label}.</p>}

          {IN_ARTIFACT && (
            <label className="field">
              <span>Name <i>(optional)</i></span>
              <input type="text" maxLength={160} placeholder="Crispy beef arayes" value={title} onChange={(e) => setTitle(e.target.value)} />
            </label>
          )}

          <fieldset className="field">
            <legend>Category</legend>
            <div className="choices">
              {CATEGORIES.map((c) => (
                <label key={c.id} className="chip">
                  <input type="radio" name="category" value={c.id} checked={category === c.id} onChange={() => setCategory(c.id)} />
                  {c.label}
                </label>
              ))}
            </div>
          </fieldset>

          <label className="field">
            <span>Note <i>(optional)</i></span>
            <textarea rows={2} placeholder="Double the garlic. Use thighs, not breasts." value={note} onChange={(e) => setNote(e.target.value)} />
          </label>

          <label className="chip chip-star">
            <input type="checkbox" checked={favorite} onChange={(e) => setFavorite(e.target.checked)} />
            <Icon name="star" fill={favorite} />Favorite
          </label>

          {error && <p className="warn" role="alert">{error}</p>}

          <div className="form-actions">
            {editing && <button type="button" className="btn btn-plain" onClick={remove} disabled={busy}>Remove</button>}
            <button type="submit" className="btn btn-ink btn-big" disabled={busy || !!duplicate}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Save link'}</button>
          </div>
        </form>
      )}
    </Modal>
  )
}
