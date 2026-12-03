import { Inbox } from 'lucide-react'
import AppButton from './AppButton'

export default function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  actionLabel,
  onAction,
}) {
  return (
    <section className="grid justify-items-center gap-3 rounded-3xl border border-dashed border-border bg-surface px-6 py-10 text-center" role="status">
      <span className="grid size-12 place-items-center rounded-2xl bg-muted-surface text-primary">
        <Icon size={24} aria-hidden="true" />
      </span>
      <h3 className="m-0 text-xl font-semibold text-body">{title}</h3>
      <p className="m-0 max-w-md text-sm leading-6 text-text">{description}</p>
      {actionLabel && onAction ? <AppButton className="mt-2" onClick={onAction}>{actionLabel}</AppButton> : null}
    </section>
  )
}
