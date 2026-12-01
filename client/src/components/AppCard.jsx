export default function AppCard({ children, className = '', ...props }) {
  return (
    <section
      className={`rounded-3xl border border-border bg-surface p-6 shadow-sm ${className}`.trim()}
      {...props}
    >
      {children}
    </section>
  )
}
