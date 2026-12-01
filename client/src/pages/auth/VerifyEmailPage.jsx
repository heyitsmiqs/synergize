import { Link, Navigate, useNavigate } from 'react-router-dom'
import AppButton from '../../components/AppButton'
import { useApp } from '../../context/AppContext'

export default function VerifyEmailPage() {
  const navigate = useNavigate()
  const { registration, setRegistration } = useApp()

  if (!registration.email || registration.step < 1) {
    return <Navigate to="/register" replace />
  }

  const continueRegistration = () => {
    setRegistration((current) => ({ ...current, step: 2 }))
    navigate('/register/basic-information')
  }

  return (
    <main className="min-h-screen grid place-items-center relative overflow-hidden [background:#f5f5f5]">
      <img className="w-590.25 h-435.25 absolute left-[calc(50%-1180px)] -top-101.5 max-w-none pointer-events-none" src="/landing-background.svg" alt="" aria-hidden="true" />
      <Link className="flex items-center gap-1.75 absolute z-2 top-9 left-[clamp(24px,11.67vw,224px)] text-xl text-[#1c2a36] font-extrabold tracking-[-1.6px] [&_img]:size-10.5 [&_img]:object-contain max-[900px]:top-5" to="/" aria-label="Synergize home">
        <img src="/landing-icon.svg" alt="" aria-hidden="true" /><span>Synergize</span>
      </Link>
      <section className="rounded-4xl max-[600px]:w-[calc(100vw-24px)] max-[600px]:max-h-[calc(100vh-100px)] w-[min(900px,calc(100vw-48px))] min-h-102.5 flex flex-col justify-center gap-8 relative z-1 [border:2px_solid_var(--border)] rounded-12 [background:white] p-12 [&_h1]:m-[0_0_12px] [&_h1]:text-(--body) [&_h1]:tracking-[-2.4px] [&_>_p]:m-0 [&_>_p]:text-(--text) items-center text-center [&_>_img]:w-16 [&_>_img]:h-16 [&_>_img]:rounded-2xl max-[900px]:w-[calc(100vw-32px)] max-[900px]:max-h-[calc(100vh-120px)] max-[900px]:overflow-y-auto max-[900px]:rounded-4xl max-[900px]:p-6">
        <img src="/synergize-icon.svg" alt="" aria-hidden="true" />
        <h1>Your email is verified!</h1>
        <p>You’re one step closer to a better home.</p>
        <div className="w-full flex items-center gap-8 [border:1px_solid_var(--border)] rounded-4xl p-8 text-left [&_>_span]:w-18 [&_>_span]:h-18 [&_>_span]:grid [&_>_span]:place-items-center [&_>_span]:flex-[0_0_auto] [&_>_span]:rounded-9 [&_>_span]:[background:#cde4cd] [&_>_span]:text-(--body) [&_>_span]:font-semibold [&_strong]:text-(--body) [&_p]:m-[6px_0_0] [&_p]:text-(--text) max-[900px]:items-start max-[900px]:p-5">
          <span>✓</span>
          <div><strong>Account confirmed</strong><p>{registration.email} is your verified email address.</p></div>
        </div>
        <AppButton onClick={continueRegistration}>Continue registration</AppButton>
      </section>
    </main>
  )
}
