import LandingNavbar from './LandingNavbar'

export default function AuthLayout({ children, title }) {
  return (
    <main className="auth-page synergize-background relative grid min-h-screen place-items-center overflow-x-hidden px-4 py-8">
      <LandingNavbar withBackground={false} isLanding={false}></LandingNavbar>
      <section className="auth-card rounded-4xl z-10 flex h-fit w-[min(550px,calc(100vw-32px))] flex-col justify-center gap-12 rounded-12 border-2 border-border bg-white p-12 shadow-[0_4px_25px_rgba(32,51,66,0.05)] max-[900px]:rounded-4xl max-[600px]:px-6 max-[600px]:py-8" aria-label={title}>
        {children}
      </section>
    </main>
  )
}
