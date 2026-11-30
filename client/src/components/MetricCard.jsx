export default function MetricCard({ eyebrow, value, description, tone = 'plain', icon: Icon }) {
  return (
    <section className={`metric-card flex min-h-52 flex-col items-start justify-center rounded-3xl border border-border bg-white p-6 text-body shadow-sm ${tone === 'bill' ? 'bg-body text-white' : ''}`}>
      {Icon ? <Icon className="metric-card__icon mb-4 text-primary" size={28} strokeWidth={1.8} /> : null}
      <p className="metric-card__eyebrow mb-2 text-base font-medium text-text">{eyebrow}</p>
      <strong className="metric-card__value text-4xl font-semibold tracking-tight">{value}</strong>
      {description ? <span className="metric-card__description mt-2 text-base text-text">{description}</span> : null}
    </section>
  )
}
