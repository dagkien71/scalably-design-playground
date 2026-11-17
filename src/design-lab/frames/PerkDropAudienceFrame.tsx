import React, { useState } from 'react'
import { ScalablyUIProvider, Switch } from '@scalably/ui'
import {
  BORDER,
  GhostButton,
  INK,
  MUTED,
  PRIMARY,
  PerkShell,
  PrimaryButton,
  SURFACE
} from './perkDropShared'

const AUDIENCE = ['All members', 'Pass holders', 'Specific pass'] as const

/** Create Perk Drop · 3/4 Audience & schedule */
export default function PerkDropAudienceFrame() {
  const [who, setWho] = useState(0)
  const [start, setStart] = useState('2026-11-20')
  const [end, setEnd] = useState('2026-12-20')
  const [notify, setNotify] = useState(true)
  const [flash, setFlash] = useState('')

  const field: React.CSSProperties = {
    width: '100%',
    maxWidth: 280,
    borderRadius: 8,
    border: `1px solid ${BORDER}`,
    padding: '10px 12px',
    fontSize: 14,
    color: INK,
    background: SURFACE,
    outline: 'none'
  }

  return (
    <ScalablyUIProvider>
      <PerkShell
        step="audience"
        title="Audience & schedule"
        subtitle="Who can claim, and when the drop is live."
        footer={
          <>
            <GhostButton onClick={() => setFlash('Back · demo')}>Back</GhostButton>
            <PrimaryButton onClick={() => setFlash('Continue to review')}>Continue</PrimaryButton>
          </>
        }
      >
        {flash ? (
          <p className="mb-4 text-[13px]" style={{ color: PRIMARY }}>
            {flash}
          </p>
        ) : null}

        <section className="space-y-6 max-w-3xl">
          <div>
            <h2 className="text-[14px] font-semibold mb-2">Who can claim</h2>
            <div className="flex flex-wrap gap-2">
              {AUDIENCE.map((label, i) => {
                const on = who === i
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setWho(i)}
                    className="rounded-full px-3.5 py-1.5 text-[13px] font-medium border"
                    style={{
                      borderColor: on ? PRIMARY : BORDER,
                      background: on ? 'rgba(54,73,155,0.1)' : SURFACE,
                      color: on ? PRIMARY : MUTED
                    }}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
            {who === 2 ? (
              <select className="mt-3" style={field} defaultValue="coffee">
                <option value="coffee">Coffee Lover Pass</option>
                <option value="founders">Lumaris Founders</option>
                <option value="night">Night Orbit</option>
              </select>
            ) : null}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[13px] font-medium">Start date</label>
              <input
                type="date"
                className="mt-1 block"
                style={field}
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </div>
            <div>
              <label className="text-[13px] font-medium">End date</label>
              <input
                type="date"
                className="mt-1 block"
                style={field}
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </div>
          </div>

          <div
            className="flex items-center justify-between gap-4 rounded-xl border px-4 py-3"
            style={{ borderColor: BORDER, background: SURFACE }}
          >
            <div>
              <p className="text-[14px] font-medium">Notify eligible members</p>
              <p className="text-[12px]" style={{ color: MUTED }}>
                Push a feed notification when the drop goes live.
              </p>
            </div>
            <Switch
              checked={notify}
              onChange={(e) => setNotify(e.target.checked)}
              label="Notify"
            />
          </div>
        </section>
      </PerkShell>
    </ScalablyUIProvider>
  )
}
