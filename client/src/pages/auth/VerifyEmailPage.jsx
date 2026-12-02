import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AppButton from '../../components/AppButton'
import { useApp } from '../../context/AppContext'

export default function VerifyEmailPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { registration, setRegistration, api, apiErrorMessage } = useApp()
  const [status, setStatus] = useState('loading')
  const [flow, setFlow] = useState('account')
  const [verifiedEmail, setVerifiedEmail] = useState('')
  const [error, setError] = useState('')
  const verificationStarted = useRef('')

  useEffect(() => {
    const token = searchParams.get('token')
    if (verificationStarted.current === (token || 'missing')) return
    verificationStarted.current = token || 'missing'
    if (!token) {
      setStatus('error')
      setError('This verification link is missing its token.')
      return
    }
    api.post('/auth/verify-email', { token })
      .then(({ data }) => {
        setFlow(data.flow || 'account')
        if (data.flow === 'registration') {
          setVerifiedEmail(data.email)
          window.sessionStorage.setItem('synergize_registration_verification_token', token)
          window.sessionStorage.setItem('synergize_registration_verification_email', data.email.toLowerCase())
          setRegistration((current) => ({ ...current, step: 1, email: data.email }))
        }
        setStatus('success')
      })
      .catch((requestError) => {
        setError(apiErrorMessage(requestError))
        setStatus('error')
      })
  }, [api, apiErrorMessage, searchParams, setRegistration])

  return (
    <main className="min-h-screen grid place-items-center relative overflow-hidden [background:#f5f5f5]">
      <img className="w-590.25 h-435.25 absolute left-[calc(50%-1180px)] -top-101.5 max-w-none pointer-events-none" src="/landing-background.svg" alt="" aria-hidden="true" />
      <Link className="flex items-center gap-1.75 absolute z-2 top-9 left-[clamp(24px,11.67vw,224px)] text-xl text-[#1c2a36] font-extrabold tracking-[-1.6px] [&_img]:size-10.5 [&_img]:object-contain max-[900px]:top-5" to="/" aria-label="Synergize home">
        <img src="/landing-icon.svg" alt="" aria-hidden="true" /><span>Synergize</span>
      </Link>
      <section className="rounded-4xl max-[600px]:w-[calc(100vw-24px)] max-[600px]:max-h-[calc(100vh-100px)] w-[min(900px,calc(100vw-48px))] min-h-102.5 flex flex-col justify-center gap-8 relative z-1 [border:2px_solid_var(--border)] rounded-12 [background:white] p-12 [&_h1]:m-[0_0_12px] [&_h1]:text-(--body) [&_h1]:tracking-[-2.4px] [&_>_p]:m-0 [&_>_p]:text-(--text) items-center text-center [&_>_img]:w-16 [&_>_img]:h-16 [&_>_img]:rounded-2xl max-[900px]:w-[calc(100vw-32px)] max-[900px]:max-h-[calc(100vh-120px)] max-[900px]:overflow-y-auto max-[900px]:rounded-4xl max-[900px]:p-6">
        <img src="/synergize-icon.svg" alt="" aria-hidden="true" />
        <h1>{status === 'success' ? 'Your email is verified!' : status === 'loading' ? 'Verifying your email…' : 'We could not verify your email'}</h1>
        <p>{status === 'success'
          ? flow === 'registration' ? 'Your email is verified. Continue to your personal information to finish registration.' : 'You’re one step closer to a better home.'
          : status === 'error' ? error : 'Please wait while we confirm your email address.'}</p>
        {status === 'success' ? (
        <div className="w-full flex items-center gap-8 [border:1px_solid_var(--border)] rounded-4xl p-8 text-left [&_>_span]:w-18 [&_>_span]:h-18 [&_>_span]:grid [&_>_span]:place-items-center [&_>_span]:flex-[0_0_auto] [&_>_span]:rounded-9 [&_>_span]:[background:#cde4cd] [&_>_span]:text-(--body) [&_>_span]:font-semibold [&_strong]:text-(--body) [&_p]:m-[6px_0_0] [&_p]:text-(--text) max-[900px]:items-start max-[900px]:p-5">
          <span>✓</span>
          <div><strong>{flow === 'registration' ? 'Email confirmed' : 'Account confirmed'}</strong><p>{verifiedEmail || registration.email || 'Your email address'} is verified.</p></div>
        </div>
        ) : null}
        {status !== 'loading' ? <AppButton onClick={() => navigate(flow === 'registration' ? '/register/basic-information' : '/login')}>
          {flow === 'registration' ? 'Continue registration' : 'Continue to sign in'}
        </AppButton> : null}
      </section>
    </main>
  )
}
