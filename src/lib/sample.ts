import { replySchema, systemPrompt } from './cook'
import { cookWith, CookError, type Cooked, type Order } from './cooking'
import type { SampleError } from './host'

// New recipes when the site runs as an artifact: claude.ai asks Claude with
// the account of whoever is looking, so there's no key to add and no separate
// bill. It asks for permission the first time.

const problem = (e: SampleError): CookError => {
  switch (e.code) {
    case 'not_granted': return new CookError('Claude needs your OK to write recipes on this page. Try again and allow it.')
    case 'sampling_disabled': return new CookError('Asking Claude from a page is turned off for this account.')
    case 'session_expired': return new CookError('You’ve been signed out of Claude. Sign in and try again.')
    case 'rate_limited': return new CookError(e.reason === 'usage_limit'
      ? 'You’ve reached your Claude usage limit for now. Try again once it resets.'
      : 'That’s a lot of cooking at once. Wait a minute and try again.')
    case 'refused': return new CookError('Claude wouldn’t write that one. Try asking for something else.')
    default: return new CookError('Couldn’t reach Claude. Try again in a moment.')
  }
}

// Null when cancelled.
export async function cookHere(order: Order): Promise<Cooked | null> {
  const { kitchen, signal } = order
  const sample = await window.claude?.use('sample')
  if (!sample) throw new CookError('New recipes need Claude, which isn’t available here. Sign in and open this page again.')
  // There's no separate place for instructions or for the shape of the
  // answer, so both go in the request.
  const rules = `${systemPrompt(kitchen)}

# How to answer

Answer with one JSON object and nothing else: no introduction and no code fence. Write title first. It has to fit this JSON Schema:
${JSON.stringify(replySchema(kitchen))}`

  try {
    return await cookWith(async (content, onText) => {
      try {
        const reply = await sample.json(`${rules}\n\n# The request\n\n${content}`, {
          signal, cache: false, modelTier: 'complex', onText: ({ text }) => onText(text),
        })
        return { text: JSON.stringify(reply), cents: null }
      } catch (e) {
        if ((e as SampleError | null)?.code === 'invalid_json') return { text: null, cents: null }
        throw e
      }
    }, order)
  } catch (e) {
    if (e instanceof CookError) throw e
    if (signal.aborted || (e as SampleError | null)?.code === 'cancelled') return null
    throw problem((e ?? {}) as SampleError)
  }
}
