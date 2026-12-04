import Counter from '../components/Counter'

export default function MetricCard({ eyebrow, value, description, tone = 'plain', icon: Icon }) {
  return (
    <section className={`flex min-h-52 flex-col items-start justify-center rounded-3xl border border-border bg-white p-6 text-body shadow-sm ${tone === 'bill' ? 'bg-body text-white' : ''}`}>
      {Icon ? <Icon className="mb-4 text-primary" size={28} strokeWidth={1.8} /> : null}
      <p className="mb-2 text-base font-medium text-text">{eyebrow}</p>
      <strong className="text-3xl font-bold tracking-tight"><Counter value={value} duration={500}></Counter></strong>
      {description ? <span className="mt-2 text-base text-text">{description}</span> : null}
    </section>
  )
}
