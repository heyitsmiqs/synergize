import { useState } from 'react'
import { Moon, Settings as SettingsIcon, Sun } from 'lucide-react'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
import { useApp } from '../../context/AppContext'

export default function AccountSettingsPage() {
  const { profile, setProfile, theme, setTheme, logout } = useApp()
  const [form, setForm] = useState(profile)

  const save = (event) => {
    event.preventDefault()
    setProfile(form)
  }

  return (
    <AppShell collapsed>
      <main className="account-settings-page max-[900px]:px-[16px] min-h-[calc(100vh-84px)] relative [&_header]:grid [&_header]:gap-[10px] [&_header_p]:m-0 [&_header_p]:text-(--text) [&_header_p]:font-semibold [&_header_p]:uppercase [&_header_p]:tracking-[0.04em] [&_header_h1]:m-0 [&_header_h1]:text-(--body) [&_header_h1]:leading-none [&_header_h1]:tracking-[-2.4px] w-[min(1370px,calc(100%-64px))] m-[0_auto] pt-[24px] max-[900px]:w-full max-[900px]:min-w-0 max-[600px]:w-full max-[600px]:m-0 max-[600px]:pt-[16px]">
        <header><p>DASHBOARD &gt; SETTINGS</p><h1>Account settings</h1></header>
        <form className="account-settings-page__grid max-[1200px]:grid-cols-[1fr_0.82fr] grid grid-cols-[1.05fr_0.95fr] gap-[24px] mt-[32px] max-[900px]:grid-cols-[minmax(0,1fr)] max-[600px]:grid-cols-[minmax(0,1fr)] max-[600px]:gap-[16px] max-[600px]:mt-[16px]" onSubmit={save}>
          <AppCard className="account-personal-card rounded-[32px] p-[32px] [&_h2]:m-[0_0_24px] [&_h2]:text-(--body) max-[600px]:min-w-0 max-[600px]:p-[18px]">
            <h2>Personal details</h2>
            <div className="account-avatar-row flex items-center gap-[16px] mb-[24px] [&_>_span]:w-[52px] [&_>_span]:h-[52px] [&_>_span]:grid [&_>_span]:place-items-center [&_>_span]:rounded-[50%] [&_>_span]:[background:var(--border)] [&_>_span]:text-(--body) [&_button]:[border:0] [&_button]:[background:transparent] [&_button]:text-(--body) [&_button]:font-semibold [&_button]:cursor-pointer">
              <span>{form.firstName?.[0] || 'J'}</span>
              <button type="button">Change profile photo</button>
            </div>
            <div className="account-settings-grid max-[600px]:grid-cols-[minmax(0,1fr)] grid grid-cols-[1fr_1fr] gap-[16px]">
              <FormField id="account-first" label="First name" value={form.firstName || ''} onChange={(event) => setForm((current) => ({ ...current, firstName: event.target.value }))} />
              <FormField id="account-middle" label="Middle name" value={form.middleName || ''} placeholder="Not set" onChange={(event) => setForm((current) => ({ ...current, middleName: event.target.value }))} />
              <FormField id="account-last" label="Last name" value={form.lastName || ''} onChange={(event) => setForm((current) => ({ ...current, lastName: event.target.value }))} />
              <FormField id="account-suffix" label="Suffix" value={form.suffix || ''} placeholder="Not set" onChange={(event) => setForm((current) => ({ ...current, suffix: event.target.value }))} />
              <FormField id="account-nickname" label="Nickname" value={form.nickname || ''} onChange={(event) => setForm((current) => ({ ...current, nickname: event.target.value }))} />
              <FormField id="account-username" label="Username" value={form.username || ''} onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))} />
              <label className="account-settings-select grid gap-[8px] text-(--text) font-medium [&_select]:h-[64px] [&_select]:[border:1px_solid_#e3e2e2] [&_select]:rounded-[16px] [&_select]:[background:white] [&_select]:p-[0_16px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium"><span>Gender (optional)</span><select><option>Prefer not to say</option><option>Female</option><option>Male</option></select></label>
              <FormField id="account-birthdate" label="Birthdate (optional)" type="date" />
              <FormField id="account-address" label="Address (optional)" value={form.address || 'Quezon City'} onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))} className="account-settings-address col-[1/3] max-[600px]:col-auto" />
            </div>
            <div className="account-settings-actions max-[600px]:flex-col max-[600px]:items-stretch flex gap-[24px] mt-[24px] [&_button:last-child]:[border:0] [&_button:last-child]:[background:transparent] [&_button:last-child]:text-(--text) [&_button:last-child]:font-semibold max-[600px]:gap-[10px]">
              <AppButton type="submit">Save profile</AppButton>
              <button type="button" onClick={() => setForm(profile)}>Cancel</button>
            </div>
          </AppCard>
          <div className="account-settings-side max-[900px]:grid-cols-[1fr] grid gap-[24px] [align-content:start] max-[600px]:grid-cols-[minmax(0,1fr)]">
            <AppCard className="account-security-card rounded-[32px] p-[32px] [&_h2]:m-[0_0_24px] [&_h2]:text-(--body) grid gap-[16px] max-[600px]:min-w-0 max-[600px]:p-[18px]">
              <h2>Email &amp; security</h2>
              <FormField id="account-email" label="Email address" type="email" value={form.email || ''} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} />
              <div className="account-verified [&_button]:[border:0] [&_button]:[background:transparent] [&_button]:text-(--body) [&_button]:font-semibold [&_button]:cursor-pointer flex justify-between text-(--text) max-[600px]:flex-wrap max-[600px]:gap-[8px]"><span>Verified email</span><button type="button">Change email →</button></div>
              <FormField id="account-password" label="Current password" type="password" value="••••••••" readOnly />
              <FormField id="account-new-password" label="New password" type="password" placeholder="••••••••" />
              <div className="account-security-actions max-[600px]:flex-col max-[600px]:items-stretch flex gap-[16px] mt-[8px] max-[600px]:gap-[10px]">
                <AppButton type="button">Update password</AppButton>
                <button type="button" className="delete-account h-[60px] [border:0] rounded-[16px] [background:#c83c3c] p-[0_24px] text-[white] font-semibold cursor-pointer" onClick={() => window.confirm('Delete your account and every home?') && logout()}>Delete account</button>
              </div>
            </AppCard>
            <AppCard className="account-appearance-card rounded-[32px] p-[32px] [&_h2]:m-[0_0_24px] [&_h2]:text-(--body) max-[600px]:min-w-0 max-[600px]:p-[18px]">
              <h2>Appearance</h2>
              <div className="account-theme-options max-[600px]:grid-cols-3 grid grid-cols-[repeat(3,1fr)] gap-[16px] [&_button]:h-[150px] [&_button]:grid [&_button]:place-items-center [&_button]:content-center [&_button]:gap-[12px] [&_button]:[border:1px_solid_var(--border)] [&_button]:rounded-[16px] [&_button]:[background:white] [&_button]:text-(--body) [&_button]:cursor-pointer [&_button.active]:[border:2px_solid_var(--primary)] [&_button.active]:[background:#edf7f9] max-[600px]:gap-[8px] max-[600px]:[&_button]:h-[112px] max-[600px]:[&_button]:min-w-0">
                {[
                  { value: 'light', label: 'Light', icon: Sun },
                  { value: 'dark', label: 'Dark', icon: Moon },
                  { value: 'system', label: 'System', icon: SettingsIcon },
                ].map(({ value, label, icon: Icon }) => (
                  <button type="button" key={value} className={theme === value ? 'active' : ''} onClick={() => setTheme(value)}><Icon size={24} /><span>{label}</span></button>
                ))}
              </div>
            </AppCard>
          </div>
        </form>
      </main>
    </AppShell>
  )
}
