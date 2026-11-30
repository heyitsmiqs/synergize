export default function AppButton({
  children,
  variant = 'primary',
  type = 'button',
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      className={`app-button inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl px-6 py-3 text-xl font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60 ${variant === 'secondary' ? 'bg-accent text-body hover:bg-border' : 'bg-primary text-white hover:brightness-95'} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  )
}
