/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { api, apiErrorMessage, setAccessToken } from '../api/axios'

const AppContext = createContext(null)
let restoreSessionPromise = null

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

export function AppProvider({ children }) {
  const { pathname } = useLocation()
  const [authReady, setAuthReady] = useState(false)
  const [authenticated, setAuthenticated] = useState(false)
  const [onboardingCompleted, setOnboardingCompleted] = useState(false)
  const [theme, setThemeState] = useState('light')
  const [homes, setHomes] = useState([])
  const [activeHomeId, setActiveHomeId] = useState(() => readStorage('synergize_active_home', ''))
  const [profile, setProfile] = useState({})
  const [registration, setRegistration] = useState(() => readStorage('synergize_registration', { step: 0, email: '' }))

  const applySession = useCallback(({ accessToken, user, homes: nextHomes }) => {
    setAccessToken(accessToken)
    setAuthenticated(true)
    setProfile(user || {})
    setOnboardingCompleted(Boolean(user?.onboardingCompleted))
    setHomes(nextHomes || [])
    setActiveHomeId((current) => {
      const next = nextHomes || []
      const defaultId = user?.defaultHomeId
      return next.some((home) => home.id === defaultId) ? defaultId
        : next.some((home) => home.id === current) ? current
          : next[0]?.id || ''
    })
    setThemeState(user?.preferredTheme || 'system')
  }, [])

  useEffect(() => {
    let active = true
    const restoreSession = async () => {
      try {
        restoreSessionPromise ||= (async () => {
          const { data: tokenData } = await api.post('/auth/refresh')
          setAccessToken(tokenData.accessToken)
          const { data } = await api.get('/auth/me')
          return { accessToken: tokenData.accessToken, ...data }
        })().finally(() => { restoreSessionPromise = null })
        const session = await restoreSessionPromise
        if (active) applySession(session)
      } catch {
        setAccessToken(null)
        if (active) {
          setAuthenticated(false)
          setProfile({})
          setHomes([])
        }
      } finally {
        if (active) setAuthReady(true)
      }
    }
    const handleUnauthorized = () => {
      setAuthenticated(false)
      setProfile({})
      setHomes([])
      setAccessToken(null)
    }
    window.addEventListener('synergize:unauthorized', handleUnauthorized)
    restoreSession()
    return () => {
      active = false
      window.removeEventListener('synergize:unauthorized', handleUnauthorized)
    }
  }, [applySession])

  useEffect(() => {
    const themeEnabled = authenticated && onboardingCompleted && pathname.startsWith('/app')
    if (!themeEnabled) {
      document.documentElement.classList.remove('dark')
      return undefined
    }

    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const updateTheme = () => document.documentElement.classList.toggle('dark', theme === 'dark' || (theme === 'system' && media.matches))
    updateTheme()
    if (media.addEventListener) {
      media.addEventListener('change', updateTheme)
      return () => media.removeEventListener('change', updateTheme)
    }
    media.addListener?.(updateTheme)
    return () => media.removeListener?.(updateTheme)
  }, [authenticated, onboardingCompleted, pathname, theme])

  useEffect(() => localStorage.setItem('synergize_active_home', JSON.stringify(activeHomeId)), [activeHomeId])
  useEffect(() => localStorage.setItem('synergize_registration', JSON.stringify(registration)), [registration])

  const activeHome = useMemo(() => homes.find((home) => home.id === activeHomeId) || homes[0] || null, [activeHomeId, homes])

  const login = useCallback(async (identifier, password, remember = false) => {
    const { data } = await api.post('/auth/login', { identifier, password, remember })
    applySession(data)
    return data
  }, [applySession])

  const register = useCallback(async (account) => {
    const { data } = await api.post('/auth/register', account)
    return data
  }, [])

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout') } catch { /* clear client session even if the API is unavailable */ }
    setAccessToken(null)
    setAuthenticated(false)
    setOnboardingCompleted(false)
    setHomes([])
    setProfile({})
    setActiveHomeId('')
    setRegistration({ step: 0, email: '' })
  }, [])

  const addHome = useCallback(async (home) => {
    const { data } = await api.post('/homes', home)
    const created = data.home
    setHomes((current) => [...current, created])
    setActiveHomeId(created.id)
    return created.id
  }, [])

  const updateHome = useCallback(async (id, updates) => {
    const { data } = await api.patch(`/homes/${id}`, updates)
    setHomes((current) => current.map((home) => home.id === id ? data.home : home))
    return data.home
  }, [])

  const deleteHome = useCallback(async (id) => {
    await api.delete(`/homes/${id}`)
    const next = homes.filter((home) => home.id !== id)
    setHomes(next)
    if (activeHomeId === id) setActiveHomeId(next[0]?.id || '')
  }, [activeHomeId, homes])

  const saveProfile = useCallback(async (updates) => {
    const { data } = await api.patch('/users/me', updates)
    setProfile(data.user)
    return data.user
  }, [])

  const setTheme = useCallback((nextTheme) => {
    if (!authenticated || !onboardingCompleted || !pathname.startsWith('/app')) return
    setThemeState(nextTheme)
    api.patch('/users/me', { preferredTheme: nextTheme }).then(({ data }) => setProfile(data.user)).catch(() => {})
  }, [authenticated, onboardingCompleted, pathname])

  const completeOnboarding = useCallback(async ({ nickname, home, rates = {} }) => {
    const { data: homeData } = await api.post('/homes', home)
    const effectiveMonth = new Date().toISOString().slice(0, 7)
    await Promise.all(Object.entries(rates).filter(([, value]) => value !== '' && Number(value) > 0).map(([type, value]) =>
      api.put(`/homes/${homeData.home.id}/rates`, { type, effectiveMonth, ratePerUnit: Number(value) }),
    ))
    const { data } = await api.patch('/users/me', { nickname, onboardingCompleted: true, privacyAccepted: true })
    setProfile(data.user)
    setOnboardingCompleted(true)
    setHomes((current) => [...current, homeData.home])
    setActiveHomeId(homeData.home.id)
    return homeData.home.id
  }, [])

  const value = {
    authReady,
    authenticated,
    onboardingCompleted,
    theme,
    homes,
    activeHome,
    activeHomeId,
    profile,
    registration,
    setAuthenticated,
    setOnboardingCompleted,
    setTheme,
    setActiveHomeId,
    setProfile,
    setRegistration,
    login,
    register,
    logout,
    addHome,
    updateHome,
    deleteHome,
    saveProfile,
    completeOnboarding,
    api,
    apiErrorMessage,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside AppProvider')
  return context
}
