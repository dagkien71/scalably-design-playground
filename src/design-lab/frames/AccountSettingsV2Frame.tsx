import React, { useState } from 'react'
import {
  Avatar,
  AvatarFallback,
  Button,
  LoadingSpinner,
  ScalablyUIProvider,
  TabItem
} from '@scalably/ui'
import { LabModal } from '../labPortal'

/**
 * Account Settings — redesign of auth-settings.
 * Follows SCALABLY_DESIGN_HABITS.md + live IA (My Account → Notify → Language → Link → Password → Logout).
 */
export default function AccountSettingsV2Frame() {
  const [displayName, setDisplayName] = useState('Lumaris')
  const [editOpen, setEditOpen] = useState(false)
  const [editDraft, setEditDraft] = useState('Lumaris')
  const [offers, setOffers] = useState(true)
  const [language, setLanguage] = useState<'English' | '日本語'>('English')
  const [links, setLinks] = useState({
    LINE: true,
    Google: false,
    Discord: true,
    Apple: false
  })
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [pw1, setPw1] = useState('')
  const [pw2, setPw2] = useState('')
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const flash = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(null), 1600)
  }

  const row = (
    label: string,
    value: React.ReactNode,
    action?: React.ReactNode,
    key?: string
  ) => (
    <div className="as-row" key={key ?? label}>
      <div className="as-row-main">
        <p className="as-row-label">{label}</p>
        <div className="as-row-value">{value}</div>
      </div>
      {action ? <div className="as-row-action">{action}</div> : null}
    </div>
  )

  const account = (
    <div className="as-stack">
      <section className="lab-card as-panel">
        <div className="as-profile">
          <Avatar>
            <AvatarFallback>{displayName.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div>
            <p className="lab-title" style={{ fontSize: 16 }}>
              My Account
            </p>
            <p className="lab-body">Profile details for this Scalably account.</p>
          </div>
        </div>
        {row('Display Name', displayName, (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setEditDraft(displayName)
              setEditOpen(true)
            }}
          >
            Edit
          </Button>
        ))}
        {row('Scalably ID', '@camtu187')}
        {row('Email', 'camtu187zz@gmail.com', (
          <Button variant="outline" size="sm" disabled>
            Edit
          </Button>
        ))}
      </section>

      <section className="lab-card as-panel">
        <p className="lab-title" style={{ fontSize: 16, marginBottom: 4 }}>
          User Verification (Blue Badge)
        </p>
        <p className="lab-body" style={{ marginBottom: 12 }}>
          A blue badge next to your user name indicates a verified user.
        </p>
        <div className="as-actions">
          <Button variant="outline" size="sm">
            View Receipts
          </Button>
          <Button size="sm" className="lab-btn-primary" style={{ background: 'var(--lab-link)' }}>
            Blue Badge
          </Button>
        </div>
      </section>
    </div>
  )

  const notifications = (
    <div className="as-stack">
      <section className="lab-card as-panel">
        <p className="lab-title" style={{ fontSize: 16, marginBottom: 4 }}>
          Notification Settings
        </p>
        {row(
          'Exclusive Offers and News',
          <span className="lab-body" style={{ color: offers ? 'var(--lab-success)' : undefined }}>
            {offers
              ? 'Get notified about upcoming sales, new features, and special promotions.'
              : 'Off — you will not receive promotional notifications.'}
          </span>,
          <Button
            size="sm"
            variant={offers ? 'outline' : 'default'}
            onClick={() => {
              setOffers((v) => !v)
              flash(offers ? 'Offers disabled' : 'Offers enabled')
            }}
            style={
              offers
                ? undefined
                : { background: 'var(--lab-primary)', borderColor: 'var(--lab-primary)' }
            }
          >
            {offers ? 'On' : 'Off'}
          </Button>
        )}
      </section>

      <section className="lab-card as-panel">
        <p className="lab-title" style={{ fontSize: 16, marginBottom: 4 }}>
          Language
        </p>
        <p className="lab-body" style={{ marginBottom: 12 }}>
          Preferred Language for Article Display. If no language is set, articles appear in their
          original language.
        </p>
        <div className="as-actions">
          {(['English', '日本語'] as const).map((lang) => (
            <Button
              key={lang}
              size="sm"
              variant={language === lang ? 'default' : 'outline'}
              onClick={() => {
                setLanguage(lang)
                flash(`Language · ${lang}`)
              }}
              style={
                language === lang
                  ? { background: 'var(--lab-primary)', borderColor: 'var(--lab-primary)' }
                  : undefined
              }
            >
              {lang}
            </Button>
          ))}
        </div>
      </section>
    </div>
  )

  const linked = (
    <div className="as-stack">
      <section className="lab-card as-panel">
        <p className="lab-title" style={{ fontSize: 16, marginBottom: 8 }}>
          Link Account
        </p>
        {(Object.keys(links) as (keyof typeof links)[]).map((name) =>
          row(
            name,
            <span
              style={{
                color: links[name] ? 'var(--lab-success)' : 'var(--lab-text-muted)',
                fontSize: 14
              }}
            >
              {links[name] ? 'Connected' : 'Not connected'}
            </span>,
            <Button
              size="sm"
              variant={links[name] ? 'outline' : 'default'}
              onClick={() => {
                setLinks((prev) => ({ ...prev, [name]: !prev[name] }))
                flash(`${name} ${links[name] ? 'disconnected' : 'connected'}`)
              }}
              style={
                links[name]
                  ? undefined
                  : { background: 'var(--lab-primary)', borderColor: 'var(--lab-primary)' }
              }
            >
              {links[name] ? 'Disconnect' : 'Connect'}
            </Button>
          )
        )}
      </section>
    </div>
  )

  const security = (
    <div className="as-stack">
      <section className="lab-card as-panel">
        <p className="lab-title" style={{ fontSize: 16, marginBottom: 4 }}>
          Change Password
        </p>
        <p className="lab-body" style={{ marginBottom: 12 }}>
          You need to login again after changing your password.
        </p>
        <Button
          size="sm"
          onClick={() => setPasswordOpen(true)}
          style={{ background: 'var(--lab-primary)', borderColor: 'var(--lab-primary)' }}
        >
          Change Password
        </Button>
      </section>

      <section className="lab-card as-panel">
        <p className="lab-title" style={{ fontSize: 16, marginBottom: 12 }}>
          Log out
        </p>
        <div className="as-actions">
          <Button variant="outline" size="sm" onClick={() => setLogoutOpen(true)}>
            Log out
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLogoutOpen(true)}
            style={{ color: 'var(--lab-danger)', borderColor: 'rgba(234,53,64,0.35)' }}
          >
            Log out from all devices
          </Button>
        </div>
      </section>
    </div>
  )

  return (
    <ScalablyUIProvider>
      <div className="as-root">
        <style>{`
          .as-root {
            min-height: 100%;
            background: var(--lab-bg-page, #f8faff);
            color: var(--lab-text, #232323);
            font-family: var(--lab-font, Poppins, 'Noto Sans JP', system-ui, sans-serif);
          }
          .as-header {
            position: sticky;
            top: 0;
            z-index: 5;
            height: 56px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 24px;
            background: rgba(255,255,255,0.94);
            border-bottom: 1px solid var(--lab-border, #e6e8ec);
            backdrop-filter: blur(8px);
          }
          .as-header-brand {
            font-size: 11px;
            font-weight: 600;
            letter-spacing: 0.12em;
            text-transform: uppercase;
            color: var(--lab-primary, #36499b);
          }
          .as-main {
            max-width: 720px;
            margin: 0 auto;
            padding: 28px 24px 48px;
          }
          .as-h1 {
            font-size: 24px;
            font-weight: 500;
            letter-spacing: -0.02em;
            line-height: 1.3;
            margin: 0 0 6px;
          }
          .as-lead {
            font-size: 14px;
            line-height: 150%;
            color: var(--lab-text-muted, #777e90);
            margin: 0 0 20px;
          }
          .as-stack { display: flex; flex-direction: column; gap: 16px; padding-top: 16px; }
          .as-panel { padding: 16px 18px; }
          .as-profile {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 8px;
            padding-bottom: 12px;
            border-bottom: 1px solid var(--lab-border, #e6e8ec);
          }
          .as-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            padding: 12px 0;
            border-bottom: 1px solid var(--lab-border, #e6e8ec);
          }
          .as-row:last-child { border-bottom: 0; }
          .as-row-label {
            font-size: 12px;
            font-weight: 500;
            color: var(--lab-text-muted, #777e90);
            margin: 0 0 2px;
          }
          .as-row-value {
            font-size: 14px;
            font-weight: 500;
            letter-spacing: -0.02em;
            color: var(--lab-text, #232323);
          }
          .as-actions { display: flex; flex-wrap: wrap; gap: 8px; }
          .as-toast {
            position: absolute;
            top: 64px;
            right: 16px;
            z-index: 6;
            font-size: 12px;
            font-weight: 600;
            padding: 8px 12px;
            border-radius: 8px;
            background: var(--lab-primary-soft, #e1eaf8);
            color: var(--lab-primary, #36499b);
            box-shadow: var(--lab-shadow);
          }
          .as-field {
            width: 100%;
            height: 40px;
            padding: 0 12px;
            border-radius: 8px;
            border: 1px solid var(--lab-border, #e6e8ec);
            background: #fff;
            font-size: 14px;
            color: var(--lab-text, #232323);
            outline: none;
          }
          .as-field:focus { border-color: var(--lab-primary, #36499b); }
        `}</style>

        <header className="as-header">
          <span className="as-header-brand">Settings</span>
          {busy ? <LoadingSpinner size={18} initialDelay={0} /> : <span />}
        </header>

        {toast ? <div className="as-toast">{toast}</div> : null}

        <main className="as-main">
          <h1 className="as-h1 text-[#DF2626]">Account Settings</h1>
          <p className="as-lead">
            Manage your profile, notifications, linked accounts, and security.
          </p>

          <TabItem
            oneView
            items={[
              { title: 'My Account', content: account },
              { title: 'Notifications', content: notifications },
              { title: 'Link Account', content: linked },
              { title: 'Security', content: security }
            ]}
          />
        </main>

        <LabModal
          open={editOpen}
          onClose={() => setEditOpen(false)}
          title="Edit Display Name"
          footer={
            <>
              <Button variant="outline" onClick={() => setEditOpen(false)} disabled={busy}>
                Cancel
              </Button>
              <Button
                loading={busy}
                disabled={!editDraft.trim()}
                onClick={() => {
                  setBusy(true)
                  window.setTimeout(() => {
                    setDisplayName(editDraft.trim())
                    setBusy(false)
                    setEditOpen(false)
                    flash('Display name updated')
                  }, 400)
                }}
                style={{ background: 'var(--lab-primary)', borderColor: 'var(--lab-primary)' }}
              >
                Save
              </Button>
            </>
          }
        >
          <label className="lab-body" style={{ display: 'block' }}>
            Display Name
            <input
              className="as-field"
              style={{ marginTop: 8 }}
              value={editDraft}
              onChange={(e) => setEditDraft(e.target.value)}
            />
          </label>
        </LabModal>

        <LabModal
          open={passwordOpen}
          onClose={() => setPasswordOpen(false)}
          title="Change Password"
          description="You need to login again after changing your password."
          footer={
            <>
              <Button variant="outline" onClick={() => setPasswordOpen(false)} disabled={busy}>
                Cancel
              </Button>
              <Button
                loading={busy}
                disabled={pw1.length < 6 || pw1 !== pw2}
                onClick={() => {
                  setBusy(true)
                  window.setTimeout(() => {
                    setBusy(false)
                    setPasswordOpen(false)
                    setPw1('')
                    setPw2('')
                    flash('Password updated')
                  }, 500)
                }}
                style={{ background: 'var(--lab-primary)', borderColor: 'var(--lab-primary)' }}
              >
                Change Password
              </Button>
            </>
          }
        >
          <div style={{ display: 'grid', gap: 12 }}>
            <input
              className="as-field"
              type="password"
              placeholder="New password"
              value={pw1}
              onChange={(e) => setPw1(e.target.value)}
            />
            <input
              className="as-field"
              type="password"
              placeholder="Confirm password"
              value={pw2}
              onChange={(e) => setPw2(e.target.value)}
            />
            {pw2 && pw1 !== pw2 ? (
              <p className="lab-body" style={{ color: 'var(--lab-danger)' }}>
                Passwords do not match.
              </p>
            ) : null}
          </div>
        </LabModal>

        <LabModal
          open={logoutOpen}
          onClose={() => setLogoutOpen(false)}
          title="Log out?"
          description="You can sign in again anytime."
          footer={
            <>
              <Button variant="outline" onClick={() => setLogoutOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setLogoutOpen(false)
                  flash('Logged out')
                }}
                style={{ background: 'var(--lab-danger)', borderColor: 'var(--lab-danger)' }}
              >
                Log out
              </Button>
            </>
          }
        >
          <p className="lab-body">This ends your session on this device.</p>
        </LabModal>
      </div>
    </ScalablyUIProvider>
  )
}
