import { Link } from 'react-router-dom'
import { Brand } from './Brand'
import AppButton from './AppButton'

export default function LandingNavbar() {
  return (
    <header className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-6">
      <Link to="/" aria-label="Synergize home"><Brand /></Link>
      <nav className="flex items-center gap-6" aria-label="Primary navigation">
        <Link className="text-base font-medium text-body hover:text-primary" to="/login">Login</Link>
        <Link to="/register"><AppButton className="min-h-11 px-5 py-2 text-base">Get started</AppButton></Link>
      </nav>
    </header>
  )
}
