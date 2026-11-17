import React, { useState } from 'react'
import { Card, CardContent, ScalablyUIProvider } from '@scalably/ui'
import { Gift, Lock, Ticket } from 'lucide-react'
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

const TYPES = [
  {
    id: 'free',
    title: 'Free claim',
    desc: 'Members claim for free while stock lasts. Best for welcome packs.',
    icon: Gift
  },
  {
    id: 'paid',
    title: 'Paid perk',
    desc: 'Set a price in JPY. Checkout uses existing Scalably payment rails.',
    icon: Ticket
  },
  {
    id: 'invite',
    title: 'Invite-only',
    desc: 'Only members with an invite link can claim. Track redemptions.',
    icon: Lock
  }
] as const

/** Create Perk Drop · 1/4 Choose type */
export default function PerkDropTypeFrame() {
  const [type, setType] = useState<(typeof TYPES)[number]['id']>('free')
  const [flash, setFlash] = useState('')

  return (
    <ScalablyUIProvider>
      <PerkShell
        step="type"
        title="Choose drop type"
        subtitle="Pick how members receive this perk. You can change this before publish."
        footer={
          <>
            <GhostButton onClick={() => setFlash('Cancel · demo')}>Cancel</GhostButton>
            <PrimaryButton onClick={() => setFlash(`Continue with ${type}`)}>Continue</PrimaryButton>
          </>
        }
      >
        {flash ? (
          <p className="mb-4 text-[13px]" style={{ color: PRIMARY }}>
            {flash}
          </p>
        ) : null}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
          {TYPES.map((t) => {
            const Icon = t.icon
            const on = type === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setType(t.id)}
                className="text-left"
              >
                <Card
                  className="h-full border shadow-none transition-colors"
                  style={{
                    borderColor: on ? PRIMARY : BORDER,
                    background: on ? 'rgba(54,73,155,0.06)' : SURFACE
                  }}
                >
                  <CardContent className="p-5 space-y-3">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ background: 'rgba(54,73,155,0.12)', color: PRIMARY }}
                    >
                      <Icon size={18} />
                    </div>
                    <h2 className="text-[16px] font-semibold" style={{ color: INK }}>
                      {t.title}
                    </h2>
                    <p className="text-[13px] leading-relaxed" style={{ color: MUTED }}>
                      {t.desc}
                    </p>
                  </CardContent>
                </Card>
              </button>
            )
          })}
        </div>
      </PerkShell>
    </ScalablyUIProvider>
  )
}
