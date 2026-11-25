import React from 'react'
import { ArrowLeftIcon, Button } from '@scalably/ui'
import type { LabLocale } from './labLocale'
import { navigateLabFlow } from './labFlowNav'

export const CHECKIN_FLOW_FRAMES = {
  scan: 'flow-checkin-scan',
  confirm: 'flow-checkin-confirm',
  done: 'flow-checkin-done'
} as const

export interface CheckinFlowState {
  passId: string
  guestNameEn: string
  guestNameJa: string
  guestWallet: string
  guestRole: string
  passTier: string
  zoneValue: string
  securityCode: string
  queueNo: string
  swagGiven: boolean
  notifyGuest: boolean
  checkedInCount: number
}

const DEFAULT_CHECKIN_STATE: CheckinFlowState = {
  passId: 'SCB-PASS-2026-VIP-088',
  guestNameEn: 'Kenji Tanaka',
  guestNameJa: '田中 健司 (Tanaka Kenji)',
  guestWallet: '0x7a83...4c9f',
  guestRole: 'Genesis Contributor',
  passTier: 'VIP Founder Pass',
  zoneValue: 'VIP Zone A · Row A-14',
  securityCode: 'SEC-9921',
  queueNo: '#VIP-042',
  swagGiven: true,
  notifyGuest: true,
  checkedInCount: 142
}

const CHECKIN_STORAGE_KEY = 'scalably-lab-checkin-flow-state'

export function loadCheckinFlowState(): CheckinFlowState {
  if (typeof window === 'undefined') return DEFAULT_CHECKIN_STATE
  try {
    const raw = sessionStorage.getItem(CHECKIN_STORAGE_KEY)
    if (!raw) return DEFAULT_CHECKIN_STATE
    return { ...DEFAULT_CHECKIN_STATE, ...JSON.parse(raw) }
  } catch {
    return DEFAULT_CHECKIN_STATE
  }
}

export function saveCheckinFlowState(patch: Partial<CheckinFlowState>) {
  if (typeof window === 'undefined') return
  try {
    const next = { ...loadCheckinFlowState(), ...patch }
    sessionStorage.setItem(CHECKIN_STORAGE_KEY, JSON.stringify(next))
  } catch {
    /* ignore */
  }
}

/**
 * Sticky 56px Scalably product page header:
 * - Left: ghost Back button (ArrowLeftIcon + Back/戻る, no border/fill, #232323)
 * - Mobile: centered page title (checkout style)
 * - Tablet/Desktop: title paired next to Back on the left, subtle right slot
 * - Strictly no Logo strip, no stepper dots, no horizontal overflow
 */
export function CheckinPageHeader({
  title,
  rightSlot,
  isMobile,
  locale,
  onBack
}: {
  title: string
  rightSlot?: React.ReactNode
  isMobile: boolean
  locale: LabLocale
  onBack?: () => void
}) {
  const handleBack = () => {
    if (onBack) {
      onBack()
      return
    }
    navigateLabFlow(CHECKIN_FLOW_FRAMES.scan, { focus: true })
  }

  const backButton = (
    <Button
      variant="outline"
      size="sm"
      onClick={handleBack}
      className="inline-flex items-center gap-1 h-9 !px-0 !border-0 !border-transparent !shadow-none !ring-0 !bg-transparent hover:!bg-transparent hover:!border-transparent focus-visible:!ring-0 text-[13px] font-medium !text-[#232323] hover:!text-[#36499B] shrink-0"
    >
      <ArrowLeftIcon className="w-4 h-4 text-[#232323] shrink-0" />
      <span>{locale === 'ja' ? '戻る' : 'Back'}</span>
    </Button>
  )

  return (
    <header className="sticky top-0 z-20 h-14 bg-white border-b border-[#E6E8EC] w-full shrink-0">
      {isMobile ? (
        <div className="h-full px-3 grid grid-cols-[minmax(60px,auto)_1fr_minmax(60px,auto)] items-center gap-1">
          <div className="justify-self-start min-w-0">{backButton}</div>
          <h1 className="text-[15px] font-medium text-[#232323] text-center truncate px-1">
            {title}
          </h1>
          <div className="justify-self-end min-w-0 flex items-center justify-end">
            {rightSlot}
          </div>
        </div>
      ) : (
        <div className="h-full max-w-2xl mx-auto px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {backButton}
            <span className="w-px h-4 bg-[#E6E8EC] shrink-0" aria-hidden="true" />
            <h1 className="text-[16px] font-medium text-[#232323] truncate">{title}</h1>
          </div>
          {rightSlot ? <div className="shrink-0 flex items-center">{rightSlot}</div> : null}
        </div>
      )}
    </header>
  )
}
