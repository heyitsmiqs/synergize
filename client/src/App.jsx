import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import VerifyEmailPendingPage from './pages/auth/VerifyEmailPendingPage'
import VerifyEmailPage from './pages/auth/VerifyEmailPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'
import PrivacyPage from './pages/auth/PrivacyPage'
import OnboardingPage from './pages/onboarding/OnboardingPage'
import HomesPage from './pages/homes/HomesPage'
import HomeOverviewPage from './pages/homes/HomeOverviewPage'
import ElectricityDashboardPage from './pages/electricity/ElectricityDashboardPage'
import AppliancesPage from './pages/electricity/AppliancesPage'
import ElectricityTipsPage from './pages/electricity/ElectricityTipsPage'
import WaterDashboardPage from './pages/water/WaterDashboardPage'
import WaterActivitiesPage from './pages/water/WaterActivitiesPage'
import WaterTipsPage from './pages/water/WaterTipsPage'
import HistoryPage from './pages/history/HistoryPage'
import AdvisorPage from './pages/advisor/AdvisorPage'
import HomeSettingsPage from './pages/settings/HomeSettingsPage'
import AccountSettingsPage from './pages/settings/AccountSettingsPage'
import AboutPage from './pages/about/AboutPage'
import { HomeOwnerGuard, OnboardingGuard, PublicOnly, AuthenticatedGuard } from './routes/Guards'
import { useApp } from './context/AppContext'

function AppRedirect() {
  const { activeHome } = useApp()
  return activeHome
    ? <Navigate to={`/app/h/${activeHome.id}`} replace />
    : <Navigate to="/app/homes" replace />
}

function UtilityRedirect({ utility }) {
  const { homeId } = useParams()
  return <Navigate to={`/app/h/${homeId}/${utility}`} replace />
}

function App() {
  return (
    <main>
      <title>Synergize</title>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
        <Route path="/register/*" element={<PublicOnly><RegisterPage /></PublicOnly>} />
        <Route path="/verify-email/pending" element={<VerifyEmailPendingPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route
          path="/onboarding"
          element={<OnboardingGuard><OnboardingPage /></OnboardingGuard>}
        />

        <Route
          path="/app"
          element={<AuthenticatedGuard><AppRedirect /></AuthenticatedGuard>}
        />
        <Route
          path="/app/homes"
          element={<AuthenticatedGuard><HomesPage /></AuthenticatedGuard>}
        />
        <Route
          path="/app/h/:homeId"
          element={<AuthenticatedGuard><HomeOwnerGuard><HomeOverviewPage /></HomeOwnerGuard></AuthenticatedGuard>}
        />
        <Route
          path="/app/h/:homeId/electricity"
          element={<AuthenticatedGuard><HomeOwnerGuard><ElectricityDashboardPage /></HomeOwnerGuard></AuthenticatedGuard>}
        />
        <Route
          path="/app/h/:homeId/electricity/appliances"
          element={<AuthenticatedGuard><HomeOwnerGuard><AppliancesPage /></HomeOwnerGuard></AuthenticatedGuard>}
        />
        <Route
          path="/app/h/:homeId/electricity/tips"
          element={<AuthenticatedGuard><HomeOwnerGuard><ElectricityTipsPage /></HomeOwnerGuard></AuthenticatedGuard>}
        />
        <Route
          path="/app/h/:homeId/electricity/recommendations"
          element={<AuthenticatedGuard><UtilityRedirect utility="electricity/tips" /></AuthenticatedGuard>}
        />
        <Route
          path="/app/h/:homeId/water"
          element={<AuthenticatedGuard><HomeOwnerGuard><WaterDashboardPage /></HomeOwnerGuard></AuthenticatedGuard>}
        />
        <Route
          path="/app/h/:homeId/water/activities"
          element={<AuthenticatedGuard><HomeOwnerGuard><WaterActivitiesPage /></HomeOwnerGuard></AuthenticatedGuard>}
        />
        <Route
          path="/app/h/:homeId/water/tips"
          element={<AuthenticatedGuard><HomeOwnerGuard><WaterTipsPage /></HomeOwnerGuard></AuthenticatedGuard>}
        />
        <Route
          path="/app/h/:homeId/water/recommendations"
          element={<AuthenticatedGuard><UtilityRedirect utility="water/tips" /></AuthenticatedGuard>}
        />
        <Route
          path="/app/h/:homeId/history"
          element={<AuthenticatedGuard><HomeOwnerGuard><HistoryPage /></HomeOwnerGuard></AuthenticatedGuard>}
        />
        <Route
          path="/app/h/:homeId/advisor"
          element={<AuthenticatedGuard><HomeOwnerGuard><AdvisorPage /></HomeOwnerGuard></AuthenticatedGuard>}
        />
        <Route
          path="/app/h/:homeId/settings"
          element={<AuthenticatedGuard><HomeOwnerGuard><HomeSettingsPage /></HomeOwnerGuard></AuthenticatedGuard>}
        />
        <Route
          path="/app/settings"
          element={<AuthenticatedGuard><AccountSettingsPage /></AuthenticatedGuard>}
        />
        <Route
          path="/app/about"
          element={<AuthenticatedGuard><AboutPage /></AuthenticatedGuard>}
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </main>
  )
}

export default App
