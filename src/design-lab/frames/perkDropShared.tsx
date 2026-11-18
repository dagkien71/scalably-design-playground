import React from 'react'
import { Button } from '@scalably/ui'

export const PRIMARY = '#36499B'
export const INFO = '#2772F0'
export const SURFACE = '#FFFFFF'
export const INK = '#18181B'
export const MUTED = '#777E90'
export const BORDER = '#E6E8EC'
export const CANVAS = '#F8FAFF'
export const SUCCESS = '#059669'

export const PERK_STEPS = [
  { id: 'type', label: 'Type', frameId: 'perk-drop-type' },
  { id: 'configure', label: 'Configure', frameId: 'perk-drop-configure' },
  { id: 'audience', label: 'Audience', frameId: 'perk-drop-audience' },
  { id: 'review', label: 'Review', frameId: 'perk-drop-review' }
] as const

export type PerkStepId = (typeof PERK_STEPS)[number]['id']

export function PerkShell({
  step,
  title,
  subtitle,
  children,
  footer
}: {
  step: PerkStepId
  title: string
  subtitle: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  const idx = PERK_STEPS.findIndex((s) => s.id === step)
  return (
    <div
      className="min-h-full w-full flex flex-col"
      style={{
        fontFamily: "Poppins, 'Noto Sans JP', system-ui, sans-serif",
        background: CANVAS,
        color: INK
      }}
    >
      <header
        className="border-b px-6 py-4 flex flex-wrap items-center justify-between gap-3"
        style={{ background: SURFACE, borderColor: BORDER }}
      >
        <div>
          <p className="text-[12px] font-medium" style={{ color: MUTED }}>
            Lumaris · Create Perk Drop
          </p>
          <h1 className="text-[20px] font-semibold tracking-tight">{title}</h1>
          <p className="text-[13px] mt-0.5" style={{ color: MUTED }}>
            {subtitle}
          </p>
        </div>
        <ol className="flex flex-wrap gap-2">
          {PERK_STEPS.map((s, i) => {
            const done = i < idx
            const active = i === idx
            return (
              <li
                key={s.id}
                className="flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] font-medium border"
                style={{
                  borderColor: active || done ? PRIMARY : BORDER,
                  background: active ? 'rgba(54,73,155,0.1)' : SURFACE,
                  color: active || done ? PRIMARY : MUTED
                }}
              >
                <span
                  className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] text-white"
                  style={{ background: active || done ? PRIMARY : '#C9CED9' }}
                >
                  {i + 1}
                </span>
                {s.label}
              </li>
            )
          })}
        </ol>
      </header>
      <div className="flex-1 px-6 py-6 w-full">{children}</div>
      {footer ? (
        <footer
          className="border-t px-6 py-4 flex justify-end gap-3"
          style={{ background: SURFACE, borderColor: BORDER }}
        >
          {footer}
        </footer>
      ) : null}
    </div>
  )
}

export function GhostButton({
  children,
  onClick
}: {
  children: React.ReactNode
  onClick?: () => void
}) {
  return (
    <Button variant="outline" onClick={onClick} style={{ borderColor: BORDER, color: INK }}>
      {children}
    </Button>
  )
}

export function PrimaryButton({
  children,
  onClick,
  disabled
}: {
  children: React.ReactNode
  onClick?: () => void
  disabled?: boolean
}) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      style={{ background: PRIMARY, color: '#fff' }}
    >
      {children}
    </Button>
  )
}
