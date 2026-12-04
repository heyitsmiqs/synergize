import { Brand } from './Brand'
import Navbar from './Navbar'

export default function AuthLayout({ children, title }) {
  return (
    <main className="auth-page synergize-background relative grid min-h-screen place-items-center overflow-x-hidden px-4 py-8">
      <section className="auth-card z-10 flex h-fit w-fit flex-col justify-center gap-12 rounded-4xl bg-white p-12 border border-[#d3dbdd] drop-shadow-[0_4px_25px_rgba(32,51,66,0.05)] max-[900px]:rounded-4xl max-[600px]:px-6 max-[600px]:py-8" aria-label={title}>
        {children}
      </section>
    </main>
  )
}
