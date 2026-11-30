import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Pencil, Plus, Trash2, Wind, Refrigerator, Fan, Tv, Laptop, Lightbulb } from 'lucide-react'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
import { useApp } from '../../context/AppContext'

const initialAppliances = [
  { id: 1, name: 'Air conditioner', qty: 1, watts: 750, hours: 4, days: 7, duty: 0.7, icon: Wind, monthly: 63.84 },
  { id: 2, name: 'Refrigerator', qty: 1, watts: 90, hours: 24, days: 7, duty: 0.3, icon: Refrigerator, monthly: 26.27 },
  { id: 3, name: 'Electric fan', qty: 2, watts: 50, hours: 8, days: 7, duty: 1, icon: Fan, monthly: 24.32 },
  { id: 4, name: 'LED lights', qty: 8, watts: 10, hours: 5, days: 7, duty: 1, icon: Lightbulb, monthly: 12.16 },
  { id: 5, name: 'Television', qty: 1, watts: 80, hours: 7, days: 7, duty: 1, icon: Tv, monthly: 9.73 },
  { id: 6, name: 'Laptop', qty: 1, watts: 65, hours: 8, days: 7, duty: 1, icon: Laptop, monthly: 13.68 },
]

export default function AppliancesPage() {
  const { homeId } = useParams()
  const { homes } = useApp()
  const home = homes.find((item) => item.id === homeId)
  const [appliances, setAppliances] = useState(initialAppliances)
  const [modal, setModal] = useState(null)
  const [query, setQuery] = useState('')
  const [custom, setCustom] = useState(false)
  const [form, setForm] = useState({
    name: 'Air conditioner', category: 'Cooling', qty: 1, watts: 750, hours: 4, days: 7, duty: 0.7, preference: 'Evening',
  })

  const openModal = (customEntry = false) => {
    setCustom(customEntry)
    setModal(true)
  }

  const submitModal = (event) => {
    event.preventDefault()
    setAppliances((current) => [
      ...current,
      { id: Date.now(), name: form.name, qty: Number(form.qty), watts: Number(form.watts), hours: Number(form.hours), days: Number(form.days), duty: Number(form.duty), icon: custom ? Fan : Wind, monthly: 12 },
    ])
    setModal(null)
  }

  const filteredCatalog = initialAppliances.filter((item) =>
    item.name.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <AppShell homeId={homeId} homeName={home?.name} collapsed>
      <main className="utility-page appliance-page max-[900px]:px-[16px] min-h-[calc(100vh-84px)] relative p-[24px_32px_48px] max-[900px]:p-[20px] max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:overflow-x-clip max-[600px]:p-[16px_0]">
        <header className="utility-page__heading grid gap-[6px] [&_p]:m-0 [&_p]:text-(--text) [&_p]:font-semibold [&_p]:uppercase [&_p]:tracking-[0.04em] [&_h1]:m-[12px_0_0] [&_h1]:text-(--body) [&_h1]:leading-[1.1] [&_h1]:tracking-[-2.4px] [&_span]:text-(--text) max-[600px]:min-w-0 max-[600px]:[&_p]:wrap-anywhere max-[600px]:[&_span]:wrap-anywhere">
          <p>Homes &gt; {home?.name || 'Family House'} &gt; Electricity</p>
          <h1>Appliances</h1>
          <span>Fine-tune your appliances and habits for more useful estimates.</span>
        </header>
        <nav className="utility-tabs max-[900px]:overflow-x-auto h-[58px] flex items-end gap-[32px] [border-bottom:1px_solid_#edf0f1] mb-[24px] [&_a]:h-[58px] [&_a]:flex [&_a]:items-center [&_a]:[border-bottom:3px_solid_transparent] [&_a]:text-(--text) [&_a]:font-medium [&_a.active]:border-b-(--primary) [&_a.active]:text-(--primary) [&_a.active]:font-semibold max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:max-w-full max-[600px]:gap-[20px] max-[600px]:overflow-x-auto max-[600px]:[&_a]:flex-[0_0_auto]">
          <Link to={`/app/h/${homeId}/electricity`}>Overview</Link>
          <Link className="active" to={`/app/h/${homeId}/electricity/appliances`}>Appliances</Link>
          <Link to={`/app/h/${homeId}/electricity/tips`}>Recommendations</Link>
        </nav>
        <button className="utility-add-button max-[900px]:static max-[900px]:m-[16px_0] h-[54px] absolute z-2 right-[32px] top-[150px] [border:0] rounded-[16px] [background:var(--primary)] p-[0_24px] text-[white] font-semibold cursor-pointer" type="button" onClick={() => openModal(false)}>+ Add appliance</button>

        <div className="appliance-grid max-[600px]:grid-cols-[1fr] grid grid-cols-3 gap-[24px] mt-[16px] max-[900px]:grid-cols-2">
          {appliances.map(({ id, name, qty, watts, hours, days, icon: Icon, monthly }) => (
            <AppCard className="appliance-card min-h-[385px] overflow-hidden rounded-[24px] [&_h2]:m-[16px_20px_8px] [&_h2]:text-(--body) [&_dl]:grid [&_dl]:grid-cols-[repeat(4,1fr)] [&_dl]:gap-[8px] [&_dl]:m-[0_20px] [&_dl_div]:grid [&_dl_div]:gap-[4px] [&_dt]:text-(--text) [&_dt]:uppercase [&_dd]:m-0 [&_dd]:text-(--body) [&_dd]:font-semibold" key={id}>
              <div className="appliance-card__image h-[180px] grid place-items-center [background:linear-gradient(135deg,#edf0f1_0%,#e1edf0_100%)] text-(--body)"><Icon size={58} strokeWidth={1.3} /></div>
              <h2>{name}</h2>
              <dl>
                <div><dt>Qty</dt><dd>{qty}</dd></div>
                <div><dt>Watts</dt><dd>{watts} W</dd></div>
                <div><dt>Hours/day</dt><dd>{hours} h</dd></div>
                <div><dt>Days/week</dt><dd>{days}</dd></div>
              </dl>
              <div className="appliance-card__footer flex items-center justify-between m-[18px_20px_0] [border-top:1px_solid_#edf0f1] pt-[14px] [&_strong]:text-(--body) [&_small]:text-(--text) [&_small]:font-medium [&_div]:flex [&_div]:gap-[4px] [&_button]:w-[36px] [&_button]:h-[36px] [&_button]:grid [&_button]:place-items-center [&_button]:[border:0] [&_button]:rounded-[8px] [&_button]:[background:transparent] [&_button]:text-(--primary) [&_button]:cursor-pointer">
                <strong>{monthly.toFixed(2)} kWh <small>/ month</small></strong>
                <div>
                  <button type="button" aria-label={`Edit ${name}`}><Pencil size={18} /></button>
                  <button type="button" aria-label={`Remove ${name}`} onClick={() => setAppliances((current) => current.filter((item) => item.id !== id))}><Trash2 size={18} /></button>
                </div>
              </div>
            </AppCard>
          ))}
        </div>

        {modal ? (
          <div className="utility-modal-backdrop fixed z-20 inset-0 grid place-items-center [background:rgba(32,51,66,0.28)] [backdrop-filter:blur(2px)] p-[24px]" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setModal(null)}>
            <section className="utility-modal max-[900px]:[&_form]:grid-cols-[1fr] max-[900px]:[&_form_>_footer]:col-1 w-[min(1180px,calc(100vw-48px))] max-h-[calc(100vh-48px)] overflow-y-auto rounded-[28px] [background:white] [box-shadow:0_20px_60px_rgba(32,51,66,0.18)] [&_header]:h-[88px] [&_header]:flex [&_header]:items-center [&_header]:justify-between [&_header]:[border-bottom:1px_solid_#edf0f1] [&_header]:p-[0_32px] [&_header_h1]:m-0 [&_header_h1]:text-(--body) [&_header_h1]:tracking-[-1.6px] [&_header_button]:w-[40px] [&_header_button]:h-[40px] [&_header_button]:[border:0] [&_header_button]:rounded-[10px] [&_header_button]:[background:#edf0f1] [&_header_button]:text-(--body) [&_header_button]:cursor-pointer [&_form]:grid [&_form]:grid-cols-[1.15fr_0.85fr] [&_form]:grid-rows-[1fr_auto] [&_form]:min-h-[540px] [&_form_>_footer]:col-[1/3] [&_form_>_footer]:h-[88px] [&_form_>_footer]:flex [&_form_>_footer]:items-center [&_form_>_footer]:justify-end [&_form_>_footer]:gap-[16px] [&_form_>_footer]:[border-top:1px_solid_#edf0f1] [&_form_>_footer]:p-[0_32px] max-[900px]:w-[calc(100vw-24px)]" role="dialog" aria-modal="true" aria-label={custom ? 'Add custom appliance' : 'Add appliance'}>
              <header>
                <h1>{custom ? 'Add a custom appliance' : 'Add an appliance'}</h1>
                <button type="button" onClick={() => setModal(null)}>×</button>
              </header>
              <form onSubmit={submitModal}>
                <div className="utility-modal__catalog max-[900px]:[border-right:0] [border-right:1px_solid_#edf0f1] p-[24px_32px]">
                  <label className="catalog-search w-full h-[54px] block [border:1px_solid_var(--border)] rounded-[12px] [background:white] p-[0_16px] text-(--body) font-[Inter,sans-serif] font-medium [&_input]:w-full [&_input]:h-full [&_input]:[border:0] [&_input]:[outline:0] [&_input]:[background:transparent] [&_input]:font-[inherit] [&_input]:[font-weight:inherit] [&_input]:[font-style:inherit] [&_input]:leading-[inherit]">
                    <span className="sr-only absolute w-px h-px overflow-hidden [clip:rect(0_0_0_0)]">Search appliances</span>
                    <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search appliances..." />
                  </label>
                  <div className="catalog-choice-grid max-[900px]:grid-cols-2 max-[600px]:grid-cols-[1fr] grid grid-cols-3 gap-[16px] mt-[24px] [&_button]:min-h-[150px] [&_button]:flex [&_button]:flex-col [&_button]:items-start [&_button]:justify-between [&_button]:[border:1px_solid_var(--border)] [&_button]:rounded-[16px] [&_button]:[background:white] [&_button]:p-[24px] [&_button]:text-(--body) [&_button]:font-semibold [&_button]:cursor-pointer [&_button.active]:[border:2px_solid_var(--primary)] [&_button.active]:[background:#edf7f9]">
                    {(query ? filteredCatalog : initialAppliances).slice(0, 6).map(({ id, name, icon: Icon }) => (
                      <button
                        type="button"
                        key={id}
                        className={form.name === name ? 'active' : ''}
                        onClick={() => setForm((current) => ({ ...current, name }))}
                      >
                        <Icon size={28} /><span>{name}</span>
                      </button>
                    ))}
                  </div>
                  <button type="button" className="custom-entry-button w-full min-h-[74px] flex items-center gap-[12px] mt-[16px] [border:1.5px_dashed_#aebdc2] rounded-[16px] [background:white] p-[16px] text-(--body) text-left cursor-pointer [&_span]:grid [&_span]:gap-[4px] [&_small]:text-(--text)" onClick={() => setCustom(true)}>
                    <Plus size={20} />
                    <span><strong>{custom ? 'Creating a custom appliance' : 'Create a custom appliance'}</strong><small>Custom entry selected and saved to this home</small></span>
                  </button>
                </div>
                <div className="utility-modal__form grid [align-content:start] gap-[16px] p-[24px_32px]">
                  <FormField id="appliance-modal-name" label={custom ? 'Appliance name *' : 'Appliance name'} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
                  {custom ? (
                    <label className="modal-select grid gap-[8px] text-(--text) font-medium [&_select]:h-[58px] [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-[12px] [&_select]:[background:white] [&_select]:p-[0_12px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium"><span>Category</span><select value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}><option>Cooling</option><option>Kitchen</option><option>Lighting</option><option>Other</option></select></label>
                  ) : null}
                  <div className="modal-field-row max-[600px]:grid-cols-[1fr] grid grid-cols-[1fr_1fr] gap-[16px]">
                    <FormField id="appliance-modal-qty" label="Quantity" type="number" min="1" value={form.qty} onChange={(event) => setForm((current) => ({ ...current, qty: event.target.value }))} />
                    <FormField id="appliance-modal-watts" label="Rated power / unit" type="number" value={form.watts} onChange={(event) => setForm((current) => ({ ...current, watts: event.target.value }))} />
                  </div>
                  <div className="modal-field-row max-[600px]:grid-cols-[1fr] grid grid-cols-[1fr_1fr] gap-[16px]">
                    <FormField id="appliance-modal-hours" label="Hours / day" type="number" value={form.hours} onChange={(event) => setForm((current) => ({ ...current, hours: event.target.value }))} />
                    <FormField id="appliance-modal-days" label="Days / week" type="number" value={form.days} onChange={(event) => setForm((current) => ({ ...current, days: event.target.value }))} />
                  </div>
                  {custom ? null : (
                    <>
                      <div className="modal-field-row max-[600px]:grid-cols-[1fr] grid grid-cols-[1fr_1fr] gap-[16px]">
                        <FormField id="appliance-modal-duty" label="Duty cycle (0–1)" type="number" step="0.01" value={form.duty} onChange={(event) => setForm((current) => ({ ...current, duty: event.target.value }))} />
                        <FormField id="appliance-modal-temp" label="Temperature" value="26 °C" readOnly />
                      </div>
                      <label className="modal-select grid gap-[8px] text-(--text) font-medium [&_select]:h-[58px] [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-[12px] [&_select]:[background:white] [&_select]:p-[0_12px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium"><span>Usage preference (optional)</span><select value={form.preference} onChange={(event) => setForm((current) => ({ ...current, preference: event.target.value }))}><option>Evening</option><option>Day</option><option>Morning</option></select></label>
                    </>
                  )}
                  {custom ? (
                    <label className="modal-photo flex items-center justify-between min-h-[70px] [border:1px_solid_var(--border)] rounded-[12px] p-[12px] text-(--text) [&_button]:h-[44px] [&_button]:[border:0] [&_button]:rounded-[10px] [&_button]:[background:var(--accent)] [&_button]:p-[0_16px] [&_button]:text-(--body) [&_button]:font-semibold">
                      <span>Photo (optional)</span>
                      <button type="button">Upload image</button>
                    </label>
                  ) : null}
                </div>
                <footer>
                  <button type="button" className="utility-modal__cancel h-[54px] [border:1px_solid_var(--border)] rounded-[14px] [background:white] p-[0_24px] text-(--body) font-semibold cursor-pointer" onClick={() => setModal(null)}>Cancel</button>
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
