import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Pencil, Trash2 } from 'lucide-react'
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
import PageHeader from '../../components/PageHeader'
import EmptyState from '../../components/EmptyState'
import { useApp } from '../../context/AppContext'
import { api, apiErrorMessage } from '../../api/axios'

export default function HistoryPage() {
  const { homeId } = useParams()
  const { homes, notify, runWithLoading } = useApp()
  const home = homes.find((item) => item.id === homeId)
  const [tab, setTab] = useState('bills')
  const [modal, setModal] = useState(null)
  const [bills, setBills] = useState([])
  const [rates, setRates] = useState([])
  const [historyLoading, setHistoryLoading] = useState(true)
  const [utilityFilter, setUtilityFilter] = useState('')
  const [editRecord, setEditRecord] = useState(null)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ month: new Date().toISOString().slice(0, 7), type: 'electricity', consumption: '', amountPhp: '', rate: '' })

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true)
    setError('')
    try {
      const [billResponse, rateResponse] = await Promise.all([
        api.get(`/homes/${homeId}/bills`),
        api.get(`/homes/${homeId}/rates`),
      ])
      setBills(billResponse.data.bills)
      setRates(rateResponse.data.rates)
    } catch (requestError) { setError(apiErrorMessage(requestError)) }
    finally { setHistoryLoading(false) }
  }, [homeId])

  useEffect(() => { loadHistory() }, [loadHistory])

  const utilityName = (type) => type === 'electricity' ? 'Electricity' : 'Water'
  const unit = (type) => type === 'electricity' ? 'kWh' : 'm³'
  const monthName = (month) => new Date(`${month}-01`).toLocaleString(undefined, { month: 'long', year: 'numeric' })
  const money = (amount) => `₱${Number(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  const filteredBills = bills.filter((bill) => !utilityFilter || bill.type === utilityFilter)
  const chartData = [...new Set(bills.map((bill) => bill.billingMonth))].slice(0, 6).reverse().map((month) => ({
    month: new Date(`${month}-01`).toLocaleString(undefined, { month: 'short' }),
    bill: bills.filter((entry) => entry.billingMonth === month).reduce((sum, entry) => sum + entry.amountPhp, 0),
  }))

  const saveRecord = async (event) => {
    event.preventDefault()
    setError('')
    try {
      await runWithLoading(async () => {
        if (modal === 'bill') {
          const payload = { type: form.type, billingMonth: form.month, consumption: Number(form.consumption), amountPhp: Number(form.amountPhp) }
          if (editRecord) await api.patch(`/bills/${editRecord.id}`, payload)
          else await api.post(`/homes/${homeId}/bills`, payload)
        } else {
          const payload = { type: form.type, effectiveMonth: form.month, ratePerUnit: Number(form.rate) }
          await api.put(`/homes/${homeId}/rates`, payload)
        }
        await loadHistory()
      })
      notify(`${modal === 'bill' ? 'Bill' : 'Rate'} ${editRecord ? 'updated' : 'saved'}.`)
      setModal(null)
      setEditRecord(null)
    } catch (requestError) { setError(apiErrorMessage(requestError)) }
  }

  const openForm = (type) => {
    setEditRecord(null)
    setForm({ month: new Date().toISOString().slice(0, 7), type: 'electricity', consumption: '', amountPhp: '', rate: '' })
    setModal(type)
  }

  return (
    <AppShell homeId={homeId} homeName={home?.name} collapsed>
      <main className="mx-auto w-full max-w-342.5 min-h-[calc(100vh-84px)] relative min-w-0">
        <PageHeader
          breadcrumb={`${home?.name || 'Family House'} > History`}
          title="History"
          description={tab === 'bills'
            ? 'Compare your actual bills with your estimated consumption.'
            : 'Keep your monthly utility rates accurate and up to date.'}
        />
        {error && !modal ? <p className="m-0 mb-4 text-sm text-red-700" role="alert">{error}</p> : null}

        <div className="max-[900px]:h-auto max-[900px]:flex-col max-[900px]:items-stretch max-[900px]:gap-3 max-[600px]:mb-4 h-21.5 flex items-end justify-between mb-6">
          <div className="w-fit flex gap-2 mb-4 [&_button]:h-11.5 [&_button]:[border:0] [&_button]:rounded-xl [&_button]:[background:transparent] [&_button]:p-[0_20px] [&_button]:text-(--text) [&_button]:font-semibold [&_button]:cursor-pointer [&_button.active]:[background:var(--body)] [&_button.active]:text-page h-13.5 items-center rounded-2xl [background:#edf0f1] p-1 [&_button]:min-w-21.5 [&_button.active]:[box-shadow:0_4px_10px_rgba(32,51,66,0.12)]" role="tablist">
            <button type="button" className={tab === 'bills' ? 'active' : ''} onClick={() => setTab('bills')}>Bills</button>
            <button type="button" className={tab === 'rates' ? 'active' : ''} onClick={() => setTab('rates')}>Rates</button>
          </div>
          {tab === 'bills' ? (
            <div className="max-[900px]:items-stretch max-[900px]:[&_select]:min-w-0 max-[900px]:[&_select]:flex-1 max-[600px]:flex-col flex items-center gap-4 [&_select]:h-13.5 [&_select]:min-w-65 [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-3.5 [&_select]:bg-white [&_select]:p-[4_16px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium">
              <select aria-label="Filter utility" value={utilityFilter} onChange={(event) => setUtilityFilter(event.target.value)}><option value="">All utilities</option><option value="electricity">Electricity</option><option value="water">Water</option></select>
              <AppButton onClick={() => openForm('bill')}>+ Add bill</AppButton>
            </div>
          ) : (
            <AppButton onClick={() => openForm('rate')}>+ Add rate</AppButton>
          )}
        </div>

        {tab === 'bills' ? (
          <>
            <AppCard className="min-h-80 p-[24px_32px_16px] mb-6 rounded-3xl [&_h2]:m-0 [&_h2]:text-(--body) [&_>_p]:m-[6px_0_0] [&_>_p]:text-(--text) [&_>_small]:text-(--text)">
              <div className="mb-4">
                <h2>Monthly utility bills</h2>
                <p>Based on electricity and water consumption estimates</p>
              </div>
              <div className="h-50">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} barCategoryGap="28%">
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--text)' }} />
                    <YAxis hide />
                    <Bar dataKey="bill" fill="var(--primary)" radius={[6, 6, 0, 0]} barSize={44} label={{ position: 'top', formatter: (value) => `₱${value}`, fill: 'var(--body)', fontSize: 14 }} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </AppCard>
            <AppCard className="max-[900px]:overflow-x-auto p-[24px_32px] [&_h2]:mt-2 [&_h2]:text-(--body) [&_h2]:tracking-[-1.2px] overflow-hidden rounded-3xl">
              <h2>Recorded bills</h2>
              <div className="max-[900px]:min-w-190 grid mt-4">
                <div className="grid grid-cols-[1.2fr_1.2fr_1.2fr_1.2fr_100px] items-center gap-8 min-h-9.5 [border-bottom:1px_solid_var(--border)] text-(--text) font-medium"><span>Month</span><span>Utility</span><span>Consumption</span><span>Amount</span><span>Actions</span></div>
                {filteredBills.map((bill) => (
                  <div className="min-h-12 grid grid-cols-[1.2fr_1.2fr_1.2fr_1.2fr_100px] p-[1rem_0] items-center [border-top:1px_solid_var(--border)] text-(--text) [&_strong]:text-(--body) gap-4 [border-bottom:1px_solid_var(--border)] [&_>_div]:flex [&_>_div]:gap-1 [&_button]:w-9 [&_button]:h-9 [&_button]:grid [&_button]:place-items-center [&_button]:[border:0] [&_button]:rounded-lg [&_button]:[background:transparent] [&_button]:text-(--primary) [&_button]:cursor-pointer max-[900px]:grid-cols-[1fr_70px_60px_80px]" key={bill.id}>
                    <strong>{monthName(bill.billingMonth)}</strong><span>{utilityName(bill.type)}</span><span>{bill.consumption} {unit(bill.type)}</span><strong>{money(bill.amountPhp)}</strong>
                    <div><button type="button" aria-label="Edit bill" onClick={() => { setEditRecord(bill); setForm({ month: bill.billingMonth, type: bill.type, consumption: String(bill.consumption), amountPhp: String(bill.amountPhp), rate: '' }); setModal('bill') }}><Pencil size={18} /></button><button type="button" aria-label="Delete bill" onClick={async () => { try { await runWithLoading(() => api.delete(`/bills/${bill.id}`)); setBills((current) => current.filter((item) => item.id !== bill.id)); notify('Bill deleted.') } catch (requestError) { setError(apiErrorMessage(requestError)) } }}><Trash2 size={18} /></button></div>
                  </div>
                ))}
                {!historyLoading && !error && filteredBills.length === 0 ? <div className="col-span-full mt-4"><EmptyState icon={Pencil} title={bills.length ? 'No bills match this filter' : 'No bills recorded yet'} description={bills.length ? 'Try another utility filter or add a new monthly bill.' : 'Record a bill to compare your actual utility costs over time.'} actionLabel="Add a bill" onAction={() => { setUtilityFilter(''); openForm('bill') }} /></div> : null}
              </div>
            </AppCard>
          </>
        ) : (
          <AppCard className="max-[900px]:overflow-x-auto p-[24px_32px] [&_h2]:mt-2 [&_h2]:text-(--body) [&_h2]:tracking-[-5%] overflow-hidden rounded-3xl">
            <h2>Rates for {home?.name || 'Family House'}</h2>
            <div className="max-[900px]:min-w-190 grid mt-4">
              <div className="grid grid-cols-[1.2fr_1.2fr_1.2fr_1.2fr_100px] items-center gap-8 [border-bottom:1px_solid_var(--border)] text-(--text) font-medium min-h-12"><span>Effective month</span><span>Utility</span><span>Rate</span><span>Source</span><span>Actions</span></div>
              {rates.map((rate) => (
                <div className="grid grid-cols-[1.2fr_1.2fr_1.2fr_1.2fr_100px] p-[1rem_0px] items-center [border-top:1px_solid_var(--border)] text-(--text) [&_strong]:text-(--body) gap-4 [border-bottom:1px_solid_var(--border)] [&_>_div]:flex [&_>_div]:gap-1 [&_button]:w-9 [&_button]:h-9 [&_button]:grid [&_button]:place-items-center [&_button]:[border:0] [&_button]:rounded-lg [&_button]:[background:transparent] [&_button]:text-(--primary) [&_button]:cursor-pointer max-[900px]:grid-cols-[1fr_70px_60px_80px]" key={rate.id}>
                  <strong>{monthName(rate.effectiveMonth.slice(0, 7))}</strong><span>{utilityName(rate.type)}</span><strong>{money(rate.ratePerUnit)} / {unit(rate.type)}</strong><span>Home rate</span>
                  <div><button type="button" aria-label="Edit rate" onClick={() => { setForm({ month: rate.effectiveMonth.slice(0, 7), type: rate.type, consumption: '', amountPhp: '', rate: String(rate.ratePerUnit) }); setEditRecord(rate); setModal('rate') }}><Pencil size={18} /></button><button type="button" aria-label="Delete rate" onClick={async () => { try { await runWithLoading(() => api.delete(`/homes/${homeId}/rates/${rate.id}`)); setRates((current) => current.filter((item) => item.id !== rate.id)); notify('Rate deleted.') } catch (requestError) { setError(apiErrorMessage(requestError)) } }}><Trash2 size={18} /></button></div>
                </div>
              ))}
              {!historyLoading && !error && rates.length === 0 ? <div className="col-span-full mt-4"><EmptyState icon={Pencil} title="No rates recorded yet" description="Add your home’s electricity or water rate so Synergize can estimate utility costs." actionLabel="Add a rate" onAction={() => openForm('rate')} /></div> : null}
            </div>
          </AppCard>
        )}

        {modal ? (
          <div className="mobile-sheet-backdrop fixed z-[100] inset-0 grid place-items-center [background:rgba(32,51,66,0.28)] [backdrop-filter:blur(2px)] p-6" onMouseDown={(event) => event.target === event.currentTarget && setModal(null)}>
            <section className="history-action-sheet mobile-sheet-panel w-[min(760px,calc(100vw-48px))] overflow-hidden rounded-3xl [background:white] [box-shadow:0_20px_60px_rgba(32,51,66,0.18)] [&_header]:h-19 [&_header]:flex [&_header]:items-center [&_header]:justify-between [&_header]:[border-bottom:1px_solid_var(--border)] [&_header]:p-[0_24px] [&_header_h2]:m-0 [&_header_h2]:text-(--body) [&_header_button]:w-10 [&_header_button]:h-10 [&_header_button]:[border:0] [&_header_button]:rounded-2.5 [&_header_button]:[background:#edf0f1] [&_footer]:h-21 [&_footer]:flex [&_footer]:items-center [&_footer]:justify-end [&_footer]:gap-4 [&_footer]:[border-top:1px_solid_var(--border)] [&_footer]:p-[0_24px] [&_footer_button:first-child]:h-13.5 [&_footer_button:first-child]:[border:1px_solid_var(--border)] [&_footer_button:first-child]:rounded-3.5 [&_footer_button:first-child]:[background:white] [&_footer_button:first-child]:p-[0_24px] [&_footer_button:first-child]:text-(--body) [&_footer_button:first-child]:font-semibold" role="dialog" aria-modal="true">
              <header><h2>{modal === 'bill' ? 'Add monthly bill' : 'Add utility rate'}</h2><button type="button" onClick={() => setModal(null)}>×</button></header>
              <form onSubmit={saveRecord}>
                {modal === 'bill' ? (
                  <div className="max-[600px]:grid-cols-[1fr] grid grid-cols-[1fr_1fr] gap-4 p-6">
                    <FormField id="bill-month" label="Billing month" type="month" value={form.month} onChange={(event) => setForm((current) => ({ ...current, month: event.target.value }))} required />
                    <label className="grid gap-2 text-(--text) font-medium [&_select]:h-16 [&_select]:[border:1px_solid_#e3e2e2] [&_select]:rounded-2xl [&_select]:bg-white [&_select]:p-[0_16px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium"><span>Utility</span><select value={form.type} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}><option value="electricity">Electricity</option><option value="water">Water</option></select></label>
                    <FormField id="bill-consumption" label={`Consumption (${unit(form.type)})`} type="number" placeholder="Enter consumption" value={form.consumption} onChange={(event) => setForm((current) => ({ ...current, consumption: event.target.value }))} required />
                    <FormField id="bill-amount" label="Amount (PHP)" type="number" placeholder="Enter amount in PHP" value={form.amountPhp} onChange={(event) => setForm((current) => ({ ...current, amountPhp: event.target.value }))} required />
                  </div>
                ) : (
                  <div className="max-[600px]:grid-cols-[1fr] grid grid-cols-[1fr_1fr] gap-4 p-6">
                    <FormField id="rate-month" label="Effective month" type="month" placeholder="Select month" value={form.month} onChange={(event) => setForm((current) => ({ ...current, month: event.target.value }))} required />
                    <label className="grid gap-2 text-(--text) font-medium [&_select]:h-16 [&_select]:[border:1px_solid_#e3e2e2] [&_select]:rounded-2xl [&_select]:bg-white [&_select]:p-[0_16px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium"><span>Utility</span><select value={form.type} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}><option value="electricity">Electricity</option><option value="water">Water</option></select></label>
                    <FormField id="rate-value" label={`Rate (PHP / ${unit(form.type)})`} type="number" placeholder="Enter rate" value={form.rate} onChange={(event) => setForm((current) => ({ ...current, rate: event.target.value }))} required />
                    <FormField id="rate-source" label="Source" value="Own rate" readOnly />
                  </div>
                )}
                {error ? <p className="m-0 px-6 text-sm text-red-700" role="alert">{error}</p> : null}
                <footer><AppButton onClick={() => setModal(null)}>Cancel</AppButton><AppButton type="submit">Save</AppButton></footer>
              </form>
            </section>
          </div>
        ) : null}
      </main>
    </AppShell>
  )
}
