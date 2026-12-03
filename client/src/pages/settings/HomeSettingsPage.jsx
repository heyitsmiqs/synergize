import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import AppButton from '../../components/AppButton'
import AppDialog from '../../components/AppDialog'
import FormField from '../../components/FormField'
import PageHeader from '../../components/PageHeader'
import { useApp } from '../../context/AppContext'

export default function HomeSettingsPage() {
  const { homeId } = useParams()
  const navigate = useNavigate()
  const { homes, updateHome, deleteHome, api, apiErrorMessage, notify } = useApp()
  const home = homes.find((item) => item.id === homeId)
  const [form, setForm] = useState({
    name: home?.name || '',
    occupants: home?.occupants || 1,
    electricityEnabled: home?.electricityEnabled ?? true,
    waterEnabled: home?.waterEnabled ?? true,
    size: home?.size?.value ?? '',
    address: home?.address || '',
    electricityProviderId: home?.electricityProviderId || '',
    waterProviderId: home?.waterProviderId || '',
  })
  const [providers, setProviders] = useState([])
  const [rates, setRates] = useState({ electricity: null, water: null })
  const [error, setError] = useState('')
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleteBusy, setDeleteBusy] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([
      api.get('/providers'),
      api.get(`/homes/${homeId}/rates`),
    ]).then(([providerResponse, rateResponse]) => {
      if (!active) return
      setProviders(providerResponse.data.providers)
      setRates(Object.fromEntries(rateResponse.data.effectiveRates.map((item) => [item.type, item.rate])))
    }).catch((requestError) => { if (active) setError(apiErrorMessage(requestError)) })
    return () => { active = false }
  }, [api, apiErrorMessage, homeId])

  const save = async (event) => {
    event.preventDefault()
    setError('')
    try {
      await updateHome(homeId, {
        name: form.name,
        occupants: Number(form.occupants),
        size: { value: Number(form.size || 0), unit: 'sqm' },
        address: form.address,
        electricityProviderId: form.electricityProviderId || null,
        waterProviderId: form.waterProviderId || null,
        electricityEnabled: form.electricityEnabled,
        waterEnabled: form.waterEnabled,
      })
      notify('Home settings saved.')
    } catch (requestError) { setError(apiErrorMessage(requestError)) }
  }

  const remove = async (event) => {
    event.preventDefault()
    setDeleteBusy(true)
    setError('')
    try {
      await deleteHome(homeId)
      notify('Home deleted.')
      setDeleteDialogOpen(false)
      navigate('/app/homes')
    } catch (requestError) { setError(apiErrorMessage(requestError)) }
    finally { setDeleteBusy(false) }
  }

  return (
    <AppShell homeId={homeId} homeName={form.name} collapsed>
      <main className="mx-auto w-full max-w-342.5 min-h-[calc(100vh-84px)] relative max-[600px]:overflow-x-clip">
        <PageHeader
          breadcrumb={`${form.name || 'Family House'} > Settings`}
          title="Home settings"
          description="Your home, your preferences. Keep household details up to date."
        />

        <form className="max-[600px]:grid-cols-[minmax(0,1fr)] relative w-full min-w-0 mt-0 mb-8 grid grid-cols-[1fr_1fr] grid-rows-[auto_60px] gap-8 max-[900px]:grid-cols-[minmax(0,1fr)] max-[600px]:grid-rows-[auto] max-[600px]:gap-4" onSubmit={save}>
          <AppCard className="min-h-88 rounded-4xl p-8 [&_h2]:m-[0_0_24px] [&_h2]:text-(--body) max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:min-h-0 max-[600px]:p-5">
            <h2>Home details</h2>
            <FormField id="settings-home-name" label="Home name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
            <div className="max-[600px]:grid-cols-[minmax(0,1fr)] grid grid-cols-[1fr_1fr] gap-8 mt-6 max-[600px]:gap-4">
              <FormField id="settings-occupants" label="Occupants" type="number" min="1" value={form.occupants} onChange={(event) => setForm((current) => ({ ...current, occupants: event.target.value }))} />
              <FormField id="settings-floor-area" label="Floor area (m²)" type="number" value={form.size} onChange={(event) => setForm((current) => ({ ...current, size: event.target.value }))} />
            </div>
          </AppCard>

          <AppCard className="min-h-88 rounded-4xl p-8 [&_h2]:m-[0_0_24px] [&_h2]:text-(--body) grid gap-3 [&_h2]:mb-1 [&_>_p]:m-0 [&_>_p]:text-(--text) max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:min-h-0 max-[600px]:p-5">
            <h2>Utilities &amp; rates</h2>
            <div className="flex items-center justify-between text-(--body) max-[600px]:gap-2.5 max-[600px]:flex-wrap">
              <strong>Electricity tracking</strong>
              <label className=" [&_input]:absolute [&_input]:opacity-[0] [&_span]:w-22.5 [&_span]:h-10.5 [&_span]:block [&_span]:relative [&_span]:rounded-4xl [&_span]:[background:var(--primary)] [&_span]:cursor-pointer [&_span::after]:[content:''] [&_span::after]:w-7.5 [&_span::after]:h-7.5 [&_span::after]:absolute [&_span::after]:top-1.5 [&_span::after]:right-2 [&_span::after]:rounded-[50%] [&_span::after]:[background:white] [&_span::after]:[transition:right_180ms_ease] [&_input:not(:checked)+span]:[background:var(--border)] [&_input:not(:checked)+span::after]:right-13">
                <input type="checkbox" checked={form.electricityEnabled} onChange={(event) => setForm((current) => ({ ...current, electricityEnabled: event.target.checked }))} />
                <span />
              </label>
            </div>
            <label className="grid gap-2 text-(--text) [&_select]:h-14 [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-3.5 [&_select]:bg-white [&_select]:p-[0_17px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium max-[600px]:[&_select]:w-full max-[600px]:[&_select]:min-w-0 max-[600px]:[&_select]:h-12 max-[600px]:[&_select]:p-[0_12px]">
              <span>Provider</span>
              <select value={form.electricityProviderId} onChange={(event) => setForm((current) => ({ ...current, electricityProviderId: event.target.value }))}><option value="">Other · I will enter my own rates</option>{providers.filter((provider) => provider.type === 'electricity').map((provider) => <option key={provider.id} value={provider.id}>{provider.name}</option>)}</select>
            </label>
            <p>{rates.electricity ? `Current rate: ₱${rates.electricity.ratePerUnit} / kWh` : 'No electricity rate saved yet.'}</p>
            <div className="flex items-center justify-between text-(--body) max-[600px]:gap-2.5 max-[600px]:flex-wrap">
              <strong>Water tracking</strong>
              <label className=" [&_input]:absolute [&_input]:opacity-[0] [&_span]:w-22.5 [&_span]:h-10.5 [&_span]:block [&_span]:relative [&_span]:rounded-4xl [&_span]:[background:var(--primary)] [&_span]:cursor-pointer [&_span::after]:[content:''] [&_span::after]:w-7.5 [&_span::after]:h-7.5 [&_span::after]:absolute [&_span::after]:top-1.5 [&_span::after]:right-2 [&_span::after]:rounded-[50%] [&_span::after]:[background:white] [&_span::after]:[transition:right_180ms_ease] [&_input:not(:checked)+span]:[background:var(--border)] [&_input:not(:checked)+span::after]:right-13">
                <input type="checkbox" checked={form.waterEnabled} onChange={(event) => setForm((current) => ({ ...current, waterEnabled: event.target.checked }))} />
                <span />
              </label>
            </div>
            <label className="grid gap-2 text-(--text) [&_select]:h-14 [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-3.5 [&_select]:bg-white [&_select]:p-[0_17px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium max-[600px]:[&_select]:w-full max-[600px]:[&_select]:min-w-0 max-[600px]:[&_select]:h-12 max-[600px]:[&_select]:p-[0_12px]">
              <span>Provider</span>
              <select value={form.waterProviderId} onChange={(event) => setForm((current) => ({ ...current, waterProviderId: event.target.value }))}><option value="">Other · I will enter my own rates</option>{providers.filter((provider) => provider.type === 'water').map((provider) => <option key={provider.id} value={provider.id}>{provider.name}</option>)}</select>
            </label>
            <p>{rates.water ? `Current rate: ₱${rates.water.ratePerUnit} / m³` : 'No water rate saved yet.'}</p>
          </AppCard>

          <div className="flex items-center gap-8 max-[600px]:items-stretch max-[600px]:flex-col max-[600px]:gap-4">
            <AppButton type="submit">Save changes</AppButton>
            <button type="button" onClick={() => navigate(-1)}>Cancel</button>
          </div>
          <button type="button" className="min-h-14.5 [justify-self:start] [border:0] rounded-2xl [background:#c83c3c] p-[0_32px] text-[white] font-semibold cursor-pointer max-[600px]:w-full max-[600px]:justify-self-stretch max-[600px]:p-[0_12px]" onClick={() => { setError(''); setDeleteDialogOpen(true) }}>
            Delete this home
          </button>
          {error && !deleteDialogOpen ? <p className="m-0 text-sm text-red-700" role="alert">{error}</p> : null}
        </form>
        {deleteDialogOpen ? (
          <AppDialog
            title={`Delete ${home?.name || 'this home'}?`}
            description="This permanently deletes the home and its related records. This action cannot be undone."
            onClose={() => setDeleteDialogOpen(false)}
            onSubmit={remove}
            submitLabel="Delete home"
            cancelLabel="Keep home"
            destructive
            busy={deleteBusy}
            error={error}
          />
        ) : null}
      </main>
    </AppShell>
  )
}
