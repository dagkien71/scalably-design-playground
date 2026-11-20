import React, { useEffect, useRef, useState } from 'react'
import {
  Alert,
  Button,
  LoadingSpinner,
  Logo,
  ScalablyUIProvider,
  LineIcon,
  GoogleIcon,
  DiscordIcon
} from '@scalably/ui'
import { Eye, EyeOff } from 'lucide-react'

const PRIMARY = '#36499B'
const INFO = '#2772F0'
const SURFACE = '#FFFFFF'
const INK = '#18181B'
const BORDER = '#E6E8EC'
const MUTED = '#777E90'
/** Match clone: hero appears from ~xl; Lab Size 390/430 stay single-column. */
const DESKTOP_MIN = 900

const SOCIAL = [
  { id: 'line', label: 'LINE', tone: '#06C755' },
  { id: 'apple', label: 'Apple', tone: '#111111' },
  { id: 'google', label: 'Google', tone: '#EA4335' },
  { id: 'discord', label: 'Discord', tone: '#5865F2' }
] as const

/**
 * Login v2 — redesign of `login` root Auth (Brief).
 * Layout follows Lab artboard width (not Studio browser breakpoints).
 */
export default function LoginV2Frame() {
  const rootRef = useRef<HTMLDivElement>(null)
  const [wide, setWide] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [localeOpen, setLocaleOpen] = useState(false)
  const [locale, setLocale] = useState('ENG')

  useEffect(() => {
    const el = rootRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const apply = (w: number) => setWide(w >= DESKTOP_MIN)
    apply(el.clientWidth)
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? el.clientWidth
      apply(w)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const fieldStyle: React.CSSProperties = {
    width: '100%',
    height: 44,
    padding: '0 14px',
    borderRadius: 8,
    border: `1px solid ${BORDER}`,
    background: SURFACE,
    color: INK,
    fontSize: 14,
    outline: 'none'
  }

  const onLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setOk('')
    if (!email.trim() || !password.trim()) {
      setError('Email and Password are required.')
      return
    }
    if (!email.includes('@')) {
      setError('Enter a valid email address.')
      return
    }
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      setOk('Signed in · demo only')
    }, 900)
  }

  const onSocial = (name: string) => {
    setError('')
    setOk(`Continue with ${name} · demo`)
  }

  return (
    <ScalablyUIProvider>
      <div
        ref={rootRef}
        className="relative min-h-full w-full"
        data-login-layout={wide ? 'desktop' : 'mobile'}
        style={{
          fontFamily: "Poppins, 'Noto Sans JP', system-ui, sans-serif",
          color: INK,
          background: SURFACE
        }}
      >
        <div
          className="absolute z-20"
          style={{ top: wide ? 20 : 16, right: wide ? 20 : 16 }}
        >
          <button
            type="button"
            onClick={() => setLocaleOpen((v) => !v)}
            className="flex items-center gap-2 rounded-lg border bg-white px-3 py-2 text-[13px] font-medium shadow-sm"
            style={{ borderColor: BORDER, color: INK, fontSize: wide ? 14 : 13 }}
          >
            <span
              className="h-5 w-5 shrink-0 rounded-full"
              style={{ background: 'linear-gradient(135deg,#2F3F79,#EA3540)' }}
            />
            {locale}
          </button>
          {localeOpen ? (
            <div
              className="absolute right-0 mt-1 w-[120px] overflow-hidden rounded-lg border bg-white shadow-sm"
              style={{ borderColor: BORDER }}
            >
              {(['ENG', '日本語'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  className="w-full px-3 py-2 text-left text-[13px] hover:bg-[#F5F7FC]"
                  onClick={() => {
                    setLocale(l)
                    setLocaleOpen(false)
                  }}
                >
                  {l}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div
          className="flex min-h-full w-full"
          style={{ flexDirection: wide ? 'row' : 'column' }}
        >
          {wide ? (
            <aside
              className="relative flex w-1/2 min-h-[900px] flex-col items-center justify-around px-10 py-16 text-white"
              style={{
                background:
                  'radial-gradient(80% 60% at 50% 40%, rgba(54,73,155,0.55) 0%, transparent 65%), linear-gradient(160deg, #1a2450 0%, #36499B 48%, #5983D8 100%)'
              }}
            >
              <div className="flex flex-col items-center gap-3">
                <Logo variant="app" className="h-10 brightness-0 invert" />
                <span className="text-[13px] tracking-wide opacity-80">Scalably</span>
              </div>
              <div
                className="aspect-square w-[min(420px,70%)] rounded-full"
                style={{
                  background:
                    'radial-gradient(circle at 35% 30%, #9BB7F0 0%, #36499B 45%, #0F172A 100%)',
                  boxShadow: '0 30px 80px rgba(0,0,0,0.35)'
                }}
              />
              <p className="max-w-[31rem] px-6 text-center text-[22px] font-medium leading-snug">
                Join Our Global Community to Unlock Exclusive Benefits and Stay Updated with the
                Latest News
              </p>
            </aside>
          ) : null}

          <section
            className="flex w-full flex-col justify-center bg-white"
            style={{
              width: wide ? '50%' : '100%',
              minHeight: wide ? 900 : '100%',
              padding: wide ? '40px 32px' : '32px 20px'
            }}
          >
            <div className="mx-auto flex w-full max-w-[520px] flex-col justify-center">
              {!wide ? (
                <div className="mb-6 flex flex-col items-center gap-3 pt-10">
                  <Logo variant="app" className="h-8" />
                  <p
                    className="max-w-[280px] px-2 text-center text-[13px] leading-snug"
                    style={{ color: MUTED }}
                  >
                    Join Our Global Community to Unlock Exclusive Benefits
                  </p>
                </div>
              ) : null}

              <h1
                className="text-center font-medium"
                style={{ fontSize: wide ? 22 : 20, marginBottom: wide ? 24 : 20 }}
              >
                Login to Scalably
              </h1>

              {error ? (
                <div className="mb-4">
                  <Alert status="error" title="Error" description={error} />
                </div>
              ) : null}
              {ok ? (
                <div className="mb-4">
                  <Alert status="success" title="Ready" description={ok} />
                </div>
              ) : null}

              <div
                style={
                  wide
                    ? {
                        borderRadius: 16,
                        border: `1px solid ${BORDER}`,
                        padding: 24,
                        background: SURFACE
                      }
                    : { background: SURFACE }
                }
              >
                <form onSubmit={onLogin} className="space-y-3.5">
                  <div>
                    <label className="text-[14px] font-medium" style={{ color: INK }}>
                      Email <span style={{ color: '#EF4444' }}>*</span>
                    </label>
                    <input
                      className="mt-1.5"
                      style={fieldStyle}
                      name="email"
                      autoComplete="username"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[14px] font-medium" style={{ color: INK }}>
                      Password <span style={{ color: '#EF4444' }}>*</span>
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        style={{ ...fieldStyle, paddingRight: 44 }}
                        name="password"
                        autoComplete="current-password"
                        type={showPw ? 'text' : 'password'}
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        aria-label={showPw ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5"
                        style={{ color: MUTED }}
                        onClick={() => setShowPw((v) => !v)}
                      >
                        {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-end pt-0.5">
                    <button
                      type="button"
                      className="text-[14px] hover:underline"
                      style={{ color: INFO }}
                      onClick={() => setOk('Forgot password · demo link')}
                    >
                      Forgot password?
                    </button>
                  </div>

                  <Button
                    type="submit"
                    className="mt-1 h-12 w-full text-[14px] font-semibold"
                    style={{ background: PRIMARY, color: '#fff' }}
                    disabled={loading}
                  >
                    {loading ? (
                      <span className="inline-flex items-center gap-2">
                        <LoadingSpinner size={18} initialDelay={0} />
                        Login
                      </span>
                    ) : (
                      'Login'
                    )}
                  </Button>
                </form>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[14px]">
                <span style={{ color: MUTED }}>Don&apos;t have an account?</span>
                <button
                  type="button"
                  className="font-medium hover:underline"
                  style={{ color: INFO }}
                  onClick={() => setOk('Register · demo link')}
                >
                  Register
                </button>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <div className="h-px flex-1" style={{ background: BORDER }} />
                <span className="shrink-0 text-[13px]" style={{ color: MUTED }}>
                  or Login with
                </span>
                <div className="h-px flex-1" style={{ background: BORDER }} />
              </div>

              <div className="mt-5 flex justify-center gap-5 pb-4">
                {/* LINE */}
                <button
                  type="button"
                  title="LINE"
                  aria-label="Login with LINE"
                  onClick={() => onSocial('LINE')}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-white transition-transform hover:scale-105 active:scale-95 shadow-xs"
                  style={{ background: '#06C755' }}
                >
                  <LineIcon className="w-5 h-5 text-white" />
                </button>

                {/* Apple */}
                <button
                  type="button"
                  title="Apple"
                  aria-label="Login with Apple"
                  onClick={() => onSocial('Apple')}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-white transition-transform hover:scale-105 active:scale-95 shadow-xs"
                  style={{ background: '#111111' }}
                >
                  <svg className="w-5 h-5 fill-white" viewBox="0 0 170 170">
                    <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.7-3.04-7.58-7.71-11.65-14-4.88-7.5-8.87-16.14-11.97-25.91-3.1-9.78-4.65-19.34-4.65-28.69 0-14.12 3.69-25.54 11.08-34.27 7.39-8.72 16.51-13.16 27.36-13.31 4.58 0 9.78 1.25 15.6 3.76 5.82 2.5 9.78 3.82 11.88 3.93 1.91-.22 5.98-1.57 12.2-4.04 6.23-2.47 11.51-3.6 15.86-3.4 11.45.65 20.67 4.78 27.67 12.4-10.02 6.1-15 14.5-14.93 25.19.11 8.48 3.32 15.67 9.63 21.57 6.31 5.9 13.88 9.3 22.7 10.2-2.17 6.3-4.67 12.5-7.51 18.6zM119.22 31.84c0-7.39 2.61-14.24 7.83-20.55 5.22-6.31 11.63-10.29 19.23-11.95.87 7.07-1.31 14.02-6.53 20.85-5.22 6.84-11.88 10.74-19.98 11.71-.11-.06-.55-.06-.55-.06z" />
                  </svg>
                </button>

                {/* Google */}
                <button
                  type="button"
                  title="Google"
                  aria-label="Login with Google"
                  onClick={() => onSocial('Google')}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white border border-[#E6E8EC] transition-transform hover:scale-105 active:scale-95 shadow-xs"
                >
                  <GoogleIcon className="w-5 h-5" />
                </button>

                {/* Discord */}
                <button
                  type="button"
                  title="Discord"
                  aria-label="Login with Discord"
                  onClick={() => onSocial('Discord')}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-white transition-transform hover:scale-105 active:scale-95 shadow-xs"
                  style={{ background: '#5865F2' }}
                >
                  <DiscordIcon className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </ScalablyUIProvider>
  )
}
