import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { House, Plus, Settings } from 'lucide-react'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
import PageHeader from '../../components/PageHeader'
import EmptyState from '../../components/EmptyState'
import { useApp } from '../../context/AppContext'
import { useApiResource } from '../../api/hooks'
import Counter from '../../components/Counter'

function HomeEstimates({ home }) {
  const { data: electricity } = useApiResource(`/homes/${home.id}/electricity/summary`, 'summary', null)
  const { data: water } = useApiResource(`/homes/${home.id}/water/summary`, 'summary', null)
  return (
    <div className="grid grid-cols-[1fr_1fr] gap-8 [&_div]:grid [&_div]:gap-2 [&_strong]:text-(--body) [&_span]:text-(--text) max-[600px]:grid-cols-[minmax(0,1fr)]">
      {home.electricityEnabled ? <div><strong className="text-2xl"><Counter value={(electricity?.monthlyKwh || 0).toFixed(1)} duration={500}></Counter> kWh</strong><span>Est. electricity / month</span></div> : null}
      {home.waterEnabled ? <div><strong className="text-2xl"><Counter value={(water?.dailyLiters || 0).toFixed(0)} duration={500}></Counter> liters</strong><span>Est. water / day</span></div> : null}
    </div>
  )
}

export default function HomesPage() {
  const navigate = useNavigate()
  const { homes, activeHomeId, setActiveHomeId, addHome, apiErrorMessage, notify } = useApp()
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [occupants, setOccupants] = useState(1)
  const [error, setError] = useState('')

  const openHome = (id) => {
    setActiveHomeId(id)
    navigate(`/app/h/${id}`)
  }

  const createHome = async (event) => {
    event.preventDefault()
    setError('')
    try {
      const id = await addHome({ name, occupants: Number(occupants), electricityEnabled: true, waterEnabled: true })
      notify('Home profile created.')
      navigate(`/app/h/${id}`)
    } catch (requestError) {
      setError(apiErrorMessage(requestError))
    }
  }

  return (
    <AppShell homeId={activeHomeId} collapsed>
      <main className="mx-auto w-full max-w-342.5 min-h-[calc(100vh-84px)] relative">
        <PageHeader
          breadcrumb="Dashboard > Homes"
          title="Homes"
          description="Manage your homes."
        />

        <section className="relative w-full min-w-0">
          <div className="max-[600px]:flex-col max-[600px]:items-stretch flex items-center justify-between mb-8 [&_h2]:my-4 [&_h2]:text-(--body) [&_h2]:tracking-[-1.2px]">
            <h2>Your home profiles</h2>
            <AppButton onClick={() => setShowForm((value) => !value)}>
              <Plus size={20} /> Add home
            </AppButton>
          </div>

          {showForm ? (
            <AppCard className="mb-6 p-8 [&_form]:grid [&_form]:grid-cols-2 [&_form]:gap-4 [&_form]:mt-6 [&_h2]:m-0 [&_h2]:text-(--body) w-full m-[0_0_32px]">
              <h2>Create a home</h2>
              <form onSubmit={createHome}>
                <FormField
                  id="new-home-name"
                  label="Home name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Family House"
                  required
                />
                <FormField
                  id="new-home-occupants"
                  label="Occupants"
                  type="number"
                  min="1"
                  value={occupants}
                  onChange={(event) => setOccupants(event.target.value)}
                  required
                />
                <AppButton type="submit">Create home</AppButton>
                {error ? <p className="m-0 text-sm text-red-700" role="alert">{error}</p> : null}
              </form>
            </AppCard>
          ) : null}

          <div className="max-[1200px]:gap-5 max-[600px]:grid-cols-[minmax(0,1fr)] grid grid-cols-2 gap-8 max-[900px]:grid-cols-[minmax(0,1fr)] max-[600px]:gap-4">
            {homes.length === 0 ? <div className="col-span-full"><EmptyState icon={House} title="No home profiles yet" description="Create a home profile to keep its utilities, appliances, activities, and history together." actionLabel="Create a home" onAction={() => setShowForm(true)} /></div> : null}
            {homes.map((home) => (
              <AppCard key={home.id} className="min-h-115.5 flex flex-col p-8 rounded-4xl [&_h2]:m-[40px_0_8px] [&_h2]:text-(--body) [&_h2]:tracking-[-1.8px] max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:min-h-0 max-[600px]:p-5  gap-4 max-[600px]:[&_h2]:mt-6">
                <div className="flex items-center justify-between text-(--body)">
                  <House size={28} />
                  {home.id === activeHomeId ? <span className="rounded-xl [background:var(--accent)] p-[8px_16px] text-(--body) font-semibold">Default home</span> : null}
                </div>
                <h2>{home.name}</h2>
                <p className="m-0 text-(--text)">
                  {home.address || 'Address not set'} · {home.occupants} occupants · {home.size?.value ? `${home.size.value} m²` : 'Size not set'}
                </p>
                <div className="h-px m-[32px_0] [background:var(--border)]" />
                <HomeEstimates home={home} />
                <div className="flex items-center justify-between mt-auto max-[600px]:my-4">
                  <AppButton onClick={() => openHome(home.id)}>Open home</AppButton>
                  <button
                    type="button"
                    className="w-12 h-12 grid place-items-center [border:0] [background:transparent] text-(--body) cursor-pointer"
                    aria-label={`Open ${home.name} settings`}
                    onClick={() => navigate(`/app/h/${home.id}/settings`)}
                  >
                    <Settings size={24} />
                  </button>
                </div>
              </AppCard>
            ))}
          </div>
        </section>
      </main>
    </AppShell>
  )
}
