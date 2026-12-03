import { Link } from 'react-router-dom'
import { Brand } from './Brand'
import AppButton from './AppButton'

export default function LandingNavbar({ withBackground, isLanding }) {
  return (
     <header className={`fixed top-0 z-10 flex h-20 w-full items-center justify-center ${withBackground ? 'bg-white drop-shadow-sm' : 'bg-transparent'}`}>
        <div className="flex items-center justify-between gap-3 w-full px-6 max-w-7xl">
           <Link to="/" aria-label="Synergize home"><Brand color="black" /></Link>
           {isLanding && (
             <nav className="flex items-center gap-6" aria-label="Landing page navigation">
              <Link className="text-base font-medium text-body hover:text-primary" to="/login">Login</Link>
              <Link to="/register"><AppButton className="h-fit text-nowrap px-4 py-2">Get started</AppButton></Link>
            </nav>
           )}
        </div>
      </header>
  )
}
