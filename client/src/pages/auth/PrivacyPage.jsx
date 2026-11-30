import { useState } from 'react'
import { Link } from 'react-router-dom'
import AppButton from '../../components/AppButton'

export default function PrivacyPage() {
  const [accepted, setAccepted] = useState(false)
  const sections = [
    ['Information you provide', 'Account details, home profiles, appliance usage, water activities, utility rates and bills help us estimate consumption and personalize your experience.'],
    ['How it is used', 'Your inputs support estimates, comparisons and recommendations. Your profile and home data can be updated in Settings. Estimates are guides, not utility invoices.'],
    ['AI Advisor', 'The Advisor uses a snapshot of household usage and recent bills. Names, email addresses and street addresses are excluded from that snapshot. AI advice should be checked before acting.'],
    ['Your choices', 'You can edit your account or homes. Deleting your account also deletes its homes and their related data. Email verification and password-reset links support account access.'],
  ]
  return (
    <main className="figma-auth-page min-h-screen grid place-items-center relative overflow-hidden [background:#f5f5f5]">
      <img className="figma-auth-page__background w-[2361px] h-[1741px] absolute left-[calc(50%-1180px)] -top-101.5 max-w-none pointer-events-none" src="/landing-background.svg" alt="" aria-hidden="true" />
      <Link className="figma-auth-page__brand flex items-center gap-1.75 absolute z-2 top-9 left-[clamp(24px,11.67vw,224px)] text-[#1c2a36] font-extrabold tracking-[-1.6px] [&_img]:w-13.25 [&_img]:h-10.5 max-[900px]:top-5" to="/" aria-label="Synergize home">
        <img src="/landing-icon.svg" alt="" aria-hidden="true" /><span>Synergize</span>
      </Link>
      <section className="privacy-card max-[600px]:w-[calc(100vw-24px)] max-[600px]:max-h-[calc(100vh-100px)] w-[min(1526px,calc(100vw-48px))] grid gap-8 relative z-1 [border:2px_solid_var(--border)] rounded-[48px] [background:white] p-12 [&_h1]:m-0 [&_h1]:text-(--body) [&_h1]:tracking-[-2.4px] max-[900px]:w-[calc(100vw-32px)] max-[900px]:max-h-[calc(100vh-120px)] max-[900px]:overflow-y-auto max-[900px]:rounded-4xl max-[900px]:p-6">
        <h1>Privacy Policy</h1>
        <div className="privacy-card__grid max-[600px]:grid-cols-[1fr] grid grid-cols-2 gap-8 [&_article]:min-h-59 [&_article]:rounded-2xl [&_article]:[background:#f5f5f5] [&_article]:p-8 [&_h2]:m-[0_0_16px] [&_h2]:text-(--body) [&_h2]:tracking-[-1.6px] [&_p]:m-0 [&_p]:text-(--text) [&_p]:leading-[1.35] max-[900px]:grid-cols-[1fr]">
          {sections.map(([title, copy]) => (
            <article key={title}><h2>{title}</h2><p>{copy}</p></article>
          ))}
        </div>
        <label className="privacy-card__accept flex items-center gap-4 text-(--text) [&_input]:w-7 [&_input]:h-7 [&_input]:accent-(--primary)">
          <input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} />
          <span>I have read and accept this Privacy Policy.</span>
        </label>
        <Link to="/register"><AppButton>Continue</AppButton></Link>
      </section>
    </main>
  )
}
