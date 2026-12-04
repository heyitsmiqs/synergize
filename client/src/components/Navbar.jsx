import { Link } from 'react-router-dom'
import { Brand } from './Brand'
import AppButton from './AppButton'

export default function Navbar({ withBackground, isLanding }) {
  return (
      (isLanding ? 
      <header className={`fixed flex top-3 z-10 h-16 w-full max-w-7xl place-self-center items-center justify-center rounded-[64px] ${withBackground ? 'bg-[rgba(255,255,255,0.5)] backdrop-blur-md drop-shadow-lg border border-[rgba(255,255,255,0.2)]' : ''} max-[600px]:top-0 max-[600px]:h-18 max-[600px]:rounded-none`}>
      <div className="flex items-center justify-between gap-3 w-full px-6 max-w-7xl">
          <Link to="/" aria-label="Synergize home"><Brand color="black" /></Link>
          {isLanding && (
            <nav className="flex items-center gap-6" aria-label="Landing page navigation">
            <Link className="text-base font-medium text-body hover:text-primary" to="/login">Login</Link>
            <Link to="/register"><AppButton className="text-nowrap px-4 py-2">Get started</AppButton></Link>
          </nav>
          )}
      </div>
    </header> :
    <header className={`fixed top-3 z-10 flex h-16 w-full items-center justify-center ${withBackground ? 'bg-white drop-shadow-sm' : 'bg-transparent'}`}>
      <div className="flex items-center justify-between gap-3 w-full px-6 max-w-7xl">
        <Link to="/" aria-label="Synergize home"><Brand color="black" /></Link>
      </div>
    </header>
    )
  )
}
