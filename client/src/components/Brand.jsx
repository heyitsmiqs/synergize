export function Brand({ inverted = false, compact = false }) {
  const color = inverted ? '#ffffff' : '#1c2a36'

  return (
    <div className="brand inline-flex items-center gap-2.5" style={{ '--brand-color': color }}>
      <img className="brand__icon h-10 w-10 rounded-xl object-contain" src="/synergize-icon.svg" alt="" aria-hidden="true" />
      {!compact && <span className="brand__name font-heading text-2xl font-extrabold leading-none tracking-tight text-(--brand-color)">Synergize</span>}
    </div>
  )
}
