import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye } from 'lucide-react'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
import { useApp } from '../../context/AppContext'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const { logout } = useApp()

  const handleSubmit = (event) => {
    event.preventDefault()
    logout()
    navigate('/login')
  }

  return (
    <main className="figma-auth-page min-h-screen grid place-items-center relative overflow-hidden [background:#f5f5f5]">
      <img className="figma-auth-page__background w-[2361px] h-[1741px] absolute left-[calc(50%-1180px)] -top-101.5 max-w-none pointer-events-none" src="/landing-background.svg" alt="" aria-hidden="true" />
      <Link className="figma-auth-page__brand flex items-center gap-1.75 absolute z-2 top-9 left-[clamp(24px,11.67vw,224px)] text-[#1c2a36] font-extrabold tracking-[-1.6px] [&_img]:w-13.25 [&_img]:h-10.5 max-[900px]:top-5" to="/" aria-label="Synergize home">
        <img src="/landing-icon.svg" alt="" aria-hidden="true" /><span>Synergize</span>
      </Link>
      <section className="figma-auth-card figma-narrow-card max-[600px]:w-[calc(100vw-24px)] max-[600px]:max-h-[calc(100vh-100px)] w-[min(1200px,calc(100vw-48px))] flex flex-col gap-12 relative z-1 [border:2px_solid_var(--border)] rounded-[48px] [background:white] p-12 [box-shadow:0_4px_25px_rgba(32,51,66,0.05)] max-[900px]:w-[calc(100vw-32px)] max-[900px]:max-h-[calc(100vh-120px)] max-[900px]:overflow-y-auto max-[900px]:rounded-4xl max-[900px]:p-6 max-w-300 min-h-97.5 [&_form]:max-w-150">
        <Link className="figma-back-link inline-flex items-center gap-2 text-(--primary) font-medium" to="/login"><ArrowLeft size={20} /> Back to login</Link>
        <header className="figma-auth-card__header [&_h1]:m-[0_0_16px] [&_h1]:text-(--body) [&_h1]:leading-[1.1] [&_h1]:tracking-[-2.4px] [&_p]:m-0 [&_p]:text-(--text) [&_p]:leading-[1.35]">
          <h1>Create a new password</h1>
          <p>8+ characters, uppercase and lowercase letters, and a symbol.</p>
        </header>
        <form id="reset-form" className="figma-password-form grid gap-4" onSubmit={handleSubmit}>
          <div className="password-field relative">
            <FormField id="new-password" label="New password" type="password" placeholder="Enter your new password" required minLength={8} />
            <Eye className="password-field__icon absolute right-4 bottom-5 text-[#96a4aa] pointer-events-none" size={24} />
          </div>
          <div className="password-field relative">
            <FormField id="confirm-password" label="Confirm new password" type="password" placeholder="Re-enter your new password" required minLength={8} />
            <Eye className="password-field__icon absolute right-4 bottom-5 text-[#96a4aa] pointer-events-none" size={24} />
          </div>
        </form>
        <AppButton type="submit" form="reset-form">Reset password</AppButton>
      </section>
    </main>
  )
}
