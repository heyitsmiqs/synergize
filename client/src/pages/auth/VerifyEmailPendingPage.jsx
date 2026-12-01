import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import AppButton from '../../components/AppButton'
import { useApp } from '../../context/AppContext'

export default function VerifyEmailPendingPage() {
  const navigate = useNavigate()
  const { registration, api, apiErrorMessage } = useApp()
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const resend = async () => {
    setNotice('')
    setError('')
    try {
      const { data } = await api.post('/auth/resend-verification', { identifier: registration.email })
      setNotice(data.message)
    } catch (requestError) { setError(apiErrorMessage(requestError)) }
  }

  if (registration.step >= 2) {
    return <Navigate to="/register/basic-information" replace />
  }
  if (!registration.email || registration.step < 1) {
    return <Navigate to="/register" replace />
  }

  return (
    <main className="min-h-screen grid place-items-center relative overflow-hidden [background:#f5f5f5]">
      <img className="w-590.25 h-435.25 absolute left-[calc(50%-1180px)] -top-101.5 max-w-none pointer-events-none" src="/landing-background.svg" alt="" aria-hidden="true" />
      <Link className="flex items-center gap-1.75 absolute z-2 top-9 left-[clamp(24px,11.67vw,224px)] text-xl text-[#1c2a36] font-extrabold tracking-[-1.6px] [&_img]:size-10.5 [&_img]:object-contain max-[900px]:top-5" to="/" aria-label="Synergize home">
        <img src="/landing-icon.svg" alt="" aria-hidden="true" /><span>Synergize</span>
      </Link>
      <section className="rounded-4xl max-[600px]:w-[calc(100vw-24px)] max-[600px]:max-h-[calc(100vh-100px)] w-[min(900px,calc(100vw-48px))] min-h-102.5 flex flex-col justify-center gap-8 relative z-1 [border:2px_solid_var(--border)] rounded-12 [background:white] p-12 [&_header_h1]:m-[0_0_12px] [&_header_h1]:text-(--body) [&_header_h1]:tracking-[-2.4px] [&_header_p]:m-0 [&_header_p]:text-(--text) max-[900px]:w-[calc(100vw-32px)] max-[900px]:max-h-[calc(100vh-120px)] max-[900px]:overflow-y-auto max-[900px]:rounded-4xl max-[900px]:p-6">
        <header>
          <h1>Let’s begin your Synergize journey</h1>
          <p>Get started with Synergize in just a few steps.</p>
        </header>
        <p className="m-0 text-(--body)">
          We sent a verification link to <strong>{registration.email}</strong>. Open it from your inbox, then sign in to continue.
        </p>
        <div className="max-[600px]:flex-col max-[600px]:items-stretch flex items-center gap-8">
          <AppButton onClick={() => navigate('/login')}>Go to sign in</AppButton>
          <button type="button" className="font-medium text-primary hover:underline" onClick={resend}>Resend verification email</button>
          <Link className="font-medium text-primary hover:underline" to="/register">Use a different email</Link>
        </div>
        {notice || error ? <p className={`m-0 text-sm ${error ? 'text-red-700' : 'text-(--primary)'}`} role={error ? 'alert' : 'status'}>{error || notice}</p> : null}
      </section>
    </main>
  )
}
