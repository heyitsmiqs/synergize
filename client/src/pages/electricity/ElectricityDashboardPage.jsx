import { useParams, Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import AppButton from '../../components/AppButton'
import { useApp } from '../../context/AppContext'

export default function ElectricityDashboardPage() {
  const { homeId } = useParams()
  const { homes } = useApp()
  const home = homes.find((item) => item.id === homeId)
  const data = [
    { month: 'Jan', value: 168 }, { month: 'Feb', value: 164 },
    { month: 'Mar', value: 162 }, { month: 'Apr', value: 158 },
    { month: 'May', value: 150 },
  ]

  if (!home?.electricityEnabled) {
    return (
      <AppShell homeId={homeId} homeName={home?.name} collapsed>
        <main className="utility-page max-[900px]:px-[16px] min-h-[calc(100vh-84px)] relative p-[24px_32px_48px] max-[900px]:p-[20px] max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:overflow-x-clip max-[600px]:p-[16px_0]">
          <AppCard className="disabled-utility-card min-h-[280px] grid content-center justify-items-start p-[48px] [&_h2]:m-[0_0_12px] [&_p]:m-[0_0_24px] [&_p]:text-(--text)">
            <h1>Enable electricity tracking</h1>
            <p>Turn on electricity tracking in home settings to estimate usage and bills.</p>
            <Link to={`/app/h/${homeId}/settings`}><AppButton>Open settings</AppButton></Link>
          </AppCard>
        </main>
      </AppShell>
    )
  }

  return (
    <AppShell homeId={homeId} homeName={home?.name} collapsed>
      <main className="utility-page max-[900px]:px-[16px] min-h-[calc(100vh-84px)] relative p-[24px_32px_48px] max-[900px]:p-[20px] max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:overflow-x-clip max-[600px]:p-[16px_0]">
        <header className="utility-page__heading grid gap-[6px] [&_p]:m-0 [&_p]:text-(--text) [&_p]:font-semibold [&_p]:uppercase [&_p]:tracking-[0.04em] [&_h1]:m-[12px_0_0] [&_h1]:text-(--body) [&_h1]:leading-[1.1] [&_h1]:tracking-[-2.4px] [&_span]:text-(--text) max-[600px]:min-w-0 max-[600px]:[&_p]:wrap-anywhere max-[600px]:[&_span]:wrap-anywhere">
          <p>Homes &gt; {home?.name || 'Family House'} &gt; Electricity</p>
          <h1>Electricity</h1>
          <span>Understand your household&apos;s electricity use and estimated monthly bill.</span>
        </header>
        <nav className="utility-tabs max-[900px]:overflow-x-auto h-[58px] flex items-end gap-[32px] [border-bottom:1px_solid_#edf0f1] mb-[24px] [&_a]:h-[58px] [&_a]:flex [&_a]:items-center [&_a]:[border-bottom:3px_solid_transparent] [&_a]:text-(--text) [&_a]:font-medium [&_a.active]:border-b-(--primary) [&_a.active]:text-(--primary) [&_a.active]:font-semibold max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:max-w-full max-[600px]:gap-[20px] max-[600px]:overflow-x-auto max-[600px]:[&_a]:flex-[0_0_auto]" aria-label="Electricity pages">
          <Link className="active" to={`/app/h/${homeId}/electricity`}>Overview</Link>
          <Link to={`/app/h/${homeId}/electricity/appliances`}>Appliances</Link>
          <Link to={`/app/h/${homeId}/electricity/tips`}>Recommendations</Link>
        </nav>
        <section className="utility-overview">
          <div className="utility-metrics max-[1200px]:grid-cols-3 grid grid-cols-3 gap-[24px] mb-[24px] [&_.app-card]:min-h-[168px] [&_.app-card]:flex [&_.app-card]:flex-col [&_.app-card]:justify-center [&_.app-card]:p-[24px] [&_.app-card]:rounded-[24px] [&_.app-card_span]:text-(--text) [&_.app-card_strong]:m-[8px_0] [&_.app-card_strong]:text-(--body) [&_.app-card_strong]:tracking-[-1.6px] [&_.app-card_p]:m-0 [&_.app-card_p]:text-(--text)">
            <AppCard><span>Estimated daily use</span><strong className="text-3xl">4.93 kWh</strong><p>Across 6 custom appliances</p></AppCard>
            <AppCard><span>Estimated monthly use</span><strong className="text-3xl">150 kWh</strong><p>Based on 30.4 days</p></AppCard>
            <AppCard><span>Estimated monthly bill</span><strong className="text-3xl">₱1,800.00</strong><p>Own rate: ₱12.00 / kWh</p></AppCard>
          </div>
          <div className="utility-overview__grid grid grid-cols-[minmax(0,1.75fr)_minmax(300px,0.95fr)] gap-[24px]">
            <AppCard className="utility-trend-card min-h-[394px] p-[32px] rounded-[24px] [&_h2]:m-0 [&_h2]:text-(--body) [&_p]:m-[6px_0_0] [&_p]:text-(--text) [&_small]:block [&_small]:mt-[8px] [&_small]:text-(--text)">
              <h2>Your consumption trend</h2>
              <p>Actual bills · January–May 2026</p>
              <div className="utility-chart h-[245px] mt-[12px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data} barCategoryGap="35%">
                    <CartesianGrid stroke="#e6eaeb" vertical={false} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Bar dataKey="value" fill="#e5a64c" radius={[8, 8, 0, 0]} barSize={38} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <small>Current estimate: 150 kWh / month</small>
            </AppCard>
            <div className="utility-side-cards [&_.app-card_>_span]:text-(--text) [&_.app-card_p]:m-0 [&_.app-card_p]:text-(--text) grid gap-[24px] [&_.app-card]:min-h-[185px] [&_.app-card]:flex [&_.app-card]:flex-col [&_.app-card]:justify-center [&_.app-card]:p-[32px] [&_.app-card]:rounded-[24px] [&_.app-card_strong]:m-[12px_0_8px] [&_.app-card_strong]:text-(--body) [&_a]:text-(--primary) [&_a]:font-semibold">
              <AppCard><span>Current rate · June 2026</span><strong className="text-3xl tracking-[-5%]">₱12.00 / kWh</strong><p>Own rate · Illustrative household data</p></AppCard>
              <AppCard><span>Latest actual bill · May 2026</span><strong className="text-3xl tracking-[-5%]">₱1,824.00</strong><p>152 kWh recorded · <Link to={`/app/h/${homeId}/history`}>View history →</Link></p></AppCard>
            </div>
          </div>
        </section>
      </main>
    </AppShell>
  )
}
