import { useParams, Link } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import PageHeader from '../../components/PageHeader'
import { useApp } from '../../context/AppContext'

export default function ElectricityTipsPage() {
  const { homeId } = useParams()
  const { homes } = useApp()
  const home = homes.find((item) => item.id === homeId)
  const shares = [
    ['Air conditioner', '42.6%', 64], ['Refrigerator', '17.5%', 32],
    ['Electric fans', '16.2%', 28], ['Other appliances', '23.7%', 40],
  ]
  return (
    <AppShell homeId={homeId} homeName={home?.name} collapsed>
      <main className="mx-auto w-full max-w-342.5 min-h-[calc(100vh-84px)] relative pb-12 max-[600px]:min-w-0 max-[600px]:overflow-x-clip">
        <PageHeader breadcrumb={`Homes > ${home?.name || 'Family House'} > Electricity`} title="Electricity recommendations" description="Practical ways to use less electricity, based on your home setup." />
        <nav className="max-[900px]:overflow-x-auto h-14.5 flex items-end gap-8 [border-bottom:1px_solid_#edf0f1] mb-6 [&_a]:h-14.5 [&_a]:flex [&_a]:items-center [&_a]:[border-bottom:3px_solid_transparent] [&_a]:text-(--text) [&_a]:font-medium [&_a.active]:border-b-(--primary) [&_a.active]:text-(--primary) [&_a.active]:font-semibold max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:max-w-full max-[600px]:gap-5 max-[600px]:overflow-x-auto max-[600px]:[&_a]:flex-[0_0_auto]">
          <Link to={`/app/h/${homeId}/electricity`}>Overview</Link>
          <Link to={`/app/h/${homeId}/electricity/appliances`}>Appliances</Link>
          <Link className="active" to={`/app/h/${homeId}/electricity/tips`}>Recommendations</Link>
        </nav>
        <div className="grid grid-cols-[1fr_1fr] gap-4 max-[900px]:grid-cols-[minmax(0,1fr)] max-[600px]:grid-cols-[minmax(0,1fr)] max-[600px]:gap-4">
          <div className="flex flex-col gap-4">
            <AppCard><h2>Start with your air conditioner</h2><p>Your air conditioner contributes 63.84 kWh per month. Try one less hour each day when the room is not in use.</p></AppCard>
            <AppCard><h2>Switch off unused lighting</h2><p>Your 8 LED lights use an estimated 12.16 kWh per month. Switch them off one hour earlier where it is safe to do so.</p></AppCard>
          </div>
          <AppCard className="min-h-120 grid [align-content:start] p-6 rounded-3xl [&_h2]:m-0 [&_h2]:text-(--body) [&_>_p]:m-[4px_0_16px] [&_>_p]:text-(--text)">
            <h2>Where it goes</h2><p>Share of your current estimate</p>
            {shares.map(([name, share, width]) => (
              <div className="grid gap-2 m-[10px_0] [&_div:first-child]:flex [&_div:first-child]:justify-between [&_div:first-child]:text-(--body)" key={name}><div><span>{name}</span><strong>{share}</strong></div><div className="h-2 overflow-hidden rounded-full [background:#edf0f1] [&_i]:h-full [&_i]:block [&_i]:rounded-full [&_i]:[background:var(--primary)]"><i style={{ width: `${width}%` }} /></div></div>
            ))}
            <div className="mt-auto [border-top:1px_solid_#edf0f1] pt-4 [&_p]:m-[0_0_4px] [&_p]:text-(--text) [&_a]:text-(--body) [&_a]:font-semibold"><p>Need a plan that fits your day?</p><Link to={`/app/h/${homeId}/advisor`}>Ask AI Advisor →</Link></div>
          </AppCard>
        </div>
      </main>
    </AppShell>
  )
}
