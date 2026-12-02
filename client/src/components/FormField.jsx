import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export default function FormField({
  label,
  id,
  type = 'text',
  placeholder,
  className = '',
  ...props
}) {
  const [passwordVisible, setPasswordVisible] = useState(false)
  const isPassword = type === 'password'

  return (
    <div className={`flex min-w-0 flex-col gap-2 ${className}`.trim()}>
      {label && <label className="text-base font-medium text-text" htmlFor={id}>{label}</label>}
      <div className="relative min-w-0">
        <input
          id={id}
          className={`min-h-14 w-full rounded-2xl border border-border bg-white py-3 pl-4 ${isPassword ? 'pr-12' : 'pr-4'} text-base text-body outline-none placeholder:text-text/60 focus:border-primary focus:ring-2 focus:ring-primary/15`}
          type={isPassword && passwordVisible ? 'text' : type}
          placeholder={placeholder}
          {...props}
        />
        {isPassword ? (
          <button
            type="button"
            className="absolute right-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-xl border-0 bg-transparent p-0 text-text transition-colors hover:bg-page hover:text-body focus-visible:outline-2 focus-visible:outline-primary"
            aria-label={`${passwordVisible ? 'Hide' : 'Show'} ${label?.toLowerCase() || 'password'}`}
            aria-controls={id}
            aria-pressed={passwordVisible}
            title={passwordVisible ? 'Hide password' : 'Show password'}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => setPasswordVisible((visible) => !visible)}
          >
            {passwordVisible ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
          </button>
        ) : null}
      </div>
    </div>
  )
}
