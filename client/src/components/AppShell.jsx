import { useEffect, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import AppSidebar from './AppSidebar'
import { useApp } from '../context/AppContext'

export default function AppShell({ homeId, children, collapsed: defaultCollapsed = false }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { homes, activeHome, activeHomeId, setActiveHomeId } = useApp()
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
      <main className="app-shell__main min-w-0">
        <header className="app-shell__topbar flex h-[76px] items-center justify-end gap-4 px-8 max-[900px]:h-16 max-[900px]:px-4">
          <label className="home-switcher relative flex h-12 min-w-52 items-center rounded-2xl border border-border bg-white px-4 text-base text-body">
            <select
              aria-label="Select home"
              value={selectedHomeId || ''}
              onChange={handleHomeChange}
              disabled={homes.length === 0}
              className="w-full appearance-none bg-transparent pr-8 outline-none disabled:cursor-not-allowed"
            >
              {homes.length === 0 ? <option value="">No homes</option> : null}
              {homes.map((home) => (
                <option key={home.id} value={home.id}>{home.name}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4" size={18} />
          </label>
          <button className="topbar-avatar grid size-11 place-items-center rounded-full bg-accent text-base font-semibold text-body" type="button" aria-label="Open account menu">J</button>
        </header>
        <div className="app-shell__content mx-auto w-full max-w-[1600px] px-8 pb-10 max-[900px]:px-4 max-[900px]:px-[16px]">{children}</div>
      </main>
    </div>
  )
}
