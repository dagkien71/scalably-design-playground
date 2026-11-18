import React, { useState } from 'react'
import { Card, CardContent, ScalablyUIProvider } from '@scalably/ui'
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

/** Create Perk Drop · 2/4 Configure */
export default function PerkDropConfigureFrame() {
  const [name, setName] = useState('Coffee Lover Welcome Pack')
  const [desc, setDesc] = useState('Digital voucher + member badge for new Lumaris joiners.')
  const [qty, setQty] = useState(100)
  const [flash, setFlash] = useState('')

  const field: React.CSSProperties = {
    width: '100%',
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
        step="configure"
        title="Configure perk"
        subtitle="Name, copy, and stock. Preview updates live."
        footer={
          <>
            <GhostButton onClick={() => setFlash('Back · demo')}>Back</GhostButton>
            <PrimaryButton
              disabled={!name.trim() || qty < 1}
              onClick={() => setFlash('Continue to audience')}
            >
              Continue
            </PrimaryButton>
          </>
        }
      >
        {flash ? (
          <p className="mb-4 text-[13px]" style={{ color: PRIMARY }}>
            {flash}
          </p>
        ) : null}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
          <div className="space-y-4">
            <div>
              <label className="text-[13px] font-medium">Perk name</label>
              <input
                className="mt-1"
                style={field}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label className="text-[13px] font-medium">Description</label>
              <textarea
                className="mt-1 min-h-[110px]"
                style={field}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
              />
            </div>
            <div>
              <label className="text-[13px] font-medium">Quantity</label>
              <input
                type="number"
                min={1}
                className="mt-1"
                style={{ ...field, maxWidth: 160 }}
                value={qty}
                onChange={(e) => setQty(Number(e.target.value) || 0)}
              />
            </div>
            <div>
              <label className="text-[13px] font-medium">Cover image</label>
              <div
                className="mt-1 h-[120px] rounded-xl border border-dashed flex items-center justify-center text-[13px]"
                style={{ borderColor: BORDER, color: MUTED, background: SURFACE }}
              >
                Drop image · demo placeholder
              </div>
            </div>
          </div>

          <Card className="border shadow-none h-fit" style={{ borderColor: BORDER }}>
            <CardContent className="p-5 space-y-3">
              <p className="text-[12px] font-medium uppercase tracking-wide" style={{ color: MUTED }}>
                Preview
              </p>
              <div
                className="h-36 rounded-xl"
                style={{
                  background:
                    'linear-gradient(145deg, #36499B 0%, #5983D8 50%, #E1EAF8 100%)'
                }}
              />
              <h2 className="text-[18px] font-semibold">{name || 'Untitled perk'}</h2>
              <p className="text-[13px] leading-relaxed" style={{ color: MUTED }}>
                {desc || 'Add a short description for members.'}
              </p>
              <p className="text-[13px] font-medium" style={{ color: PRIMARY }}>
                {qty} left
              </p>
            </CardContent>
          </Card>
        </div>
      </PerkShell>
    </ScalablyUIProvider>
  )
}
