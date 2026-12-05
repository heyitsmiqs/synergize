import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
import SelectField from '../../components/SelectField'
import GoogleSignInButton from '../../components/GoogleSignInButton'
import { useApp } from '../../context/AppContext'
import Navbar from '../../components/Navbar'

const steps = [
  { path: '/register', requiredStage: 0 },
  { path: '/register/basic-information', requiredStage: 1 },
  { path: '/register/personal-details', requiredStage: 2 },
  { path: '/register/credentials', requiredStage: 3 },
]

const stepCopy = [
  ['Enter your email', 'We will send a verification link to your email address.'],
  ['Tell us about yourself', 'Enter your name as it appears on your account.'],
  ['A little more about you', 'These details help personalize your experience.'],
  ['Choose your sign-in details', 'Create a username and a secure password.'],
]

export default function RegisterPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const {
    authenticated,
    registration,
    setRegistration,
    register,
    login,
    api,
    apiErrorMessage,
  } = useApp()
  const step = Math.max(0, steps.findIndex(({ path }) => path === location.pathname))
  const [form, setForm] = useState(() => ({
    email: registration.email || '',
    firstName: registration.firstName || '',
    middleName: registration.middleName || '',
    lastName: registration.lastName || '',
    suffix: registration.suffix || '',
    gender: registration.gender || '',
    birthdate: registration.birthdate || '',
    address: registration.address || '',
    username: registration.username || '',
    password: '',
    confirmPassword: '',
  }))
  const [error, setError] = useState('')

  if (authenticated && registration.step >= 5) {
    return <Navigate to={registration.privacyAccepted ? '/onboarding' : '/privacy'} replace />
  }

  const verificationToken = window.sessionStorage.getItem('synergize_registration_verification_token')
  const verifiedEmail = window.sessionStorage.getItem('synergize_registration_verification_email')
  const emailVerifiedForDraft = Boolean(verificationToken && verifiedEmail && registration.email?.toLowerCase() === verifiedEmail)
  if (step > 0 && (registration.step < 1 || !emailVerifiedForDraft)) {
    return <Navigate to="/register" replace />
  }

  if (registration.step < steps[step].requiredStage) {
    const destination = registration.step < 1
      ? '/register'
      : registration.step < 2
        ? '/register/basic-information'
        : registration.step < 3
          ? '/register/personal-details'
          : '/register/credentials'
    return <Navigate to={destination} replace />
  }

  const update = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setError('')
    if (name !== 'password' && name !== 'confirmPassword') {
      setRegistration((current) => name === 'email'
        ? { ...current, email: value, step: 0 }
        : { ...current, [name]: value })
      if (name === 'email') {
        window.sessionStorage.removeItem('synergize_registration_verification_token')
        window.sessionStorage.removeItem('synergize_registration_verification_email')
      }
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (step === 0) {
      if (registration.step >= 1 && registration.email?.toLowerCase() === form.email.trim().toLowerCase() && emailVerifiedForDraft) {
        navigate('/register/basic-information')
        return
      }
      try {
        const { data } = await api.post('/auth/registration-verification', { email: form.email })
        setRegistration((current) => ({ ...current, step: 0, email: form.email }))
        if (data.debugVerificationUrl) {
          const token = new URL(data.debugVerificationUrl).searchParams.get('token')
          const { data: verified } = await api.post('/auth/verify-email', { token })
          window.sessionStorage.setItem('synergize_registration_verification_token', token)
          window.sessionStorage.setItem('synergize_registration_verification_email', verified.email.toLowerCase())
          setRegistration((current) => ({ ...current, step: 1, email: verified.email }))
          navigate('/register/basic-information')
        } else {
          navigate('/verify-email/pending')
        }
      } catch (requestError) {
        setError(apiErrorMessage(requestError))
      }
      return
    }

    if (step === 1) {
      setRegistration((current) => ({ ...current, firstName: form.firstName, middleName: form.middleName, lastName: form.lastName, suffix: form.suffix, step: 2 }))
      navigate('/register/personal-details')
      return
    }

    if (step === 2) {
      setRegistration((current) => ({ ...current, gender: form.gender, birthdate: form.birthdate, address: form.address, step: 3 }))
      navigate('/register/credentials')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    const account = {
      email: registration.email,
      username: form.username,
      password: form.password,
      firstName: registration.firstName,
      middleName: registration.middleName || '',
      lastName: registration.lastName,
      suffix: registration.suffix || '',
      gender: registration.gender || undefined,
      birthdate: registration.birthdate || undefined,
      address: registration.address || '',
      privacyAccepted: false,
      verificationToken: window.sessionStorage.getItem('synergize_registration_verification_token') || '',
    }
    try {
      await register(account)
      window.sessionStorage.removeItem('synergize_registration_verification_token')
      window.sessionStorage.removeItem('synergize_registration_verification_email')
      await login(account.email, account.password, false)
      setRegistration({ step: 5, email: account.email, username: account.username, privacyAccepted: false })
      navigate('/privacy')
    } catch (requestError) {
      const errorCode = requestError.response?.data?.error?.code
      if (errorCode === 'EMAIL_NOT_VERIFIED' || errorCode === 'EMAIL_IN_USE') {
        window.sessionStorage.removeItem('synergize_registration_verification_token')
        window.sessionStorage.removeItem('synergize_registration_verification_email')
        setRegistration((current) => ({ ...current, step: 0 }))
        navigate('/register')
      }
      setError(apiErrorMessage(requestError))
    }
  }

  const [title, description] = stepCopy[step]
  const cardWidth = step === 3 ? 'register-card-wide' : ''

  return (
    <main className="register-page relative grid min-h-screen place-items-center overflow-x-hidden bg-page px-3 py-3 synergize-background">
      <Navbar withBackground={false} isLanding={false}></Navbar>
      <section className={`z-1 grid w-full max-w-180 gap-8 rounded-4xl bg-white p-8 max-[600px]:p-4 sm:p-12 ${cardWidth}`}>
        <header>
          <p className="mb-4 text-base font-semibold uppercase tracking-wide text-text">Step {step + 1} of 4</p>
          <h1 className="mb-4 text-body tracking-tight">{title}</h1>
          <p className="m-0 text-text">{description}</p>
        </header>
        <form id="register-form" className="grid gap-5" onSubmit={handleSubmit}>
          {step === 0 ? (
            <FormField
              id="email"
              name="email"
              label="Email address *"
              type="email"
              placeholder="Enter your email address"
              autoComplete="email"
              value={form.email}
              onChange={update}
              required
            />
          ) : null}
          {error && step !== 3 ? <p className="m-0 text-sm text-red-700" role="alert">{error}</p> : null}
          {step === 1 ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField id="first-name" name="firstName" label="First name *" placeholder="Enter your first name" autoComplete="given-name" value={form.firstName} onChange={update} required />
              <FormField id="middle-name" name="middleName" label="Middle name" placeholder="Optional" autoComplete="additional-name" value={form.middleName} onChange={update} />
              <FormField id="last-name" name="lastName" label="Last name *" placeholder="Enter your last name" autoComplete="family-name" value={form.lastName} onChange={update} required />
              <FormField id="suffix" name="suffix" label="Suffix" placeholder="e.g. Jr., III" value={form.suffix} onChange={update} />
            </div>
          ) : null}
          {step === 2 ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <SelectField
                id="gender"
                name="gender"
                label="Gender *"
                value={form.gender}
                onChange={update}
                required
                options={[
                  { value: '', label: 'Select your gender' },
                  { value: 'female', label: 'Female' },
                  { value: 'male', label: 'Male' },
                  { value: 'non-binary', label: 'Non-binary' },
                  { value: 'prefer-not-to-say', label: 'Prefer not to say' },
                ]}
              />
              <FormField id="birthdate" name="birthdate" label="Birthdate *" type="date" autoComplete="bday" value={form.birthdate} onChange={update} required />
              <FormField id="address" name="address" label="Current address (optional)" placeholder="Enter your address" autoComplete="street-address" value={form.address} onChange={update} className="sm:col-span-2" />
            </div>
          ) : null}
          {step === 3 ? (
            <div className="grid gap-8 lg:grid-cols-[1fr_0.85fr]">
              <div className="grid gap-5">
                <FormField id="username" name="username" label="Username *" placeholder="Choose a username" autoComplete="username" minLength={3} maxLength={30} value={form.username} onChange={update} required />
                <FormField id="password" name="password" label="Password *" type="password" placeholder="Create your password" autoComplete="new-password" value={form.password} onChange={update} required minLength={8} pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}" title="Use at least 8 characters, including uppercase and lowercase letters and a symbol." />
                <FormField id="confirm-password" name="confirmPassword" label="Confirm password *" type="password" placeholder="Enter your password again" autoComplete="new-password" value={form.confirmPassword} onChange={update} required minLength={8} />
                {error ? <p className="m-0 text-sm text-red-700" role="alert">{error}</p> : null}
              </div>
              <aside className="rounded-2xl h-fit border border-border bg-page p-6 text-body">
                <h2 className="mb-4 text-xl font-semibold">Your password should be:</h2>
                <ul className="m-0 pl-5 text-base list-disc text-text">
                  <li>At least 8 characters</li>
                  <li>Uppercase and lowercase letters</li>
                  <li>At least one symbol (e.g. !, @, #)</li>
                </ul>
              </aside>
            </div>
          ) : null}
        </form>
        <div className={`flex items-center justify-between ${step === 0 ? '' : 'gap-4'}`}>
          {step > 0 ? (
            <button
              className="rounded-xl border-0 bg-transparent px-3 py-2 font-medium text-primary hover:bg-page focus-visible:outline-2 focus-visible:outline-primary"
              type="button"
              onClick={() => navigate(steps[step - 1].path)}
            >
              Back
            </button>
          ) : <span />}
          {step === 0 ? (
              <AppButton type="submit" className="w-full" form="register-form">
                Continue
              </AppButton>
            ) : 
            (
              <AppButton type="submit" form="register-form">
                Continue
              </AppButton>
            )     
          }
        </div>
        {step === 0 ? (
          <div className="grid gap-4">
            <div className="flex items-center gap-3 text-sm text-text">
              <span className="h-px flex-1 bg-[#d3dbdd]" />
              <span>or</span>
              <span className="h-px flex-1 bg-[#d3dbdd]" />
            </div>
            <GoogleSignInButton text="signup_with" />
          </div>
        ) : null}
      </section>
    </main>
  )
}
