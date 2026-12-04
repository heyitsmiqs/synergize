import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Droplets, Pencil, Plus, Trash2 } from 'lucide-react'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
import PageHeader from '../../components/PageHeader'
import EmptyState from '../../components/EmptyState'
import { useApp } from '../../context/AppContext'
import { api, apiErrorMessage } from '../../api/axios'
import { useApiResource } from '../../api/hooks'

const catalog = [
  { name: 'Showers', liters: 40, uses: 1, days: 7, person: true, type: 'Shower' },
  { name: 'Toilet flushing', liters: 6, uses: 5, days: 7, person: true, type: 'Toilet' },
  { name: 'Dishwashing', liters: 40, uses: 2, days: 7, person: false, type: 'Kitchen' },
  { name: 'Laundry', liters: 70, uses: 1, days: 7, person: false, type: 'Laundry' },
  { name: 'Cooking & drinking', liters: 20, uses: 1, days: 7, person: false, type: 'Kitchen' },
  { name: 'Garden watering', liters: 50, uses: 1, days: 7, person: false, type: 'Garden' },
]

export default function WaterActivitiesPage() {
  const { homeId } = useParams()
  const { homes, notify, runWithLoading } = useApp()
  const home = homes.find((item) => item.id === homeId)
  const { data: activities, setData: setActivities, loading: activitiesLoading, error: activityError, reload } = useApiResource(`/homes/${homeId}/water-activities`, 'activities')
  const [modal, setModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [custom, setCustom] = useState(false)
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: 'Showers', liters: 40, uses: 1, days: 7, type: 'Shower', fixture: 'Standard shower', person: true,
  })

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    const type = ({ Shower: 'shower', Toilet: 'toilet', Kitchen: 'dishwashing', Laundry: 'laundry', Garden: 'garden' })[form.type] || 'other'
    const payload = {
      name: form.name,
      type,
      litersPerUse: Number(form.liters),
      usesPerDay: Number(form.uses),
      daysPerWeek: Number(form.days),
      perPerson: form.person,
      settings: { fixture: form.fixture },
    }
    try {
      await runWithLoading(async () => {
        if (editingId) {
          const { data } = await api.patch(`/homes/${homeId}/water-activities/${editingId}`, payload)
          setActivities((current) => current.map((item) => item.id === editingId ? data.activity : item))
        } else {
          await api.post(`/homes/${homeId}/water-activities`, payload)
          await reload()
        }
      })
      notify(editingId ? 'Water activity updated.' : 'Water activity added.')
      setModal(false)
      setEditingId(null)
    } catch (requestError) { setError(apiErrorMessage(requestError)) }
  }

  const filtered = catalog.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()))

  return (
    <AppShell homeId={homeId} homeName={home?.name} collapsed>
      <main className="mx-auto w-full max-w-342.5 min-h-[calc(100vh-84px)] relative pb-12 max-[600px]:min-w-0 max-[600px]:overflow-x-clip">
        <PageHeader
          breadcrumb={`Homes > ${home?.name || 'Family House'} > Water`}
          title="Water activities"
          description="Keep your water estimate in sync with your family's everyday habits."
          action={<AppButton onClick={() => { setCustom(false); setEditingId(null); setForm({ name: 'Showers', liters: 40, uses: 1, days: 7, type: 'Shower', fixture: 'Standard shower', person: true }); setModal(true) }}>+ Add activity</AppButton>}
        />
        <nav className="max-[900px]:overflow-x-auto h-14.5 flex items-end gap-8 [border-bottom:1px_solid_var(--border)] mb-6 [&_a]:h-14.5 [&_a]:flex [&_a]:items-center [&_a]:[border-bottom:3px_solid_transparent] [&_a]:text-(--text) [&_a]:font-medium [&_a.active]:border-b-(--primary) [&_a.active]:text-(--primary) [&_a.active]:font-semibold max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:max-w-full max-[600px]:gap-5 max-[600px]:overflow-x-auto max-[600px]:[&_a]:flex-[0_0_auto]">
          <Link to={`/app/h/${homeId}/water`}>Overview</Link>
          <Link className="active" to={`/app/h/${homeId}/water/activities`}>Activities</Link>
          <Link to={`/app/h/${homeId}/water/tips`}>Recommendations</Link>
        </nav>
        {!activitiesLoading && !activityError && activities.length === 0 ?
          <EmptyState icon={Droplets} title="No water activities yet" description="Add common activities like showers or laundry to estimate your home's water use." actionLabel="Add a water activity" onAction={() => { setCustom(false); setEditingId(null); setModal(true) }} /> :
          <AppCard className="max-[900px]:overflow-x-auto mt-4 overflow-hidden rounded-3xl">
            {activities.length > 0 ? <div className="min-w-270">
              <div className="grid grid-cols-[1.8fr_repeat(5,1fr)_90px] items-center gap-3 min-h-11 p-[0_24px] [border-bottom:1px_solid_var(--border)] text-(--text) uppercase">
                <span>Activity</span><span>Liters / use</span><span>Uses / day</span><span>Days / week</span><span>Per person</span><span>L / day</span><span />
              </div>
              {activities.map((activity) => {
                const litresPerDay = activity.litersPerUse * activity.usesPerDay * activity.daysPerWeek / 7 * (activity.perPerson ? home?.occupants || 1 : 1)
                return (
                  <div className="grid grid-cols-[1.8fr_repeat(5,1fr)_90px] items-center gap-3 min-h-18 p-[0_24px] [border-bottom:1px_solid_var(--border)] [&_>_div:first-child]:grid [&_>_div:first-child]:gap-0.5 [&_strong]:text-(--body) [&_small]:text-(--text) [&_small]:capitalize" key={activity.id}>
                    <div><strong>{activity.name}</strong><small>{activity.type}</small></div>
                    <span>{activity.litersPerUse}</span><span>{activity.usesPerDay}</span><span>{activity.daysPerWeek}</span>
                    <span>{activity.perPerson ? 'Yes' : 'No'}</span><strong>{litresPerDay.toFixed(0)}</strong>
                    <div className="[&_button]:w-9 [&_button]:h-9 [&_button]:grid [&_button]:place-items-center [&_button]:[border:0] [&_button]:rounded-lg [&_button]:[background:transparent] [&_button]:text-(--primary) [&_button]:cursor-pointer flex justify-end">
                      <button type="button" aria-label={`Edit ${activity.name}`} onClick={() => { setEditingId(activity.id); setCustom(activity.type === 'other'); setForm({ name: activity.name, liters: activity.litersPerUse, uses: activity.usesPerDay, days: activity.daysPerWeek, type: ({ shower: 'Shower', toilet: 'Toilet', laundry: 'Laundry', dishwashing: 'Kitchen', cooking_drinking: 'Kitchen', garden: 'Garden' })[activity.type] || 'Other', fixture: activity.settings?.fixture || 'Standard shower', person: activity.perPerson }); setModal(true) }}><Pencil size={18} /></button>
                      <button type="button" aria-label={`Remove ${activity.name}`} onClick={async () => { try { await runWithLoading(() => api.delete(`/homes/${homeId}/water-activities/${activity.id}`)); setActivities((current) => current.filter((item) => item.id !== activity.id)); notify('Water activity removed.') } catch (requestError) { setError(apiErrorMessage(requestError)) } }}><Trash2 size={18} /></button>
                    </div>
                  </div>
                )
              })}
            </div> : null}
          </AppCard>
        }
        {activityError || error ? <p className="m-0 text-sm text-red-700" role="alert">{error || activityError}</p> : null}

        {modal ? (
          <div className="mobile-sheet-backdrop fixed z-100 inset-0 grid place-items-center [background:rgba(32,51,66,0.28)] [backdrop-filter:blur(2px)] p-6" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setModal(false)}>
            <section className="utility-action-sheet rounded-4xl max-[900px]:[&_form]:grid-cols-[1fr] max-[900px]:[&_form_>_footer]:col-1 w-[min(1180px,calc(100vw-48px))] max-h-[calc(100vh-48px)] overflow-y-auto rounded-7 [background:white] [box-shadow:0_20px_60px_rgba(32,51,66,0.18)] [&_header]:h-22 [&_header]:flex [&_header]:items-center [&_header]:justify-between [&_header]:[border-bottom:1px_solid_var(--border)] [&_header]:p-[0_32px] [&_header_h1]:m-0 [&_header_h1]:text-(--body) [&_header_h1]:tracking-[-1.6px] [&_header_button]:w-10 [&_header_button]:h-10 [&_header_button]:[border:0] [&_header_button]:rounded-2.5 [&_header_button]:[background:#edf0f1] [&_header_button]:text-(--body) [&_header_button]:cursor-pointer [&_form]:grid [&_form]:grid-cols-[1.15fr_0.85fr] [&_form]:grid-rows-[1fr_auto] [&_form]:min-h-135 [&_form_>_footer]:col-[1/3] [&_form_>_footer]:h-22 [&_form_>_footer]:flex [&_form_>_footer]:items-center [&_form_>_footer]:justify-end [&_form_>_footer]:gap-4 [&_form_>_footer]:[border-top:1px_solid_var(--border)] [&_form_>_footer]:p-[0_32px] max-[900px]:w-[calc(100vw-24px)] [&_.utility-modal__catalog]:grid [&_.utility-modal__catalog]:[align-content:start] [&_.catalog-choice-grid_button]:min-h-32.5" role="dialog" aria-modal="true" aria-label="Add a water activity">
              <header><h2>{custom ? 'Add a custom water activity' : 'Add a water activity'}</h2><AppButton variant="secondary" onClick={() => setModal(false)}>×</AppButton></header>
              <form onSubmit={submit}>
                <div className="utility-modal__catalog max-[900px]:[border-right:0] [border-right:1px_solid_#edf0f1] p-[24px_32px]">
                  <input className="w-full h-13.5 block [border:1px_solid_var(--border)] rounded-xl [background:white] p-[0_16px] text-(--body) font-[Inter,sans-serif] font-medium" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search water activities..." />
                  <div className="utility-modal__catalog-list max-[900px]:grid-cols-2 max-[600px]:grid-cols-[1fr] grid grid-cols-3 gap-4 mt-6 [&_button]:min-h-37.5 [&_button]:flex [&_button]:flex-col [&_button]:items-start [&_button]:justify-between [&_button]:[border:1px_solid_var(--border)] [&_button]:rounded-2xl [&_button]:p-6 [&_button]:text-(--body) [&_button]:font-semibold [&_button]:cursor-pointer [&_button.active]:[border:2px_solid_var(--primary)] [&_button.active]:[background:#edf7f9] [&_span]:text-left">
                    {(query ? filtered : catalog).map((item, index) => (
                      <button type="button" key={`${item.name}-${index}`} className={form.name === item.name ? 'active' : ''} onClick={() => setForm((current) => ({ ...current, name: item.name, liters: item.liters, uses: item.uses, days: item.days, person: item.person, type: item.type }))}>
                        <Droplets size={28} /><span>{item.name}</span>
                      </button>
                    ))}
                  </div>
                  <button type="button" className="w-full min-h-18.5 flex items-center gap-3 mt-4 [border:1.5px_dashed_#aebdc2] rounded-2xl [background:white] p-4 text-(--body) text-left cursor-pointer [&_span]:grid [&_span]:gap-1 [&_small]:text-(--text)" onClick={() => setCustom(true)}>
                    <Plus size={20} /><span><strong>{custom ? 'Creating a custom activity' : 'Create a custom activity'}</strong><small>Custom entry selected and saved to this home</small></span>
                  </button>
                </div>
                <div className="grid [align-content:start] gap-4 p-[24px_32px]">
                  <FormField id="activity-modal-name" label="Activity name *" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
                  {custom ? (
                    <div className="max-[600px]:grid-cols-[1fr] grid grid-cols-[1fr_1fr] gap-4">
                      <label className="grid gap-2 text-(--text) font-medium [&_select]:h-14.5 [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-xl [&_select]:bg-white [&_select]:p-[0_12px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium"><span>Activity type</span><select value={form.type} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}><option>Other</option><option>Shower</option><option>Kitchen</option><option>Garden</option></select></label>
                      <label className="grid gap-2 text-(--text) font-medium [&_select]:h-14.5 [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-xl [&_select]:bg-white [&_select]:p-[0_12px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium"><span>Fixture / equipment</span><select value={form.fixture} onChange={(event) => setForm((current) => ({ ...current, fixture: event.target.value }))}><option>Bucket</option><option>Standard shower</option><option>Washing machine</option></select></label>
                    </div>
                  ) : null}
                  <div className="max-[600px]:grid-cols-[1fr] grid grid-cols-[1fr_1fr] gap-4">
                    <FormField id="activity-modal-liters" label="Liters / use *" type="number" value={form.liters} onChange={(event) => setForm((current) => ({ ...current, liters: event.target.value }))} />
                    <FormField id="activity-modal-uses" label="Uses / day" type="number" value={form.uses} onChange={(event) => setForm((current) => ({ ...current, uses: event.target.value }))} />
                  </div>
                  <div className="max-[600px]:grid-cols-[1fr] grid grid-cols-[1fr_1fr] gap-4">
                    <FormField id="activity-modal-days" label="Days / week" type="number" value={form.days} onChange={(event) => setForm((current) => ({ ...current, days: event.target.value }))} />
                    <label className="grid gap-2 text-(--text) font-medium [&_select]:h-14.5 [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-xl [&_select]:bg-white [&_select]:p-[0_12px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium"><span>Fixture type</span><select value={form.fixture} onChange={(event) => setForm((current) => ({ ...current, fixture: event.target.value }))}><option>Standard shower</option><option>Low-flow shower</option></select></label>
                  </div>
                  <label className="flex items-center gap-4 [&_input]:accent-(--primary) [&_span]:grid [&_span]:text-(--body) [&_small]:text-(--text)"><input type="checkbox" checked={form.person} onChange={(event) => setForm((current) => ({ ...current, person: event.target.checked }))} /><span><strong>Apply per person</strong><small>Multiplied by 4 occupants in Family House.</small></span></label>
                </div>
                <footer>
                  <AppButton variant="secondary" onClick={() => setModal(false)}>Cancel</AppButton>
                  <AppButton type="submit">{custom ? 'Add custom activity' : 'Add activity'}</AppButton>
                </footer>
              </form>
            </section>
          </div>
        ) : null}
      </main>
    </AppShell>
  )
}
