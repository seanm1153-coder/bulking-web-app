import { useEffect, useRef, useState } from 'react'
import type { ToastAction } from '../lib/app'

export interface ToastMessage {
  id: number
  text: string
  action?: ToastAction
}

const STAY_MS = 6000

// One message at a time, along the bottom. It's a popover so it shows above
// open dialogs, and it waits while the pointer or focus is on it.
export function Toast({ message, onDone }: { message: ToastMessage | null; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [held, setHeld] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || !message) return
    // Reopening moves it above any dialog opened since the last message.
    if (el.matches(':popover-open')) el.hidePopover()
    el.showPopover()
  }, [message])

  useEffect(() => {
    if (!message || held) return
    const timer = setTimeout(onDone, STAY_MS)
    return () => clearTimeout(timer)
  }, [message, held, onDone])

  return (
    <div ref={ref} className="toast-host" popover="manual" role="status">
      {message && (
        <div key={message.id} className="toast" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
          <span>{message.text}</span>
          {message.action && (
            <button type="button" onClick={() => { message.action?.run(); setHeld(false); onDone() }}>{message.action.label}</button>
          )}
        </div>
      )}
    </div>
  )
}
