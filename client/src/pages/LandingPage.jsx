import { ArrowDownRight, Droplets, Zap, History, Home } from 'lucide-react'
import { Link } from 'react-router-dom'
import AppButton from '../components/AppButton'
import Navbar from '../components/Navbar'
import Carousel from '../components/Carousel'

const features = [
  {
    title: 'Electricity consumption',
    description: 'Add appliances and preferences to get estimates.',
    icon: Zap,
    accent: 'black',
  },
  {
    title: 'Home profiles',
    description: 'Add your home and monitor household consumption.',
    icon: Home,
    accent: 'black',
  },
  {
    title: 'History & planning',
    description: 'Add actual consumption and billing history, then plan ahead.',
    icon: History,
    accent: 'black',
  },
  {
    title: 'Water consumption',
    description: 'Add activities and preferences to get estimates.',
    icon: Droplets,
    accent: 'black',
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
  {
    question: 'What is Synergize?',
    answer: 'Synergize is a platform that helps you manage and reduce your household\'s electricity and water consumption.'
  },
  {
    question: 'How do I create an account?',
    answer: 'You can create an account by clicking the "Get started" button on the landing page and following the registration process.'
  },
  {
    question: 'How does Synergize estimate consumption?',
    answer: 'Synergize uses your household setup and usage patterns to provide estimates of your electricity and water consumption.'
  },
  {
    question: 'How can Synergize help me lower consumption and bills?',
    answer: 'Synergize provides recommendations and insights to help you make smarter choices about your energy and water usage, ultimately leading to lower bills.'
  },
  {
    question: 'How can I track actual consumption?',
    answer: 'You can track actual consumption by adding your utility bills and usage data to your Synergize account.'
  },
]

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-white text-body">
      <Navbar withBackground={true} isLanding={true}></Navbar>
      <section className="synergize-landing-background relative mx-auto grid h-screen w-scree content-start px-6 pt-36 overflow-hidden max-[600px]:px-4 box-shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]">
        <div className="max-w-7xl w-full h-full max-[600px]:w-fit place-items-center text-center justify-self-center">
          <img className="mb-6 size-14 rounded-2xl" src="/landing-icon.svg" alt="" aria-hidden="true" />
          <h1 className="mb-4 text-6xl font-semibold leading-none tracking-tight text-body">Synergize</h1>
          <p className="mb-6 max-w-2xl text-xl leading-relaxed text-text">
            Your companion for your household’s electricity and water consumption.
            Know more, spend less.
          </p>
          <picture>
            <source
              media="(max-width: 600px)"
              srcSet="/landing-phone.png"
            />
            <img
              className="mask-b-from-75% relative top-10 w-3xl place-self-center object-contain max-[600px]:w-[70svw]"
              src="/landing-laptop.png"
              alt=""
              aria-hidden="true"
            />
          </picture>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-6 py-20 max-[600px]:pt-12 max-[600px]:pb-0">
        <div className="w-full">
          <h2 className="text-4xl font-semibold leading-tight tracking-tight text-[#151515]">Know your consumption</h2>
          <p className="mt-4 text-lg leading-relaxed text-text">
            Estimate electricity and water use anytime, and make smarter choices for your household.
          </p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {features.map(({ title, description, icon: Icon, accent }) => (
            <article key={title} className="flex min-h-55 flex-col justify-between rounded-3xl bg-[#eaedee] p-6 transition-transform hover:-translate-y-1 sm:p-10">
              {Icon ? <Icon className={accent} size={36} strokeWidth={1.8} /> : null}
              <div>
                <h3 className="text-2xl font-semibold leading-tight tracking-tight text-body">{title}</h3>
                <p className="mt-2 max-w-lg text-base leading-relaxed text-body">{description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-6 py-20 max-[600px]:pt-12 max-[600px]:pb-0">
        <div className="w-full">
          <h2 className="text-4xl font-semibold leading-tight tracking-tight text-[#151515]">Get recommendations, save more on bills</h2>
          <p className="mt-4 text-lg leading-relaxed text-text">
            Synergize uses your household setup to suggest practical ways to reduce consumption and monthly bills.
          </p>
        </div>
        <div className="mt-12 grid gap-8 rounded-3xl min-h-50 lg:grid-cols-2">
          <div className="rounded-3xl bg-[#f2e7d3] p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3 text-body"><Zap className="text-secondary" size={28} /><h3 className="text-2xl font-semibold">Electricity</h3></div>
            <div className="flex flex-wrap gap-3">{recommendations.slice(0, 3).map((item) => <span key={item} className="rounded-full bg-[#a58b63] px-4 py-2 text-base text-white">{item}</span>)}</div>
          </div>
          <div className="rounded-3xl bg-accent p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3 text-body"><Droplets className="text-primary" size={28} /><h3 className="text-2xl font-semibold">Water</h3></div>
            <div className="flex flex-wrap gap-3">{recommendations.slice(3).map((item) => <span key={item} className="rounded-full bg-primary px-4 py-2 text-base text-white">{item}</span>)}</div>
          </div>
        </div>
      </section>
      
       <section className="mx-auto w-full px-6 h-fit max-w-7xl">
          <Carousel></Carousel>
       </section>
      
      <section className="mx-auto w-full min-h-160 max-w-5xl px-6 py-20 max-[600px]:min-h-fit max-[600px]:pt-10 max-[600px]:pb-0">
        <h2 className="text-center text-4xl font-semibold leading-tight tracking-tight text-[#151515]">Frequently asked questions</h2>
        <div className="mt-10 flex flex-col gap-3">
          {faqs.map((faq) => (
            <details
              key={faq}
              className="group overflow-hidden rounded-2xl bg-[#314657] text-white"
            >
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-lg font-semibold marker:hidden">
                <span>{faq.question}</span>
                <ArrowDownRight
                  className="shrink-0 transition-transform duration-300 group-open:rotate-90"
                  size={22}
                />
              </summary>

              <div className="px-6 pb-5 text-base leading-relaxed text-gray-300">
                <p>
                  {faq.answer ? faq.answer : 'No answer available.'}
                </p>
              </div>
            </details>
          ))}
        </div>
      </section>

      <footer className="relative mt-16 overflow-hidden bg-[#131316] px-6 pb-8 pt-28 text-center text-white">
        <div className="relative mx-auto flex max-w-3xl flex-col items-center">
          <p className="text-base text-white/70">Know and save more with</p>
          <h2 className="mt-2 text-6xl font-semibold leading-none tracking-tight">Synergize</h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/70">Your companion for household electricity and water consumption. Know more, spend less.</p>
          <Link className="mt-6" to="/register"><AppButton>Get started</AppButton></Link>
        </div>
        <div className="relative mx-auto mt-24 flex max-w-7xl flex-wrap justify-between gap-3 border-t border-white/10 pt-6 text-base text-white/60 max-[600px]:flex-col max-[600px]:gap-2">
          <span>© 2026 Synergize. All rights reserved.</span>
          <span>A website of Aldred Mique</span>
        </div>
      </footer>
    </main>
  )
}
