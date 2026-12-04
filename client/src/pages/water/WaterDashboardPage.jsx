import { useParams, Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import AppButton from '../../components/AppButton'
import PageHeader from '../../components/PageHeader'
import { useApp } from '../../context/AppContext'
import { useApiResource } from '../../api/hooks'
import Counter from '../../components/Counter'

export default function WaterDashboardPage() {
  const { homeId } = useParams()
  const { homes } = useApp()
  const home = homes.find((item) => item.id === homeId)
  const { data: summary } = useApiResource(`/homes/${homeId}/water/summary`, 'summary', null)
  const { data: bills } = useApiResource(`/homes/${homeId}/bills?type=water`, 'bills')
  const data = bills.slice(0, 6).reverse().map((bill) => ({ month: new Date(`${bill.billingMonth}-01`).toLocaleString(undefined, { month: 'short' }), value: bill.consumption }))
  const dailyLiters = summary?.dailyLiters || 0
  const monthlyM3 = summary?.monthlyM3 || 0
  const rate = summary?.rate?.ratePerUnit
  const money = (value) => value == null ? 'Add a rate' : `₱${Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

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
        <nav className="max-[900px]:overflow-x-auto h-14.5 flex items-end gap-8 [border-bottom:1px_solid_var(--border)] mb-6 [&_a]:h-14.5 [&_a]:flex [&_a]:items-center [&_a]:[border-bottom:3px_solid_transparent] [&_a]:text-(--text) [&_a]:font-medium [&_a.active]:border-b-(--primary) [&_a.active]:text-(--primary) [&_a.active]:font-semibold max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:max-w-full max-[600px]:gap-5 max-[600px]:overflow-x-auto max-[600px]:[&_a]:flex-[0_0_auto]" aria-label="Water pages">
          <Link className="active" to={`/app/h/${homeId}/water`}>Overview</Link>
          <Link to={`/app/h/${homeId}/water/activities`}>Activities</Link>
          <Link to={`/app/h/${homeId}/water/tips`}>Recommendations</Link>
        </nav>
        <section>
          <div className="grid grid-cols-3 gap-6 mb-6 max-[900px]:grid-cols-1">
            <AppCard className="animate-fade-up min-h-42 flex flex-col justify-center p-6 [&_p]:m-0 [&_p]:text-(--text) [&_p:first-child]:font-medium [&_strong]:my-2 [&_strong]:text-(--body) [&_strong]:tracking-[-1.6px]">
              <p>Estimated daily use</p><strong className="text-3xl"><Counter value={dailyLiters.toFixed(0)} duration="500"></Counter> liters</strong><p>{home?.occupants ? `${(dailyLiters / home.occupants).toFixed(0)} liters per person` : 'Across your home'}</p>
            </AppCard>
            <AppCard className="min-h-42 flex flex-col justify-center p-6 [&_p]:m-0 [&_p]:text-(--text) [&_p:first-child]:font-medium [&_strong]:my-2 [&_strong]:text-(--body) [&_strong]:tracking-[-1.6px]">
              <p>Estimated monthly use</p><strong className="text-3xl"><Counter value={monthlyM3.toFixed(2)} duration="500"></Counter> m³</strong><p>Based on 30.4 days</p>
            </AppCard>
            <AppCard className="min-h-42 flex flex-col justify-center p-6 [&_p]:m-0 [&_p]:text-(--text) [&_p:first-child]:font-medium [&_strong]:my-2 [&_strong]:text-(--body) [&_strong]:tracking-[-1.6px]">
              <p>Estimated monthly bill</p><strong className="text-3xl"><Counter value={money(summary?.estimatedBillPhp)} duration="500"></Counter></strong><p>{rate == null ? 'Add a water rate' : `₱${rate} / m³`}</p>
            </AppCard>
          </div>
          <div className="grid grid-cols-[minmax(0,1.75fr)_minmax(300px,0.95fr)] gap-6 max-[900px]:grid-cols-1">
            <AppCard className="min-h-98.5 p-8 rounded-3xl [&_h2]:m-0 [&_h2]:text-(--body) [&_p]:mt-1.5 [&_p]:mx-0 [&_p]:mb-0 [&_p]:text-(--text) [&_small]:block [&_small]:mt-2 [&_small]:text-(--text)">
              <h2>Your consumption trend</h2>
              <p>Recorded monthly bills</p>
              <div className="h-61.25 mt-3">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data} barCategoryGap="35%">
                    <CartesianGrid stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--text)' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text)' }} />
                    <Bar dataKey="value" fill="var(--primary)" radius={[8, 8, 0, 0]} barSize={38} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <small>Current estimate: <Counter value={monthlyM3.toFixed(2)} duration="500"></Counter> m³ / month</small>
            </AppCard>
            <div className="grid gap-6 [&_a]:text-(--primary) [&_a]:font-semibold">
              <AppCard className="min-h-46 flex flex-col justify-center p-8 [&_span]:text-(--text) [&_p]:m-0 [&_p]:text-(--text) [&_strong]:my-3 [&_strong]:text-(--body)">
                <span>Current rate · {summary?.rate?.effectiveMonth || 'not set'}</span><strong className="text-3xl tracking-[-5%]"><Counter value={rate == null ? 'Not set' : `₱${rate} / m³`} duration="500"></Counter></strong><p>{summary?.rate?.source || 'Add a rate in History'}</p>
              </AppCard>
              <AppCard className="min-h-46 flex flex-col justify-center p-8 [&_span]:text-(--text) [&_p]:m-0 [&_p]:text-(--text) [&_strong]:my-3 [&_strong]:text-(--body)">
                <span>Latest actual bill</span><strong className="text-3xl tracking-[-5%]"><Counter value={money(summary?.latestBill?.amountPhp)} duration="500"></Counter></strong><p>{summary?.latestBill ? `${summary.latestBill.consumption} m³ recorded · ` : ''}<Link to={`/app/h/${homeId}/history`}>View history</Link></p>
              </AppCard>
            </div>
          </div>
        </section>
      </main>
    </AppShell>
  )
}
