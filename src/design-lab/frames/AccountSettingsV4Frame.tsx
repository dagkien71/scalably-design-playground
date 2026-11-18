import React, { useState } from 'react'
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  LoadingSpinner,
  ScalablyUIProvider,
  TabItem
} from '@scalably/ui'
import { Check, ChevronRight, LogOut, Pencil } from 'lucide-react'
import { LabModal } from '../labPortal'

/** Brief Items */
const BRAND = '#36499B'
const INFO = '#2772F0'
const SURFACE = '#FFFFFF'
const INK = '#18181B'
const SUCCESS = '#059669'
const ACCENT = '#418AAF'
const DANGER = '#B11B48'

type Provider = { id: string; name: string; connected: boolean }

/**
 * Account Settings v4 — redesign of auth-settings close to original IA.
 * Parity with base: side areas + full My Account stack (no dropped controls/copy).
 */
export default function AccountSettingsV4Frame() {
  const [nav, setNav] = useState<'account' | 'payment' | 'seller'>('account')
  const [displayName, setDisplayName] = useState('Lumaris')
  const [scalablyId] = useState('camtu187')
  const [email] = useState('camtu187zz@gmail.com')
  const [offers, setOffers] = useState(true)
  const [language, setLanguage] = useState(0) // 0 en · 1 ja — TabItem
  const [providers, setProviders] = useState<Provider[]>([
    { id: 'line', name: 'LINE', connected: false },
    { id: 'google', name: 'Google', connected: true },
    { id: 'discord', name: 'Discord', connected: false },
    { id: 'apple', name: 'Apple', connected: false }
  ])
  const [editOpen, setEditOpen] = useState(false)
  const [editDraft, setEditDraft] = useState(displayName)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [pw1, setPw1] = useState('')
  const [pw2, setPw2] = useState('')
  const [saving, setSaving] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [logoutAll, setLogoutAll] = useState(false)
  const [receiptsOpen, setReceiptsOpen] = useState(false)
  const [savedFlash, setSavedFlash] = useState(false)

  const flashSaved = () => {
    setSavedFlash(true)
    window.setTimeout(() => setSavedFlash(false), 1400)
  }

  const fieldStyle: React.CSSProperties = {
    width: '100%',
    height: 40,
    padding: '0 12px',
    borderRadius: 8,
    border: '1px solid #E6E8EC',
    background: SURFACE,
    color: INK,
    fontSize: 13,
    outline: 'none'
  }

  const saveName = () => {
    const next = editDraft.trim()
    if (!next) return
    setSaving(true)
    window.setTimeout(() => {
      setDisplayName(next)
      setSaving(false)
      setEditOpen(false)
      flashSaved()
    }, 400)
  }

  const savePassword = () => {
    if (pw1.length < 6 || pw1 !== pw2) return
    setSaving(true)
    window.setTimeout(() => {
      setSaving(false)
      setPasswordOpen(false)
      setPw1('')
      setPw2('')
      flashSaved()
    }, 500)
  }

  const toggleProvider = (id: string) => {
    setProviders((list) =>
      list.map((p) => (p.id === id ? { ...p, connected: !p.connected } : p))
    )
  }

  const accountStack = (
    <div className="space-y-2">
      <Card
        className="border shadow-none"
        style={{ background: SURFACE, borderColor: '#E6E8EC', borderRadius: 12 }}
      >
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <AvatarGroup max={2} size="md">
              <Avatar>
                <AvatarFallback style={{ background: BRAND, color: '#fff' }}>
                  {displayName.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <Avatar>
                <AvatarFallback style={{ background: ACCENT, color: '#fff' }}>SC</AvatarFallback>
              </Avatar>
            </AvatarGroup>
            <div className="min-w-0">
              <CardTitle className="text-[16px] font-medium" style={{ color: INK }}>
                {displayName}
              </CardTitle>
              <CardDescription className="text-[13px]">@{scalablyId}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-0 pt-0">
          {(
            [
              { label: 'Display Name', value: displayName, edit: true },
              { label: 'Scalably ID', value: `@${scalablyId}`, edit: false },
              { label: 'Email', value: email, edit: false }
            ] as const
          ).map((row) => (
            <div
              key={row.label}
              className="flex flex-col md:flex-row md:items-center justify-between gap-2 py-3 border-t"
              style={{ borderColor: '#E6E8EC' }}
            >
              <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-2 min-w-0 flex-1">
                <span className="font-medium w-40 shrink-0 text-[14px]" style={{ color: INK }}>
                  {row.label}
                </span>
                <span className="text-[14px] truncate" style={{ color: 'rgba(24,24,27,0.72)' }}>
                  {row.value}
                </span>
              </div>
              {row.edit ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditDraft(displayName)
                    setEditOpen(true)
                  }}
                >
                  <Pencil className="w-3.5 h-3.5 mr-1.5" />
                  Edit
                </Button>
              ) : null}
            </div>
          ))}
        </CardContent>
      </Card>

      <hr className="my-2" style={{ borderColor: '#E6E8EC' }} />

      <Card
        className="border shadow-none"
        style={{ background: SURFACE, borderColor: '#E6E8EC', borderRadius: 12 }}
      >
        <CardHeader className="pb-2">
          <CardTitle className="text-[16px] font-medium" style={{ color: '#23262F' }}>
            User Verification (Blue Badge)
          </CardTitle>
          <CardDescription className="text-[14px]">
            A blue badge next to your user name indicates a verified user.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2 pt-0">
          <Button variant="outline" size="sm" onClick={() => setReceiptsOpen(true)}>
            View Receipts
          </Button>
          <Button size="sm" style={{ background: INFO, borderColor: INFO }}>
            Blue Badge
          </Button>
        </CardContent>
      </Card>

      <hr className="my-2" style={{ borderColor: '#E6E8EC' }} />

      <section>
        <h2 className="text-[16px] font-semibold mb-4" style={{ color: INK }}>
          Notification Settings
        </h2>
        <div
          className="w-full border rounded-xl p-4 md:p-5 flex items-center justify-between gap-4"
          style={{ borderColor: '#E6E8EC', background: SURFACE }}
        >
          <div className="flex flex-col gap-1 pr-2 min-w-0">
            <span className="text-[16px] font-semibold leading-snug" style={{ color: INK }}>
              Exclusive Offers and News
            </span>
            <span className="text-[13px] md:text-[14px] leading-normal" style={{ color: '#6B7280' }}>
              Get notified about upcoming sales, new features, and special promotions.
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={offers}
            aria-label="Exclusive Offers and News"
            onClick={() => {
              setOffers((v) => !v)
              flashSaved()
            }}
            className="relative w-11 h-6 rounded-full shrink-0 transition-colors"
            style={{ background: offers ? SUCCESS : '#E6E8EC' }}
          >
            <span
              className="absolute top-[2px] left-[2px] w-5 h-5 rounded-full bg-white shadow transition-transform"
              style={{ transform: offers ? 'translateX(20px)' : 'translateX(0)' }}
            />
          </button>
        </div>
      </section>

      <hr className="my-2" style={{ borderColor: '#E6E8EC' }} />

      <section>
        <h2 className="text-[16px] font-semibold" style={{ color: INK }}>
          Preferred Language for Article Display
        </h2>
        <p className="mt-1 text-sm mb-4" style={{ color: '#6B7280' }}>
          This setting allows viewers to choose their preferred language for article display. Ensure
          that articles have translated versions available for the languages you select. If no
          language is set, articles will appear in their original language.
        </p>
        <TabItem
          oneView
          activeTab={language}
          onChange={(index) => {
            setLanguage(index)
            flashSaved()
          }}
          items={[
            {
              title: 'English',
              content: (
                <p className="pt-3 text-[13px]" style={{ color: 'rgba(24,24,27,0.55)' }}>
                  Articles display in English when a translation is available.
                </p>
              )
            },
            {
              title: '日本語',
              content: (
                <p className="pt-3 text-[13px]" style={{ color: 'rgba(24,24,27,0.55)' }}>
                  翻訳がある場合、記事は日本語で表示されます。
                </p>
              )
            }
          ]}
        />
      </section>

      <hr className="my-2" style={{ borderColor: '#E6E8EC' }} />

      <section>
        <h2 className="text-[16px] font-semibold mb-4" style={{ color: INK }}>
          Link Account
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {providers.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between p-2 pr-4 border rounded-lg gap-3"
              style={{
                borderColor: '#E6E8EC',
                background: p.connected ? 'rgba(39,114,240,0.06)' : SURFACE
              }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-8 h-8 rounded-md flex items-center justify-center text-[11px] font-semibold shrink-0"
                  style={{ background: BRAND, color: '#fff' }}
                >
                  {p.name.slice(0, 2).toUpperCase()}
                </div>
                <p className="text-[14px] font-medium truncate" style={{ color: INK }}>
                  {p.name}
                </p>
              </div>
              {p.connected ? (
                <button
                  type="button"
                  className="text-[14px] font-medium"
                  style={{ color: DANGER }}
                  onClick={() => toggleProvider(p.id)}
                >
                  Disconnect
                </button>
              ) : (
                <button
                  type="button"
                  className="text-[14px] font-medium"
                  style={{ color: INFO }}
                  onClick={() => toggleProvider(p.id)}
                >
                  Connect
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      <hr className="my-2" style={{ borderColor: '#E6E8EC' }} />

      <section>
        <h2 className="text-[16px] font-semibold mb-2" style={{ color: INK }}>
          Change Password
        </h2>
        <p className="text-[14px]" style={{ color: '#64748B' }}>
          You need to login again after changing your password
        </p>
        <Button
          className="mt-4"
          variant="outline"
          onClick={() => setPasswordOpen(true)}
          style={{ borderColor: BRAND, color: BRAND, background: 'rgba(54,73,155,0.06)' }}
        >
          Change Password
        </Button>
      </section>

      <hr className="my-2" style={{ borderColor: '#E6E8EC' }} />

      <section className="flex flex-wrap gap-3">
        <button
          type="button"
          className="flex items-center gap-3 p-4 rounded-xl"
          style={{ color: DANGER }}
          onClick={() => {
            setLogoutAll(false)
            setLogoutOpen(true)
          }}
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium whitespace-nowrap">Log out</span>
        </button>
        <button
          type="button"
          className="flex items-center gap-3 p-4 rounded-xl"
          style={{ color: DANGER }}
          onClick={() => {
            setLogoutAll(true)
            setLogoutOpen(true)
          }}
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium whitespace-nowrap">Log out from all devices</span>
        </button>
      </section>
    </div>
  )

  const otherPane = (title: string, blurb: string) => (
    <Card
      className="border shadow-none"
      style={{ background: SURFACE, borderColor: '#E6E8EC', borderRadius: 12 }}
    >
      <CardHeader>
        <CardTitle className="text-[16px] font-medium" style={{ color: INK }}>
          {title}
        </CardTitle>
        <CardDescription className="text-[14px]">{blurb}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="outline" size="sm" style={{ borderColor: ACCENT, color: ACCENT }}>
          Continue
          <ChevronRight className="w-3.5 h-3.5 ml-1" />
        </Button>
      </CardContent>
    </Card>
  )

  return (
    <ScalablyUIProvider>
      <div
        className="as4-brief min-h-full"
        style={{
          background: '#F8FAFF',
          fontFamily: "Poppins, 'Noto Sans JP', system-ui, sans-serif",
          color: INK
        }}
      >
        <style>{`
          .as4-brief .as4-rise { animation: as4Rise 420ms cubic-bezier(0.22,1,0.36,1) both; }
          @keyframes as4Rise {
            from { opacity: 0; transform: translateY(6px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>

        {savedFlash ? (
          <div className="fixed top-3 right-4 z-20">
            <span
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold px-2.5 h-8 rounded-md"
              style={{ background: 'rgba(5,150,105,0.12)', color: SUCCESS }}
            >
              <Check className="w-3.5 h-3.5" />
              Saved
            </span>
          </div>
        ) : null}

        <div className="px-4 lg:px-0 py-6 w-[90%] mx-auto as4-rise">
          {/* Match base: centered 90% shell · aside 320 · plain nav (not SUI TabsList) */}
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 justify-center w-full">
            <aside className="w-full lg:w-[320px] shrink-0">
              <h1 className="text-[20px] font-medium mb-4 px-1 lg:px-0" style={{ color: '#23262F' }}>
                Settings
              </h1>
              <nav className="flex flex-row flex-wrap lg:flex-col gap-2 pb-2 lg:pb-0">
                {(
                  [
                    { id: 'account', label: 'My Account' },
                    { id: 'payment', label: 'Payment Method' },
                    { id: 'seller', label: 'Seller Settings' }
                  ] as const
                ).map((item) => {
                  const on = nav === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="flex w-full md:w-auto lg:w-full items-center gap-2 px-4 py-2.5 lg:py-3.5 rounded text-sm text-left transition-colors lg:justify-between"
                      style={{
                        background: on ? 'rgba(39,114,240,0.08)' : 'transparent',
                        color: on ? '#23262F' : '#374151',
                        fontWeight: on ? 500 : 400
                      }}
                      onClick={() => setNav(item.id)}
                    >
                      <span>{item.label}</span>
                      <ChevronRight
                        className="hidden lg:block shrink-0"
                        style={{
                          width: 20,
                          height: 20,
                          color: on ? BRAND : '#9CA3AF',
                          transform: 'rotate(-90deg)'
                        }}
                      />
                    </button>
                  )
                })}
              </nav>
            </aside>

            <div className="min-w-0 flex-1 w-full">
              {nav === 'account' ? accountStack : null}
              {nav === 'payment'
                ? otherPane(
                    'Payment Method',
                    'Manage payment methods linked to your Scalably account.'
                  )
                : null}
              {nav === 'seller'
                ? otherPane(
                    'Seller Settings',
                    'Configure seller preferences for your shops and payouts.'
                  )
                : null}
            </div>
          </div>
        </div>

        <LabModal
          open={editOpen}
          onClose={() => setEditOpen(false)}
          title="Edit Display Name"
          description="Shown on your profile and across communities."
          footer={
            <>
              <Button variant="outline" onClick={() => setEditOpen(false)} disabled={saving}>
                Cancel
              </Button>
              <Button
                onClick={saveName}
                loading={saving}
                disabled={!editDraft.trim()}
                style={{ background: BRAND, borderColor: BRAND }}
              >
                Save
              </Button>
            </>
          }
        >
          <label className="block space-y-1.5">
            <span className="text-[12px] font-medium" style={{ color: 'rgba(24,24,27,0.55)' }}>
              Display Name
            </span>
            <input
              value={editDraft}
              onChange={(e) => setEditDraft(e.target.value)}
              style={fieldStyle}
              autoFocus
            />
          </label>
        </LabModal>

        <LabModal
          open={passwordOpen}
          onClose={() => setPasswordOpen(false)}
          title="Change Password"
          description="You need to login again after changing your password"
          footer={
            <>
              <Button variant="outline" onClick={() => setPasswordOpen(false)} disabled={saving}>
                Cancel
              </Button>
              <Button
                onClick={savePassword}
                loading={saving}
                disabled={pw1.length < 6 || pw1 !== pw2}
                style={{ background: BRAND, borderColor: BRAND }}
              >
                Change Password
              </Button>
            </>
          }
        >
          <div className="space-y-3">
            <label className="block space-y-1.5">
              <span className="text-[12px] font-medium" style={{ color: 'rgba(24,24,27,0.55)' }}>
                New password
              </span>
              <input
                type="password"
                value={pw1}
                onChange={(e) => setPw1(e.target.value)}
                style={fieldStyle}
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-[12px] font-medium" style={{ color: 'rgba(24,24,27,0.55)' }}>
                Confirm password
              </span>
              <input
                type="password"
                value={pw2}
                onChange={(e) => setPw2(e.target.value)}
                style={fieldStyle}
              />
            </label>
            {pw2 && pw1 !== pw2 ? (
              <p className="text-[12px]" style={{ color: DANGER }}>
                Passwords do not match.
              </p>
            ) : null}
          </div>
        </LabModal>

        <LabModal
          open={receiptsOpen}
          onClose={() => setReceiptsOpen(false)}
          title="View Receipts"
          description="Receipts used for User Verification (Blue Badge)."
          footer={
            <Button variant="outline" onClick={() => setReceiptsOpen(false)}>
              Close
            </Button>
          }
        >
          <div className="flex items-center gap-3 py-2">
            <LoadingSpinner size={20} initialDelay={0} />
            <p className="text-[13px]" style={{ color: 'rgba(24,24,27,0.6)' }}>
              Loading receipts…
            </p>
          </div>
        </LabModal>

        <LabModal
          open={logoutOpen}
          onClose={() => setLogoutOpen(false)}
          title={logoutAll ? 'Log out from all devices' : 'Log out'}
          description={
            logoutAll
              ? 'Every active session will end. You’ll need to sign in again everywhere.'
              : 'You can sign back in anytime with your account.'
          }
          footer={
            <>
              <Button variant="outline" onClick={() => setLogoutOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setLogoutOpen(false)
                  flashSaved()
                }}
                style={{ background: DANGER, borderColor: DANGER }}
              >
                {logoutAll ? 'Log out from all devices' : 'Log out'}
              </Button>
            </>
          }
        >
          <div className="flex items-center gap-3 py-1">
            <LoadingSpinner size={20} initialDelay={0} />
            <p className="text-[13px]" style={{ color: 'rgba(24,24,27,0.6)' }}>
              {logoutAll ? 'All sessions will be revoked.' : 'Session will end on this device.'}
            </p>
          </div>
        </LabModal>
      </div>
    </ScalablyUIProvider>
  )
}
