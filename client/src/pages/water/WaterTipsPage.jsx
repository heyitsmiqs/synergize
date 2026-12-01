import { useParams, Link } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import PageHeader from '../../components/PageHeader'
import { useApp } from '../../context/AppContext'

export default function WaterTipsPage() {
  const { homeId } = useParams()
  const { homes } = useApp()
  const home = homes.find((item) => item.id === homeId)
  const shares = [
    ['Showers', '32%', 48], ['Toilet flushing', '24%', 36],
    ['Dishwashing', '16%', 24], ['Laundry', '14%', 21], ['Other activities', '14%', 21],
  ]
  return (
    <AppShell homeId={homeId} homeName={home?.name} collapsed>
      <main className="mx-auto w-full max-w-342.5 min-h-[calc(100vh-84px)] relative pb-12 max-[600px]:min-w-0 max-[600px]:overflow-x-clip">
        <PageHeader breadcrumb={`Homes > ${home?.name || 'Family House'} > Water`} title="Water recommendations" description={`Make every drop count with practical ideas for ${home?.name || 'your family'}.`} />
        <nav className="max-[900px]:overflow-x-auto h-14.5 flex items-end gap-8 [border-bottom:1px_solid_#edf0f1] mb-6 [&_a]:h-14.5 [&_a]:flex [&_a]:items-center [&_a]:[border-bottom:3px_solid_transparent] [&_a]:text-(--text) [&_a]:font-medium [&_a.active]:border-b-(--primary) [&_a.active]:text-(--primary) [&_a.active]:font-semibold max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:max-w-full max-[600px]:gap-5 max-[600px]:overflow-x-auto max-[600px]:[&_a]:flex-[0_0_auto]">
          <Link to={`/app/h/${homeId}/water`}>Overview</Link>
          <Link to={`/app/h/${homeId}/water/activities`}>Activities</Link>
          <Link className="active" to={`/app/h/${homeId}/water/tips`}>Recommendations</Link>
        </nav>
        <div className="grid grid-cols-[1fr_1fr] gap-4 max-[900px]:grid-cols-[minmax(0,1fr)] max-[600px]:grid-cols-[minmax(0,1fr)] max-[600px]:gap-4">
          <div className="flex flex-col gap-4">
            <AppCard><h2>Make showers a little shorter</h2><p>Showers account for 160 liters per day. Aim for 30 instead of 40 liters per shower for each of your 4 occupants.</p></AppCard>
            <AppCard><h2>Choose a lighter laundry cycle</h2><p>Your laundry uses 70 liters per day. A suitable 50-liter cycle could reduce use without adding more wash cycles.</p></AppCard>
          </div>
          <AppCard className="min-h-120 grid [align-content:start] p-6 rounded-6 [&_h2]:m-0 [&_h2]:text-(--body) [&_>_p]:m-[4px_0_16px] [&_>_p]:text-(--text)">
            <h2>Where it goes</h2><p>Share of your current estimate</p>
            {shares.map(([name, share, width]) => (
              <div className="grid gap-4 m-[10px_0] [&_div:first-child]:flex [&_div:first-child]:justify-between [&_div:first-child]:text-(--body)" key={name}><div><span>{name}</span><strong>{share}</strong></div><div className="h-2 overflow-hidden rounded-full [background:#edf0f1] [&_i]:h-full [&_i]:block [&_i]:rounded-full [&_i]:[background:var(--primary)]"><i style={{ width: `${width}%` }} /></div></div>
            ))}
            <div className="mt-auto [border-top:1px_solid_#edf0f1] pt-4 [&_p]:m-[0_0_4px] [&_p]:text-(--text) [&_a]:text-(--body) [&_a]:font-semibold"><p>Need a plan that fits your day?</p><Link to={`/app/h/${homeId}/advisor`}>Ask AI Advisor →</Link></div>
          </AppCard>
        </div>
      </main>
    </AppShell>
  )
}
