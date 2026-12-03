export default function FullScreenLoader({ label = 'Loading' }) {
  return (
    <div className="fixed inset-0 z-[150] grid place-items-center bg-page" role="status" aria-live="polite" aria-label={label}>
      <img className="synergize-loader-icon size-16 w-20 object-contain dark:hidden" src="/synergize-mark-black.svg" alt="" />
      <img className="synergize-loader-icon hidden size-16 w-20 object-contain dark:block" src="/synergize-logo-mark.svg" alt="" />
      <span className="sr-only">{label}</span>
    </div>
  )
}
