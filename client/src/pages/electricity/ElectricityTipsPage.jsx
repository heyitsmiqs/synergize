import { useParams, Link } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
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
      <main className="utility-page recommendation-page max-[900px]:px-[16px] min-h-[calc(100vh-84px)] relative p-[24px_32px_48px] max-[900px]:p-[20px] max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:overflow-x-clip max-[600px]:p-[16px_0]">
        <header className="utility-page__heading grid gap-[6px] [&_p]:m-0 [&_p]:text-(--text) [&_p]:font-semibold [&_p]:uppercase [&_p]:tracking-[0.04em] [&_h1]:m-[12px_0_0] [&_h1]:text-(--body) [&_h1]:leading-[1.1] [&_h1]:tracking-[-2.4px] [&_span]:text-(--text) max-[600px]:min-w-0 max-[600px]:[&_p]:wrap-anywhere max-[600px]:[&_span]:wrap-anywhere">
          <p>Homes &gt; {home?.name || 'Family House'} &gt; Electricity</p>
          <h1>Electricity recommendations</h1>
          <span>Practical ways to use less electricity, based on your home setup.</span>
        </header>
        <nav className="utility-tabs max-[900px]:overflow-x-auto h-[58px] flex items-end gap-[32px] [border-bottom:1px_solid_#edf0f1] mb-[24px] [&_a]:h-[58px] [&_a]:flex [&_a]:items-center [&_a]:[border-bottom:3px_solid_transparent] [&_a]:text-(--text) [&_a]:font-medium [&_a.active]:border-b-(--primary) [&_a.active]:text-(--primary) [&_a.active]:font-semibold max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:max-w-full max-[600px]:gap-[20px] max-[600px]:overflow-x-auto max-[600px]:[&_a]:flex-[0_0_auto]">
          <Link to={`/app/h/${homeId}/electricity`}>Overview</Link>
          <Link to={`/app/h/${homeId}/electricity/appliances`}>Appliances</Link>
          <Link className="active" to={`/app/h/${homeId}/electricity/tips`}>Recommendations</Link>
        </nav>
        <div className="grid grid-cols-[1fr_1fr] gap-4 max-[900px]:grid-cols-[minmax(0,1fr)] max-[600px]:grid-cols-[minmax(0,1fr)] max-[600px]:gap-4">
          <div className="flex flex-col gap-4">
            <AppCard><h2>Start with your air conditioner</h2><p>Your air conditioner contributes 63.84 kWh per month. Try one less hour each day when the room is not in use.</p></AppCard>
            <AppCard><h2>Switch off unused lighting</h2><p>Your 8 LED lights use an estimated 12.16 kWh per month. Switch them off one hour earlier where it is safe to do so.</p></AppCard>
          </div>
          <AppCard className="where-it-goes min-h-[480px] grid [align-content:start] p-[24px] rounded-[24px] [&_h2]:m-0 [&_h2]:text-(--body) [&_>_p]:m-[4px_0_16px] [&_>_p]:text-(--text)">
            <h2>Where it goes</h2><p>Share of your current estimate</p>
            {shares.map(([name, share, width]) => (
              <div className="share-row grid gap-[8px] m-[10px_0] [&_div:first-child]:flex [&_div:first-child]:justify-between [&_div:first-child]:text-(--body)" key={name}><div><span>{name}</span><strong>{share}</strong></div><div className="share-track h-[8px] overflow-hidden rounded-[99px] [background:#edf0f1] [&_i]:h-full [&_i]:block [&_i]:rounded-[99px] [&_i]:[background:var(--primary)]"><i style={{ width: `${width}%` }} /></div></div>
            ))}
            <div className="advisor-callout mt-auto [border-top:1px_solid_#edf0f1] pt-[16px] [&_p]:m-[0_0_4px] [&_p]:text-(--text) [&_a]:text-(--body) [&_a]:font-semibold"><p>Need a plan that fits your day?</p><Link to={`/app/h/${homeId}/advisor`}>Ask AI Advisor →</Link></div>
          </AppCard>
        </div>
      </main>
    </AppShell>
  )
}
