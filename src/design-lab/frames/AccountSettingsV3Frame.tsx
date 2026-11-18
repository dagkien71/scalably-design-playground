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
  TabItem,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@scalably/ui'
import { Check, Link2, LogOut, Pencil, Shield } from 'lucide-react'
import { LabModal } from '../labPortal'

const PRIMARY = '#36499B'
const INFO = '#2772F0'
const SURFACE = '#FFFFFF'
const INK = '#18181B'
const SUCCESS = '#059669'

type LinkedProvider = {
  id: string
  name: string
  connected: boolean
}

/**
 * Account Settings v3 — Lab redesign of auth-settings (Brief · Base + Items).
 * @scalably/ui: Button, Tabs, TabItem, Card, AvatarGroup, LoadingSpinner + LabModal.
 */
export default function AccountSettingsV3Frame() {
  const [section, setSection] = useState('account')
  const [displayName, setDisplayName] = useState('Lumaris')
  const [scalablyId] = useState('camtu187')
  const [email] = useState('camtu187zz@gmail.com')
  const [offers, setOffers] = useState(true)
  const [digest, setDigest] = useState(false)
  const [language, setLanguage] = useState<'en' | 'ja'>('en')
  const [providers, setProviders] = useState<LinkedProvider[]>([
    { id: 'line', name: 'LINE', connected: true },
    { id: 'google', name: 'Google', connected: false },
    { id: 'discord', name: 'Discord', connected: true },
    { id: 'apple', name: 'Apple', connected: false }
  ])
  const [editOpen, setEditOpen] = useState(false)
  const [editDraft, setEditDraft] = useState(displayName)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [pw1, setPw1] = useState('')
  const [pw2, setPw2] = useState('')
  const [saving, setSaving] = useState(false)
  const [savedFlash, setSavedFlash] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [logoutAll, setLogoutAll] = useState(false)

  const flashSaved = () => {
    setSavedFlash(true)
    window.setTimeout(() => setSavedFlash(false), 1600)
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
    }, 450)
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
    }, 550)
  }

  const toggleProvider = (id: string) => {
    setProviders((list) =>
      list.map((p) => (p.id === id ? { ...p, connected: !p.connected } : p))
    )
    flashSaved()
  }

  const fieldStyle: React.CSSProperties = {
    width: '100%',
    height: 40,
    padding: '0 12px',
    borderRadius: 8,
    border: '1px solid rgba(24,24,27,0.12)',
    background: SURFACE,
    color: INK,
    fontSize: 13,
    outline: 'none'
  }

  const profilePanel = (
    <div className="space-y-4 pt-1">
      <Card
        className="border-0 shadow-sm"
        style={{ background: SURFACE, boxShadow: '0 1px 2px rgba(24,24,27,0.06)' }}
      >
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <AvatarGroup max={2} size="md">
              <Avatar>
                <AvatarFallback style={{ background: PRIMARY, color: '#fff' }}>
                  {displayName.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <Avatar>
                <AvatarFallback style={{ background: INFO, color: '#fff' }}>SC</AvatarFallback>
              </Avatar>
            </AvatarGroup>
            <div className="min-w-0">
              <CardTitle className="text-[16px] font-semibold tracking-tight">
                {displayName}
              </CardTitle>
              <CardDescription className="text-[12.5px]">@{scalablyId}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 pt-0">
          {(
            [
              [
                'Display Name',
                displayName,
                () => {
                  setEditDraft(displayName)
                  setEditOpen(true)
                }
              ],
              ['Scalably ID', `@${scalablyId}`, null],
              ['Email', email, null]
            ] as const
          ).map(([label, value, onEdit]) => (
            <div
              key={label}
              className="flex items-center justify-between gap-3 py-2 border-b last:border-0"
              style={{ borderColor: 'rgba(24,24,27,0.08)' }}
            >
              <div className="min-w-0">
                <p
                  className="text-[11px] font-medium uppercase tracking-wide"
                  style={{ color: 'rgba(24,24,27,0.45)' }}
                >
                  {label}
                </p>
                <p className="text-[13.5px] font-medium truncate mt-0.5">{value}</p>
              </div>
              {onEdit ? (
                <Button variant="outline" size="sm" onClick={onEdit}>
                  <Pencil className="w-3.5 h-3.5 mr-1.5" />
                  Edit
                </Button>
              ) : null}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )

  const verificationPanel = (
    <div className="space-y-4 pt-1">
      <Card
        className="border-0 shadow-sm"
        style={{ background: SURFACE, boxShadow: '0 1px 2px rgba(24,24,27,0.06)' }}
      >
        <CardHeader className="pb-2">
          <CardTitle className="text-[14px] font-semibold">User Verification</CardTitle>
          <CardDescription className="text-[12.5px]">
            A blue badge next to your name indicates a verified user.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2 pt-0">
          <Button variant="outline" size="sm">
            View receipts
          </Button>
          <Button size="sm" style={{ background: INFO, borderColor: INFO }}>
            Blue badge
          </Button>
        </CardContent>
      </Card>
    </div>
  )

  return (
    <ScalablyUIProvider>
      <div
        className="as3-brief min-h-full"
        style={{
          background:
            'radial-gradient(70% 45% at 100% 0%, rgba(39,114,240,0.10) 0%, transparent 55%), radial-gradient(50% 40% at 0% 0%, rgba(54,73,155,0.10) 0%, transparent 50%), #F3F5FA',
          fontFamily: "Poppins, 'Noto Sans JP', system-ui, sans-serif",
          color: INK
        }}
      >
        <style>{`
          .as3-brief .as3-rise { animation: as3Rise 480ms cubic-bezier(0.22,1,0.36,1) both; }
          @keyframes as3Rise {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>

        <header
          className="sticky top-0 z-10 border-b px-5 md:px-8 py-4"
          style={{
            background: 'rgba(255,255,255,0.92)',
            borderColor: 'rgba(24,24,27,0.08)',
            backdropFilter: 'blur(10px)'
          }}
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p
                className="text-[11px] font-semibold tracking-[0.14em] uppercase mb-1"
                style={{ color: PRIMARY }}
              >
                Account
              </p>
              <h1 className="text-[22px] md:text-[26px] font-semibold tracking-tight leading-none">
                Settings
              </h1>
              <p className="mt-1.5 text-[13px]" style={{ color: 'rgba(24,24,27,0.55)' }}>
                Profile, notifications, linked accounts, and security.
              </p>
            </div>
            {savedFlash ? (
              <span
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold px-2.5 h-8 rounded-md"
                style={{ background: 'rgba(5,150,105,0.12)', color: SUCCESS }}
              >
                <Check className="w-3.5 h-3.5" />
                Saved
              </span>
            ) : null}
          </div>
        </header>

        <div className="px-5 md:px-8 pt-5 pb-10 max-w-[720px] as3-rise">
          <Tabs value={section} onValueChange={setSection} variant="pill" size="md">
            <TabsList dense>
              <TabsTrigger value="account">Account</TabsTrigger>
              <TabsTrigger value="notifications">Notifications</TabsTrigger>
              <TabsTrigger value="linked">Linked</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
            </TabsList>

            <TabsContent value="account" className="pt-5" forceMount>
              <TabItem
                oneView
                defaultTabIndex={0}
                items={[
                  { title: 'Profile', content: profilePanel },
                  { title: 'Verification', content: verificationPanel }
                ]}
              />
            </TabsContent>

            <TabsContent value="notifications" className="pt-5 space-y-4">
              <Card
                className="border-0 shadow-sm"
                style={{ background: SURFACE, boxShadow: '0 1px 2px rgba(24,24,27,0.06)' }}
              >
                <CardHeader className="pb-2">
                  <CardTitle className="text-[14px] font-semibold">
                    Exclusive offers & news
                  </CardTitle>
                  <CardDescription className="text-[12.5px]">
                    Sales, new features, and promotions.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between gap-3 pt-0">
                  <p className="text-[13px]" style={{ color: 'rgba(24,24,27,0.55)' }}>
                    {offers ? 'On' : 'Off'}
                  </p>
                  <Button
                    size="sm"
                    variant={offers ? 'default' : 'outline'}
                    onClick={() => {
                      setOffers((v) => !v)
                      flashSaved()
                    }}
                    style={offers ? { background: SUCCESS, borderColor: SUCCESS } : undefined}
                  >
                    {offers ? 'Enabled' : 'Enable'}
                  </Button>
                </CardContent>
              </Card>

              <Card
                className="border-0 shadow-sm"
                style={{ background: SURFACE, boxShadow: '0 1px 2px rgba(24,24,27,0.06)' }}
              >
                <CardHeader className="pb-2">
                  <CardTitle className="text-[14px] font-semibold">Weekly digest</CardTitle>
                  <CardDescription className="text-[12.5px]">
                    One email summarizing community activity.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between gap-3 pt-0">
                  <p className="text-[13px]" style={{ color: 'rgba(24,24,27,0.55)' }}>
                    {digest ? 'On' : 'Off'}
                  </p>
                  <Button
                    size="sm"
                    variant={digest ? 'default' : 'outline'}
                    onClick={() => {
                      setDigest((v) => !v)
                      flashSaved()
                    }}
                    style={digest ? { background: INFO, borderColor: INFO } : undefined}
                  >
                    {digest ? 'Enabled' : 'Enable'}
                  </Button>
                </CardContent>
              </Card>

              <Card
                className="border-0 shadow-sm"
                style={{ background: SURFACE, boxShadow: '0 1px 2px rgba(24,24,27,0.06)' }}
              >
                <CardHeader className="pb-2">
                  <CardTitle className="text-[14px] font-semibold">Article language</CardTitle>
                  <CardDescription className="text-[12.5px]">
                    Preferred language for article display.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex gap-2 pt-0">
                  {(['en', 'ja'] as const).map((lang) => {
                    const active = language === lang
                    return (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => {
                          setLanguage(lang)
                          flashSaved()
                        }}
                        className="h-9 px-3 rounded-md text-[12px] font-semibold border"
                        style={{
                          background: active ? PRIMARY : SURFACE,
                          color: active ? '#fff' : INK,
                          borderColor: active ? PRIMARY : 'rgba(24,24,27,0.12)'
                        }}
                      >
                        {lang === 'en' ? 'English' : '日本語'}
                      </button>
                    )
                  })}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="linked" className="pt-5 space-y-3">
              {providers.map((p) => (
                <Card
                  key={p.id}
                  className="border-0 shadow-sm"
                  style={{ background: SURFACE, boxShadow: '0 1px 2px rgba(24,24,27,0.06)' }}
                >
                  <CardContent className="flex items-center justify-between gap-3 py-4">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                        style={{ background: 'rgba(54,73,155,0.08)', color: PRIMARY }}
                      >
                        <Link2 className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[13.5px] font-semibold">{p.name}</p>
                        <p
                          className="text-[11.5px]"
                          style={{ color: p.connected ? SUCCESS : 'rgba(24,24,27,0.45)' }}
                        >
                          {p.connected ? 'Connected' : 'Not connected'}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant={p.connected ? 'outline' : 'default'}
                      onClick={() => toggleProvider(p.id)}
                      style={
                        p.connected ? undefined : { background: PRIMARY, borderColor: PRIMARY }
                      }
                    >
                      {p.connected ? 'Disconnect' : 'Connect'}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="security" className="pt-5 space-y-4">
              <Card
                className="border-0 shadow-sm"
                style={{ background: SURFACE, boxShadow: '0 1px 2px rgba(24,24,27,0.06)' }}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4" style={{ color: PRIMARY }} />
                    <CardTitle className="text-[14px] font-semibold">Change password</CardTitle>
                  </div>
                  <CardDescription className="text-[12.5px]">
                    You need to log in again after changing your password.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <Button
                    size="sm"
                    onClick={() => setPasswordOpen(true)}
                    style={{ background: PRIMARY, borderColor: PRIMARY }}
                  >
                    Change password
                  </Button>
                </CardContent>
              </Card>

              <Card
                className="border-0 shadow-sm"
                style={{ background: SURFACE, boxShadow: '0 1px 2px rgba(24,24,27,0.06)' }}
              >
                <CardHeader className="pb-2">
                  <CardTitle className="text-[14px] font-semibold">Session</CardTitle>
                  <CardDescription className="text-[12.5px]">
                    Sign out of this device or every device.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2 pt-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setLogoutAll(false)
                      setLogoutOpen(true)
                    }}
                  >
                    <LogOut className="w-3.5 h-3.5 mr-1.5" />
                    Log out
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setLogoutAll(true)
                      setLogoutOpen(true)
                    }}
                    style={{ color: '#B91C1C', borderColor: 'rgba(185,28,28,0.35)' }}
                  >
                    Log out all devices
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <LabModal
          open={editOpen}
          onClose={() => setEditOpen(false)}
          title="Edit display name"
          description="Shown across communities and your profile."
          footer={
            <>
              <Button variant="outline" onClick={() => setEditOpen(false)} disabled={saving}>
                Cancel
              </Button>
              <Button
                onClick={saveName}
                loading={saving}
                disabled={!editDraft.trim()}
                style={{ background: PRIMARY, borderColor: PRIMARY }}
              >
                Save
              </Button>
            </>
          }
        >
          <label className="block space-y-1.5">
            <span className="text-[12px] font-medium" style={{ color: 'rgba(24,24,27,0.55)' }}>
              Display name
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
          title="Change password"
          description="Use at least 6 characters. You’ll sign in again after saving."
          footer={
            <>
              <Button variant="outline" onClick={() => setPasswordOpen(false)} disabled={saving}>
                Cancel
              </Button>
              <Button
                onClick={savePassword}
                loading={saving}
                disabled={pw1.length < 6 || pw1 !== pw2}
                style={{ background: PRIMARY, borderColor: PRIMARY }}
              >
                Update password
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
              <p className="text-[12px]" style={{ color: '#B91C1C' }}>
                Passwords do not match.
              </p>
            ) : null}
          </div>
        </LabModal>

        <LabModal
          open={logoutOpen}
          onClose={() => setLogoutOpen(false)}
          title={logoutAll ? 'Log out all devices?' : 'Log out?'}
          description={
            logoutAll
              ? 'Every active session will end. You’ll need to sign in again everywhere.'
              : 'You can sign back in anytime with your account.'
          }
          footer={
            <>
              <Button variant="outline" onClick={() => setLogoutOpen(false)}>
                Stay signed in
              </Button>
              <Button
                onClick={() => {
                  setLogoutOpen(false)
                  flashSaved()
                }}
                style={{ background: '#B91C1C', borderColor: '#B91C1C' }}
              >
                {logoutAll ? 'Log out all' : 'Log out'}
              </Button>
            </>
          }
        >
          <div className="flex items-center gap-3 py-1">
            <LoadingSpinner size={20} initialDelay={0} />
            <p className="text-[13px]" style={{ color: 'rgba(24,24,27,0.6)' }}>
              {logoutAll
                ? 'All sessions will be revoked.'
                : 'Session will end on this device.'}
            </p>
          </div>
        </LabModal>
      </div>
    </ScalablyUIProvider>
  )
}
