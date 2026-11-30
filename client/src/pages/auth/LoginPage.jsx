import { Eye } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/AuthLayout'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
import { useApp } from '../../context/AppContext'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, emailVerified, onboardingCompleted } = useApp()

  const handleSubmit = (event) => {
    event.preventDefault()
    login()
    if (!emailVerified) {
      navigate('/verify-email/pending', { replace: true })
    } else if (!onboardingCompleted) {
      navigate('/onboarding', { replace: true })
    } else {
      navigate(location.state?.from || '/app', { replace: true })
    }
  }

  return (
    <AuthLayout title="Login">
      <header className="auth-card__header grid justify-items-center gap-4 [&_h1]:m-0 [&_h1]:text-[#1c2a36] [&_h1]:font-[Inter,sans-serif] [&_h1]:tracking-[-1.6px] [&_h1]:text-center">
        <img
          className="auth-card__icon w-16 h-16 rounded-2xl"
          src="/synergize-icon.svg"
          alt=""
          aria-hidden="true"
        />
        <h1>Welcome to Synergize</h1>
      </header>

      <form id="login-form" className="auth-card__form grid gap-4" onSubmit={handleSubmit}>
        <FormField
          id="login-username"
          label="Username or email"
          placeholder="Enter your username or email"
          autoComplete="username"
        />
        <div className="password-field relative">
          <FormField
            id="login-password"
            label="Password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
          />
          <Eye className="password-field__icon absolute right-4 bottom-5 text-[#96a4aa] pointer-events-none" size={24} aria-hidden="true" />
        </div>
        <label className="auth-card__checkbox flex items-center gap-2 text-(--body) [&_input]:accent-(--primary)">
          <input type="checkbox" defaultChecked />
          <span>Stay logged in</span>
        </label>
      </form>

      <div className="auth-card__actions flex items-center justify-between text-(--primary) font-medium">
        <AppButton type="submit" form="login-form">Login</AppButton>
        <Link to="/forgot-password">Forgot password?</Link>
      </div>

      <Link className="auth-card__create text-(--primary) font-medium" to="/register">
        Don’t have an account? Create one
      </Link>
    </AuthLayout>
  )
}
