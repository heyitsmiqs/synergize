import { Brand } from './Brand'

export default function AuthLayout({ children, title }) {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#f5f5f5] px-4 py-8">
      <img className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center" src="/landing-background.svg" alt="" aria-hidden="true" />
      <div className="absolute left-[clamp(24px,11.67vw,224px)] top-9 z-10">
        <Brand />
      </div>
      <section className="rounded-4xl z-10 flex min-h-205 w-[min(600px,calc(100vw-32px))] flex-col justify-center gap-12 rounded-12 border-2 border-border bg-white p-12 shadow-[0_4px_25px_rgba(32,51,66,0.05)] max-[900px]:min-h-155 max-[900px]:rounded-4xl max-[600px]:px-6 max-[600px]:py-8" aria-label={title}>
        {children}
      </section>
    </main>
  )
}
