/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const AppContext = createContext(null)

const initialHomes = [
  {
    id: 'family-house',
    name: 'Family House',
    occupants: 4,
    size: { value: 120, unit: 'sqm' },
    electricityEnabled: true,
    waterEnabled: true,
  },
]

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

export function AppProvider({ children }) {
  const [authenticated, setAuthenticated] = useState(() =>
    readStorage('synergize_authenticated', false),
  )
  const [emailVerified, setEmailVerified] = useState(() =>
    readStorage('synergize_email_verified', false),
  )
  const [onboardingCompleted, setOnboardingCompleted] = useState(() =>
    readStorage('synergize_onboarding_completed', false),
  )
  const [theme, setTheme] = useState(() =>
    readStorage('synergize_theme', 'system'),
  )
  const [homes, setHomes] = useState(() =>
    readStorage('synergize_homes', initialHomes),
  )
  const [activeHomeId, setActiveHomeId] = useState(() =>
    readStorage('synergize_active_home', 'family-house'),
  )
  const [profile, setProfile] = useState(() =>
    readStorage('synergize_profile', {
      firstName: 'Juan',
      middleName: '',
      lastName: 'Dela Cruz',
      suffix: '',
      nickname: 'Juan',
      email: 'juan.delacruz@gmail.com',
      username: 'juandelacruz',
    }),
  )
  const [registration, setRegistration] = useState(() =>
    readStorage('synergize_registration', { step: 0, email: '' }),
  )

  useEffect(() => {
    localStorage.setItem('synergize_authenticated', JSON.stringify(authenticated))
  }, [authenticated])

  useEffect(() => {
    localStorage.setItem('synergize_email_verified', JSON.stringify(emailVerified))
  }, [emailVerified])

  useEffect(() => {
    localStorage.setItem(
      'synergize_onboarding_completed',
      JSON.stringify(onboardingCompleted),
    )
  }, [onboardingCompleted])

  useEffect(() => {
    localStorage.setItem('synergize_theme', JSON.stringify(theme))
    const isDark =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    document.documentElement.classList.toggle('dark', isDark)
  }, [theme])

  useEffect(() => {
    localStorage.setItem('synergize_homes', JSON.stringify(homes))
  }, [homes])

  useEffect(() => {
    localStorage.setItem('synergize_active_home', JSON.stringify(activeHomeId))
  }, [activeHomeId])

  useEffect(() => {
    localStorage.setItem('synergize_profile', JSON.stringify(profile))
  }, [profile])

  useEffect(() => {
    localStorage.setItem('synergize_registration', JSON.stringify(registration))
  }, [registration])

  const activeHome = useMemo(
    () => homes.find((home) => home.id === activeHomeId) || homes[0] || null,
    [activeHomeId, homes],
  )

  const login = () => {
    setAuthenticated(true)
  }

  const logout = () => {
    setAuthenticated(false)
  }

  const addHome = (home) => {
    const id = home.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || `home-${Date.now()}`
    const next = { id, ...home }
    setHomes((current) => [...current, next])
    setActiveHomeId(id)
    return id
  }

  const updateHome = (id, updates) => {
    setHomes((current) =>
      current.map((home) => (home.id === id ? { ...home, ...updates } : home)),
    )
  }

  const deleteHome = (id) => {
    setHomes((current) => {
      const next = current.filter((home) => home.id !== id)
      if (activeHomeId === id) {
        setActiveHomeId(next[0]?.id || '')
      }
      return next
    })
  }

  const value = {
    authenticated,
    emailVerified,
    onboardingCompleted,
    theme,
    homes,
    activeHome,
    activeHomeId,
    profile,
    registration,
    setAuthenticated,
    setEmailVerified,
    setOnboardingCompleted,
    setTheme,
    setActiveHomeId,
    setProfile,
    setRegistration,
    login,
    logout,
    addHome,
    updateHome,
    deleteHome,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used inside AppProvider')
  }
  return context
}
