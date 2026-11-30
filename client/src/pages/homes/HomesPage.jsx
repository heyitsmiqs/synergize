import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { House, Plus, Settings } from 'lucide-react'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
import { useApp } from '../../context/AppContext'

export default function HomesPage() {
  const navigate = useNavigate()
  const { homes, activeHomeId, setActiveHomeId, addHome } = useApp()
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [occupants, setOccupants] = useState(1)

  const openHome = (id) => {
    setActiveHomeId(id)
    navigate(`/app/h/${id}`)
  }

  const createHome = (event) => {
    event.preventDefault()
    const id = addHome({
      name,
      occupants: Number(occupants),
      size: { value: 0, unit: 'sqm' },
      electricityEnabled: true,
      waterEnabled: true,
    })
    navigate(`/app/h/${id}`)
  }

  return (
    <AppShell homeId={activeHomeId} collapsed>
      <main className="homes-page min-h-[calc(100vh-84px)] relative">
        <header className="homes-page__heading mx-auto w-[min(1370px,100%)] min-h-37.5 grid [align-content:start] p-[24px_0_0] [&_p]:m-[0_0_12px] [&_p]:text-(--text) [&_p]:font-semibold [&_p]:tracking-[0.04em] [&_h1]:m-0 [&_h1]:text-(--body) [&_h1]:leading-[1.1] [&_h1]:tracking-[-2.4px] [&_span]:mt-4.5 [&_span]:text-(--text) max-[900px]:w-full max-[900px]:px-8 max-[600px]:min-h-0 max-[600px]:px-4 max-[600px]:pt-4 max-[600px]:[&_h1]:tracking-[-1.5px] max-[600px]:[&_span]:mt-2.5">
          <p>DASHBOARD &gt; HOMES</p>
          <h1>Homes</h1>
          <span>Manage your homes.</span>
        </header>

        <section className="homes-page__body relative mx-auto w-[min(1370px,100%)] max-[900px]:w-full max-[900px]:min-w-0 max-[900px]:px-8 max-[600px]:px-4">
          <div className="homes-page__toolbar max-[600px]:flex-col max-[600px]:items-stretch flex items-center justify-between mb-8 [&_h2]:m-0 [&_h2]:text-(--body) [&_h2]:tracking-[-1.2px] [&_.app-button]:min-h-14 [&_.app-button]:inline-flex [&_.app-button]:items-center [&_.app-button]:gap-2">
            <h2>Your home profiles</h2>
            <AppButton onClick={() => setShowForm((value) => !value)}>
              <Plus size={20} /> Add home
            </AppButton>
          </div>

          {showForm ? (
            <AppCard className="home-create-card homes-page__create mb-6 p-8 [&_form]:grid [&_form]:grid-cols-2 [&_form]:gap-4 [&_form]:mt-6 [&_h2]:m-0 [&_h2]:text-(--body) [&_form_.app-button]:[align-self:end] [&_form_.app-button]:min-h-16 w-full m-[0_0_32px]">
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
              </form>
            </AppCard>
          ) : null}

          <div className="homes-page__cards max-[1200px]:gap-5 max-[600px]:grid-cols-[minmax(0,1fr)] grid grid-cols-2 gap-8 max-[900px]:grid-cols-[minmax(0,1fr)] max-[600px]:gap-4">
            {homes.map((home, index) => (
              <AppCard key={home.id} className="homes-page__card min-h-115.5 flex flex-col p-8 rounded-4xl [&_h2]:m-[40px_0_8px] [&_h2]:text-(--body) [&_h2]:tracking-[-1.8px] max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:min-h-0 max-[600px]:p-5 max-[600px]:[&_h2]:mt-6">
                <div className="homes-page__card-top flex items-center justify-between text-(--body)">
                  <House size={28} />
                  {index === 0 ? <span className="homes-page__default rounded-xl [background:var(--accent)] p-[8px_16px] text-(--body) font-semibold">Default home</span> : null}
                </div>
                <h2>{home.name}</h2>
                <p className="homes-page__location m-0 text-(--text)">
                  {home.address || 'Quezon City'} · {home.occupants} occupants · {home.size?.value || 85} m²
                </p>
                <div className="homes-page__divider h-px m-[32px_0] [background:var(--border)]" />
                <div className="homes-page__metrics grid grid-cols-[1fr_1fr] gap-8 [&_div]:grid [&_div]:gap-2 [&_strong]:text-(--body) [&_span]:text-(--text) max-[600px]:grid-cols-[minmax(0,1fr)]">
                  {home.electricityEnabled ? (
                    <div><strong className="text-2xl">150 kWh</strong><span>Est. electricity / month</span></div>
                  ) : null}
                  {home.waterEnabled ? (
                    <div><strong className="text-2xl">500 liters</strong><span>Est. water / day</span></div>
                  ) : null}
                </div>
                <div className="homes-page__card-actions flex items-center justify-between mt-auto [&_.app-button]:min-h-14.5">
                  <AppButton onClick={() => openHome(home.id)}>Open home</AppButton>
                  <button
                    type="button"
                    className="homes-page__settings w-12 h-12 grid place-items-center [border:0] [background:transparent] text-(--body) cursor-pointer"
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
