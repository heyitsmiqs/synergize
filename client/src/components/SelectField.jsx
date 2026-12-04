import { ChevronDown } from 'lucide-react'

export default function SelectField({
  id,
  label,
  options,
  className = '',
  selectClassName = '',
  ...props
}) {
  return (
    <label className={`flex min-w-0 flex-col gap-2 ${className}`.trim()} htmlFor={id}>
      {label ? <span className="text-base font-medium text-text">{label}</span> : null}
      <span className="relative block">
        <select
          id={id}
          data-native-chevron
          className={`min-h-14 w-full appearance-none shadow-none rounded-2xl border border-border bg-white px-4 py-3 pr-12 text-base text-body outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 ${selectClassName}`.trim()}
          {...props}
        >
          {options.map(({ value, label: optionLabel }) => (
            <option key={value} value={value}>{optionLabel}</option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-text"
          size={18}
          aria-hidden="true"
        />
      </span>
    </label>
  )
}
