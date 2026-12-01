import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Pencil, Trash2 } from 'lucide-react'
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
import PageHeader from '../../components/PageHeader'
import { useApp } from '../../context/AppContext'

export default function HistoryPage() {
  const { homeId } = useParams()
  const { homes } = useApp()
  const home = homes.find((item) => item.id === homeId)
  const [tab, setTab] = useState('bills')
  const [modal, setModal] = useState(null)
  const [bills, setBills] = useState([
    { id: 1, month: 'May 2026', utility: 'Electricity', consumption: '152 kWh', amount: '₱1,824.00' },
    { id: 2, month: 'May 2026', utility: 'Water', consumption: '15.5 m³', amount: '₱620.00' },
    { id: 3, month: 'April 2026', utility: 'Electricity', consumption: '155 kWh', amount: '₱1,860.00' },
  ])
  const [rates, setRates] = useState([
    { id: 1, month: 'June 2026', utility: 'Electricity', rate: '₱12.00 / kWh', source: 'Own rate' },
    { id: 2, month: 'June 2026', utility: 'Water', rate: '₱40.00 / m³', source: 'Own rate' },
    { id: 3, month: 'May 2026', utility: 'Electricity', rate: '₱12.00 / kWh', source: 'Own rate' },
  ])

  const chartData = [
    { month: 'Jan', bill: 2680 }, { month: 'Feb', bill: 2700 },
    { month: 'Mar', bill: 2560 }, { month: 'Apr', bill: 2510 },
    { month: 'May', bill: 2444 }, { month: 'Jun', bill: 2408 },
  ]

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

        <div className="max-[900px]:h-auto max-[900px]:flex-col max-[900px]:items-stretch max-[900px]:gap-3 max-[600px]:mb-4 h-21.5 flex items-end justify-between mb-6">
          <div className="flex gap-2 mb-4 [&_button]:h-11.5 [&_button]:[border:0] [&_button]:rounded-xl [&_button]:[background:transparent] [&_button]:p-[0_20px] [&_button]:text-(--text) [&_button]:font-semibold [&_button]:cursor-pointer [&_button.active]:[background:var(--body)] [&_button.active]:text-[white] h-13.5 items-center rounded-2xl [background:#edf0f1] p-1 [&_button]:min-w-21.5 [&_button.active]:[box-shadow:0_4px_10px_rgba(32,51,66,0.12)]" role="tablist">
            <button type="button" className={tab === 'bills' ? 'active' : ''} onClick={() => setTab('bills')}>Bills</button>
            <button type="button" className={tab === 'rates' ? 'active' : ''} onClick={() => setTab('rates')}>Rates</button>
          </div>
          {tab === 'bills' ? (
            <div className="max-[900px]:items-stretch max-[900px]:[&_select]:min-w-0 max-[900px]:[&_select]:flex-1 max-[600px]:flex-col flex items-center gap-4 [&_select]:h-13.5 [&_select]:min-w-65 [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-3.5 [&_select]:bg-white [&_select]:p-[0_16px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium">
              <select aria-label="Filter utility"><option>All utilities</option><option>Electricity</option><option>Water</option></select>
              <AppButton onClick={() => setModal('bill')}>+ Add bill</AppButton>
            </div>
          ) : (
            <AppButton onClick={() => setModal('rate')}>+ Add rate</AppButton>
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
                    <XAxis dataKey="month" axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Bar dataKey="bill" fill="#3e97af" radius={[6, 6, 0, 0]} barSize={44} label={{ position: 'top', formatter: (value) => `₱${value}`, fill: '#203342', fontSize: 14 }} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </AppCard>
            <AppCard className="max-[900px]:overflow-x-auto p-[24px_32px] [&_h2]:mt-2 [&_h2]:text-(--body) [&_h2]:tracking-[-1.2px] overflow-hidden rounded-3xl">
              <h2>Recorded bills</h2>
              <div className="max-[900px]:min-w-190 grid mt-4">
                <div className="grid grid-cols-[1.2fr_1.2fr_1.2fr_1.2fr_100px] items-center gap-8 min-h-9.5 [border-bottom:1px_solid_#edf0f1] text-(--text) font-medium"><span>Month</span><span>Utility</span><span>Consumption</span><span>Amount</span><span>Actions</span></div>
                {bills.map((bill) => (
                  <div className="min-h-12 grid grid-cols-[1.2fr_1.2fr_1.2fr_1.2fr_100px] p-[1rem_0] items-center [border-top:1px_solid_#edf0f1] text-(--text) [&_strong]:text-(--body) gap-4 [border-bottom:1px_solid_#edf0f1] [&_>_div]:flex [&_>_div]:gap-1 [&_button]:w-9 [&_button]:h-9 [&_button]:grid [&_button]:place-items-center [&_button]:[border:0] [&_button]:rounded-lg [&_button]:[background:transparent] [&_button]:text-(--primary) [&_button]:cursor-pointer max-[900px]:grid-cols-[1fr_70px_60px_80px]" key={bill.id}>
                    <strong>{bill.month}</strong><span>{bill.utility}</span><span>{bill.consumption}</span><strong>{bill.amount}</strong>
                    <div><button type="button" aria-label="Edit bill"><Pencil size={18} /></button><button type="button" aria-label="Delete bill" onClick={() => setBills((current) => current.filter((item) => item.id !== bill.id))}><Trash2 size={18} /></button></div>
                  </div>
                ))}
              </div>
            </AppCard>
          </>
        ) : (
          <AppCard className="max-[900px]:overflow-x-auto p-[24px_32px] [&_h2]:mt-2 [&_h2]:text-(--body) [&_h2]:tracking-[-5%] overflow-hidden rounded-3xl">
            <h2>Rates for {home?.name || 'Family House'}</h2>
            <div className="max-[900px]:min-w-190 grid mt-4">
              <div className="grid grid-cols-[1.2fr_1.2fr_1.2fr_1.2fr_100px] items-center gap-8 [border-bottom:1px_solid_#edf0f1] text-(--text) font-medium min-h-12"><span>Effective month</span><span>Utility</span><span>Rate</span><span>Source</span><span>Actions</span></div>
              {rates.map((rate) => (
                <div className="grid grid-cols-[1.2fr_1.2fr_1.2fr_1.2fr_100px] p-[1rem_0px] items-center [border-top:1px_solid_#edf0f1] text-(--text) [&_strong]:text-(--body) gap-4 [border-bottom:1px_solid_#edf0f1] [&_>_div]:flex [&_>_div]:gap-1 [&_button]:w-9 [&_button]:h-9 [&_button]:grid [&_button]:place-items-center [&_button]:[border:0] [&_button]:rounded-lg [&_button]:[background:transparent] [&_button]:text-(--primary) [&_button]:cursor-pointer max-[900px]:grid-cols-[1fr_70px_60px_80px]" key={rate.id}>
                  <strong>{rate.month}</strong><span>{rate.utility}</span><strong>{rate.rate}</strong><span>{rate.source}</span>
                  <div><button type="button" aria-label="Edit rate"><Pencil size={18} /></button><button type="button" aria-label="Delete rate" onClick={() => setRates((current) => current.filter((item) => item.id !== rate.id))}><Trash2 size={18} /></button></div>
                </div>
              ))}
            </div>
          </AppCard>
        )}

        {modal ? (
          <div className="fixed z-30 inset-0 grid place-items-center [background:rgba(32,51,66,0.28)] [backdrop-filter:blur(2px)] p-6" onMouseDown={(event) => event.target === event.currentTarget && setModal(null)}>
            <section className="w-[min(760px,calc(100vw-48px))] overflow-hidden rounded-3xl [background:white] [box-shadow:0_20px_60px_rgba(32,51,66,0.18)] [&_header]:h-19 [&_header]:flex [&_header]:items-center [&_header]:justify-between [&_header]:[border-bottom:1px_solid_#edf0f1] [&_header]:p-[0_24px] [&_header_h2]:m-0 [&_header_h2]:text-(--body) [&_header_button]:w-10 [&_header_button]:h-10 [&_header_button]:[border:0] [&_header_button]:rounded-2.5 [&_header_button]:[background:#edf0f1] [&_footer]:h-21 [&_footer]:flex [&_footer]:items-center [&_footer]:justify-end [&_footer]:gap-4 [&_footer]:[border-top:1px_solid_#edf0f1] [&_footer]:p-[0_24px] [&_footer_button:first-child]:h-13.5 [&_footer_button:first-child]:[border:1px_solid_var(--border)] [&_footer_button:first-child]:rounded-3.5 [&_footer_button:first-child]:[background:white] [&_footer_button:first-child]:p-[0_24px] [&_footer_button:first-child]:text-(--body) [&_footer_button:first-child]:font-semibold" role="dialog" aria-modal="true">
              <header><h2>{modal === 'bill' ? 'Add monthly bill' : 'Add utility rate'}</h2><button type="button" onClick={() => setModal(null)}>×</button></header>
              <form onSubmit={(event) => event.preventDefault()}>
                {modal === 'bill' ? (
                  <div className="max-[600px]:grid-cols-[1fr] grid grid-cols-[1fr_1fr] gap-4 p-6">
                    <FormField id="bill-month" label="Billing month" type="month" />
                    <label className="grid gap-2 text-(--text) font-medium [&_select]:h-16 [&_select]:[border:1px_solid_#e3e2e2] [&_select]:rounded-2xl [&_select]:bg-white [&_select]:p-[0_16px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium"><span>Utility</span><select><option>Electricity</option><option>Water</option></select></label>
                    <FormField id="bill-consumption" label="Consumption" type="number" placeholder="Enter in kWh / liters" />
                    <FormField id="bill-amount" label="Amount (PHP)" type="number" placeholder="Enter amount in PHP" />
                  </div>
                ) : (
                  <div className="max-[600px]:grid-cols-[1fr] grid grid-cols-[1fr_1fr] gap-4 p-6">
                    <FormField id="rate-month" label="Effective month" type="month" placeholder="Select month" />
                    <label className="grid gap-2 text-(--text) font-medium [&_select]:h-16 [&_select]:[border:1px_solid_#e3e2e2] [&_select]:rounded-2xl [&_select]:bg-white [&_select]:p-[0_16px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium"><span>Utility</span><select><option>Electricity</option><option>Water</option></select></label>
                    <FormField id="rate-value" label="Rate" type="number" placeholder="Enter rate" />
                    <FormField id="rate-source" label="Source" value="Own rate" readOnly />
                  </div>
                )}
                <footer><AppButton onClick={() => setModal(null)}>Cancel</AppButton><AppButton type="submit" onClick={() => setModal(null)}>Save</AppButton></footer>
              </form>
            </section>
          </div>
        ) : null}
      </main>
    </AppShell>
  )
}
