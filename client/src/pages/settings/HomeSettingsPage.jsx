import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
import { useApp } from '../../context/AppContext'

export default function HomeSettingsPage() {
  const { homeId } = useParams()
  const navigate = useNavigate()
  const { homes, updateHome, deleteHome } = useApp()
  const home = homes.find((item) => item.id === homeId)
  const [form, setForm] = useState({
    name: home?.name || '',
    occupants: home?.occupants || 1,
    electricityEnabled: home?.electricityEnabled ?? true,
    waterEnabled: home?.waterEnabled ?? true,
  })

  const save = (event) => {
    event.preventDefault()
    updateHome(homeId, {
      name: form.name,
      occupants: Number(form.occupants),
      electricityEnabled: form.electricityEnabled,
      waterEnabled: form.waterEnabled,
    })
  }

  const remove = () => {
    if (!window.confirm(`Delete ${home?.name}? This cannot be undone.`)) return
    deleteHome(homeId)
    navigate('/app/homes')
  }

  return (
    <AppShell homeId={homeId} homeName={form.name} collapsed>
      <main className="home-settings-page min-h-[calc(100vh-84px)] relative max-[600px]:overflow-x-clip">
        <header className="home-settings-page__heading min-h-43.25 grid [align-content:start] p-[24px_32px_0] [&_p]:m-[0_0_12px] [&_p]:text-(--text) [&_p]:font-semibold [&_p]:tracking-[0.04em] [&_h1]:m-0 [&_h1]:text-(--body) [&_h1]:leading-[1.1] [&_h1]:tracking-[-2.4px] [&_span]:mt-4.5 [&_span]:text-(--text) max-[600px]:min-h-0 max-[600px]:p-[16px_4px] max-[600px]:[&_h1]:tracking-[-1.5px] max-[600px]:[&_span]:mt-2.5">
          <p>{(form.name || 'Family House').toUpperCase()} &gt; SETTINGS</p>
          <h1>Home settings</h1>
          <span>Your home, your preferences. Keep your household details up to date.</span>
        </header>

        <form className="home-settings-page__body max-[600px]:grid-cols-[minmax(0,1fr)] relative w-[min(1370px,calc(100%-64px))] m-8 grid grid-cols-[1fr_1fr] grid-rows-[auto_60px] gap-8 max-[900px]:grid-cols-[minmax(0,1fr)] max-[900px]:w-full max-[900px]:min-w-0 max-[900px]:px-8 max-[600px]:w-full max-[600px]:m-0 max-[600px]:px-1 max-[600px]:grid-rows-[auto] max-[600px]:gap-4" onSubmit={save}>
          <AppCard className="home-details-card min-h-88 rounded-4xl p-8 [&_h2]:m-[0_0_24px] [&_h2]:text-(--body) max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:min-h-0 max-[600px]:p-5">
            <h2>Home details</h2>
            <FormField id="settings-home-name" label="Home name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
            <div className="home-details-card__row max-[600px]:grid-cols-[minmax(0,1fr)] grid grid-cols-[1fr_1fr] gap-8 mt-6 max-[600px]:gap-4">
              <FormField id="settings-occupants" label="Occupants" type="number" min="1" value={form.occupants} onChange={(event) => setForm((current) => ({ ...current, occupants: event.target.value }))} />
              <FormField id="settings-floor-area" label="Floor area (m²)" type="number" value={home?.size?.value || 85} />
            </div>
          </AppCard>

          <AppCard className="home-utilities-card min-h-88 rounded-4xl p-8 [&_h2]:m-[0_0_24px] [&_h2]:text-(--body) grid gap-3 [&_h2]:mb-1 [&_>_p]:m-0 [&_>_p]:text-(--text) max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:min-h-0 max-[600px]:p-5">
            <h2>Utilities &amp; rates</h2>
            <div className="home-utility-row flex items-center justify-between text-(--body) max-[600px]:gap-2.5 max-[600px]:flex-wrap">
              <strong>Electricity tracking</strong>
              <label className="figma-toggle [&_input]:absolute [&_input]:opacity-[0] [&_span]:w-22.5 [&_span]:h-10.5 [&_span]:block [&_span]:relative [&_span]:rounded-[21px] [&_span]:[background:var(--primary)] [&_span]:cursor-pointer [&_span::after]:[content:''] [&_span::after]:w-7.5 [&_span::after]:h-7.5 [&_span::after]:absolute [&_span::after]:top-1.5 [&_span::after]:right-2 [&_span::after]:rounded-[50%] [&_span::after]:[background:white] [&_span::after]:[transition:right_180ms_ease] [&_input:not(:checked)+span]:[background:var(--border)] [&_input:not(:checked)+span::after]:right-13">
                <input type="checkbox" checked={form.electricityEnabled} onChange={(event) => setForm((current) => ({ ...current, electricityEnabled: event.target.checked }))} />
                <span />
              </label>
            </div>
            <label className="home-provider-field grid gap-2 text-(--text) [&_select]:h-14 [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-[14px] [&_select]:[background:white] [&_select]:p-[0_17px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium max-[600px]:[&_select]:w-full max-[600px]:[&_select]:min-w-0 max-[600px]:[&_select]:h-12 max-[600px]:[&_select]:p-[0_12px]">
              <span>Provider</span>
              <select><option>Other · I will enter my own rates</option></select>
            </label>
            <p>Current own rate: ₱12.00 / kWh</p>
            <div className="home-utility-row flex items-center justify-between text-(--body) max-[600px]:gap-2.5 max-[600px]:flex-wrap">
              <strong>Water tracking</strong>
              <label className="figma-toggle [&_input]:absolute [&_input]:opacity-[0] [&_span]:w-22.5 [&_span]:h-10.5 [&_span]:block [&_span]:relative [&_span]:rounded-[21px] [&_span]:[background:var(--primary)] [&_span]:cursor-pointer [&_span::after]:[content:''] [&_span::after]:w-7.5 [&_span::after]:h-7.5 [&_span::after]:absolute [&_span::after]:top-1.5 [&_span::after]:right-2 [&_span::after]:rounded-[50%] [&_span::after]:[background:white] [&_span::after]:[transition:right_180ms_ease] [&_input:not(:checked)+span]:[background:var(--border)] [&_input:not(:checked)+span::after]:right-13">
                <input type="checkbox" checked={form.waterEnabled} onChange={(event) => setForm((current) => ({ ...current, waterEnabled: event.target.checked }))} />
                <span />
              </label>
            </div>
            <label className="home-provider-field grid gap-2 text-(--text) [&_select]:h-14 [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-[14px] [&_select]:[background:white] [&_select]:p-[0_17px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium max-[600px]:[&_select]:w-full max-[600px]:[&_select]:min-w-0 max-[600px]:[&_select]:h-12 max-[600px]:[&_select]:p-[0_12px]">
              <span>Provider</span>
              <select><option>Other · I will enter my own rates</option></select>
            </label>
            <p>Current own rate: ₱40.00 / m³</p>
          </AppCard>

          <div className="home-settings-page__actions flex items-center gap-8 [&_.app-button]:min-h-14.5 [&_button:not(.app-button)]:[border:0] [&_button:not(.app-button)]:[background:transparent] [&_button:not(.app-button)]:text-(--text) [&_button:not(.app-button)]:cursor-pointer max-[600px]:items-stretch max-[600px]:flex-col max-[600px]:gap-2">
            <AppButton type="submit">Save changes</AppButton>
            <button type="button" onClick={() => navigate(-1)}>Cancel</button>
          </div>
          <button type="button" className="home-settings-page__delete min-h-14.5 [justify-self:start] [border:0] rounded-2xl [background:#c83c3c] p-[0_32px] text-[white] font-semibold cursor-pointer max-[600px]:w-full max-[600px]:justify-self-stretch max-[600px]:p-[0_12px]" onClick={remove}>
            Delete this home
          </button>
        </form>
      </main>
    </AppShell>
  )
}
