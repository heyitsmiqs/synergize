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

export default function HomeOverviewPage() {
  const { homeId } = useParams()
  const { homes } = useApp()
  const home = homes.find((item) => item.id === homeId) || homes[0]

  const chartData = [
    { month: 'Jan', electricity: 1.8, water: 0.7 },
    { month: 'Feb', electricity: 1.7, water: 0.68 },
    { month: 'Mar', electricity: 1.75, water: 0.65 },
    { month: 'Apr', electricity: 1.7, water: 0.66 },
    { month: 'May', electricity: 1.68, water: 0.63 },
  ]

  return (
    <AppShell homeId={homeId} homeName={home?.name}>
      <PageHeader
        breadcrumb={`Dashboard > ${home?.name || 'Home'}`}
        title="Dashboard"
        description="Your companion for your household electricity and water consumption. Know more, less costs."
      />

      <div className="dashboard-metrics max-[1200px]:grid-cols-3 grid grid-cols-3 gap-6 mb-6 max-[900px]:grid-cols-[1fr]">
        {home?.electricityEnabled ? (
          <MetricCard
            eyebrow="Monthly electricity"
            value="150 kWh"
            description="Est. electricity / month"
            icon={Zap}
          />
        ) : null}
        {home?.waterEnabled ? (
          <MetricCard
            eyebrow="Daily water"
            value="500 liters"
            description="Est. water consumption / day"
            icon={Droplet}
          />
        ) : null}
        <MetricCard
          eyebrow="Estimated monthly bill"
          value="₱2,408.00"
          description="Combined electricity & water"
          icon={ReceiptText}
        />
      </div>

      <div className="dashboard-grid grid grid-cols-[minmax(0,1.75fr)_minmax(320px,0.95fr)] gap-6 max-[900px]:grid-cols-[1fr]">
        <AppCard className="cost-chart-card min-h-98.5 p-8">
          <div className="card-heading flex justify-between gap-6 [&_h2]:m-0 [&_h2]:text-(--body) [&_h2]:tracking-[-1.2px] [&_p]:m-[6px_0_0] [&_p]:text-(--text)">
            <div>
              <h2>Your utility costs</h2>
              <p>Actual bills · Jan–May 2026</p>
            </div>
            <div className="chart-legend flex items-center gap-4 text-(--text) [&_span]:flex [&_span]:items-center [&_span]:gap-2 [&_i]:w-3.25 [&_i]:h-3 [&_i]:block [&_i]:rounded-[3px]">
              <span><i className="legend-electricity [background:var(--secondary)]" /> Electricity</span>
              <span><i className="legend-water [background:var(--primary)]" /> Water</span>
            </div>
          </div>
          <div className="dashboard-chart h-67.5 mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barGap={8}>
                <CartesianGrid stroke="#e6eaeb" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="electricity" fill="#e5a64c" radius={[6, 6, 0, 0]} />
                <Bar dataKey="water" fill="#3e97af" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AppCard>

        <AppCard className="snapshot-card min-h-98.5 p-8 [&_h2]:m-0 [&_h2]:text-(--body) [&_h2]:tracking-[-1.2px] flex flex-col items-start justify-start [&_strong]:m-[20px_0_8px] [&_strong]:text-(--body) gap-4">
          <h2>{home?.name}</h2>
          <p className="snapshot-card__muted m-[6px_0_0] text-(--text)">Latest actual bill · May 2026</p>
          <strong className="text-5xl">₱2,444.00</strong>
          <AppButton className="snapshot-card__button w-full min-h-15.75">
            + Add a monthly bill
          </AppButton>
        </AppCard>
      </div>
    </AppShell>
  )
}
