import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'
import AppButton from './AppButton'

export default function AppDialog({
  title,
  description,
  children,
  onClose,
  onSubmit,
  submitLabel = 'Save',
  cancelLabel = 'Cancel',
  destructive = false,
  busy = false,
  error = '',
}) {
  const titleId = useId()
  const descriptionId = useId()
  const dialogRef = useRef(null)

  useEffect(() => {
    const previouslyFocused = document.activeElement
    const initialFocus = dialogRef.current?.querySelector('[autofocus], input:not([type="hidden"]), button:not([disabled])')
    initialFocus?.focus()
    return () => {
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) previouslyFocused.focus()
    }
  }, [])

  const containTab = (event) => {
    if (event.key !== 'Tab') return
    const focusable = [...(dialogRef.current?.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]') || [])]
    const first = focusable[0]
    const last = focusable.at(-1)
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first?.focus()
    }
  }

  return (
    <div
      className="mobile-sheet-backdrop fixed inset-0 z-100 grid place-items-center bg-black/45 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && !busy && onClose()}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !busy) onClose()
        containTab(event)
      }}
    >
      <section
        ref={dialogRef}
        className="mobile-sheet-panel w-full max-w-xl overflow-hidden rounded-4xl border border-border bg-white text-body shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
      >
        <header className="flex items-center justify-between gap-4 border-b border-border px-6 py-5 sm:px-8">
          <h2 id={titleId} className="m-0 text-2xl font-semibold">{title}</h2>
          <button
            type="button"
            className="grid size-10 shrink-0 place-items-center rounded-xl border-0 bg-page text-text transition-colors hover:bg-accent hover:text-body focus-visible:outline-2 focus-visible:outline-primary"
            aria-label="Close dialog"
            disabled={busy}
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <form className="grid gap-6 p-6 m:p-8" onSubmit={onSubmit}>
          <div className="flex flex-col gap-6 p-6">
            {description ? <p id={descriptionId} className="m-0 text-text">{description}</p> : null}
            {children}
            {error ? <p className="m-0 text-sm text-red-700" role="alert">{error}</p> : null}
          </div>
          <footer className="flex flex-wrap justify-end gap-3 border-t border-border pt-5">
            <button
              type="button"
              className="min-h-12 rounded-xl border border-border bg-transparent px-5 font-semibold text-body transition-colors hover:bg-page focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
              disabled={busy}
              onClick={onClose}
            >
              {cancelLabel}
            </button>
            {destructive ? (
              <button
                type="submit"
                className="min-h-12 rounded-xl border-0 bg-red-700 px-5 font-semibold text-white transition-colors hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={busy}
                data-dialog-last
              >
                {busy ? 'Please wait…' : submitLabel}
              </button>
            ) : (
              <AppButton type="submit" disabled={busy} data-dialog-last>
                {busy ? 'Please wait…' : submitLabel}
              </AppButton>
            )}
          </footer>
        </form>
      </section>
    </div>
  )
}
