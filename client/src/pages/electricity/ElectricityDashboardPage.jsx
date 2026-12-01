import { useParams, Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import AppButton from '../../components/AppButton'
import PageHeader from '../../components/PageHeader'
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
        <main className="mx-auto w-full max-w-342.5 min-h-[calc(100vh-84px)] relative pb-12 max-[600px]:min-w-0 max-[600px]:overflow-x-clip">
          <PageHeader breadcrumb={`Homes > ${home?.name || 'Family House'} > Electricity`} title="Electricity" description="Understand your household's electricity use and estimated monthly bill." />
          <AppCard className="min-h-70 grid content-center justify-items-start p-12 [&_h2]:m-[0_0_12px] [&_p]:m-[0_0_24px] [&_p]:text-(--text)">
            <h2>Enable electricity tracking</h2>
            <p>Turn on electricity tracking in home settings to estimate usage and bills.</p>
            <Link to={`/app/h/${homeId}/settings`}><AppButton>Open settings</AppButton></Link>
          </AppCard>
        </main>
      </AppShell>
    )
  }

  return (
    <AppShell homeId={homeId} homeName={home?.name} collapsed>
      <main className="mx-auto w-full max-w-342.5 min-h-[calc(100vh-84px)] relative pb-12 max-[600px]:min-w-0 max-[600px]:overflow-x-clip">
        <PageHeader breadcrumb={`Homes > ${home?.name || 'Family House'} > Electricity`} title="Electricity" description="Understand your household's electricity use and estimated monthly bill." />
        <nav className="max-[900px]:overflow-x-auto h-14.5 flex items-end gap-8 [border-bottom:1px_solid_#edf0f1] mb-6 [&_a]:h-14.5 [&_a]:flex [&_a]:items-center [&_a]:[border-bottom:3px_solid_transparent] [&_a]:text-(--text) [&_a]:font-medium [&_a.active]:border-b-(--primary) [&_a.active]:text-(--primary) [&_a.active]:font-semibold max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:max-w-full max-[600px]:gap-5 max-[600px]:overflow-x-auto max-[600px]:[&_a]:flex-[0_0_auto]" aria-label="Electricity pages">
          <Link className="active" to={`/app/h/${homeId}/electricity`}>Overview</Link>
          <Link to={`/app/h/${homeId}/electricity/appliances`}>Appliances</Link>
          <Link to={`/app/h/${homeId}/electricity/tips`}>Recommendations</Link>
        </nav>
        <section>
          <div className="grid grid-cols-3 gap-6 mb-6 max-[900px]:grid-cols-1">
            <AppCard className="min-h-42 flex flex-col justify-center p-6 [&_p]:m-0 [&_p]:text-(--text) [&_p:first-child]:font-medium [&_strong]:my-2 [&_strong]:text-(--body) [&_strong]:tracking-[-1.6px]">
              <p>Estimated daily use</p><strong className="text-3xl">4.93 kWh</strong><p>Across 6 custom appliances</p>
            </AppCard>
            <AppCard className="min-h-42 flex flex-col justify-center p-6 [&_p]:m-0 [&_p]:text-(--text) [&_p:first-child]:font-medium [&_strong]:my-2 [&_strong]:text-(--body) [&_strong]:tracking-[-1.6px]">
              <p>Estimated monthly use</p><strong className="text-3xl">150 kWh</strong><p>Based on 30.4 days</p>
            </AppCard>
            <AppCard className="min-h-42 flex flex-col justify-center p-6 [&_p]:m-0 [&_p]:text-(--text) [&_p:first-child]:font-medium [&_strong]:my-2 [&_strong]:text-(--body) [&_strong]:tracking-[-1.6px]">
              <p>Estimated monthly bill</p><strong className="text-3xl">₱1,800.00</strong><p>₱12.00 / kWh</p>
            </AppCard>
          </div>
          <div className="grid grid-cols-[minmax(0,1.75fr)_minmax(300px,0.95fr)] gap-6 max-[900px]:grid-cols-1">
            <AppCard className="min-h-98.5 p-8 rounded-3xl [&_h2]:m-0 [&_h2]:text-(--body) [&_p]:m-[6px_0_0] [&_p]:text-(--text) [&_small]:block [&_small]:mt-2 [&_small]:text-(--text)">
              <h2>Your consumption trend</h2>
              <p>January–May 2026</p>
              <div className="h-61.25 mt-3">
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
            <div className="grid gap-6 [&_a]:text-(--primary) [&_a]:font-semibold">
              <AppCard className="min-h-46 flex flex-col justify-center p-8 [&_p]:m-0 [&_p]:text-(--text) [&_strong]:my-3 [&_strong]:text-(--body)">
                <p>Current rate</p><strong className="text-3xl tracking-[-5%]">₱12.00 / kWh</strong><p>as of June 2026</p>
              </AppCard>
              <AppCard className="min-h-46 flex flex-col justify-center p-8 [&_p]:m-0 [&_p]:text-(--text) [&_strong]:my-3 [&_strong]:text-(--body)">
                <p>Latest bill amount</p><strong className="text-3xl tracking-[-5%]">₱1,824.00</strong><p><Link to={`/app/h/${homeId}/history`}>View history</Link></p>
              </AppCard>
            </div>
          </div>
        </section>
      </main>
    </AppShell>
  )
}
