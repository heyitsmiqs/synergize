import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'

const styles = {
  success: { icon: CheckCircle2, label: 'Success', color: 'text-emerald-700 dark:text-emerald-300' },
  error: { icon: TriangleAlert, label: 'Error', color: 'text-red-700 dark:text-red-300' },
  info: { icon: Info, label: 'Notice', color: 'text-primary' },
}

export default function NotificationToast({ notification, onDismiss }) {
  const { icon: Icon, label, color } = styles[notification.type] || styles.info

  return (
    <div className="notification-enter fixed bottom-5 left-1/2 z-[160] flex min-h-12 w-[min(92vw,34rem)] -translate-x-1/2 items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-2.5 text-body shadow-2xl" role={notification.type === 'error' ? 'alert' : 'status'} aria-live={notification.type === 'error' ? 'assertive' : 'polite'}>
      <Icon className={`size-5 shrink-0 ${color}`} aria-hidden="true" />
      <p className="m-0 min-w-0 flex-1 text-sm leading-5">{notification.message}</p>
      <button type="button" onClick={onDismiss} aria-label={`Dismiss ${label.toLowerCase()} notification`} className="grid size-8 shrink-0 place-items-center rounded-lg border-0 bg-transparent text-text transition-colors hover:bg-muted-surface hover:text-body focus-visible:outline-2 focus-visible:outline-primary">
        <X size={17} aria-hidden="true" />
      </button>
    </div>
  )
}
