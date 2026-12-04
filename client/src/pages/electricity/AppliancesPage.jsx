import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Pencil, Plus, Trash2, Wind, Refrigerator, Fan, Tv, Laptop, Lightbulb } from 'lucide-react'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
import PageHeader from '../../components/PageHeader'
import EmptyState from '../../components/EmptyState'
import { useApp } from '../../context/AppContext'
import { api, apiErrorMessage } from '../../api/axios'
import { useApiResource } from '../../api/hooks'

const iconByName = { 'Air conditioner': Wind, Refrigerator, 'Electric fan': Fan, Television: Tv, Laptop, 'LED lights': Lightbulb }
const monthlyKwh = (item) => item.quantity * item.ratedWatts / 1000 * item.hoursPerDay * item.daysPerWeek / 7 * item.dutyCycle * (365 / 12)

export default function AppliancesPage() {
  const { homeId } = useParams()
  const { homes, notify, runWithLoading } = useApp()
  const home = homes.find((item) => item.id === homeId)
  const { data: appliances, setData: setAppliances, loading: appliancesLoading, error: applianceError, reload: reloadAppliances } = useApiResource(`/homes/${homeId}/appliances`, 'appliances')
  const { data: catalog } = useApiResource('/catalog/appliances', 'catalog')
  const [modal, setModal] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [query, setQuery] = useState('')
  const [custom, setCustom] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: 'Air conditioner', category: 'cooling', qty: 1, watts: 750, hours: 4, days: 7, duty: 0.7, preference: 'Evening', catalogId: '',
  })

  const openModal = (customEntry = false) => {
    setCustom(customEntry)
    setEditingId(null)
    setForm({ name: '', category: 'other', qty: 1, watts: 100, hours: 1, days: 7, duty: 1, preference: 'Evening', catalogId: '' })
    setModal(true)
  }

  const submitModal = async (event) => {
    event.preventDefault()
    setError('')
    const payload = {
      catalogId: custom ? null : form.catalogId || null,
      name: form.name,
      category: form.category,
      quantity: Number(form.qty),
      ratedWatts: Number(form.watts),
      hoursPerDay: Number(form.hours),
      daysPerWeek: Number(form.days),
      dutyCycle: Number(form.duty),
      preferences: { usageTime: form.preference },
    }
    try {
      await runWithLoading(async () => {
        if (editingId) {
          const { data } = await api.patch(`/homes/${homeId}/appliances/${editingId}`, payload)
          setAppliances((current) => current.map((item) => item.id === editingId ? data.appliance : item))
        } else {
          await api.post(`/homes/${homeId}/appliances`, payload)
          await reloadAppliances()
        }
      })
      notify(editingId ? 'Appliance updated.' : 'Appliance added.')
      setModal(null)
      setEditingId(null)
    } catch (requestError) { setError(apiErrorMessage(requestError)) }
  }

  const filteredCatalog = catalog.filter((item) =>
    item.name.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <AppShell homeId={homeId} homeName={home?.name} collapsed>
      <main className="mx-auto w-full max-w-342.5 min-h-[calc(100vh-84px)] relative pb-12 max-[600px]:min-w-0 max-[600px]:overflow-x-clip">
        <PageHeader
          breadcrumb={`Homes > ${home?.name || 'Family House'} > Electricity`}
          title="Appliances"
          description="Fine-tune your appliances and habits for more useful estimates."
          action={<AppButton onClick={() => openModal(false)}>+ Add appliance</AppButton>}
        />
        <nav className="max-[900px]:overflow-x-auto h-14.5 flex items-end gap-8 [border-bottom:1px_solid_var(--border)] mb-6 [&_a]:h-14.5 [&_a]:flex [&_a]:items-center [&_a]:[border-bottom:3px_solid_transparent] [&_a]:text-(--text) [&_a]:font-medium [&_a.active]:border-b-(--primary) [&_a.active]:text-(--primary) [&_a.active]:font-semibold max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:max-w-full max-[600px]:gap-5 max-[600px]:overflow-x-auto max-[600px]:[&_a]:flex-[0_0_auto]">
          <Link to={`/app/h/${homeId}/electricity`}>Overview</Link>
          <Link className="active" to={`/app/h/${homeId}/electricity/appliances`}>Appliances</Link>
          <Link to={`/app/h/${homeId}/electricity/tips`}>Recommendations</Link>
        </nav>
        <div className="max-[600px]:grid-cols-[1fr] grid grid-cols-3 gap-6 mt-4 max-[900px]:grid-cols-2">
          {!appliancesLoading && !applianceError && appliances.length === 0 ? <div className="col-span-full"><EmptyState icon={Wind} title="No appliances yet" description="Add the appliances you use at home to start estimating your electricity consumption." actionLabel="Add an appliance" onAction={() => openModal(false)} /></div> : null}
          {appliances.map((item) => {
            const { id, name, quantity: qty, ratedWatts: watts, hoursPerDay: hours, daysPerWeek: days } = item
            const Icon = iconByName[name] || Fan
            const monthly = monthlyKwh(item)
            return (
            <AppCard className="min-h-96.25 rounded-4xl overflow-hidden [&_h2]:text-(--body) [&_h2]:mt-6 [&_h2]:mb-6 [&_dl]:grid [&_dl]:grid-cols-[repeat(4,1fr)] [&_dl]:gap-2 [&_dl_div]:grid [&_dl_div]:gap-1 [&_dt]:text-(--text) [&_dt]:uppercase [&_dd]:m-0 [&_dd]:text-(--body) [&_dd]:font-semibold" key={id}>
              <div className="h-45 w-full rounded-xl grid place-items-center [background:linear-gradient(135deg,#edf0f1_0%,#e1edf0_100%)] text-(--body)"><Icon size={58} strokeWidth={1.3} /></div>
              <h2>{name}</h2>
              <dl>
                <div><dt>Qty</dt><dd>{qty}</dd></div>
                <div><dt>Watts</dt><dd>{watts} W</dd></div>
                <div><dt>Hours/day</dt><dd>{hours} h</dd></div>
                <div><dt>Days/week</dt><dd>{days}</dd></div>
              </dl>
              <div className="flex items-center justify-between m-[1em_0] [border-top:1px_solid_var(--border)] pt-4 [&_strong]:text-(--body) [&_small]:text-(--text) [&_small]:font-medium [&_div]:flex [&_div]:gap-1 [&_button]:w-9 [&_button]:h-9 [&_button]:grid [&_button]:place-items-center [&_button]:[border:0] [&_button]:rounded-lg [&_button]:[background:transparent] [&_button]:text-(--primary) [&_button]:cursor-pointer">
                <strong>{monthly.toFixed(2)} kWh <small>/ month</small></strong>
                <div>
                  <button type="button" aria-label={`Edit ${name}`} onClick={() => { setEditingId(id); setCustom(!item.catalogId); setForm({ name, category: item.category, qty, watts, hours, days, duty: item.dutyCycle, catalogId: item.catalogId || '', preference: item.preferences?.usageTime || 'Evening' }); setModal(true) }}><Pencil size={18} /></button>
                  <button type="button" aria-label={`Remove ${name}`} onClick={async () => { try { await runWithLoading(() => api.delete(`/homes/${homeId}/appliances/${id}`)); setAppliances((current) => current.filter((entry) => entry.id !== id)); notify('Appliance removed.') } catch (requestError) { setError(apiErrorMessage(requestError)) } }}><Trash2 size={18} /></button>
                </div>
              </div>
            </AppCard>
            )
          })}
        </div>
        {applianceError || error ? <p className="m-0 text-sm text-red-700" role="alert">{error || applianceError}</p> : null}

        {modal ? (
          <div className="mobile-sheet-backdrop fixed z-100 inset-0 grid place-items-center [background:rgba(32,51,66,0.28)] [backdrop-filter:blur(2px)] p-6" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setModal(null)}>
            <section className="utility-action-sheet rounded-4xl max-[900px]:[&_form]:grid-cols-[1fr] max-[900px]:[&_form_>_footer]:col-1 w-[min(1180px,calc(100vw-48px))] max-h-[calc(100vh-48px)] overflow-y-auto rounded-7 [background:white] [box-shadow:0_20px_60px_rgba(32,51,66,0.18)] [&_header]:h-22 [&_header]:flex [&_header]:items-center [&_header]:justify-between [&_header]:[border-bottom:1px_solid_var(--border)] [&_header]:p-[0_32px] [&_header_h1]:m-0 [&_header_h1]:text-(--body) [&_header_h1]:tracking-[-1.6px] [&_header_button]:w-10 [&_header_button]:h-10 [&_header_button]:[border:0] [&_header_button]:rounded-2.5 [&_header_button]:[background:#edf0f1] [&_header_button]:text-(--body) [&_header_button]:cursor-pointer [&_form]:grid [&_form]:grid-cols-[1.15fr_0.85fr] [&_form]:grid-rows-[1fr_auto] [&_form]:min-h-135 [&_form_>_footer]:col-[1/3] [&_form_>_footer]:h-22 [&_form_>_footer]:flex [&_form_>_footer]:items-center [&_form_>_footer]:justify-end [&_form_>_footer]:gap-4 [&_form_>_footer]:[border-top:1px_solid_var(--border)] [&_form_>_footer]:p-[0_32px] max-[900px]:w-[calc(100vw-24px)]" role="dialog" aria-modal="true" aria-label={custom ? 'Add custom appliance' : 'Add appliance'}>
              <header>
                <h2>{custom ? 'Add a custom appliance' : 'Add an appliance'}</h2>
                <AppButton onClick={() => setModal(null)}>×</AppButton>
              </header>
              <form onSubmit={submitModal}>
                <div className="utility-modal__catalog max-[900px]:[border-right:0] [border-right:1px_solid_var(--border)] p-[24px_32px]">
                  <label className="w-full h-13.5 block [border:1px_solid_var(--border)] rounded-xl [background:white] p-[0_16px] text-(--body) font-[Inter,sans-serif] font-medium [&_input]:w-full [&_input]:h-full [&_input]:[border:0] [&_input]:[outline:0] [&_input]:[background:transparent] [&_input]:font-[inherit] [&_input]:[font-weight:inherit] [&_input]:[font-style:inherit] [&_input]:leading-[inherit]">
                    <span className="sr-only absolute w-px h-px overflow-hidden [clip:rect(0_0_0_0)]">Search appliances</span>
                    <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search appliances..." />
                  </label>
                  <div className="utility-modal__catalog-list max-[900px]:grid-cols-2 max-[600px]:grid-cols-[1fr] grid grid-cols-3 gap-4 mt-6 [&_button]:min-h-37.5 [&_button]:flex [&_button]:flex-col [&_button]:items-start [&_button]:justify-between [&_button]:[border:1px_solid_var(--border)] [&_button]:rounded-2xl [&_button]:p-6 [&_button]:text-(--body) [&_button]:font-semibold [&_button]:cursor-pointer [&_button.active]:[border:2px_solid_var(--primary)] [&_button.active]:[background:#edf7f9] [&_span]:text-left">
                    {(query ? filteredCatalog : catalog).map((item) => {
                      const Icon = iconByName[item.name] || Fan
                      return (
                      <button
                        type="button" key={item.id}
                        className={form.name === item.name ? 'active' : ''}
                        onClick={() => { setCustom(false); setForm((current) => ({ ...current, catalogId: item.id, name: item.name, category: item.category, watts: item.defaultWatts, hours: item.defaultHoursPerDay, days: item.defaultDaysPerWeek, duty: item.defaultDutyCycle })) }}
                      >
                        <Icon size={28} /><span>{item.name}</span>
                      </button>
                    )})}
                  </div>
                  <button type="button" className="w-full min-h-18.5 flex items-center gap-3 mt-4 [border:1.5px_dashed_#aebdc2] rounded-2xl [background:white] p-4 text-(--body) text-left cursor-pointer [&_span]:grid [&_span]:gap-1 [&_small]:text-(--text)" onClick={() => setCustom(true)}>
                    <Plus size={20} />
                    <span><strong>{custom ? 'Creating a custom appliance' : 'Create a custom appliance'}</strong><small>Custom entry selected and saved to this home</small></span>
                  </button>
                </div>
                <div className="grid [align-content:start] gap-4 p-[24px_32px]">
                  <FormField id="appliance-modal-name" label={custom ? 'Appliance name *' : 'Appliance name'} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
                  {custom ? (
                    <label className="grid gap-2 text-(--text) font-medium [&_select]:h-14.5 [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-xl [&_select]:bg-white [&_select]:p-[0_12px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium"><span>Category</span><select value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}><option value="cooling">Cooling</option><option value="kitchen">Kitchen</option><option value="lighting">Lighting</option><option value="entertainment">Entertainment</option><option value="laundry">Laundry</option><option value="other">Other</option></select></label>
                  ) : null}
                  <div className="max-[600px]:grid-cols-[1fr] grid grid-cols-[1fr_1fr] gap-4">
                    <FormField id="appliance-modal-qty" label="Quantity" type="number" min="1" value={form.qty} onChange={(event) => setForm((current) => ({ ...current, qty: event.target.value }))} />
                    <FormField id="appliance-modal-watts" label="Rated power / unit" type="number" value={form.watts} onChange={(event) => setForm((current) => ({ ...current, watts: event.target.value }))} />
                  </div>
                  <div className="max-[600px]:grid-cols-[1fr] grid grid-cols-[1fr_1fr] gap-4">
                    <FormField id="appliance-modal-hours" label="Hours / day" type="number" value={form.hours} onChange={(event) => setForm((current) => ({ ...current, hours: event.target.value }))} />
                    <FormField id="appliance-modal-days" label="Days / week" type="number" value={form.days} onChange={(event) => setForm((current) => ({ ...current, days: event.target.value }))} />
                  </div>
                  {custom ? null : (
                    <>
                      <div className="max-[600px]:grid-cols-[1fr] grid grid-cols-[1fr_1fr] gap-4">
                        <FormField id="appliance-modal-duty" label="Duty cycle (0–1)" type="number" step="0.01" value={form.duty} onChange={(event) => setForm((current) => ({ ...current, duty: event.target.value }))} />
                        <FormField id="appliance-modal-temp" label="Temperature" value="26 °C" readOnly />
                      </div>
                      <label className="grid gap-2 text-(--text) font-medium [&_select]:h-14.5 [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-xl [&_select]:bg-white [&_select]:p-[0_12px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium"><span>Usage preference (optional)</span><select value={form.preference} onChange={(event) => setForm((current) => ({ ...current, preference: event.target.value }))}><option>Evening</option><option>Day</option><option>Morning</option></select></label>
                    </>
                  )}
                  {custom ? (
                    <label className="flex items-center justify-between min-h-17.5 [border:1px_solid_var(--border)] rounded-xl p-3 text-(--text) [&_button]:h-11 [&_button]:[border:0] [&_button]:rounded-2.5 [&_button]:[background:var(--accent)] [&_button]:p-[0_16px] [&_button]:text-(--body) [&_button]:font-semibold">
                      <span>Photo (optional)</span>
                      <button type="button">Upload image</button>
                    </label>
                  ) : null}
                </div>
                <footer>
                  <AppButton variant="secondary" onClick={() => setModal(null)}>Cancel</AppButton>
                  <AppButton type="submit">{custom ? 'Add custom appliance' : 'Add appliance'}</AppButton>
                </footer>
              </form>
            </section>
          </div>
        ) : null}
      </main>
    </AppShell>
  )
}
