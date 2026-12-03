import { useParams, Link } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import PageHeader from '../../components/PageHeader'
import { useApp } from '../../context/AppContext'
import { useApiResource } from '../../api/hooks'

export default function ElectricityTipsPage() {
  const { homeId } = useParams()
  const { homes } = useApp()
  const home = homes.find((item) => item.id === homeId)
  const { data: recommendationData } = useApiResource(`/homes/${homeId}/electricity/recommendations`, 'recommendations')
  const { data: summary } = useApiResource(`/homes/${homeId}/electricity/summary`, 'summary', null)
  const totalKwh = summary?.monthlyKwh || 0
  const shares = (summary?.appliances || []).map((appliance) => [
    appliance.name,
    totalKwh ? `${(appliance.monthlyKwh / totalKwh * 100).toFixed(1)}%` : '0%',
    totalKwh ? Math.round(appliance.monthlyKwh / totalKwh * 100) : 0,
  ])
  return (
    <AppShell homeId={homeId} homeName={home?.name} collapsed>
      <main className="mx-auto w-full max-w-342.5 min-h-[calc(100vh-84px)] relative pb-12 max-[600px]:min-w-0 max-[600px]:overflow-x-clip">
        <PageHeader breadcrumb={`Homes > ${home?.name || 'Family House'} > Electricity`} title="Electricity recommendations" description="Practical ways to use less electricity, based on your home setup." />
        <nav className="max-[900px]:overflow-x-auto h-14.5 flex items-end gap-8 [border-bottom:1px_solid_var(--border)] mb-6 [&_a]:h-14.5 [&_a]:flex [&_a]:items-center [&_a]:[border-bottom:3px_solid_transparent] [&_a]:text-(--text) [&_a]:font-medium [&_a.active]:border-b-(--primary) [&_a.active]:text-(--primary) [&_a.active]:font-semibold max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:max-w-full max-[600px]:gap-5 max-[600px]:overflow-x-auto max-[600px]:[&_a]:flex-[0_0_auto]">
          <Link to={`/app/h/${homeId}/electricity`}>Overview</Link>
          <Link to={`/app/h/${homeId}/electricity/appliances`}>Appliances</Link>
          <Link className="active" to={`/app/h/${homeId}/electricity/tips`}>Recommendations</Link>
        </nav>
        <div className="grid grid-cols-[1fr_1fr] gap-4 max-[900px]:grid-cols-[minmax(0,1fr)] max-[600px]:grid-cols-[minmax(0,1fr)] max-[600px]:gap-4">
          <div className="flex flex-col gap-4">
            {(recommendationData || []).map((recommendation) => <AppCard key={recommendation.id}><h2>{recommendation.title}</h2><p>{recommendation.detail}</p></AppCard>)}
            {!recommendationData?.length ? <AppCard><h2>Your setup is on track</h2><p>Add appliances and a rate to get recommendations based on your home.</p></AppCard> : null}
          </div>
          <AppCard className="h-fit grid [align-content:start] p-6 rounded-3xl [&_h2]:m-0 [&_h2]:text-(--body) [&_>_p]:m-[4px_0_16px] [&_>_p]:text-(--text)">
            <h2>Where it goes</h2><p>Share of your current estimate</p>
            {shares.map(([name, share, width]) => (
              <div className="grid gap-2 m-[10px_0] [&_div:first-child]:flex [&_div:first-child]:justify-between [&_div:first-child]:text-(--body)" key={name}><div><span>{name}</span><strong>{share}</strong></div><div className="h-2 overflow-hidden rounded-full [background:#edf0f1] [&_i]:h-full [&_i]:block [&_i]:rounded-full [&_i]:[background:var(--primary)]"><i style={{ width: `${width}%` }} /></div></div>
            ))}
            {!shares.length ? <p>Add appliances to see where your electricity estimate goes.</p> : null}
            <div className="mt-auto [border-top:1px_solid_var(--border)] pt-4 [&_p]:m-[0_0_4px] [&_p]:text-(--text) [&_a]:text-(--primary) [&_a]:font-semibold"><p>Need a plan that fits your day?</p><Link to={`/app/h/${homeId}/advisor`}>Ask AI Advisor</Link></div>
          </AppCard>
        </div>
      </main>
    </AppShell>
  )
}
