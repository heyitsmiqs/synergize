import { useEffect, useRef, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Moon, Settings, Sun } from 'lucide-react'
import AppButton from '../../components/AppButton'
import FormField from '../../components/FormField'
import ProfileAvatar from '../../components/ProfileAvatar'
import { useApp } from '../../context/AppContext'

export default function OnboardingPage() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const { profile, setProfile, setTheme, completeOnboarding, api, apiErrorMessage } = useApp()
  const [step, setStep] = useState(0)
  const [nickname, setNickname] = useState('')
  const [selectedTheme, setSelectedTheme] = useState('system')
  const [photoName, setPhotoName] = useState('')
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [homeName, setHomeName] = useState('Family House')
  const [occupants, setOccupants] = useState(4)
  const [floorArea, setFloorArea] = useState(85)
  const [electricityEnabled, setElectricityEnabled] = useState(true)
  const [waterEnabled, setWaterEnabled] = useState(true)
  const [electricityRate, setElectricityRate] = useState('')
  const [waterRate, setWaterRate] = useState('')
  const [error, setError] = useState('')

  useEffect(() => () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview)
  }, [photoPreview])

  const finish = async () => {
    setError('')
    try {
      if (photoFile) {
        const avatar = new FormData()
        avatar.append('avatar', photoFile)
        const { data } = await api.post('/users/me/avatar', avatar)
        setProfile(data.user)
      }
      const homeId = await completeOnboarding({
        nickname,
        home: {
          name: homeName,
          occupants: Number(occupants),
          size: { value: Number(floorArea), unit: 'sqm' },
          electricityEnabled,
          waterEnabled,
        },
        rates: { electricity: electricityRate, water: waterRate },
      })
      navigate(`/app/h/${homeId}`)
    } catch (requestError) {
      setError(apiErrorMessage(requestError))
    }
  }

  const chooseTheme = (theme) => {
    setSelectedTheme(theme)
    setTheme(theme)
  }

  const back = () => setStep((value) => Math.max(0, value - 1))

  return (
    <main className="min-h-screen grid place-items-center relative overflow-hidden [background:#f5f5f5]">
      <img className="w-590.25 h-435.25 absolute left-[calc(50%-1180px)] -top-101.5 max-w-none pointer-events-none" src="/landing-background.svg" alt="" aria-hidden="true" />
      <Link className="flex items-center gap-1.75 absolute z-2 top-9 left-[clamp(24px,11.67vw,224px)] text-xl text-[#1c2a36] font-extrabold tracking-[-1.6px] [&_img]:size-10.5 [&_img]:object-contain max-[900px]:top-5" to="/" aria-label="Synergize home">
        <img src="/landing-icon.svg" alt="" aria-hidden="true" /><span>Synergize</span>
      </Link>

      {step === 0 ? (
        <section className="relative z-1 grid justify-items-center gap-8 text-center [&_img]:w-22.5 [&_img]:h-22.5 [&_img]:rounded-2xl [&_h1]:m-0 [&_h1]:text-[#151515] [&_h1]:tracking-[-3.2px] [&_p]:m-[-16px_0_0] [&_p]:text-(--text)">
          <img src="/synergize-icon.svg" alt="" aria-hidden="true" />
          <h1 className="text-5xl">Let’s get started at Synergize!</h1>
          <p>We’ll begin by setting up your profile and your first Home Profile!</p>
          <AppButton onClick={() => setStep(1)}>Continue</AppButton>
        </section>
      ) : null}

      {step === 1 ? (
        <section className="max-[600px]:w-[calc(100vw-24px)] max-[600px]:max-h-[calc(100vh-100px)] relative z-1 w-[min(855px,calc(100vw-48px))] min-h-80 flex flex-col justify-center gap-8 [border:2px_solid_var(--border)] rounded-12 [background:white] p-12 [&_h1]:m-0 [&_h1]:text-(--body) [&_h1]:tracking-[-2.4px] [&_h1]:text-center max-[900px]:w-[calc(100vw-32px)] max-[900px]:max-h-[calc(100vh-120px)] max-[900px]:overflow-y-auto max-[900px]:rounded-4xl max-[900px]:p-6">
          <h1>How would you like to be called?</h1>
          <FormField
            id="nickname"
            label="Your nickname"
            placeholder="e.g. Juan"
            value={nickname}
            onChange={(event) => setNickname(event.target.value)}
          />
          <div className="max-[600px]:flex-col max-[600px]:items-stretch flex items-center gap-8">
            <AppButton onClick={() => setStep(2)}>Continue</AppButton>
            <button className="[border:0] [background:transparent] text-(--primary) font-[Inter,sans-serif] font-medium cursor-pointer" type="button" onClick={() => setStep(2)}>Skip for now</button>
          </div>
        </section>
      ) : null}

      {step === 2 ? (
        <section className="max-[600px]:w-[calc(100vw-24px)] relative z-1 [&_h1]:m-0 [&_h1]:text-(--body) [&_h1]:tracking-[-2.4px] [&_h1]:text-center w-[min(667px,calc(100vw-48px))] grid justify-items-center gap-8 text-center [&_>_p]:m-[-16px_0_0] [&_>_p]:text-(--text) max-[900px]:w-[calc(100vw-32px)]">
          <h1>Select a profile photo</h1>
          {photoPreview ? (
            <img className="max-[600px]:size-45 size-78.25 rounded-full object-cover max-[900px]:size-55" src={photoPreview} alt="Selected profile photo preview" />
          ) : (
            <ProfileAvatar profile={profile} sizeClassName="max-[600px]:size-45 size-78.25 max-[900px]:size-55" />
          )}
          <p>{photoName || 'No image selected yet'}</p>
          <button className="max-[600px]:w-[calc(100vw-24px)] w-150 h-16 [border:1px_solid_#e3e2e2] rounded-2xl [background:white] text-(--text) font-[Inter,sans-serif] font-medium cursor-pointer max-[900px]:w-full" type="button" onClick={() => fileInputRef.current?.click()}>
            {photoName || 'Choose a file (max. 2MB)'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0] || null
              if (file && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
                setError('Upload a JPEG, PNG, or WebP image.')
                event.target.value = ''
                return
              }
              if (file && file.size > 2 * 1024 * 1024) {
                setError('Profile images must be 2 MB or smaller.')
                event.target.value = ''
                return
              }
              setError('')
              setPhotoFile(file)
              setPhotoPreview(file ? URL.createObjectURL(file) : '')
              setPhotoName(file?.name || '')
            }}
          />
          <div className="max-[600px]:flex-col max-[600px]:items-stretch flex items-center gap-8">
            <AppButton onClick={() => setStep(3)}>Continue</AppButton>
            <button className="[border:0] [background:transparent] text-(--primary) font-[Inter,sans-serif] font-medium cursor-pointer" type="button" onClick={() => setStep(3)}>Skip for now</button>
          </div>
        </section>
      ) : null}

      {step === 3 ? (
        <section className="max-[600px]:w-[calc(100vw-24px)] relative z-1 [&_h1]:m-0 [&_h1]:text-(--body) [&_h1]:tracking-[-2.4px] [&_h1]:text-center w-[min(972px,calc(100vw-48px))] grid justify-items-center gap-16 max-[900px]:w-[calc(100vw-32px)]">
          <h1>Select your preferred theme</h1>
          <div className="max-[600px]:grid-cols-[1fr] max-[600px]:w-full max-[600px]:[&_button]:w-full grid grid-cols-[repeat(3,235px)] gap-8 [&_button]:h-58.75 [&_button]:grid [&_button]:place-items-center [&_button]:content-center [&_button]:gap-4 [&_button]:[border:1px_solid_var(--border)] [&_button]:rounded-4xl [&_button]:[background:white] [&_button]:text-(--body) [&_button]:cursor-pointer [&_button.active]:[border:2px_solid_var(--primary)] [&_button.active]:[background:#edf7f9] max-[900px]:grid-cols-[repeat(3,150px)] max-[900px]:[&_button]:h-37.5">
            {[
              { value: 'light', label: 'Light', icon: Sun },
              { value: 'dark', label: 'Dark', icon: Moon },
              { value: 'system', label: 'System', icon: Settings },
            ].map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                className={selectedTheme === value ? 'active' : ''}
                onClick={() => chooseTheme(value)}
              >
                <Icon size={28} />
                <span>{label}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-8 flex-col">
            <AppButton onClick={() => setStep(4)}>Continue</AppButton>
            <button className="[border:0] [background:transparent] text-(--primary) font-[Inter,sans-serif] font-medium cursor-pointer" type="button" onClick={back}>Back</button>
          </div>
        </section>
      ) : null}

      {step === 4 ? (
        <section className="max-[600px]:w-[calc(100vw-24px)] relative z-1 w-[min(1472px,calc(100vw-48px))] grid gap-12 [&_header_h1]:m-[0_0_16px] [&_header_h1]:text-(--body) [&_header_h1]:tracking-[-3.2px] [&_header_p]:m-0 [&_header_p]:text-(--text) max-[900px]:w-[calc(100vw-32px)]">
          <header>
            <h1 className="text-5xl">Get to know Synergize</h1>
            <p>Here’s how Synergize helps you understand your household’s consumption.</p>
          </header>
          <div className="grid grid-cols-4 gap-8 [&_article]:min-h-71.75 [&_article]:[border:1px_solid_var(--border)] [&_article]:rounded-4xl [&_article]:[background:white] [&_article]:p-8 [&_strong]:text-(--primary) [&_h2]:m-[16px_0] [&_h2]:text-(--body) [&_p]:m-0 [&_p]:text-(--text) [&_p]:leading-[1.35] max-[900px]:grid-cols-[1fr]">
            {[
              ['01', 'Electricity', 'Know your appliances and habits. Estimate kWh, see likely costs, and find practical ways to save.'],
              ['02', 'Water', 'Track everyday activities, from showers to laundry. See liters per day and monthly m³.'],
              ['03', 'History & bills', 'Add actual bills and monthly rates. Compare reality with estimates and plan your next steps.'],
              ['04', 'AI Advisor', 'Ask questions using your home’s current data. Get concise ideas to use resources more wisely.'],
            ].map(([number, title, copy]) => (
              <article key={number}>
                <strong>{number}</strong>
                <h2>{title}</h2>
                <p>{copy}</p>
              </article>
            ))}
          </div>
          <div className="max-[600px]:flex-col max-[600px]:items-stretch flex items-center gap-8">
            <AppButton onClick={() => setStep(5)}>Set up my home</AppButton>
            <button className="[border:0] [background:transparent] text-(--primary) font-[Inter,sans-serif] font-medium cursor-pointer" type="button" onClick={back}>Back</button>
          </div>
        </section>
      ) : null}

      {step === 5 ? (
        <section className="max-[600px]:w-[calc(100vw-24px)] max-[600px]:max-h-[calc(100vh-100px)] relative z-1 w-[min(1483px,calc(100vw-48px))] min-h-207 grid gap-8 [border:2px_solid_var(--border)] rounded-12 [background:white] p-12 [&_header_h1]:m-[0_0_12px] [&_header_h1]:text-(--body) [&_header_h1]:tracking-[-2.4px] [&_header_p]:m-0 [&_header_p]:text-(--text) max-[900px]:w-[calc(100vw-32px)] max-[900px]:max-h-[calc(100vh-120px)] max-[900px]:overflow-y-auto max-[900px]:rounded-4xl max-[900px]:p-6">
          <header>
            <h1>Let’s set up your first Home Profile</h1>
            <p>Tell us about your household. You can update these details anytime.</p>
          </header>
          <div className="grid grid-cols-[1fr_1fr] gap-8 max-[900px]:grid-cols-[1fr]">
            <div className="grid [align-content:start] gap-6">
              <FormField id="first-home-name" label="Home name *" value={homeName} onChange={(event) => setHomeName(event.target.value)} />
              <div className="max-[600px]:grid-cols-[1fr] grid grid-cols-[1fr_1fr] gap-8 max-[900px]:grid-cols-[1fr]">
                <FormField id="first-home-occupants" label="Occupants *" type="number" min="1" value={occupants} onChange={(event) => setOccupants(event.target.value)} />
                <FormField id="first-home-area" label="Floor area (optional)" value={floorArea} onChange={(event) => setFloorArea(event.target.value)} placeholder="85 m²" />
              </div>
              <p className="m-[24px_0_0] text-(--text) leading-[1.35]">Each home has its own appliances, activities, rates and bills.<br />You can add more homes later.</p>
            </div>
            <div className="grid gap-6 [&_article]:[border:1px_solid_var(--border)] [&_article]:rounded-7 [&_article]:p-8">
              <article>
                <div className="flex items-center justify-between [&_h2]:m-0 [&_h2]:text-(--body) [&_input]:w-15.5 [&_input]:h-8.5 [&_input]:accent-(--primary)">
                  <h2>Electricity tracking</h2>
                  <label><input type="checkbox" checked={electricityEnabled} onChange={(event) => setElectricityEnabled(event.target.checked)} /></label>
                </div>
                <div className="max-[600px]:grid-cols-[1fr] grid grid-cols-[2fr_1fr] gap-8 mt-6 [&_label]:grid [&_label]:gap-2 [&_label]:text-(--text) [&_input]:h-13.5 [&_input]:[border:1px_solid_var(--border)] [&_input]:rounded-xl [&_input]:[background:white] [&_input]:p-[0_13px] [&_input]:text-(--body) [&_input]:font-[Inter,sans-serif] [&_input]:font-medium [&_select]:h-13.5 [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-xl [&_select]:bg-white [&_select]:p-[0_13px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium max-[900px]:grid-cols-[1fr]">
                  <label><span>Provider</span><select><option>Other — enter own rates</option></select></label>
                  <label><span>Rate (₱ / kWh)</span><input type="number" min="0" step="0.01" placeholder="Enter your rate" value={electricityRate} onChange={(event) => setElectricityRate(event.target.value)} /></label>
                </div>
              </article>
              <article>
                <div className="flex items-center justify-between [&_h2]:m-0 [&_h2]:text-(--body) [&_input]:w-15.5 [&_input]:h-8.5 [&_input]:accent-(--primary)">
                  <h2>Water tracking</h2>
                  <label><input type="checkbox" checked={waterEnabled} onChange={(event) => setWaterEnabled(event.target.checked)} /></label>
                </div>
                <div className="max-[600px]:grid-cols-[1fr] grid grid-cols-[2fr_1fr] gap-8 mt-6 [&_label]:grid [&_label]:gap-2 [&_label]:text-(--text) [&_input]:h-13.5 [&_input]:[border:1px_solid_var(--border)] [&_input]:rounded-xl [&_input]:[background:white] [&_input]:p-[0_13px] [&_input]:text-(--body) [&_input]:font-[Inter,sans-serif] [&_input]:font-medium [&_select]:h-13.5 [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-xl [&_select]:bg-white [&_select]:p-[0_13px] [&_select]:text-(--body) [&_select]:font-[Inter,sans-serif] [&_select]:font-medium max-[900px]:grid-cols-[1fr]">
                  <label><span>Provider</span><select><option>Other — enter own rates</option></select></label>
                  <label><span>Rate (₱ / m³)</span><input type="number" min="0" step="0.01" placeholder="Enter your rate" value={waterRate} onChange={(event) => setWaterRate(event.target.value)} /></label>
                </div>
              </article>
            </div>
          </div>
          <div className="max-[600px]:flex-col max-[600px]:items-stretch flex items-center gap-8">
            <AppButton onClick={finish}>Create home</AppButton>
            <button className="[border:0] [background:transparent] text-(--primary) font-[Inter,sans-serif] font-medium cursor-pointer" type="button" onClick={finish}>Skip for now</button>
          </div>
          {error ? <p className="m-0 text-sm text-red-700" role="alert">{error}</p> : null}
        </section>
      ) : null}
    </main>
  )
}
