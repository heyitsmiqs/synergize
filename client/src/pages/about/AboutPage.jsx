import AppShell from '../../components/AppShell'
import PageHeader from '../../components/PageHeader'

export default function AboutPage() {
  return (
    <AppShell collapsed>
      <main className="h-100vhmx-auto w-full max-w-342.5 max-[[1870px]]:h-auto max-[900px]:min-h-[calc(100vh-72px)] max-[600px]:[&_footer]:items-start max-[600px]:[&_footer]:flex-col max-[600px]:[&_footer]:gap-2.5 min-h-[calc(100vh-84px)] relative grid grid-rows-[auto_1fr_auto] content-start [&_footer]:flex [&_footer]:items-center [&_footer]:justify-between [&_footer]:text-(--text) [&_footer_a]:text-(--body) [&_footer_a]:font-semibold max-[900px]:min-w-0 max-[600px]:min-h-[calc(100vh-150px)] max-[600px]:grid-rows-[auto_1fr_auto] max-[600px]:[align-content:start] max-[600px]:p-0 max-[600px]:[&_footer_span]:wrap-anywhere">
        <PageHeader breadcrumb="Dashboard > About" title="About" />
        <section className="grid [align-content:start] gap-8 mt-0 [&_img]:w-22.5 [&_img]:h-22.5 [&_img]:rounded-2xl [&_h2]:m-0 [&_h2]:text-[#1c2a36] [&_h2]:leading-none [&_h2]:tracking-[-5%] [&_p]:m-0 [&_p]:text-(--text) max-[600px]:min-w-0 max-[600px]:gap-4 max-[600px]:[&_h2]:tracking-[-1.5px] max-[600px]:[&_p]:leading-normal max-[600px]:[&_p]:tracking-normal max-[600px]:[&_p]:wrap-anywhere">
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
