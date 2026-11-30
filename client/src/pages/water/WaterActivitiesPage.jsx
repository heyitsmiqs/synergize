import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Droplets, Pencil, Plus, Trash2 } from 'lucide-react'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
import { useApp } from '../../context/AppContext'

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
  const { homes } = useApp()
  const home = homes.find((item) => item.id === homeId)
  const [activities, setActivities] = useState(catalog)
  const [modal, setModal] = useState(false)
  const [custom, setCustom] = useState(false)
  const [query, setQuery] = useState('')
  const [form, setForm] = useState({
    name: 'Showers', liters: 40, uses: 1, days: 7, type: 'Shower', fixture: 'Standard shower', person: true,
  })

  const submit = (event) => {
    event.preventDefault()
    setActivities((current) => [
      ...current,
      { name: form.name, liters: Number(form.liters), uses: Number(form.uses), days: Number(form.days), person: form.person, type: form.type },
    ])
    setModal(false)
  }

  const filtered = catalog.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()))

  return (
    <AppShell homeId={homeId} homeName={home?.name} collapsed>
      <main className="utility-page water-activities-page max-[900px]:px-[16px] min-h-[calc(100vh-84px)] relative p-[24px_32px_48px] max-[900px]:p-[20px] max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:overflow-x-clip max-[600px]:p-[16px_0]">
        <header className="utility-page__heading grid gap-[6px] [&_p]:m-0 [&_p]:text-(--text) [&_p]:font-semibold [&_p]:uppercase [&_p]:tracking-[0.04em] [&_h1]:m-[12px_0_0] [&_h1]:text-(--body) [&_h1]:leading-[1.1] [&_h1]:tracking-[-2.4px] [&_span]:text-(--text) max-[600px]:min-w-0 max-[600px]:[&_p]:wrap-anywhere max-[600px]:[&_span]:wrap-anywhere">
          <p>Homes &gt; {home?.name || 'Family House'} &gt; Water</p>
          <h1>Water activities</h1>
          <span>Keep your water estimate in sync with your family&apos;s everyday habits.</span>
        </header>
        <nav className="utility-tabs max-[900px]:overflow-x-auto h-[58px] flex items-end gap-[32px] [border-bottom:1px_solid_#edf0f1] mb-[24px] [&_a]:h-[58px] [&_a]:flex [&_a]:items-center [&_a]:[border-bottom:3px_solid_transparent] [&_a]:text-(--text) [&_a]:font-medium [&_a.active]:border-b-(--primary) [&_a.active]:text-(--primary) [&_a.active]:font-semibold max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:max-w-full max-[600px]:gap-[20px] max-[600px]:overflow-x-auto max-[600px]:[&_a]:flex-[0_0_auto]">
          <Link to={`/app/h/${homeId}/water`}>Overview</Link>
          <Link className="active" to={`/app/h/${homeId}/water/activities`}>Activities</Link>
          <Link to={`/app/h/${homeId}/water/tips`}>Recommendations</Link>
        </nav>
        <button className="utility-add-button max-[900px]:static max-[900px]:m-[16px_0] h-[54px] absolute z-2 right-[32px] top-[150px] [border:0] rounded-[16px] [background:var(--primary)] p-[0_24px] text-[white] font-semibold cursor-pointer" type="button" onClick={() => { setCustom(false); setModal(true) }}>+ Add activity</button>

        <AppCard className="activity-table-card max-[900px]:overflow-x-auto mt-[16px] overflow-hidden rounded-[24px]">
          <div className="activity-table min-w-[1080px]">
            <div className="activity-table__header grid grid-cols-[1.8fr_repeat(5,1fr)_90px] items-center gap-[12px] min-h-[44px] p-[0_24px] [border-bottom:1px_solid_#edf0f1] text-(--text) uppercase">
              <span>Activity</span><span>Liters / use</span><span>Uses / day</span><span>Days / week</span><span>Per person</span><span>L / day</span><span />
            </div>
            {activities.map((activity, index) => {
              const litresPerDay = activity.liters * activity.uses * activity.days / 7 * (activity.person ? home?.occupants || 4 : 1)
              return (
                <div className="activity-table__row grid grid-cols-[1.8fr_repeat(5,1fr)_90px] items-center gap-[12px] min-h-[72px] p-[0_24px] [border-bottom:1px_solid_#edf0f1] [&_>_div:first-child]:grid [&_>_div:first-child]:gap-[2px] [&_strong]:text-(--body) [&_small]:text-(--text) [&_small]:capitalize" key={`${activity.name}-${index}`}>
                  <div><strong>{activity.name}</strong><small>{activity.type}</small></div>
                  <span>{activity.liters}</span><span>{activity.uses}</span><span>{activity.days}</span>
                  <span>{activity.person ? 'Yes' : 'No'}</span><strong>{litresPerDay}</strong>
                  <div className="activity-table__actions [&_button]:w-[36px] [&_button]:h-[36px] [&_button]:grid [&_button]:place-items-center [&_button]:[border:0] [&_button]:rounded-[8px] [&_button]:[background:transparent] [&_button]:text-(--primary) [&_button]:cursor-pointer flex justify-end">
                    <button type="button" aria-label={`Edit ${activity.name}`}><Pencil size={18} /></button>
                    <button type="button" aria-label={`Remove ${activity.name}`} onClick={() => setActivities((current) => current.filter((_, itemIndex) => itemIndex !== index))}><Trash2 size={18} /></button>
                  </div>
                </div>
              )
            })}
          </div>
        </AppCard>

        {modal ? (
          <div className="utility-modal-backdrop fixed z-20 inset-0 grid place-items-center [background:rgba(32,51,66,0.28)] [backdrop-filter:blur(2px)] p-[24px]" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setModal(false)}>
            <section className="utility-modal water-modal max-[900px]:[&_form]:grid-cols-[1fr] max-[900px]:[&_form_>_footer]:col-1 w-[min(1180px,calc(100vw-48px))] max-h-[calc(100vh-48px)] overflow-y-auto rounded-[28px] [background:white] [box-shadow:0_20px_60px_rgba(32,51,66,0.18)] [&_header]:h-[88px] [&_header]:flex [&_header]:items-center [&_header]:justify-between [&_header]:[border-bottom:1px_solid_#edf0f1] [&_header]:p-[0_32px] [&_header_h1]:m-0 [&_header_h1]:text-(--body) [&_header_h1]:tracking-[-1.6px] [&_header_button]:w-[40px] [&_header_button]:h-[40px] [&_header_button]:[border:0] [&_header_button]:rounded-[10px] [&_header_button]:[background:#edf0f1] [&_header_button]:text-(--body) [&_header_button]:cursor-pointer [&_form]:grid [&_form]:grid-cols-[1.15fr_0.85fr] [&_form]:grid-rows-[1fr_auto] [&_form]:min-h-[540px] [&_form_>_footer]:col-[1/3] [&_form_>_footer]:h-[88px] [&_form_>_footer]:flex [&_form_>_footer]:items-center [&_form_>_footer]:justify-end [&_form_>_footer]:gap-[16px] [&_form_>_footer]:[border-top:1px_solid_#edf0f1] [&_form_>_footer]:p-[0_32px] max-[900px]:w-[calc(100vw-24px)] [&_.utility-modal__catalog]:grid [&_.utility-modal__catalog]:[align-content:start] [&_.catalog-choice-grid_button]:min-h-[130px]" role="dialog" aria-modal="true" aria-label="Add a water activity">
              <header><h1>{custom ? 'Add a custom water activity' : 'Add a water activity'}</h1><button type="button" onClick={() => setModal(false)}>×</button></header>
              <form onSubmit={submit}>
                <div className="utility-modal__catalog max-[900px]:[border-right:0] [border-right:1px_solid_#edf0f1] p-[24px_32px]">
                  <input className="catalog-search-input w-full h-[54px] block [border:1px_solid_var(--border)] rounded-[12px] [background:white] p-[0_16px] text-(--body) font-[Inter,sans-serif] font-medium" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search water activities..." />
                  <div className="catalog-choice-grid max-[900px]:grid-cols-2 max-[600px]:grid-cols-[1fr] grid grid-cols-3 gap-[16px] mt-[24px] [&_button]:min-h-[150px] [&_button]:flex [&_button]:flex-col [&_button]:items-start [&_button]:justify-between [&_button]:[border:1px_solid_var(--border)] [&_button]:rounded-[16px] [&_button]:[background:white] [&_button]:p-[24px] [&_button]:text-(--body) [&_button]:font-semibold [&_button]:cursor-pointer [&_button.active]:[border:2px_solid_var(--primary)] [&_button.active]:[background:#edf7f9]">
                    {(query ? filtered : catalog).map((item, index) => (
                      <button type="button" key={`${item.name}-${index}`} className={form.name === item.name ? 'active' : ''} onClick={() => setForm((current) => ({ ...current, name: item.name, liters: item.liters, uses: item.uses, days: item.days, person: item.person }))}>
                        <Droplets size={28} /><span>{item.name}</span>
                      </button>
                    ))}
                  </div>
                  <button type="button" className="custom-entry-button w-full min-h-[74px] flex items-center gap-[12px] mt-[16px] [border:1.5px_dashed_#aebdc2] rounded-[16px] [background:white] p-[16px] text-(--body) text-left cursor-pointer [&_span]:grid [&_span]:gap-[4px] [&_small]:text-(--text)" onClick={() => setCustom(true)}>
                    <Plus size={20} /><span><strong>{custom ? 'Creating a custom activity' : 'Create a custom activity'}</strong><small>Custom entry selected and saved to this home</small></span>
                  </button>
                </div>
                <div className="utility-modal__form grid [align-content:start] gap-[16px] p-[24px_32px]">
                  <FormField id="activity-modal-name" label="Activity name *" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
                  {custom ? (
                    <div className="modal-field-row max-[600px]:grid-cols-[1fr] grid grid-cols-[1fr_1fr] gap-[16px]">
                      <label className="modal-select grid gap-[8px] text-(--text) font-medium [&_select]:h-[58px] [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-[12px] [&_select]:[background:white] [&_select]:p-[0_12px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium"><span>Activity type</span><select value={form.type} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}><option>Other</option><option>Shower</option><option>Kitchen</option><option>Garden</option></select></label>
                      <label className="modal-select grid gap-[8px] text-(--text) font-medium [&_select]:h-[58px] [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-[12px] [&_select]:[background:white] [&_select]:p-[0_12px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium"><span>Fixture / equipment</span><select value={form.fixture} onChange={(event) => setForm((current) => ({ ...current, fixture: event.target.value }))}><option>Bucket</option><option>Standard shower</option><option>Washing machine</option></select></label>
                    </div>
                  ) : null}
                  <div className="modal-field-row max-[600px]:grid-cols-[1fr] grid grid-cols-[1fr_1fr] gap-[16px]">
                    <FormField id="activity-modal-liters" label="Liters / use *" type="number" value={form.liters} onChange={(event) => setForm((current) => ({ ...current, liters: event.target.value }))} />
                    <FormField id="activity-modal-uses" label="Uses / day" type="number" value={form.uses} onChange={(event) => setForm((current) => ({ ...current, uses: event.target.value }))} />
                  </div>
                  <div className="modal-field-row max-[600px]:grid-cols-[1fr] grid grid-cols-[1fr_1fr] gap-[16px]">
                    <FormField id="activity-modal-days" label="Days / week" type="number" value={form.days} onChange={(event) => setForm((current) => ({ ...current, days: event.target.value }))} />
                    <label className="modal-select grid gap-[8px] text-(--text) font-medium [&_select]:h-[58px] [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-[12px] [&_select]:[background:white] [&_select]:p-[0_12px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium"><span>Fixture type</span><select value={form.fixture} onChange={(event) => setForm((current) => ({ ...current, fixture: event.target.value }))}><option>Standard shower</option><option>Low-flow shower</option></select></label>
                  </div>
                  <label className="modal-checkbox flex items-center gap-4 [&_input]:accent-(--primary) [&_span]:grid [&_span]:text-(--body) [&_small]:text-(--text)"><input type="checkbox" checked={form.person} onChange={(event) => setForm((current) => ({ ...current, person: event.target.checked }))} /><span><strong>Apply per person</strong><small>Multiplied by 4 occupants in Family House.</small></span></label>
                </div>
                <footer>
                  <button type="button" className="utility-modal__cancel h-[54px] [border:1px_solid_var(--border)] rounded-[14px] [background:white] p-[0_24px] text-(--body) font-semibold cursor-pointer" onClick={() => setModal(false)}>Cancel</button>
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
