'use client'

// Signup form; blocks dummy/disposable emails before creating the account.
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import LegalLink from '@/components/LegalLink'
import { LEGAL_VERSION } from '@/content/legal/version'
import { createClient } from '@/lib/supabase/client'
import { isDisposableEmail } from '@/lib/disposableEmailDomains'
import { isDummyEmail } from '@/lib/dummyEmailAddresses'

export default function SignUpClient() {
  const router = useRouter()
  const supabase = createClient()
  const tAuth = useTranslations('auth')
  const tNav = useTranslations('nav')
  const tLegal = useTranslations('legal')

  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    if (isDummyEmail(email)) {
      setError(tAuth('dummyEmailError'))
      setLoading(false)
      return
    }

    if (isDisposableEmail(email)) {
      setError(tAuth('disposableEmailError'))
      setLoading(false)
      return
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        // `app` tells the shared project's signup trigger which app this is.
        // The terms fields record which version was accepted, and when.
        data: {
          username,
          app: 'dft',
          terms_version: LEGAL_VERSION,
          terms_accepted_at: new Date().toISOString(),
        },
        emailRedirectTo: window.location.origin,
      },
    })

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }

    if (data.session) {
      router.push('/')
    } else {
      router.push('/check-email')
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '400px',
          padding: '32px',
          borderRadius: '12px',
          border: '1px solid #e5e5e5',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
        }}
      >
        <h1 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '4px' }}>
          {tAuth('signupTitle')}
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--muted)', marginBottom: '24px' }}>
          {tAuth('subtitle')}
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <label
              htmlFor="username"
              style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: 500,
                marginBottom: '6px',
              }}
            >
              {tAuth('usernameLabel')}
            </label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label
              htmlFor="email"
              style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: 500,
                marginBottom: '6px',
              }}
            >
              {tAuth('emailLabel')}
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: '8px' }}>
            <label
              htmlFor="password"
              style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: 500,
                marginBottom: '6px',
              }}
            >
              {tAuth('passwordLabel')}
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                aria-describedby="password-hint"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
                style={{ ...inputStyle, paddingRight: '44px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? tAuth('hidePassword') : tAuth('showPassword')}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: 'var(--muted)',
                  padding: '4px',
                }}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            <p
              id="password-hint"
              style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}
            >
              {tAuth('passwordHint')}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
            <input
              id="agree"
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              required
              style={{ width: '18px', height: '18px', flexShrink: 0, marginTop: '1px' }}
            />
            <label htmlFor="agree" style={{ fontSize: '13px', lineHeight: 1.5 }}>
              {tLegal.rich('agree', {
                terms: (chunks) => <LegalLink href="/terms">{chunks}</LegalLink>,
                privacy: (chunks) => <LegalLink href="/privacy">{chunks}</LegalLink>,
              })}
            </label>
          </div>

          {error && (
            <p
              role="alert"
              style={{
                fontSize: '14px',
                color: '#b91c1c',
                background: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '6px',
                padding: '8px 12px',
                marginTop: '12px',
              }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              marginTop: '20px',
              padding: '10px 16px',
              fontSize: '15px',
              fontWeight: 600,
              color: '#fff',
              background: loading ? '#999' : '#111',
              border: 'none',
              borderRadius: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? tAuth('creatingAccount') : tNav('signup')}
          </button>
        </form>
      </div>
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  fontSize: '15px',
  border: '1px solid var(--control-border)',
  borderRadius: '8px',
  boxSizing: 'border-box',
}
