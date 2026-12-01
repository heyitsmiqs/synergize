export default function FormField({
  label,
  id,
  type = 'text',
  placeholder,
  className = '',
  ...props
}) {
  return (
    <label className={`flex min-w-0 flex-col gap-2 ${className}`.trim()} htmlFor={id}>
      {label && <span className="text-base font-medium text-text">{label}</span>}
      <input
        id={id}
        className="min-h-14 w-full rounded-2xl border border-border bg-white px-4 py-3 text-base text-body outline-none placeholder:text-text/60 focus:border-primary focus:ring-2 focus:ring-primary/15"
        type={type}
        placeholder={placeholder}
        {...props}
      />
    </label>
  )
}
