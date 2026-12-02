import { Link } from 'react-router-dom'

const brandColors = {
  cyan: {
    foreground: '#3e97af',
    icon: '/synergize-icon.svg',
    mark: '/synergize-mark-cyan.svg',
  },
  white: {
    foreground: '#ffffff',
    icon: '/landing-icon.svg',
    mark: '/synergize-logo-mark.svg',
  },
  black: {
    foreground: '#000000',
    icon: '/synergize-icon-black.svg',
    mark: '/synergize-mark-black.svg',
  },
}

export function Brand({ inverted = false, compact = false, color, variant }) {
  const selectedColor = color || (inverted ? 'white' : 'cyan')
  const selectedVariant = variant || (compact ? 'icon' : 'logo')
  const palette = brandColors[selectedColor]
  const isIcon = selectedVariant === 'icon'
  const icon = isIcon ? palette.icon : palette.mark

  return (
    <div className="inline-flex items-center gap-2.5" style={{ '--brand-color': palette.foreground }}>
      <Link to="/" className="inline-flex items-center gap-2.5">
        <img
        className={`h-10 object-contain ${isIcon ? 'w-10' : 'w-auto'}`}
        src={icon}
        alt=""
        aria-hidden="true"/>
        {selectedVariant === 'logo' && <span className="font-heading text-xl font-extrabold leading-none tracking-tight text-(--brand-color)">Synergize</span>}
       
      </Link>
      
    </div>
  )
}
