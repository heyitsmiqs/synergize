import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/AuthLayout'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
import { useApp } from '../../context/AppContext'


export default function LoginPage() {
  const navigate = useNavigate()
  const { login, apiErrorMessage } = useApp()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      const { user } = await login(identifier, password, remember)
      navigate(user.onboardingCompleted ? '/app' : '/privacy', { replace: true })
    } catch (requestError) {
      setError(apiErrorMessage(requestError))
    }
  }

  return (
    <AuthLayout title="Login">
      <header className="grid justify-items-center gap-4 [&_h1]:m-0 [&_h1]:text-[#1c2a36] [&_h1]:font-[Inter,sans-serif] [&_h1]:tracking-[-1.6px] [&_h1]:text-center">
        <img
          className="w-16 h-16 rounded-2xl"
          src="/synergize-icon.svg"
          alt=""
          aria-hidden="true"
        />
        <h1>Welcome</h1>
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
        <label className="flex items-center gap-2 text-(--body) [&_input]:accent-(--primary)">
          <input type="checkbox" className="w-5 h-5" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
          <span>Stay logged in</span>
        </label>
      </form>
      {error ? <p className="m-0 text-sm text-red-700" role="alert">{error}</p> : null}

      <div className="flex items-center justify-between text-(--primary) font-medium">
        <AppButton type="submit" form="login-form">Login</AppButton>
        <Link to="/forgot-password">Forgot password?</Link>
      </div>

      <Link className="text-(--primary) font-medium" to="/register">
        Don’t have an account? Create one
      </Link>
    </AuthLayout>
  )
}
