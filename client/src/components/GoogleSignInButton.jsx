import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'

let gsiScriptPromise = null

function loadGoogleIdentityScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('Window unavailable'))
  if (window.google?.accounts?.id) return Promise.resolve(window.google)
  if (gsiScriptPromise) return gsiScriptPromise

  gsiScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-google-gsi="true"]')
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google), { once: true })
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In')), { once: true })
      return
    }
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.dataset.googleGsi = 'true'
    script.onload = () => resolve(window.google)
    script.onerror = () => {
      gsiScriptPromise = null
      reject(new Error('Failed to load Google Sign-In'))
    }
    document.head.appendChild(script)
  })
  return gsiScriptPromise
}

export default function GoogleSignInButton({ remember = true, text = 'continue_with' }) {
  const navigate = useNavigate()
  const { googleLogin, setRegistration, apiErrorMessage, notify } = useApp()
  const buttonContainerRef = useRef(null)
  const latestHandlerRef = useRef(null)
  const [scriptFailed, setScriptFailed] = useState(false)
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim()

  const handleCredential = async (response) => {
    if (!response?.credential) {
      notify('Google sign-in did not return a credential.', 'error')
      return
    }
    try {
      const { user } = await googleLogin(response.credential, remember)
      if (user.onboardingCompleted) {
        navigate('/app', { replace: true })
        return
      }
      if (user.privacyAcceptedAt) {
        navigate('/onboarding', { replace: true })
        return
      }
      setRegistration({ step: 5, email: user.email, username: user.username, privacyAccepted: false })
      navigate('/privacy', { replace: true })
    } catch (requestError) {
      notify(apiErrorMessage(requestError), 'error')
    }
  }

  useEffect(() => {
    latestHandlerRef.current = handleCredential
  })

  useEffect(() => {
    if (!clientId || !buttonContainerRef.current) return undefined
    let active = true
    const container = buttonContainerRef.current

    loadGoogleIdentityScript()
      .then((google) => {
        if (!active || !container || !google?.accounts?.id) return
        google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => latestHandlerRef.current?.(response),
        })
        container.innerHTML = ''
        const width = Math.min(360, Math.max(240, container.parentElement?.clientWidth || 320))
        google.accounts.id.renderButton(container, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text,
          shape: 'pill',
          width,
        })
      })
      .catch(() => {
        if (active) setScriptFailed(true)
      })

    return () => {
      active = false
      if (container) container.innerHTML = ''
    }
  }, [clientId, text])

  if (!clientId || scriptFailed) {
    return (
      <button
        type="button"
        className="flex h-12 w-full items-center justify-center gap-3 rounded-full border border-[#d3dbdd] bg-white px-5 text-sm font-medium text-(--body) transition hover:bg-[#f5f7f8] cursor-pointer"
        onClick={() => notify(
          scriptFailed
            ? 'Could not load Google Sign-In. Check your connection or ad blocker.'
            : 'Google Sign-In is not configured yet (set VITE_GOOGLE_CLIENT_ID).',
          'error',
        )}
      >
        <GoogleLogo />
        <span>Continue with Google</span>
      </button>
    )
  }

  return (
    <div className="flex w-full justify-center">
      <div ref={buttonContainerRef} className="min-h-10" />
    </div>
  )
}

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
      <path fill="#34A853" d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.08.72-2.46 1.16-4.23 1.16-3.25 0-6.01-2.19-7-5.15H.99v3.14C3.01 21.14 7.18 24 12 24Z" />
      <path fill="#FBBC05" d="M5 14c-.25-.72-.39-1.49-.39-2.29s.14-1.57.39-2.29V6.28H.99C.36 7.54 0 8.95 0 11.71s.36 4.17.99 5.43L5 14Z" />
      <path fill="#EA4335" d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.08 1.19 15.3 0 12 0 7.18 0 3.01 2.86.99 7.14l4.01 3.14C5.99 6.94 8.75 4.75 12 4.75Z" />
    </svg>
  )
}
