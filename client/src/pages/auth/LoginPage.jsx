import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/AuthLayout'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
import GoogleSignInButton from '../../components/GoogleSignInButton'
import { useApp } from '../../context/AppContext'


export default function LoginPage() {
  const navigate = useNavigate()
  const { login, apiErrorMessage, notify } = useApp()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)

  const handleSubmit = async (event) => {
    event.preventDefault()
    try {
      const { user } = await login(identifier, password, remember)
      navigate(user.onboardingCompleted ? '/app' : '/privacy', { replace: true })
    } catch (requestError) {
      notify(apiErrorMessage(requestError), 'error')
    }
  }

  return (
    <AuthLayout title="Login">
      <header className="grid justify-items-center gap-4 [&_h2]:text-body [&_h2]:tracking-tight text-center">
        <img
          className="w-12 h-12 object-contain rounded-2xl"
          src="/synergize-mark-black.svg"
          alt=""
          aria-hidden="true"
        />
        <h2>Sign in to Synergize</h2>
      </header>

      <form id="login-form" className="grid gap-6" onSubmit={handleSubmit}>
        <FormField
          id="login-username"
          label="Username or email"
          placeholder="Enter your username or email"
          autoComplete="username"
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
        />
        <FormField
          id="login-password"
          label="Password"
          type="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <div className="flex items-center justify-between text-(--primary) font-small">
          <label className="flex items-center gap-2 text-(--body) [&_input]:accent-(--primary)">
            <input type="checkbox" className="w-5 h-5" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
            <span>Stay logged in</span>
          </label>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>     
      </form>
      <div className="grid gap-4">
           <AppButton className="w-full" type="submit" form="login-form">Login</AppButton>
        <div className="flex items-center gap-3 text-sm text-(--text)">
          <span className="h-px flex-1 bg-[#d3dbdd]" />
          <span>or</span>
          <span className="h-px flex-1 bg-[#d3dbdd]" />
        </div>
        <GoogleSignInButton remember={remember} text="signin_with" />
      </div>
      <Link className="text-center text-(--primary) font-medium" to="/register">
        Don’t have an account? Create one
      </Link>
    </AuthLayout>
  )
}
