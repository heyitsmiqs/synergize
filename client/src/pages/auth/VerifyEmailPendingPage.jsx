import { Link, useNavigate } from 'react-router-dom'
import AppButton from '../../components/AppButton'
import { useApp } from '../../context/AppContext'

export default function VerifyEmailPendingPage() {
  const navigate = useNavigate()
  const { profile, authenticated, setEmailVerified } = useApp()

  const verify = () => {
    setEmailVerified(true)
    if (authenticated) navigate('/onboarding')
  }

  return (
    <main className="figma-auth-page min-h-screen grid place-items-center relative overflow-hidden [background:#f5f5f5]">
      <img className="figma-auth-page__background w-[2361px] h-[1741px] absolute left-[calc(50%-1180px)] -top-101.5 max-w-none pointer-events-none" src="/landing-background.svg" alt="" aria-hidden="true" />
      <Link className="figma-auth-page__brand flex items-center gap-1.75 absolute z-2 top-[36px] left-[clamp(24px,11.67vw,224px)] text-[#1c2a36] font-extrabold tracking-[-1.6px] [&_img]:w-[53px] [&_img]:h-[42px] max-[900px]:top-[20px]" to="/" aria-label="Synergize home">
        <img src="/landing-icon.svg" alt="" aria-hidden="true" /><span>Synergize</span>
      </Link>
      <section className="verification-pending-card max-[600px]:w-[calc(100vw-24px)] max-[600px]:max-h-[calc(100vh-100px)] w-[min(900px,calc(100vw-48px))] min-h-[410px] flex flex-col justify-center gap-[32px] relative z-1 [border:2px_solid_var(--border)] rounded-[48px] [background:white] p-[48px] [&_header_h1]:m-[0_0_12px] [&_header_h1]:text-(--body) [&_header_h1]:tracking-[-2.4px] [&_header_p]:m-0 [&_header_p]:text-(--text) max-[900px]:w-[calc(100vw-32px)] max-[900px]:max-h-[calc(100vh-120px)] max-[900px]:overflow-y-auto max-[900px]:rounded-[32px] max-[900px]:p-[24px]">
        <header>
          <h1>Let’s begin your Synergize journey</h1>
          <p>Get started with Synergize in just a few steps.</p>
        </header>
        <p className="verification-pending-card__message m-0 text-(--body)">
          Check the link sent to your email address <strong>{profile.email}</strong>.
        </p>
        <div className="verification-pending-card__actions max-[600px]:flex-col max-[600px]:items-stretch flex items-center gap-[32px]">
          <AppButton onClick={() => navigate('/verify-email')}>Open verification link</AppButton>
          <button className="figma-link-button [border:0] [background:transparent] text-(--primary) font-[Inter,sans-serif] font-medium cursor-pointer" type="button" onClick={verify}>Resend email</button>
        </div>
      </section>
    </main>
  )
}
