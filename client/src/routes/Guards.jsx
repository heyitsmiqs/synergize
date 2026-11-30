import { Navigate, useLocation, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export function PublicOnly({ children }) {
  const { authenticated, emailVerified, onboardingCompleted } = useApp()
  if (authenticated && emailVerified && onboardingCompleted) {
    return <Navigate to="/app" replace />
  }
  return children
}

export function VerifiedGuard({ children }) {
  const { authenticated, emailVerified, onboardingCompleted } = useApp()
  const location = useLocation()

  if (!authenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }
  if (!emailVerified) {
    return <Navigate to="/verify-email/pending" replace />
  }
  if (!onboardingCompleted) {
    return <Navigate to="/onboarding" replace />
  }
  return children
}

export function OnboardingGuard({ children }) {
  const { authenticated, emailVerified, onboardingCompleted } = useApp()
  if (!authenticated) {
    return <Navigate to="/login" replace />
  }
  if (!emailVerified) {
    return <Navigate to="/verify-email/pending" replace />
  }
  if (onboardingCompleted) {
    return <Navigate to="/app" replace />
  }
  return children
}

export function HomeOwnerGuard({ children }) {
  const { homes } = useApp()
  const { homeId } = useParams()
  if (!homes.some((home) => home.id === homeId)) {
    return (
      <main className="not-found-page min-h-screen grid place-content-center text-center [background:var(--page)] text-(--body)">
        <h1>Home not found</h1>
        <p>This home does not exist or you do not have access to it.</p>
      </main>
    )
  }
  return children
}
