import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  CircleHelp,
  Gauge,
  History,
  House,
  LogOut,
  Settings,
  Sparkles,
  Zap,
  Droplet
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import ProfileAvatar from './ProfileAvatar'

export default function AppSidebar({ homeId, collapsed = false, onToggle }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { homes, activeHome, activeHomeId, setActiveHomeId, logout, profile } = useApp()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const mobileControlsRef = useRef(null)
  const mobileProfileButtonRef = useRef(null)
  const selectedHomeId = homes.some((home) => home.id === homeId)
    ? homeId
    : homes.some((home) => home.id === activeHomeId)
      ? activeHomeId
      : activeHome?.id || ''
  const id = selectedHomeId || 'homes'
  const items = [
    { to: selectedHomeId ? `/app/h/${selectedHomeId}` : '/app', label: 'Dashboard', icon: Gauge, end: true },
    { to: '/app/homes', label: 'Homes', icon: House },
    { to: `/app/h/${id}/electricity`, label: 'Electricity', icon: Zap },
    { to: `/app/h/${id}/water`, label: 'Water', icon: Droplet },
    { to: `/app/h/${id}/history`, label: 'History', icon: History },
    { to: `/app/h/${id}/advisor`, label: 'AI Advisor', icon: Sparkles },
    { to: `/app/h/${id}/settings`, label: 'Settings', icon: Settings },
    { to: '/app/about', label: 'About', icon: CircleHelp },
  ]

  useEffect(() => {
    if (!mobileMenuOpen) return undefined

    const handlePointerDown = (event) => {
      if (!mobileControlsRef.current?.contains(event.target)) setMobileMenuOpen(false)
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false)
        mobileProfileButtonRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileMenuOpen])

  const handleHomeChange = (event) => {
    const nextHomeId = event.target.value
    setActiveHomeId(nextHomeId)
    if (/^\/app\/h\/[^/]+(?:\/|$)/.test(location.pathname)) {
      const pathSegments = location.pathname.split('/')
      pathSegments[3] = nextHomeId
      navigate(pathSegments.join('/'))
    }
  }

  const handleLogout = () => {
    setMobileMenuOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="sticky top-0 z-40 flex h-screen min-w-0 flex-col border-r border-border bg-white px-3 py-6 max-[900px]:h-auto max-[900px]:overflow-visible max-[900px]:border-r-0 max-[900px]:border-b max-[900px]:px-4 max-[900px]:py-3">
      <div className="flex shrink-0 items-center justify-between gap-3">
        <button
          type="button"
          className={`inline-flex min-w-0 shrink-0 items-center gap-2 rounded-xl border-0 bg-transparent p-0 text-left text-body ${collapsed ? 'justify-center max-[900px]:justify-start' : 'justify-start'}`}
          onClick={onToggle}
          data-tooltip={collapsed ? 'Expand sidebar' : undefined}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
        >
          <img className="mx-3 h-5 w-7 object-contain dark:hidden max-[900px]:mx-0" src="/synergize-mark-black.svg" alt="" />
          <img className="hidden mx-3 h-5 w-7 object-contain dark:block max-[900px]:mx-0" src="/synergize-logo-mark.svg" alt="" />
          <span className={`font-heading text-xl font-extrabold tracking-tight text-black dark:text-white ${collapsed ? 'hidden max-[900px]:inline' : 'inline'} max-[380px]:hidden`}>Synergize</span>
        </button>

        <div className="relative hidden shrink-0 items-center gap-2 max-[900px]:flex" ref={mobileControlsRef}>
          <label className="relative flex h-10 w-[clamp(7rem,36vw,12rem)] min-w-0 items-center rounded-xl border border-border text-sm text-body shadow-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
            <select
              aria-label="Select home"
              value={selectedHomeId}
              onChange={handleHomeChange}
              disabled={homes.length === 0}
              data-native-chevron
              className="w-full min-w-0 truncate appearance-none border-0 bg-transparent py-2 pl-3 pr-8 outline-none focus:ring-0 disabled:cursor-not-allowed"
            >
              {homes.length === 0 ? <option value="">No homes</option> : null}
              {homes.map((home) => <option key={home.id} value={home.id}>{home.name}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5" size={16} aria-hidden="true" />
          </label>
          <button
            ref={mobileProfileButtonRef}
            type="button"
            className="grid size-10 shrink-0 place-items-center rounded-full border-0 bg-accent p-0 text-body transition-shadow hover:ring-2 hover:ring-primary/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            aria-label="Open profile and navigation menu"
            aria-haspopup="true"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-profile-menu"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            <ProfileAvatar profile={profile} sizeClassName="size-10" />
          </button>
          {mobileMenuOpen ? (
            <div id="mobile-profile-menu" className="absolute right-0 top-full z-50 mt-3 max-h-[calc(100dvh-5rem)] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-border bg-white p-3 text-body shadow-xl" aria-label="Profile and navigation">
              <NavLink to="/app/settings" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-text transition-colors hover:bg-accent hover:text-body">
                <div className="flex items-center gap-3 border-b w-full border-border px-2 pb-4 pt-1">
                  <ProfileAvatar profile={profile} sizeClassName="size-12" />
                  <div className="min-w-0">
                    <p className="m-0 truncate text-base font-semibold">
                      {[profile.firstName, profile.middleName, profile.lastName, profile.suffix].filter(Boolean).join(' ') || 'Your account'}
                    </p>
                    {profile.email ? <p className="m-0 mt-1 truncate text-sm text-text">{profile.email}</p> : null}
                  </div>
                </div>
              </NavLink>
            
            
              <nav className="grid gap-1 border-b border-border py-3" aria-label="App navigation">
                {items.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={label}
                    to={to}
                    end={end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-text transition-colors hover:bg-accent hover:text-body ${isActive ? 'bg-accent text-body' : ''}`}
                  >
                    <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
                    {label}
                  </NavLink>
                ))}
              </nav>
              <button type="button" className="mt-3 flex min-h-11 w-full items-center gap-3 rounded-xl border-0 bg-transparent px-3 text-left text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-700" onClick={handleLogout}>
                <LogOut size={19} strokeWidth={1.8} aria-hidden="true" />
                Log out
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <nav className="mt-8 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto max-[900px]:hidden" aria-label="App navigation">
        {items.map(({ to, label, icon: Icon, end }) => (
          <div key={label} className="relative">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) => `flex min-h-12 items-center gap-3 rounded-xl px-3 text-base font-medium text-text transition-colors hover:bg-accent hover:text-body ${isActive ? 'bg-accent text-body' : ''} ${collapsed ? 'justify-center px-2' : ''}`}
            >
              <Icon size={24} strokeWidth={1.8} />
              {!collapsed ? <span>{label}</span> : null}
            </NavLink>
          </div>
        ))}
      </nav>

      <div className={`flex ${collapsed ? 'flex-col' : 'flex-row'} items-center gap-2 border-t border-border pt-4 max-[900px]:hidden`}>
        <button type="button" className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border-0 bg-transparent p-1 text-left text-text hover:bg-page" onClick={() => navigate('/app/settings')} aria-label="Account settings">
          <ProfileAvatar profile={profile} sizeClassName="size-10" />
          {!collapsed ? <span className="flex min-w-0 flex-col"><strong className="truncate text-base font-semibold">{`${profile.firstName || 'Juan'} ${profile.lastName || 'Dela Cruz'}`}</strong><small className="text-base text-text">Current account</small></span> : null}
        </button>
        <button type="button" className="grid size-10 shrink-0 place-items-center rounded-xl border-0 bg-transparent text-text hover:bg-page hover:text-body" onClick={handleLogout} aria-label="Log out">
          <LogOut size={20} strokeWidth={1.8} />
        </button>
      </div>
    </aside>
  )
}
