import { ArrowDownRight, Droplets, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Brand } from '../components/Brand'
import AppButton from '../components/AppButton'

const features = [
  {
    title: 'Electricity consumption',
    description: 'Add appliances and preferences to get estimates.',
    icon: Zap,
    accent: 'text-secondary',
  },
  {
    title: 'Home profiles',
    description: 'Add your home and monitor household consumption.',
    icon: null,
    accent: 'text-primary',
  },
  {
    title: 'History & planning',
    description: 'Add actual consumption and billing history, then plan ahead.',
    icon: null,
    accent: 'text-body',
  },
  {
    title: 'Water consumption',
    description: 'Add activities and preferences to get estimates.',
    icon: Droplets,
    accent: 'text-primary',
  },
]

const recommendations = [
  'Turn on your PC’s energy saver',
  'Turn off balcony lights at 9:00pm',
  'Stock up shower water',
  'Check pipe leaks',
  'Use rainwater for plants',
  'Switch to an inverter refrigerator',
]

const faqs = [
  'What is Synergize?',
  'How do I create an account?',
  'How does Synergize estimate consumption?',
  'How can Synergize help me lower consumption and bills?',
  'How can I track actual consumption?',
]

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-white text-body">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-190 overflow-hidden">
        <img className="h-full w-full object-cover object-top opacity-80" src="/landing-background.svg" alt="" aria-hidden="true" />
      </div>

      <header className="relative z-10 mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-6">
        <Link to="/" aria-label="Synergize home"><Brand /></Link>
        <nav className="flex items-center gap-6" aria-label="Landing page navigation">
          <Link className="text-base font-medium text-body hover:text-primary" to="/login">Login</Link>
          <Link to="/register"><AppButton className="min-h-11 px-5 py-2 text-base">Get started</AppButton></Link>
        </nav>
      </header>

      <section className="relative mx-auto grid min-h-152.5 w-full max-w-7xl content-center px-6 py-20">
        <div className="max-w-3xl">
          <img className="mb-6 size-14 rounded-2xl" src="/landing-icon.svg" alt="" aria-hidden="true" />
          <h1 className="mb-4 text-6xl font-semibold leading-none tracking-tight text-body">Synergize</h1>
          <p className="mb-6 max-w-2xl text-xl leading-relaxed text-text">
            Your companion for your household’s electricity and water consumption.
            Know more, spend less.
          </p>
          <Link to="/register"><AppButton>Get started</AppButton></Link>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-6 py-20">
        <div className="max-w-4xl">
          <h2 className="text-5xl font-semibold leading-tight tracking-tight text-[#151515]">Know your consumption</h2>
          <p className="mt-4 text-xl leading-relaxed text-text">
            Estimate electricity and water use anytime, and make smarter choices for your household.
          </p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {features.map(({ title, description, icon: Icon, accent }) => (
            <article key={title} className="flex min-h-64 flex-col justify-between rounded-3xl bg-[#eaedee] p-8 transition-transform hover:-translate-y-1 sm:p-10">
              {Icon ? <Icon className={accent} size={36} strokeWidth={1.8} /> : <span className="grid size-10 place-items-center rounded-xl bg-white text-primary"><span className="size-3 rounded-sm bg-current" /></span>}
              <div>
                <h3 className="text-3xl font-semibold leading-tight tracking-tight text-body">{title}</h3>
                <p className="mt-2 max-w-lg text-base leading-relaxed text-body">{description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-6 py-20">
        <div className="max-w-4xl">
          <h2 className="text-5xl font-semibold leading-tight tracking-tight text-[#151515]">Get recommendations, save more on bills</h2>
          <p className="mt-4 text-xl leading-relaxed text-text">
            Synergize uses your household setup to suggest practical ways to reduce consumption and monthly bills.
          </p>
        </div>
        <div className="mt-12 grid gap-8 rounded-3xl border border-border bg-page p-6 sm:p-10 lg:grid-cols-2">
          <div className="rounded-3xl bg-[#f2e7d3] p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3 text-body"><Zap className="text-secondary" size={28} /><h3 className="text-2xl font-semibold">Electricity</h3></div>
            <div className="flex flex-wrap gap-3">{recommendations.slice(0, 3).map((item) => <span key={item} className="rounded-full bg-body px-4 py-2 text-base text-white">{item}</span>)}</div>
          </div>
          <div className="rounded-3xl bg-accent p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3 text-body"><Droplets className="text-primary" size={28} /><h3 className="text-2xl font-semibold">Water</h3></div>
            <div className="flex flex-wrap gap-3">{recommendations.slice(3).map((item) => <span key={item} className="rounded-full bg-primary px-4 py-2 text-base text-white">{item}</span>)}</div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-6 py-20">
        <h2 className="text-center text-5xl font-semibold leading-tight tracking-tight text-[#151515]">Frequently asked questions</h2>
        <div className="mt-10 flex flex-col gap-3">
          {faqs.map((faq) => (
            <details key={faq} className="group overflow-hidden rounded-2xl bg-[#314657] text-white">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-xl font-semibold marker:hidden">
                <span>{faq}</span><ArrowDownRight className="shrink-0 transition-transform group-open:rotate-90" size={22} />
              </summary>
            </details>
          ))}
        </div>
      </section>

      <footer className="relative mt-16 overflow-hidden bg-black px-6 pb-8 pt-28 text-center text-white">
        <img className="pointer-events-none absolute inset-x-0 top-0 h-24 w-full object-cover" src="/landing-footer.svg" alt="" aria-hidden="true" />
        <div className="relative mx-auto flex max-w-3xl flex-col items-center">
          <p className="text-base text-white/70">Know and save more with</p>
          <h2 className="mt-2 text-6xl font-semibold leading-none tracking-tight">Synergize</h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/70">Your companion for household electricity and water consumption. Know more, spend less.</p>
          <Link className="mt-6" to="/register"><AppButton>Get started</AppButton></Link>
        </div>
        <div className="relative mx-auto mt-24 flex max-w-7xl flex-wrap justify-between gap-3 border-t border-white/10 pt-6 text-base text-white/60">
          <span>© 2026 Synergize. All rights reserved.</span>
          <span>A website of Aldred Mique</span>
        </div>
      </footer>
    </main>
  )
}
