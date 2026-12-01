import { useState } from 'react'
import { Moon, Settings as SettingsIcon, Sun } from 'lucide-react'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
import SelectField from '../../components/SelectField'
import PageHeader from '../../components/PageHeader'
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
      <main className="mx-auto w-full max-w-342.5 min-h-[calc(100vh-84px)] relative min-w-0">
        <PageHeader breadcrumb="Dashboard > Settings" title="Account settings" />
        <form className="max-[1200px]:grid-cols-[1fr_0.82fr] grid grid-cols-[1.05fr_0.95fr] gap-6 mt-0 max-[900px]:grid-cols-[minmax(0,1fr)] max-[600px]:grid-cols-[minmax(0,1fr)] max-[600px]:gap-4" onSubmit={save}>
          <AppCard className="rounded-4xl p-8 [&_h2]:mx-0 [&_h2]:mb-6 [&_h2]:text-(--body) max-[600px]:min-w-0 max-[600px]:p-4.5">
            <h2>Personal details</h2>
            <div className="flex items-center gap-4 mb-6 [&_>_span]:w-13 [&_>_span]:h-13 [&_>_span]:grid [&_>_span]:place-items-center [&_>_span]:rounded-full [&_>_span]:[background:var(--border)] [&_>_span]:text-(--body) [&_button]:[border:0] [&_button]:[background:transparent] [&_button]:text-(--body) [&_button]:font-semibold [&_button]:cursor-pointer">
              <span>{form.firstName?.[0] || 'J'}</span>
              <button type="button">Change profile photo</button>
            </div>
            <div className="max-[600px]:grid-cols-[minmax(0,1fr)] grid grid-cols-[1fr_1fr] gap-4">
              <FormField id="account-first" label="First name" value={form.firstName || ''} onChange={(event) => setForm((current) => ({ ...current, firstName: event.target.value }))} />
              <FormField id="account-middle" label="Middle name" value={form.middleName || ''} placeholder="Not set" onChange={(event) => setForm((current) => ({ ...current, middleName: event.target.value }))} />
              <FormField id="account-last" label="Last name" value={form.lastName || ''} onChange={(event) => setForm((current) => ({ ...current, lastName: event.target.value }))} />
              <FormField id="account-suffix" label="Suffix" value={form.suffix || ''} placeholder="Not set" onChange={(event) => setForm((current) => ({ ...current, suffix: event.target.value }))} />
              <FormField id="account-nickname" label="Nickname" value={form.nickname || ''} onChange={(event) => setForm((current) => ({ ...current, nickname: event.target.value }))} />
              <FormField id="account-username" label="Username" value={form.username || ''} onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))} />
              <SelectField id="account-gender" label="Gender (optional)" selectClassName="min-h-16" value={form.gender || ''} onChange={(event) => setForm((current) => ({ ...current, gender: event.target.value }))} options={[
                { value: '', label: 'Prefer not to say' },
                { value: 'female', label: 'Female' },
                { value: 'male', label: 'Male' },
                { value: 'non-binary', label: 'Non-binary' },
                { value: 'prefer-not-to-say', label: 'Prefer not to say' },
              ]} />
              <FormField id="account-birthdate" label="Birthdate (optional)" type="date" value={form.birthdate || ''} onChange={(event) => setForm((current) => ({ ...current, birthdate: event.target.value }))} />
              <FormField id="account-address" label="Address (optional)" value={form.address || ''} placeholder="Enter your address" onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))} className="col-[1/3] max-[600px]:col-auto" />
            </div>
            <div className="max-[600px]:flex-col max-[600px]:items-stretch flex gap-6 mt-6 [&_button:last-child]:[border:0] [&_button:last-child]:[background:transparent] [&_button:last-child]:text-(--text) [&_button:last-child]:font-semibold max-[600px]:gap-2.5">
              <AppButton type="submit">Save profile</AppButton>
              <button type="button" onClick={() => setForm(profile)}>Cancel</button>
            </div>
          </AppCard>
          <div className="max-[900px]:grid-cols-[1fr] grid gap-6 [align-content:start] max-[600px]:grid-cols-[minmax(0,1fr)]">
            <AppCard className="rounded-4xl p-8 [&_h2]:mx-0 [&_h2]:mb-6 [&_h2]:text-(--body) grid gap-4 max-[600px]:min-w-0 max-[600px]:p-4.5">
              <h2>Email &amp; security</h2>
              <FormField id="account-email" label="Email address" type="email" value={form.email || ''} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} />
              <div className="[&_button]:[border:0] [&_button]:[background:transparent] [&_button]:text-(--body) [&_button]:font-semibold [&_button]:cursor-pointer flex justify-between text-(--text) max-[600px]:flex-wrap max-[600px]:gap-2"><span>Verified email</span><button type="button">Change email →</button></div>
              <FormField id="account-password" label="Current password" type="password" value="••••••••" readOnly />
              <FormField id="account-new-password" label="New password" type="password" placeholder="••••••••" />
              <div className="max-[600px]:flex-col max-[600px]:items-stretch flex gap-4 mt-2 max-[600px]:gap-2.5">
                <AppButton type="button">Update password</AppButton>
                <button type="button" className="h-15 [border:0] rounded-2xl [background:#c83c3c] px-6 text-[white] font-semibold cursor-pointer" onClick={() => window.confirm('Delete your account and every home?') && logout()}>Delete account</button>
              </div>
            </AppCard>
            <AppCard className="rounded-4xl p-8 [&_h2]:mx-0 [&_h2]:mb-6 [&_h2]:text-(--body) max-[600px]:min-w-0 max-[600px]:p-4.5">
              <h2>Appearance</h2>
              <div className="max-[600px]:grid-cols-3 grid grid-cols-[repeat(3,1fr)] gap-4 [&_button]:h-37.5 [&_button]:grid [&_button]:place-items-center [&_button]:content-center [&_button]:gap-3 [&_button]:[border:1px_solid_var(--border)] [&_button]:rounded-2xl [&_button]:[background:white] [&_button]:text-(--body) [&_button]:cursor-pointer [&_button.active]:[border:2px_solid_var(--primary)] [&_button.active]:[background:#edf7f9] max-[600px]:gap-2 max-[600px]:[&_button]:h-28 max-[600px]:[&_button]:min-w-0">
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
