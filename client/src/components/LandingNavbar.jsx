import { Link } from 'react-router-dom'
import { Brand } from './Brand'
import AppButton from './AppButton'

export default function LandingNavbar() {
  return (
     <header className="fixed z-10 flex h-20 w-full items-center justify-center bg-white drop-shadow-sm">
        <div className="flex items-center justify-between gap-3 w-full px-6 max-w-7xl">
           <Link to="/" aria-label="Synergize home"><Brand inverted={false} compact={false} /></Link>
            <nav className="flex items-center gap-6" aria-label="Landing page navigation">
              <Link className="text-base font-medium text-body hover:text-primary" to="/login">Login</Link>
              <Link to="/register"><AppButton className="min-h-11 px-4 py-2">Get started</AppButton></Link>
            </nav>
        </div>
      </header>
  )
}
