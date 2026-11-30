import { NavLink, useNavigate } from 'react-router-dom'
import {
  CircleHelp,
  Gauge,
  History,
  House,
  LogOut,
  Settings,
  Sparkles,
} from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function AppSidebar({ homeId, collapsed = false, onToggle }) {
  const navigate = useNavigate()
  const { activeHome, logout, profile } = useApp()
  const activeHomeId = homeId || activeHome?.id
  const id = activeHomeId || 'homes'
  const items = [
    { to: activeHomeId ? `/app/h/${activeHomeId}` : '/app', label: 'Dashboard', icon: Gauge, end: true },
    { to: '/app/homes', label: 'Homes', icon: House },
    { to: `/app/h/${id}/history`, label: 'History', icon: History },
    { to: `/app/h/${id}/advisor`, label: 'AI Advisor', icon: Sparkles },
    { to: `/app/h/${id}/settings`, label: 'Settings', icon: Settings },
    { to: '/app/about', label: 'About', icon: CircleHelp },
  ]

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className={`app-sidebar sticky top-0 flex h-screen min-w-0 flex-col border-r border-border bg-white px-3 py-4 max-[900px]:z-30 max-[900px]:h-auto max-[900px]:flex-row max-[900px]:items-center max-[900px]:gap-3 max-[900px]:border-r-0 max-[900px]:border-b max-[600px]:grid max-[600px]:grid-cols-[1fr_auto] max-[600px]:grid-rows-[auto_auto]`}>
      <button
        type="button"
        className="brand app-sidebar__brand-toggle inline-flex min-w-0 shrink-0 items-center justify-start gap-2 rounded-xl border-0 bg-transparent p-0 text-left text-body"
        onClick={onToggle}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!collapsed}
      >
        <img className="brand__icon size-12 rounded-xl object-contain max-[900px]:size-10" src="/synergize-icon.svg" alt="" />
        {!collapsed ? <span className="brand__name font-heading text-xl font-extrabold tracking-tight">Synergize</span> : null}
      </button>
      <nav className="app-sidebar__nav mt-8 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto max-[900px]:mt-0 max-[900px]:flex-row max-[900px]:overflow-x-auto max-[600px]:col-span-2 max-[600px]:row-start-2" aria-label="App navigation">
        {items.map(({ to, label, icon: Icon, end }) => (
          <div key={label} className="app-sidebar__nav-group relative">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `app-sidebar__item flex min-h-12 items-center gap-3 rounded-xl px-3 text-base font-medium text-text transition-colors hover:bg-accent hover:text-body ${isActive ? 'app-sidebar__item--active bg-accent text-body' : ''} ${collapsed ? 'justify-center px-2' : ''} max-[900px]:size-11 max-[900px]:min-h-11 max-[900px]:shrink-0 max-[900px]:justify-center max-[900px]:px-2`
              }
            >
              <Icon size={24} strokeWidth={1.8} />
              {!collapsed ? <span className="max-[900px]:hidden">{label}</span> : null}
            </NavLink>
            {label === 'Homes' && homeId && !collapsed ? (
              <div className="app-sidebar__subnav ml-10 mt-1 flex flex-col gap-1 max-[900px]:hidden [&_a.active]:text-(--body) [&_a.active]:[background:#f3f6f7] [&_a.active]:font-semibold">
                <NavLink className="rounded-lg px-3 py-2 text-base text-text hover:bg-page hover:text-body [&.active]:bg-accent [&.active]:text-body" to={`/app/h/${id}/electricity`}>
                  Electricity
                </NavLink>
                <NavLink className="rounded-lg px-3 py-2 text-base text-text hover:bg-page hover:text-body [&.active]:bg-accent [&.active]:text-body" to={`/app/h/${id}/water`}>
                  Water
                </NavLink>
              </div>
            ) : null}
          </div>
        ))}
      </nav>
      <div className={`app-sidebar__account flex ${collapsed ? 'flex-col' : 'flex-row'} items-center gap-2 border-t border-border pt-4 max-[900px]:border-0 max-[900px]:p-0 max-[600px]:col-start-2 max-[600px]:row-start-1`}>
        <button
          type="button"
          className="app-sidebar__profile flex min-w-0 flex-1 items-center gap-3 rounded-xl border-0 bg-transparent p-1 text-left text-text hover:bg-page max-[900px]:flex-none max-[900px]:justify-center"
          onClick={() => navigate('/app/settings')}
          title="Account settings"
          aria-label="Account settings"
        >
        <span className="app-sidebar__avatar grid size-10 shrink-0 place-items-center rounded-full bg-accent text-base font-semibold text-body">{profile.firstName?.[0] || 'J'}</span>
        {!collapsed ? (
          <span className="app-sidebar__account-text flex min-w-0 flex-col max-[900px]:hidden">
            <strong className="truncate text-base font-semibold">{`${profile.firstName || 'Juan'} ${profile.lastName || 'Dela Cruz'}`}</strong>
            <small className="text-base text-text">Current account</small>
          </span>
        ) : null}
        </button>
        <button
          type="button"
          className="app-sidebar__logout grid size-10 shrink-0 place-items-center rounded-xl border-0 bg-transparent text-text hover:bg-page hover:text-body"
          onClick={handleLogout}
          title="Log out"
          aria-label="Log out"
        >
          <LogOut size={20} strokeWidth={1.8} />
        </button>
      </div>
    </aside>
  )
}
