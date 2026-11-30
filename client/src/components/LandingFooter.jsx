import { Link } from 'react-router-dom'
import AppButton from './AppButton'

export default function LandingFooter() {
  return (
    <footer className="overflow-hidden bg-black px-6 pb-8 pt-28 text-center text-white">
      <p className="text-base text-white/70">Know and save more with</p>
      <h2 className="mt-2 text-6xl font-semibold leading-none tracking-tight">Synergize</h2>
      <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/70">
        Your companion for your household’s electricity and water consumption.
        Know more, less costs.
      </p>
      <Link to="/register"><AppButton>Get started</AppButton></Link>
      <div className="mx-auto mt-24 flex w-full max-w-7xl flex-wrap justify-between gap-3 border-t border-white/10 pt-6 text-base text-white/60">
        <span>© 2026 Synergize. All rights reserved.</span>
        <span>A website of Aldred Mique</span>
      </div>
    </footer>
  )
}
