import { Link } from 'react-router-dom'
import AppShell from '../../components/AppShell'

export default function AboutPage() {
  return (
    <AppShell collapsed>
      <main className="about-page max-[900px]:px-4 max-[900px]:w-full max-[800px]:h-auto max-[900px]:min-h-[calc(100vh-72px)] max-[600px]:[&_footer]:items-start max-[600px]:[&_footer]:flex-col max-[600px]:[&_footer]:gap-2.5 min-h-[calc(100vh-84px)] relative [&_header]:grid [&_header]:gap-2.5 [&_header_p]:m-0 [&_header_p]:text-(--text) [&_header_p]:font-semibold [&_header_p]:uppercase [&_header_p]:tracking-[0.04em] [&_header_h1]:m-0 [&_header_h1]:text-(--body) [&_header_h1]:leading-none [&_header_h1]:tracking-[-2.4px] w-[min(1316px,calc(100%-64px))] grid grid-rows-[102px_558px_auto] content-center m-[0_auto] pt-6 [&_footer]:flex [&_footer]:items-center [&_footer]:justify-between [&_footer]:text-(--text) [&_footer_a]:text-(--body) [&_footer_a]:font-semibold max-[900px]:min-w-0 max-[600px]:w-full max-[600px]:min-h-[calc(100vh-150px)] max-[600px]:grid-rows-[auto_1fr_auto] max-[600px]:gap-6 max-[600px]:[align-content:start] max-[600px]:p-[16px_4px] max-[600px]:[&_footer_span]:wrap-anywhere">
        <header><p>DASHBOARD &gt; ABOUT</p><h1>About</h1></header>
        <section className="about-page__brand grid [align-content:start] gap-8 mt-8 [&_img]:w-22.5 [&_img]:h-22.5 [&_img]:rounded-2xl [&_h2]:m-0 [&_h2]:text-[#1c2a36] [&_h2]:leading-none [&_h2]:tracking-[-5%] [&_p]:m-0 [&_p]:text-(--text) max-[600px]:min-w-0 max-[600px]:gap-4 max-[600px]:[&_h2]:tracking-[-1.5px] max-[600px]:[&_p]:leading-normal max-[600px]:[&_p]:tracking-normal max-[600px]:[&_p]:wrap-anywhere">
          <img src="/synergize-icon.svg" alt="" aria-hidden="true" />
          <h2 className="text-5xl">Synergize</h2>
          <p className="text-xl">Your companion for your household&apos;s electricity and water consumption. Know more, less costs.</p>
        </section>
        <footer>
          <span>© 2026 Synergize · Created by Aldred Mique</span>
        </footer>
      </main>
    </AppShell>
  )
}
