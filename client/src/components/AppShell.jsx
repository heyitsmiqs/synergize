import { useEffect, useRef, useState } from 'react'
import { ChevronDown, LogOut, Settings } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import AppSidebar from './AppSidebar'
import ProfileAvatar from './ProfileAvatar'
import { useApp } from '../context/AppContext'

export default function AppShell({ homeId, children, collapsed: defaultCollapsed = false }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { homes, activeHome, activeHomeId, logout, profile, setActiveHomeId } = useApp()
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const accountMenuRef = useRef(null)
  const accountButtonRef = useRef(null)
  const [collapsed, setCollapsed] = useState(() => {
    const stored = localStorage.getItem('synergize_sidebar_collapsed')
    return stored === null ? defaultCollapsed : stored === 'true'
  })
  const selectedHomeId = homes.some((home) => home.id === homeId)
    ? homeId
    : homes.some((home) => home.id === activeHomeId)
      ? activeHomeId
      : activeHome?.id || ''

  useEffect(() => {
    localStorage.setItem('synergize_sidebar_collapsed', String(collapsed))
  }, [collapsed])

  useEffect(() => {
    if (homeId && homes.some((home) => home.id === homeId)) {
      setActiveHomeId(homeId)
    }
  }, [homeId, homes, setActiveHomeId])

  useEffect(() => {
    if (!accountMenuOpen) return undefined

    const handlePointerDown = (event) => {
      if (!accountMenuRef.current?.contains(event.target)) setAccountMenuOpen(false)
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setAccountMenuOpen(false)
        accountButtonRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [accountMenuOpen])

  const handleLogout = () => {
    setAccountMenuOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  const handleHomeChange = (event) => {
    const nextHomeId = event.target.value
    setActiveHomeId(nextHomeId)

    if (/^\/app\/h\/[^/]+(?:\/|$)/.test(location.pathname)) {
      const pathSegments = location.pathname.split('/')
      pathSegments[3] = nextHomeId
      navigate(pathSegments.join('/'))
    }
  }

  return (
    <div className={`grid min-h-screen bg-page ${collapsed ? 'grid-cols-[80px_minmax(0,1fr)] max-[1200px]:grid-cols-[80px_minmax(0,1fr)]' : 'grid-cols-[256px_minmax(0,1fr)] max-[1200px]:grid-cols-[240px_minmax(0,1fr)]'} max-[900px]:grid-cols-1`}>
      <AppSidebar
        homeId={homeId || activeHome?.id}
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
      />
      <main className="min-w-0">
        <header className="flex h-19 items-center justify-end gap-4 px-8 max-[900px]:h-16 max-[900px]:px-4">
          <label className="relative flex h-12 min-w-52 items-center rounded-2xl border border-border text-base text-body shadow-sm transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
            <select
              aria-label="Select home"
              value={selectedHomeId || ''}
              onChange={handleHomeChange}
              disabled={homes.length === 0}
              data-native-chevron
              className="w-full appearance-none border-0 bg-transparent pr-8 outline-none focus:ring-0 disabled:cursor-not-allowed"
            >
              {homes.length === 0 ? <option value="">No homes</option> : null}
              {homes.map((home) => (
                <option key={home.id} value={home.id}>{home.name}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4" size={18} />
          </label>
          <div className="relative" ref={accountMenuRef}>
            <button
              className="grid size-11 place-items-center rounded-full bg-accent text-base font-semibold text-body ring-offset-2 transition-shadow hover:ring-2 hover:ring-primary/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              type="button"
              ref={accountButtonRef}
              aria-label="Open account menu"
              aria-haspopup="menu"
              aria-expanded={accountMenuOpen}
              onClick={() => setAccountMenuOpen((open) => !open)}
            >
              <ProfileAvatar profile={profile} sizeClassName="size-11" />
            </button>
            {accountMenuOpen ? (
              <div className="absolute right-0 top-full z-50 mt-3 w-72 overflow-hidden rounded-2xl border border-border bg-white p-2 text-body shadow-xl" role="group" aria-label="Account menu">
                <div className="border-b border-border px-3 py-3">
                  <p className="m-0 truncate text-base font-semibold">
                    {[profile.firstName, profile.middleName, profile.lastName, profile.suffix].filter(Boolean).join(' ') || 'Your account'}
                  </p>
                  {profile.email ? <p className="m-1 truncate text-sm text-text">{profile.email}</p> : null}
                </div>
                <button
                  type="button"
                  className="mt-2 flex min-h-11 w-full items-center gap-3 rounded-xl border-0 bg-white px-3 text-left text-base text-body transition-colors hover:bg-page focus-visible:outline-2 focus-visible:outline-primary"
                  onClick={() => navigate('/app/settings')}
                >
                  <Settings size={18} aria-hidden="true" />
                  Account settings
                </button>
                <button
                  type="button"
                  className="flex min-h-11 w-full items-center gap-3 rounded-xl border-0 bg-white px-3 text-left text-base text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-700"
                  onClick={handleLogout}
                >
                  <LogOut size={18} aria-hidden="true" />
                  Log out
                </button>
              </div>
            ) : null}
          </div>
        </header>
        <div className="mx-auto w-full max-w-400 px-8 pb-10 max-[900px]:px-4">{children}</div>
      </main>
    </div>
  )
}
