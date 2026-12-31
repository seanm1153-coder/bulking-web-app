// Where this copy of the site runs. The usual build is for GitHub Pages: data
// is JSON in the repo and new recipes use your own Claude API key. The
// artifact build (`npm run build:artifact`) is a page on claude.ai, where
// data goes in the artifact's own database and recipes are written with the
// Claude account of whoever is looking. Nothing there can reach GitHub, other
// sites' pictures or players, so those parts are left out.
//
// IN_ARTIFACT says which this is. It's filled in at build time (see
// vite.config.ts), so each build leaves out the other's code.

// ---------- What claude.ai gives a page (only the parts used here) ----------

export interface DocSnap {
  id: string
  exists: boolean
  data: () => Record<string, unknown> | undefined
}
export interface Db {
  doc: (path: string) => { set: (data: Record<string, unknown>) => Promise<unknown>; delete: () => Promise<unknown> }
  collection: (path: string) => { get: () => Promise<{ docs: DocSnap[] }> }
}
export interface SampleError {
  code?: string
  reason?: string
  message?: string
}
export interface Sample {
  json: (input: string | { role: 'user' | 'assistant'; content: string }[], opts?: {
    signal?: AbortSignal
    onText?: (part: { text: string; delta: string }) => void
    cache?: boolean
    modelTier?: 'quick' | 'default' | 'complex'
  }) => Promise<unknown>
}
interface Hot {
  data?: unknown
  snapshot?: (take: () => unknown) => void
  ready?: (start: (data: unknown) => void) => void
}

declare global {
  const IN_ARTIFACT: boolean
  interface Window {
    claude?: { use: ((name: 'db') => Promise<Db | null>) & ((name: 'sample') => Promise<Sample | null>); hot?: Hot }
  }
}
