import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Pencil, Trash2 } from 'lucide-react'
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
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
      <main className="history-page max-[900px]:px-[16px] max-[900px]:w-full min-h-[calc(100vh-84px)] relative w-[min(1370px,calc(100%-64px))] m-[0_auto] pt-[24px] max-[900px]:min-w-0">
        <header className="history-page__heading grid gap-[10px] [&_p]:m-0 [&_p]:text-(--text) [&_p]:font-semibold [&_p]:uppercase [&_p]:tracking-[0.04em] [&_h1]:m-0 [&_h1]:text-(--body) [&_h1]:leading-none [&_h1]:tracking-[-2.4px] [&_span]:text-(--text)">
          <p>{(home?.name || 'Family House').toUpperCase()} &gt; History</p>
          <h1>History</h1>
          <span>{tab === 'bills'
            ? 'Compare your actual bills with your estimated consumption.'
            : 'Keep your monthly utility rates accurate and up to date.'}</span>
        </header>

        <div className="history-page__toolbar max-[900px]:h-auto max-[900px]:flex-col max-[900px]:items-stretch max-[900px]:gap-[12px] max-[600px]:mb-[16px] h-[86px] flex items-end justify-between mb-[24px] [&_>_.app-button]:min-h-[54px]">
          <div className="history-tabs flex gap-[8px] mb-[16px] [&_button]:h-[46px] [&_button]:[border:0] [&_button]:rounded-[12px] [&_button]:[background:transparent] [&_button]:p-[0_20px] [&_button]:text-(--text) [&_button]:font-semibold [&_button]:cursor-pointer [&_button.active]:[background:var(--body)] [&_button.active]:text-[white] h-[54px] items-center rounded-[16px] [background:#edf0f1] p-[4px] [&_button]:min-w-[86px] [&_button.active]:[box-shadow:0_4px_10px_rgba(32,51,66,0.12)]" role="tablist">
            <button type="button" className={tab === 'bills' ? 'active' : ''} onClick={() => setTab('bills')}>Bills</button>
            <button type="button" className={tab === 'rates' ? 'active' : ''} onClick={() => setTab('rates')}>Rates</button>
          </div>
          {tab === 'bills' ? (
            <div className="history-bill-actions max-[900px]:items-stretch max-[900px]:[&_select]:min-w-0 max-[900px]:[&_select]:flex-1 max-[600px]:flex-col flex items-center gap-[16px] [&_select]:h-[54px] [&_select]:min-w-[260px] [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-[14px] [&_select]:[background:white] [&_select]:p-[0_16px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium [&_.app-button]:min-h-[54px]">
              <select aria-label="Filter utility"><option>All utilities</option><option>Electricity</option><option>Water</option></select>
              <AppButton onClick={() => setModal('bill')}>+ Add bill</AppButton>
            </div>
          ) : (
            <AppButton onClick={() => setModal('rate')}>+ Add rate</AppButton>
          )}
        </div>

        {tab === 'bills' ? (
          <>
            <AppCard className="history-chart-card min-h-[320px] p-[24px_32px_16px] mb-[24px] rounded-[24px] [&_h2]:m-0 [&_h2]:text-(--body) [&_>_p]:m-[6px_0_0] [&_>_p]:text-(--text) [&_>_small]:text-(--text)">
              <div className="mb-4">
                <h2>Monthly utility bills</h2>
                <p>Based on electricity and water consumption estimates</p>
              </div>
              <div className="history-chart h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} barCategoryGap="28%">
                    <XAxis dataKey="month" axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Bar dataKey="bill" fill="#3e97af" radius={[6, 6, 0, 0]} barSize={44} label={{ position: 'top', formatter: (value) => `₱${value}`, fill: '#203342', fontSize: 12 }} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </AppCard>
            <AppCard className="history-table-card max-[900px]:overflow-x-auto p-[24px_32px] [&_h2]:m-0 [&_h2]:text-(--body) [&_h2]:tracking-[-1.2px] overflow-hidden rounded-[24px]">
              <h2>Recorded bills</h2>
              <div className="history-table max-[900px]:min-w-[760px] grid mt-[16px]">
                <div className="history-table__header grid grid-cols-[1.2fr_1.2fr_1.2fr_1.2fr_100px] items-center gap-[16px] min-h-[38px] [border-bottom:1px_solid_#edf0f1] text-(--text) font-medium"><span>Month</span><span>Utility</span><span>Consumption</span><span>Amount</span><span>Actions</span></div>
                {bills.map((bill) => (
                  <div className="history-table__row min-h-[48px] grid grid-cols-[1.2fr_1.2fr_1.2fr_1.2fr_100px] items-center [border-top:1px_solid_#edf0f1] text-(--text) [&_strong]:text-(--body) gap-[16px] [border-bottom:1px_solid_#edf0f1] [&_>_div]:flex [&_>_div]:gap-[4px] [&_button]:w-[36px] [&_button]:h-[36px] [&_button]:grid [&_button]:place-items-center [&_button]:[border:0] [&_button]:rounded-[8px] [&_button]:[background:transparent] [&_button]:text-(--primary) [&_button]:cursor-pointer max-[900px]:grid-cols-[1fr_70px_60px_80px]" key={bill.id}>
                    <strong>{bill.month}</strong><span>{bill.utility}</span><span>{bill.consumption}</span><strong>{bill.amount}</strong>
                    <div><button type="button" aria-label="Edit bill"><Pencil size={18} /></button><button type="button" aria-label="Delete bill" onClick={() => setBills((current) => current.filter((item) => item.id !== bill.id))}><Trash2 size={18} /></button></div>
                  </div>
                ))}
              </div>
            </AppCard>
          </>
        ) : (
          <AppCard className="history-table-card history-rates-card max-[900px]:overflow-x-auto p-[24px_32px] [&_h2]:m-0 [&_h2]:text-(--body) [&_h2]:tracking-[-1.2px] overflow-hidden rounded-[24px]">
            <h2>Rates for {home?.name || 'Family House'}</h2>
            <div className="history-table max-[900px]:min-w-[760px] grid mt-[16px]">
              <div className="history-table__header history-rates-header grid grid-cols-[1.2fr_1.2fr_1.2fr_1.2fr_100px] items-center gap-[16px] min-h-[38px] [border-bottom:1px_solid_#edf0f1] text-(--text) font-medium min-h-[48px]"><span>Effective month</span><span>Utility</span><span>Rate</span><span>Source</span><span>Actions</span></div>
              {rates.map((rate) => (
                <div className="history-table__row history-rates-row grid grid-cols-[1.2fr_1.2fr_1.2fr_1.2fr_100px] items-center [border-top:1px_solid_#edf0f1] text-(--text) [&_strong]:text-(--body) gap-[16px] [border-bottom:1px_solid_#edf0f1] [&_>_div]:flex [&_>_div]:gap-[4px] [&_button]:w-[36px] [&_button]:h-[36px] [&_button]:grid [&_button]:place-items-center [&_button]:[border:0] [&_button]:rounded-[8px] [&_button]:[background:transparent] [&_button]:text-(--primary) [&_button]:cursor-pointer max-[900px]:grid-cols-[1fr_70px_60px_80px]" key={rate.id}>
                  <strong>{rate.month}</strong><span>{rate.utility}</span><strong>{rate.rate}</strong><span>{rate.source}</span>
                  <div><button type="button" aria-label="Edit rate"><Pencil size={18} /></button><button type="button" aria-label="Delete rate" onClick={() => setRates((current) => current.filter((item) => item.id !== rate.id))}><Trash2 size={18} /></button></div>
                </div>
              ))}
            </div>
          </AppCard>
        )}

        {modal ? (
          <div className="history-modal-backdrop fixed z-30 inset-0 grid place-items-center [background:rgba(32,51,66,0.28)] [backdrop-filter:blur(2px)] p-[24px]" onMouseDown={(event) => event.target === event.currentTarget && setModal(null)}>
            <section className="history-modal w-[min(760px,calc(100vw-48px))] overflow-hidden rounded-[24px] [background:white] [box-shadow:0_20px_60px_rgba(32,51,66,0.18)] [&_header]:h-[76px] [&_header]:flex [&_header]:items-center [&_header]:justify-between [&_header]:[border-bottom:1px_solid_#edf0f1] [&_header]:p-[0_24px] [&_header_h2]:m-0 [&_header_h2]:text-(--body) [&_header_button]:w-[40px] [&_header_button]:h-[40px] [&_header_button]:[border:0] [&_header_button]:rounded-[10px] [&_header_button]:[background:#edf0f1] [&_footer]:h-[84px] [&_footer]:flex [&_footer]:items-center [&_footer]:justify-end [&_footer]:gap-[16px] [&_footer]:[border-top:1px_solid_#edf0f1] [&_footer]:p-[0_24px] [&_footer_button:first-child]:h-[54px] [&_footer_button:first-child]:[border:1px_solid_var(--border)] [&_footer_button:first-child]:rounded-[14px] [&_footer_button:first-child]:[background:white] [&_footer_button:first-child]:p-[0_24px] [&_footer_button:first-child]:text-(--body) [&_footer_button:first-child]:font-semibold" role="dialog" aria-modal="true">
              <header><h2>{modal === 'bill' ? 'Add monthly bill' : 'Add utility rate'}</h2><button type="button" onClick={() => setModal(null)}>×</button></header>
              <form onSubmit={(event) => event.preventDefault()}>
                {modal === 'bill' ? (
                  <div className="history-modal__grid max-[600px]:grid-cols-[1fr] grid grid-cols-[1fr_1fr] gap-[16px] p-[24px]">
                    <FormField id="bill-month" label="Billing month" type="month" />
                    <label className="history-modal-select grid gap-[8px] text-(--text) font-medium [&_select]:h-[64px] [&_select]:[border:1px_solid_#e3e2e2] [&_select]:rounded-[16px] [&_select]:[background:white] [&_select]:p-[0_16px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium"><span>Utility</span><select><option>Electricity</option><option>Water</option></select></label>
                    <FormField id="bill-consumption" label="Consumption" type="number" />
                    <FormField id="bill-amount" label="Amount (PHP)" type="number" />
                  </div>
                ) : (
                  <div className="history-modal__grid max-[600px]:grid-cols-[1fr] grid grid-cols-[1fr_1fr] gap-[16px] p-[24px]">
                    <FormField id="rate-month" label="Effective month" type="month" />
                    <label className="history-modal-select grid gap-[8px] text-(--text) font-medium [&_select]:h-[64px] [&_select]:[border:1px_solid_#e3e2e2] [&_select]:rounded-[16px] [&_select]:[background:white] [&_select]:p-[0_16px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium"><span>Utility</span><select><option>Electricity</option><option>Water</option></select></label>
                    <FormField id="rate-value" label="Rate" type="number" />
                    <FormField id="rate-source" label="Source" value="Own rate" readOnly />
                  </div>
                )}
                <footer><button type="button" onClick={() => setModal(null)}>Cancel</button><AppButton type="submit" onClick={() => setModal(null)}>Save</AppButton></footer>
              </form>
            </section>
          </div>
        ) : null}
      </main>
    </AppShell>
  )
}
