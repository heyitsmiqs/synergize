import { Brand } from './Brand'

export default function AuthLayout({ children, title }) {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#f5f5f5] px-4 py-8">
      <img className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center" src="/landing-background.svg" alt="" aria-hidden="true" />
      <div className="auth-layout__brand absolute left-[clamp(24px,11.67vw,224px)] top-9 z-10">
        <Brand />
      </div>
      <section className="auth-card z-10 flex min-h-[820px] w-[min(600px,calc(100vw-32px))] flex-col justify-center gap-12 rounded-[48px] border-2 border-border bg-white p-12 shadow-[0_4px_25px_rgba(32,51,66,0.05)] max-[900px]:min-h-[620px] max-[900px]:rounded-[32px] max-[600px]:px-6 max-[600px]:py-8" aria-label={title}>
        {children}
      </section>
    </main>
  )
}
