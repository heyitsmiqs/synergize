import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Moon, Settings as SettingsIcon, Sun } from 'lucide-react'
import AppShell from '../../components/AppShell'
import AppCard from '../../components/AppCard'
import AppButton from '../../components/AppButton'
import AppDialog from '../../components/AppDialog'
import FormField from '../../components/FormField'
import SelectField from '../../components/SelectField'
import PageHeader from '../../components/PageHeader'
import ProfileAvatar from '../../components/ProfileAvatar'
import { useApp } from '../../context/AppContext'

const normalizeProfile = (value) => ({ ...value, birthdate: value.birthdate ? String(value.birthdate).slice(0, 10) : '' })

export default function AccountSettingsPage() {
  const navigate = useNavigate()
  const { profile, setProfile, theme, setTheme, logout, restartOnboarding, api, apiErrorMessage, notify, runWithLoading } = useApp()
  const [form, setForm] = useState(() => normalizeProfile(profile))
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState('')
  const [dialog, setDialog] = useState(null)
  const [emailDraft, setEmailDraft] = useState('')
  const [deletePassword, setDeletePassword] = useState('')
  const [restartPassword, setRestartPassword] = useState('')
  const [dialogBusy, setDialogBusy] = useState(false)
  const [avatarUploading, setAvatarUploading] = useState(false)
  const avatarInput = useRef(null)
  const hasPassword = profile.hasPassword !== false

  const save = async (event) => {
    event.preventDefault()
    setError('')
    const updates = { ...form }
    delete updates.email
    delete updates.profilePicture
    delete updates.preferredTheme
    if (!updates.gender) delete updates.gender
    if (!updates.birthdate) delete updates.birthdate
    try {
      const user = await runWithLoading(() => api.patch('/users/me', updates).then(({ data }) => data.user))
      setProfile(user)
      setForm(normalizeProfile(user))
      notify('Profile saved.')
    } catch (requestError) { setError(apiErrorMessage(requestError)) }
  }

  const updatePassword = async () => {
    setError('')
    try {
      const payload = hasPassword ? { currentPassword, newPassword } : { newPassword }
      const { data } = await runWithLoading(() => api.patch('/users/me/password', payload))
      if (data.user) setProfile(data.user)
      setCurrentPassword('')
      setNewPassword('')
      notify(hasPassword ? 'Password updated.' : 'Password set.')
    } catch (requestError) { setError(apiErrorMessage(requestError)) }
  }

  const openEmailDialog = () => {
    setEmailDraft('')
    setError('')
    setDialog('email')
  }

  const changeEmail = async (event) => {
    event.preventDefault()
    setDialogBusy(true)
    try {
      const { data } = await runWithLoading(() => api.patch('/users/me/email', { email: emailDraft }))
      notify(data.message)
      setDialog(null)
    } catch (requestError) { setError(apiErrorMessage(requestError)) }
    finally { setDialogBusy(false) }
  }

  const uploadAvatar = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const data = new FormData()
    data.append('avatar', file)
    setError('')
    setAvatarUploading(true)
    try {
      const response = await runWithLoading(() => api.post('/users/me/avatar', data))
      setProfile(response.data.user)
      setForm((current) => ({ ...current, profilePicture: response.data.user.profilePicture }))
      notify('Profile photo updated.')
    } catch (requestError) { setError(apiErrorMessage(requestError)) }
    finally {
      setAvatarUploading(false)
      event.target.value = ''
    }
  }

  const openDeleteDialog = () => {
    setDeletePassword('')
    setError('')
    setDialog('delete-account')
  }

  const openRestartDialog = () => {
    setRestartPassword('')
    setError('')
    setDialog('restart-onboarding')
  }

  const redoOnboarding = async (event) => {
    event.preventDefault()
    setDialogBusy(true)
    try {
      await restartOnboarding(hasPassword ? { password: restartPassword } : { confirmEmail: restartPassword })
      setDialog(null)
      notify('Your home setup has been reset.')
      navigate('/onboarding', { replace: true })
    } catch (requestError) { setError(apiErrorMessage(requestError)) }
    finally { setDialogBusy(false) }
  }

  const removeAccount = async (event) => {
    event.preventDefault()
    setError('')
    setDialogBusy(true)
    try {
      const payload = hasPassword ? { password: deletePassword } : { confirmEmail: deletePassword }
      await runWithLoading(() => api.delete('/users/me', { data: payload }))
      setDialog(null)
      notify('Account deleted.')
      await logout()
    } catch (requestError) { setError(apiErrorMessage(requestError)) }
    finally { setDialogBusy(false) }
  }

  return (
    <AppShell collapsed>
      <main className="mx-auto w-full max-w-342.5 min-h-[calc(100vh-84px)] relative min-w-0">
        <PageHeader breadcrumb="Dashboard > Settings" title="Account settings" />
        <form className="max-[1200px]:grid-cols-[1fr_0.82fr] grid grid-cols-[1.05fr_0.95fr] gap-6 mt-0 max-[900px]:grid-cols-[minmax(0,1fr)] max-[600px]:grid-cols-[minmax(0,1fr)] max-[600px]:gap-4" onSubmit={save}>
          <AppCard className="rounded-4xl p-8 [&_h2]:mx-0 [&_h2]:mb-6 [&_h2]:text-(--body) max-[600px]:min-w-0 max-[600px]:p-4.5">
            <h2>Personal details</h2>
            <div className="flex items-center gap-4 mb-6 [&_>_span]:w-13 [&_>_span]:h-13 [&_>_span]:grid [&_>_span]:place-items-center [&_>_span]:rounded-full [&_>_span]:[background:var(--border)] [&_>_span]:text-(--body) [&_button]:[border:0] [&_button]:[background:transparent] [&_button]:text-(--body) [&_button]:font-semibold [&_button]:cursor-pointer">
              <ProfileAvatar profile={form} sizeClassName="size-13" />
              <button type="button" disabled={avatarUploading} onClick={() => avatarInput.current?.click()}>
                {avatarUploading ? 'Uploading photo…' : form.profilePicture?.url ? 'Change profile photo' : 'Upload profile photo'}
              </button>
              <input ref={avatarInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={uploadAvatar} />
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
              <button type="button" onClick={() => setForm(normalizeProfile(profile))}>Cancel</button>
            </div>
          </AppCard>
          <div className="max-[900px]:grid-cols-[1fr] grid gap-6 [align-content:start] max-[600px]:grid-cols-[minmax(0,1fr)]">
            <AppCard className="rounded-4xl p-8 [&_h2]:mx-0 [&_h2]:mb-6 [&_h2]:text-(--body) grid gap-4 max-[600px]:min-w-0 max-[600px]:p-4.5">
              <h2>Email &amp; security</h2>
              <FormField id="account-email" label="Email address" type="email" value={form.email || ''} readOnly />
              <div className="[&_button]:[border:0] [&_button]:[background:transparent] [&_button]:text-(--body) [&_button]:font-semibold [&_button]:cursor-pointer flex justify-between text-(--text) max-[600px]:flex-wrap max-[600px]:gap-2"><span className={profile.emailVerified ? 'text-green-800' : 'text-[#b42318]'}>{profile.emailVerified ? 'Verified email' : 'Email not verified'}</span><button type="button" onClick={openEmailDialog}>Change email</button></div>
              {hasPassword ? (
                <FormField id="account-password" label="Current password" type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
              ) : (
                <p className="m-0 text-sm text-(--text)">Signed in with Google. Set a password below if you also want to sign in with your email.</p>
              )}
              <FormField id="account-new-password" label={hasPassword ? 'New password' : 'Set password'} type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
              <div className="max-[600px]:flex-col max-[600px]:items-stretch flex gap-4 mt-2 max-[600px]:gap-2.5">
                <AppButton type="button" onClick={updatePassword}>{hasPassword ? 'Update password' : 'Set password'}</AppButton>
                <button type="button" className="h-15 rounded-2xl border border-border bg-transparent px-6 font-semibold text-body cursor-pointer" onClick={openRestartDialog}>Redo onboarding</button>
                <button type="button" className="h-15 [border:0] rounded-2xl [background:#c83c3c] px-6 text-[white] font-semibold cursor-pointer" onClick={openDeleteDialog}>Delete account</button>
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
          {!dialog && error ? <p className="m-0 text-sm text-red-700" role="alert">{error}</p> : null}
        </form>
        {dialog === 'email' ? (
          <AppDialog
            title="Change email address"
            description="We’ll send a confirmation link to your new address. Your current address stays in place until you confirm it."
            onClose={() => setDialog(null)}
            onSubmit={changeEmail}
            submitLabel="Send confirmation link"
            busy={dialogBusy}
            error={error}
          >
            <FormField id="change-email-address" label="New email address" type="email" autoComplete="email" placeholder="you@example.com" value={emailDraft} onChange={(event) => setEmailDraft(event.target.value)} required autoFocus />
          </AppDialog>
        ) : null}
        {dialog === 'delete-account' ? (
          <AppDialog
            title="Delete your account?"
            description={hasPassword
              ? 'This permanently deletes your account and every home and its related data. This action cannot be undone. Enter your password to confirm.'
              : `This permanently deletes your account and every home and its related data. This action cannot be undone. Type ${profile.email} to confirm.`}
            onClose={() => setDialog(null)}
            onSubmit={removeAccount}
            submitLabel="Delete account"
            cancelLabel="Keep account"
            destructive
            busy={dialogBusy}
            error={error}
          >
            {hasPassword ? (
              <FormField id="delete-account-password" label="Password" type="password" autoComplete="current-password" value={deletePassword} onChange={(event) => setDeletePassword(event.target.value)} required autoFocus />
            ) : (
              <FormField id="delete-account-email" label="Confirm email address" type="email" placeholder={profile.email} value={deletePassword} onChange={(event) => setDeletePassword(event.target.value)} required autoFocus />
            )}
          </AppDialog>
        ) : null}
        {dialog === 'restart-onboarding' ? (
          <AppDialog
            title="Start fresh?"
            description={hasPassword
              ? 'This removes all home profiles and their appliances, water activities, bills, rates, and advisor conversations. Your account, email, password, and personal details will stay. You’ll return to onboarding to set up a home again. Enter your password to confirm.'
              : `This removes all home profiles and their appliances, water activities, bills, rates, and advisor conversations. Your account, email, and personal details will stay. You’ll return to onboarding to set up a home again. Type ${profile.email} to confirm.`}
            onClose={() => setDialog(null)}
            onSubmit={redoOnboarding}
            submitLabel="Delete home data and restart"
            cancelLabel="Keep my data"
            destructive
            busy={dialogBusy}
            error={error}
          >
            {hasPassword ? (
              <FormField id="restart-onboarding-password" label="Password" type="password" autoComplete="current-password" value={restartPassword} onChange={(event) => setRestartPassword(event.target.value)} required autoFocus />
            ) : (
              <FormField id="restart-onboarding-email" label="Confirm email address" type="email" placeholder={profile.email} value={restartPassword} onChange={(event) => setRestartPassword(event.target.value)} required autoFocus />
            )}
          </AppDialog>
        ) : null}
      </main>
    </AppShell>
  )
}
