import { Navigate, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import FullScreenLoader from '../components/FullScreenLoader'

export function PublicOnly({ children }) {
  const { authReady, authenticated, onboardingCompleted } = useApp()
  if (!authReady) return <FullScreenLoader label="Checking your account" />
  if (authenticated && onboardingCompleted) {
    return <Navigate to="/app" replace />
  }
  return children
}

export function AuthenticatedGuard({ children }) {
  const { authReady, authenticated, onboardingCompleted } = useApp()
  if (!authReady) return <FullScreenLoader label="Checking your account" />
  if (!authenticated) {
    return <Navigate to="/login" replace />
  }
  if (!onboardingCompleted) {
    return <Navigate to="/onboarding" replace />
  }
  return children
}

export function OnboardingGuard({ children }) {
  const { authReady, authenticated, onboardingCompleted, registration } = useApp()
  if (!authReady) return <FullScreenLoader label="Preparing your home" />
  if (!authenticated) {
    return <Navigate to="/login" replace />
  }
  if (onboardingCompleted) {
    return <Navigate to="/app" replace />
  }
  if (registration.step >= 5 && !registration.privacyAccepted) {
    return <Navigate to="/privacy" replace />
  }
  return children
}

export function HomeOwnerGuard({ children }) {
  const { homes } = useApp()
  const { homeId } = useParams()
  if (!homes.some((home) => home.id === homeId)) {
    return (
      <main className="min-h-screen grid place-content-center text-center [background:var(--page)] text-(--body)">
        <h1>Home not found</h1>
        <p>This home does not exist or you do not have access to it.</p>
      </main>
    )
  }
  return children
}
