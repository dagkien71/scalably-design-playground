import React, { useState } from 'react'
import {
  Alert,
  Card,
  CardContent,
  LoadingSpinner,
  ScalablyUIProvider
} from '@scalably/ui'
import {
  BORDER,
  GhostButton,
  INK,
  MUTED,
  PRIMARY,
  PerkShell,
  PrimaryButton,
  SUCCESS,
  SURFACE
} from './perkDropShared'

const ROWS = [
  { label: 'Type', value: 'Free claim', edit: 'Edit type' },
  { label: 'Perk', value: 'Coffee Lover Welcome Pack · 100 left', edit: 'Edit perk' },
  { label: 'Audience', value: 'Pass holders · Coffee Lover Pass', edit: 'Edit audience' },
  { label: 'Schedule', value: '20 Nov 2026 → 20 Dec 2026 · Notify on', edit: 'Edit schedule' }
]

/** Create Perk Drop · 4/4 Review & publish */
export default function PerkDropReviewFrame() {
  const [publishing, setPublishing] = useState(false)
  const [done, setDone] = useState(false)
  const [flash, setFlash] = useState('')

  const publish = () => {
    if (publishing || done) return
    setPublishing(true)
    setDone(false)
    window.setTimeout(() => {
      setPublishing(false)
      setDone(true)
    }, 900)
  }

  return (
    <ScalablyUIProvider>
      <PerkShell
        step="review"
        title="Review & publish"
        subtitle="Confirm details, then publish the drop to Lumaris."
        footer={
          <>
            <GhostButton onClick={() => setFlash('Back · demo')}>Back</GhostButton>
            <PrimaryButton onClick={publish} disabled={publishing}>
              {publishing ? (
                <span className="inline-flex items-center gap-2">
                  <LoadingSpinner size={18} initialDelay={0} />
                  Publishing…
                </span>
              ) : done ? (
                'Published'
              ) : (
                'Publish drop'
              )}
            </PrimaryButton>
          </>
        }
      >
        {flash ? (
          <p className="mb-4 text-[13px]" style={{ color: PRIMARY }}>
            {flash}
          </p>
        ) : null}
        {done ? (
          <div className="mb-4">
            <Alert
              status="success"
              title="Drop published"
              description="Coffee Lover Welcome Pack is live for eligible Lumaris members."
            />
          </div>
        ) : null}

        <Card className="border shadow-none w-full" style={{ borderColor: BORDER, background: SURFACE }}>
          <CardContent className="p-0 divide-y" style={{ borderColor: BORDER }}>
            {ROWS.map((r) => (
              <div
                key={r.label}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
              >
                <div>
                  <p className="text-[12px] font-medium uppercase tracking-wide" style={{ color: MUTED }}>
                    {r.label}
                  </p>
                  <p className="text-[14px] font-medium mt-0.5" style={{ color: INK }}>
                    {r.value}
                  </p>
                </div>
                <button
                  type="button"
                  className="text-[13px] font-medium hover:underline"
                  style={{ color: PRIMARY }}
                  onClick={() => setFlash(r.edit)}
                >
                  {r.edit}
                </button>
              </div>
            ))}
          </CardContent>
        </Card>

        <p className="mt-4 text-[12px]" style={{ color: MUTED }}>
          After publish, members see the perk in Feed and can claim while stock lasts.
          <span style={{ color: SUCCESS }}> · Interactive demo</span>
        </p>
      </PerkShell>
    </ScalablyUIProvider>
  )
}
