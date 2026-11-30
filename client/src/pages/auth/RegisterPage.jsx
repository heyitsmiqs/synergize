import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
import { useApp } from '../../context/AppContext'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { setAuthenticated, setEmailVerified, setOnboardingCompleted, setProfile } = useApp()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    suffix: '',
    username: '',
    email: '',
    password: '',
  })

  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (step < 2) {
      setStep((value) => value + 1)
      return
    }
    setProfile((current) => ({ ...current, ...form }))
    setAuthenticated(true)
    setEmailVerified(false)
    setOnboardingCompleted(false)
    navigate('/verify-email/pending')
  }

  const stepTitles = [
    'Let’s begin your Synergize journey',
    'Let’s begin your Synergize journey',
    'Set your username and password',
  ]
  const stepDescriptions = [
    'Get started with Synergize in just a few steps.',
    'Get started with Synergize in just a few steps.',
    'Choose your sign-in details to continue.',
  ]

  return (
    <main className="figma-auth-page min-h-screen grid place-items-center relative overflow-hidden [background:#f5f5f5]">
      <img className="figma-auth-page__background w-[2361px] h-[1741px] absolute left-[calc(50%-1180px)] -top-101.5 max-w-none pointer-events-none" src="/landing-background.svg" alt="" aria-hidden="true" />
      <Link className="figma-auth-page__brand flex items-center gap-1.75 absolute z-2 top-9 left-[clamp(24px,11.67vw,224px)] text-[#1c2a36] font-extrabold tracking-[-1.6px] [&_img]:w-13.25 [&_img]:h-10.5 max-[900px]:top-5" to="/" aria-label="Synergize home">
        <img src="/landing-icon.svg" alt="" aria-hidden="true" />
        <span>Synergize</span>
      </Link>
      <section className={`${`figma-auth-card figma-register-card figma-register-card--step-${step}`} max-[600px]:w-[calc(100vw-24px)] max-[600px]:max-h-[calc(100vh-100px)] w-[min(1200px,calc(100vw-48px))] flex flex-col gap-12 relative z-1 [border:2px_solid_var(--border)] rounded-[48px] [background:white] p-12 [box-shadow:0_4px_25px_rgba(32,51,66,0.05)] max-[900px]:w-[calc(100vw-32px)] max-[900px]:max-h-[calc(100vh-120px)] max-[900px]:overflow-y-auto max-[900px]:rounded-4xl max-[900px]:p-6`}>
        <header className="figma-auth-card__header [&_h1]:m-[0_0_16px] [&_h1]:text-(--body) [&_h1]:leading-[1.1] [&_h1]:tracking-[-2.4px] [&_p]:m-0 [&_p]:text-(--text) [&_p]:leading-[1.35]">
          <h1>{stepTitles[step]}</h1>
          <p>{stepDescriptions[step]}</p>
        </header>
        <form id="register-form" className="figma-register-form grid gap-4" onSubmit={handleSubmit}>
          {step === 0 ? (
            <>
              <FormField id="first-name" name="firstName" label="First name *" placeholder="Enter your first name" value={form.firstName} onChange={update} required />
              <FormField id="middle-name" name="middleName" label="Middle name" placeholder="Enter your middle name (optional)" value={form.middleName} onChange={update} />
              <FormField id="last-name" name="lastName" label="Last name *" placeholder="Enter your last name" value={form.lastName} onChange={update} required />
              <FormField id="suffix" name="suffix" label="Suffix" placeholder="Enter your suffix" value={form.suffix} onChange={update} />
            </>
          ) : null}
          {step === 1 ? (
            <>
              <FormField id="gender" name="gender" label="Gender *" placeholder="Select your gender" value={form.gender || ''} onChange={update} required />
              <FormField id="birthdate" name="birthdate" label="Birthdate *" type="date" value={form.birthdate || ''} onChange={update} required />
              <FormField id="address" name="address" label="Your current address" placeholder="Enter your address" value={form.address || ''} onChange={update} />
            </>
          ) : null}
          {step === 2 ? (
            <div className="figma-register-credentials grid grid-cols-[1fr_1fr] gap-8 max-[900px]:grid-cols-[1fr]">
              <div className="figma-register-fields grid gap-4">
                <FormField id="username" name="username" label="Username *" placeholder="Choose a username" value={form.username} onChange={update} required />
                <FormField id="email" name="email" label="Email *" type="email" placeholder="Enter your email address" value={form.email} onChange={update} required />
                <FormField id="password" name="password" label="Password *" type="password" placeholder="Create your password" value={form.password} onChange={update} required minLength={8} />
                <label className="figma-register-privacy flex items-center gap-2 text-(--text)">
                  <input type="checkbox" required />
                  <span>I accept the <Link to="/privacy">Privacy Policy</Link></span>
                </label>
              </div>
              <aside className="password-guidance min-h-92 flex flex-col justify-center [border:1px_solid_var(--border)] rounded-4xl p-8 text-(--body) [&_h2]:text-(--text) [&_p]:m-[8px_0] [&_small]:mt-4 [&_small]:text-(--text)">
                <h2>Your password needs:</h2>
                <p>✓ At least 8 characters</p>
                <p>✓ Uppercase and lowercase letters</p>
                <p>✓ At least one symbol (e.g. !, @, #)</p>
                <small>Username: 3–30 characters.</small>
              </aside>
            </div>
          ) : null}
        </form>
        <div className="figma-auth-card__actions flex items-center gap-8">
          {step > 0 ? (
            <button className="figma-link-button [border:0] [background:transparent] text-(--primary) font-[Inter,sans-serif] font-medium cursor-pointer" type="button" onClick={() => setStep((value) => value - 1)}>Back</button>
          ) : null}
          <AppButton type="submit" form="register-form">
            {step === 2 ? 'Create account' : 'Continue'}
          </AppButton>
        </div>
      </section>
    </main>
  )
}
