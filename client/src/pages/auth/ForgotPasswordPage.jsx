import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
import { useApp } from '../../context/AppContext'
import Navbar from '../../components/Navbar'

export default function ForgotPasswordPage() {
  const { api, apiErrorMessage } = useApp()
  const [submitted, setSubmitted] = useState(false)
  const [identifier, setIdentifier] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      await api.post('/auth/forgot-password', { identifier })
      setSubmitted(true)
    } catch (requestError) {
      setError(apiErrorMessage(requestError))
    }
  }

  return (
    <main className="min-h-screen grid place-items-center relative overflow-hidden synergize-background">
      <Navbar withBackground={false} isLanding={false}></Navbar>
      <section className="rounded-4xl max-[600px]:w-[calc(100vw-24px)] max-[600px]:max-h-[calc(100vh-100px)] w-[min(700px,calc(100vw-48px))] flex flex-col gap-6 relative z-1 rounded-12 [background:white] p-12 [box-shadow:0_4px_25px_rgba(32,51,66,0.05)] max-[900px]:w-[calc(100vw-32px)] max-[900px]:max-h-[calc(100vh-120px)] max-[900px]:overflow-y-auto max-[900px]:rounded-4xl max-[900px]:p-6 max-w-300 h-fit [&_form]:max-w-150">
        <Link className="inline-flex items-center gap-2 text-(--primary) font-medium" to="/login"><ArrowLeft size={20} /> Back to login</Link>
        <header className="m-[16px_0] [&_h1]:m-[0_0_16px] [&_h1]:text-(--body) [&_h1]:leading-[1.1] [&_h1]:tracking-[-2.4px] [&_p]:m-0 [&_p]:text-(--text) [&_p]:leading-[1.35]">
          <h1>{submitted ? 'Reset link sent' : 'Forgot your password?'}</h1>
          <p>{submitted ? 'If an account matches, we’ll send a link to reset your password.' : 'Enter your username or email. If an account matches, we’ll send a link to reset your password.'}</p>
        </header>
        {!submitted ? (
          <form id="forgot-form" onSubmit={handleSubmit}>
            <FormField id="forgot-account" label="Username or email" placeholder="Enter your username or email" value={identifier} onChange={(event) => setIdentifier(event.target.value)} required />
          </form>
        ) : null}
        {error ? <p className="m-0 text-sm text-red-700" role="alert">{error}</p> : null}
        {!submitted ? <AppButton type="submit" form="forgot-form">Send reset link</AppButton> : null}
      </section>
    </main>
  )
}
