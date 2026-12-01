import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Eye } from 'lucide-react'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
import { useApp } from '../../context/AppContext'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const { logout, api, apiErrorMessage } = useApp()
  const [searchParams] = useSearchParams()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }
    try {
      await api.post('/auth/reset-password', { token: searchParams.get('token'), password })
      await logout()
      navigate('/login', { replace: true })
    } catch (requestError) {
      setError(apiErrorMessage(requestError))
    }
  }

  return (
    <main className="min-h-screen grid place-items-center relative overflow-hidden [background:#f5f5f5]">
      <img className="w-590.25 h-435.25 absolute left-[calc(50%-1180px)] -top-101.5 max-w-none pointer-events-none" src="/landing-background.svg" alt="" aria-hidden="true" />
      <Link className="flex items-center gap-1.75 absolute z-2 top-9 left-[clamp(24px,11.67vw,224px)] text-xl text-[#1c2a36] font-extrabold tracking-[-1.6px] [&_img]:size-10.5 [&_img]:object-contain max-[900px]:top-5" to="/" aria-label="Synergize home">
        <img src="/landing-icon.svg" alt="" aria-hidden="true" /><span>Synergize</span>
      </Link>
      <section className="rounded-4xl max-[600px]:w-[calc(100vw-24px)] max-[600px]:max-h-[calc(100vh-100px)] w-[min(1200px,calc(100vw-48px))] flex flex-col gap-12 relative z-1 [border:2px_solid_var(--border)] rounded-12 [background:white] p-12 [box-shadow:0_4px_25px_rgba(32,51,66,0.05)] max-[900px]:w-[calc(100vw-32px)] max-[900px]:max-h-[calc(100vh-120px)] max-[900px]:overflow-y-auto max-[900px]:rounded-4xl max-[900px]:p-6 max-w-300 min-h-97.5 [&_form]:max-w-150">
        <Link className="inline-flex items-center gap-2 text-(--primary) font-medium" to="/login"><ArrowLeft size={20} /> Back to login</Link>
        <header className="[&_h1]:m-[0_0_16px] [&_h1]:text-(--body) [&_h1]:leading-[1.1] [&_h1]:tracking-[-2.4px] [&_p]:m-0 [&_p]:text-(--text) [&_p]:leading-[1.35]">
          <h1>Create a new password</h1>
          <p>8+ characters, uppercase and lowercase letters, and a symbol.</p>
        </header>
        <form id="reset-form" className="grid gap-4" onSubmit={handleSubmit}>
          <div className="relative">
            <FormField id="new-password" label="New password" type="password" placeholder="Enter your new password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}" />
            <Eye className="absolute right-4 bottom-5 text-[#96a4aa] pointer-events-none" size={24} />
          </div>
          <div className="relative">
            <FormField id="confirm-password" label="Confirm new password" type="password" placeholder="Re-enter your new password" required minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
            <Eye className="absolute right-4 bottom-5 text-[#96a4aa] pointer-events-none" size={24} />
          </div>
        </form>
        {error ? <p className="m-0 text-sm text-red-700" role="alert">{error}</p> : null}
        <AppButton type="submit" form="reset-form">Reset password</AppButton>
      </section>
    </main>
  )
}
