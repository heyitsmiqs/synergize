import { useParams } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import PageHeader from '../../components/PageHeader'
import MetricCard from '../../components/MetricCard'
import AppButton from '../../components/AppButton'
import { useApp } from '../../context/AppContext'
import { Droplet, Zap, ReceiptText } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Link } from 'react-router-dom'
import { useApiResource } from '../../api/hooks'


export default function HomeOverviewPage() {
  const { homeId } = useParams()
  const { homes } = useApp()
  const home = homes.find((item) => item.id === homeId) || homes[0]
  const { data: electricity } = useApiResource(`/homes/${homeId}/electricity/summary`, 'summary', null)
  const { data: water } = useApiResource(`/homes/${homeId}/water/summary`, 'summary', null)
  const { data: bills } = useApiResource(`/homes/${homeId}/bills`, 'bills')
  const months = [...new Set(bills.map((bill) => bill.billingMonth))].slice(0, 5).reverse()
  const chartData = months.map((billingMonth) => ({
    month: new Date(`${billingMonth}-01`).toLocaleString(undefined, { month: 'short' }),
    electricity: bills.find((bill) => bill.billingMonth === billingMonth && bill.type === 'electricity')?.amountPhp || 0,
    water: bills.find((bill) => bill.billingMonth === billingMonth && bill.type === 'water')?.amountPhp || 0,
  }))
  const money = (value) => value == null ? 'Not available' : `₱${Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  const estimatedTotal = (electricity?.estimatedBillPhp || 0) + (water?.estimatedBillPhp || 0)

  return (
    <AppShell homeId={homeId} homeName={home?.name}>
      <main className="mx-auto w-full max-w-342.5">
        <PageHeader
          breadcrumb={`Dashboard > ${home?.name || 'Home'}`}
          title="Dashboard"
          description="Track household electricity, water and bills from your dashboard."
        />

        <div className="max-[1200px]:grid-cols-3 grid grid-cols-3 gap-6 mb-6 max-[900px]:grid-cols-[1fr]">
          {home?.electricityEnabled ? (
            <MetricCard
              eyebrow="Monthly electricity"
              value={`${(electricity?.monthlyKwh || 0).toFixed(1)} kWh`}
              description="Est. electricity / month"
              icon={Zap}
            />
          ) : null}
          {home?.waterEnabled ? (
            <MetricCard
              eyebrow="Daily water"
              value={`${(water?.dailyLiters || 0).toFixed(0)} liters`}
              description="Est. water consumption / day"
              icon={Droplet}
            />
          ) : null}
          <MetricCard
            eyebrow="Estimated monthly bill"
            value={money((electricity?.estimatedBillPhp == null && water?.estimatedBillPhp == null) ? null : estimatedTotal)}
            description="Combined electricity & water"
            icon={ReceiptText}
          />
        </div>

        <div className="grid grid-cols-[minmax(0,1.75fr)_minmax(320px,0.95fr)] gap-6 max-[900px]:grid-cols-[1fr]">
        <AppCard className="min-h-98.5 p-8">
          <div className="flex justify-between gap-6 [&_h2]:m-0 [&_h2]:text-(--body) [&_h2]:tracking-tight [&_p]:m-[6px_0_0] [&_p]:text-(--text)">
            <div>
              <h2>Your utility costs</h2>
              <p>Actual monthly bills</p>
            </div>
            <div className="flex items-center gap-4 text-(--text) [&_span]:flex [&_span]:items-center [&_span]:gap-2 [&_i]:w-3.25 [&_i]:h-3 [&_i]:block [&_i]:rounded-[3px]">
              <span><i className="[background:var(--secondary)]" /> Electricity</span>
              <span><i className="[background:var(--primary)]" /> Water</span>
            </div>
          </div>
          <div className="h-67.5 mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barGap={8}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--text)' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text)' }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', borderRadius: 12, color: 'var(--body)' }} labelStyle={{ color: 'var(--body)' }} />
                <Bar dataKey="electricity" fill="var(--secondary)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="water" fill="var(--primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AppCard>

        <AppCard className="min-h-98.5 h-full p-8 [&_h2]:m-0 [&_h2]:text-(--body) [&_h2]:tracking-tight flex flex-col items-start justify-start [&_strong]:m-[20px_0_8px] [&_strong]:text-(--body) gap-2">
          <h2>{home?.name}</h2>
          <p className="m-[6px_0_0] text-(--text)">Latest actual bill</p>
          <strong className="text-3xl font-bold tracking-tight pb-32">{money((electricity?.latestBill?.amountPhp || 0) + (water?.latestBill?.amountPhp || 0) || null)}</strong>
          <Link to={`/app/h/${homeId}/history`} className="text-(--primary)">
            <AppButton className="w-full min-h-15.75">
              + Add a monthly bill
            </AppButton>
          </Link>
        </AppCard>
        </div>
      </main>
    </AppShell>
  )
}
