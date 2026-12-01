import { useParams, Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import AppButton from '../../components/AppButton'
import PageHeader from '../../components/PageHeader'
import { useApp } from '../../context/AppContext'

export default function WaterDashboardPage() {
  const { homeId } = useParams()
  const { homes } = useApp()
  const home = homes.find((item) => item.id === homeId)
  const data = [
    { month: 'Jan', value: 15 }, { month: 'Feb', value: 15.5 },
    { month: 'Mar', value: 15.1 }, { month: 'Apr', value: 15.4 },
    { month: 'May', value: 15.2 },
  ]

  if (!home?.waterEnabled) {
    return (
      <AppShell homeId={homeId} homeName={home?.name} collapsed>
        <main className="mx-auto w-full max-w-342.5 min-h-[calc(100vh-84px)] relative pb-12 max-[600px]:min-w-0 max-[600px]:overflow-x-clip">
          <PageHeader breadcrumb={`Homes > ${home?.name || 'Family House'} > Water`} title="Water" description="Understand your daily water use and estimated monthly bill." />
          <AppCard className="min-h-70 grid content-center justify-items-start p-12 [&_h2]:mx-0 [&_h2]:mb-3 [&_p]:mx-0 [&_p]:mb-6 [&_p]:text-(--text)">
            <h2>Enable water tracking</h2>
            <p>Turn on water tracking in home settings to estimate usage and bills.</p>
            <Link to={`/app/h/${homeId}/settings`}><AppButton>Open settings</AppButton></Link>
          </AppCard>
        </main>
      </AppShell>
    )
  }

  return (
    <AppShell homeId={homeId} homeName={home?.name} collapsed>
      <main className="mx-auto w-full max-w-342.5 min-h-[calc(100vh-84px)] relative pb-12 max-[600px]:min-w-0 max-[600px]:overflow-x-clip">
        <PageHeader breadcrumb={`Homes > ${home?.name || 'Family House'} > Water`} title="Water" description="Understand your daily water use and estimated monthly bill." />
        <nav className="max-[900px]:overflow-x-auto h-14.5 flex items-end gap-8 [border-bottom:1px_solid_#edf0f1] mb-6 [&_a]:h-14.5 [&_a]:flex [&_a]:items-center [&_a]:[border-bottom:3px_solid_transparent] [&_a]:text-(--text) [&_a]:font-medium [&_a.active]:border-b-(--primary) [&_a.active]:text-(--primary) [&_a.active]:font-semibold max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:max-w-full max-[600px]:gap-5 max-[600px]:overflow-x-auto max-[600px]:[&_a]:flex-[0_0_auto]" aria-label="Water pages">
          <Link className="active" to={`/app/h/${homeId}/water`}>Overview</Link>
          <Link to={`/app/h/${homeId}/water/activities`}>Activities</Link>
          <Link to={`/app/h/${homeId}/water/tips`}>Recommendations</Link>
        </nav>
        <section>
          <div className="grid grid-cols-3 gap-6 mb-6 max-[900px]:grid-cols-1">
            <AppCard className="min-h-42 flex flex-col justify-center p-6 [&_p]:m-0 [&_p]:text-(--text) [&_p:first-child]:font-medium [&_strong]:my-2 [&_strong]:text-(--body) [&_strong]:tracking-[-1.6px]">
              <p>Estimated daily use</p><strong className="text-3xl">500 liters</strong><p>125 liters per person</p>
            </AppCard>
            <AppCard className="min-h-42 flex flex-col justify-center p-6 [&_p]:m-0 [&_p]:text-(--text) [&_p:first-child]:font-medium [&_strong]:my-2 [&_strong]:text-(--body) [&_strong]:tracking-[-1.6px]">
              <p>Estimated monthly use</p><strong className="text-3xl">15.2 m³</strong><p>Based on 30.4 days</p>
            </AppCard>
            <AppCard className="min-h-42 flex flex-col justify-center p-6 [&_p]:m-0 [&_p]:text-(--text) [&_p:first-child]:font-medium [&_strong]:my-2 [&_strong]:text-(--body) [&_strong]:tracking-[-1.6px]">
              <p>Estimated monthly bill</p><strong className="text-3xl">₱608.00</strong><p>Own rate: ₱40.00 / m³</p>
            </AppCard>
          </div>
          <div className="grid grid-cols-[minmax(0,1.75fr)_minmax(300px,0.95fr)] gap-6 max-[900px]:grid-cols-1">
            <AppCard className="min-h-98.5 p-8 rounded-3xl [&_h2]:m-0 [&_h2]:text-(--body) [&_p]:mt-1.5 [&_p]:mx-0 [&_p]:mb-0 [&_p]:text-(--text) [&_small]:block [&_small]:mt-2 [&_small]:text-(--text)">
              <h2>Your consumption trend</h2>
              <p>Actual bills · January–May 2026</p>
              <div className="h-61.25 mt-3">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data} barCategoryGap="35%">
                    <CartesianGrid stroke="#e6eaeb" vertical={false} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Bar dataKey="value" fill="#3e97af" radius={[8, 8, 0, 0]} barSize={38} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <small>Current estimate: 15.2 m³ / month</small>
            </AppCard>
            <div className="grid gap-6 [&_a]:text-(--primary) [&_a]:font-semibold">
              <AppCard className="min-h-46 flex flex-col justify-center p-8 [&_span]:text-(--text) [&_p]:m-0 [&_p]:text-(--text) [&_strong]:my-3 [&_strong]:text-(--body)">
                <span>Current rate · June 2026</span><strong className="text-3xl tracking-[-5%]">₱40.00 / m³</strong><p>Own rate · Illustrative household data</p>
              </AppCard>
              <AppCard className="min-h-46 flex flex-col justify-center p-8 [&_span]:text-(--text) [&_p]:m-0 [&_p]:text-(--text) [&_strong]:my-3 [&_strong]:text-(--body)">
                <span>Latest actual bill · May 2026</span><strong className="text-3xl tracking-[-5%]">₱620.00</strong><p>15.5 m³ recorded · <Link to={`/app/h/${homeId}/history`}>View history →</Link></p>
              </AppCard>
            </div>
          </div>
        </section>
      </main>
    </AppShell>
  )
}
