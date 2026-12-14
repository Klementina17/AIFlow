import { useEffect } from 'react'
import { AlertTriangle } from 'lucide-react'
import Button from './Button.jsx'
import Card from './Card.jsx'

// A popup that asks "Are you sure?" before something that cannot be undone.
// - open:         show it or not
// - title, text:  what to ask
// - confirmLabel: text on the red button (e.g. "Delete")
// - busy:         true while the action runs (buttons are locked)
// - error:        optional message shown inside the popup if the action failed
// - onConfirm / onCancel: what to do on each button
// Esc or a click on the dark background also cancels (unless busy).
export default function ConfirmDialog({
  open,
  title,
  text,
  confirmLabel = 'Delete',
  busyLabel = 'Deleting…',
  busy = false,
  error = '',
  onConfirm,
  onCancel,
}) {
  // Close with the Esc key.
  useEffect(() => {
    if (!open) return
    function handleKey(event) {
      if (event.key === 'Escape' && !busy) onCancel()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, busy, onCancel])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dark see-through background. Clicking it cancels. */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        aria-hidden="true"
        onClick={busy ? undefined : onCancel}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-text"
        className="relative w-full max-w-md"
      >
        <Card className="p-6">
          <div className="flex gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 ring-1 ring-inset ring-rose-500/25">
              <AlertTriangle className="h-5 w-5 text-rose-400" />
            </div>
            <div>
              <h2 id="confirm-title" className="text-lg font-semibold text-white">
                {title}
              </h2>
              <p id="confirm-text" className="mt-1 text-sm leading-relaxed text-zinc-400">
                {text}
              </p>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
            >
              {error}
            </p>
          )}

          <div className="mt-6 flex justify-end gap-3">
            {/* autoFocus: the safe choice gets the keyboard focus first. */}
            <Button variant="secondary" onClick={onCancel} disabled={busy} autoFocus>
              Cancel
            </Button>
            <Button variant="danger" onClick={onConfirm} disabled={busy}>
              {busy ? busyLabel : confirmLabel}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
