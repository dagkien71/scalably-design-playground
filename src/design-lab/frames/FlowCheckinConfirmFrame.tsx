import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  CheckBox,
  CheckIcon
} from '@scalably/ui'
import { useLabLocale } from '../labLocale'
import { useArtboardDevice } from '../useArtboardDevice'
import { navigateLabFlow } from '../labFlowNav'
import {
  CHECKIN_FLOW_FRAMES,
  CheckinPageHeader,
  loadCheckinFlowState,
  saveCheckinFlowState
} from '../checkinFlowShared'

export default function FlowCheckinConfirmFrame() {
  const { containerRef, isMobile } = useArtboardDevice()
  const { locale } = useLabLocale()
  const state = loadCheckinFlowState()

  const [swagGiven, setSwagGiven] = useState(state.swagGiven)
  const [notifyGuest, setNotifyGuest] = useState(state.notifyGuest)
  const [confirmed, setConfirmed] = useState(false)

  const t = {
    ja: {
      pageTitle: '入場情報の確認',
      subTitle: 'パスの有効性と来場者情報を確認し、入場受付を確定してください。',
      validBadge: '有効',
      guestName: state.guestNameJa,
      passIdLabel: 'ID',
      zoneLabel: '入場エリア / 座席',
      securityLabel: 'セキュリティコード',
      perkTitle: '付帯特典',
      perk1: 'VIPラウンジ終日アクセス & ドリンク',
      perk2: '限定Swag Bag (Tシャツ・ピンバッジ)',
      perk3: '公式アフターパーティー特別招待',
      optSwagLabel: '限定Swag Bagをお渡し済み',
      optNotifyLabel: '来場者にチェックイン完了通知を送信',
      confirmBtn: 'チェックインを確定する',
      confirmedBadge: '受付完了 · パス発行へ移動しました',
      eventName: 'Tokyo Web3 Summit 2026',
      staffId: 'Staff #OP-882'
    },
    en: {
      pageTitle: 'Confirm Guest & Pass',
      subTitle: 'Verify pass validity and guest identity before issuing entry gate ticket.',
      validBadge: 'Valid',
      guestName: state.guestNameEn,
      passIdLabel: 'ID',
      zoneLabel: 'Assigned Zone / Seat',
      securityLabel: 'Security Code',
      perkTitle: 'Included Perks',
      perk1: 'All-day VIP Lounge & Complimentary Drinks',
      perk2: 'Official Swag Bag (Limited Tee & Pin)',
      perk3: 'VIP Official Afterparty Access Pass',
      optSwagLabel: 'Welcome Swag Bag handed to guest',
      optNotifyLabel: 'Send check-in confirmation to guest',
      confirmBtn: 'Confirm Check-in & Allow Entry',
      confirmedBadge: 'Checked in · Ticket issued',
      eventName: 'Tokyo Web3 Summit 2026',
      staffId: 'Staff #OP-882'
    }
  }[locale === "ja" ? "ja" : "en"]

  const handleConfirm = () => {
    setConfirmed(true)
    saveCheckinFlowState({
      swagGiven,
      notifyGuest,
      checkedInCount: state.checkedInCount + 1
    })
    navigateLabFlow(CHECKIN_FLOW_FRAMES.done, { focus: true })
  }

  return (
    <ScalablyUIProvider>
      <div
        ref={containerRef}
        className="w-full min-h-screen bg-[#F8FAFF] text-[#232323] font-sans flex flex-col overflow-x-hidden"
      >
        <CheckinPageHeader
          title={t.pageTitle}
          isMobile={isMobile}
          locale={locale}
          onBack={() => navigateLabFlow(CHECKIN_FLOW_FRAMES.scan, { focus: true })}
          rightSlot={
            <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#22BC4D]/10 text-[#15803D] border border-[#22BC4D]/30 shrink-0">
              {t.validBadge}
            </span>
          }
        />

        <main
          className={`w-full max-w-2xl mx-auto flex-1 flex flex-col ${
            isMobile ? 'px-2.5 py-3 gap-2.5' : 'px-6 py-6 gap-4'
          }`}
        >
          <p className="text-xs text-[#777E90] leading-relaxed">{t.subTitle}</p>

          {/* Single Unified Sheet */}
          <div className="bg-white border border-[#E6E8EC] rounded-lg shadow-xs divide-y divide-[#E6E8EC] overflow-hidden">
            {/* Section 1: Guest Identity & Pass Tier */}
            <div
              className={`${isMobile ? 'p-3 flex-col items-start gap-2.5' : 'p-4 flex-row items-center justify-between gap-3'} flex`}
            >
              <div className="flex items-center gap-3 min-w-0 w-full">
                <div className="w-10 h-10 rounded-md bg-[#36499B] text-white flex items-center justify-center font-medium text-xs shrink-0">
                  KT
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-medium text-[#232323] truncate">
                      {t.guestName}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-[#36499B]/10 text-[#36499B] shrink-0">
                      {state.guestRole}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5 text-[11px] font-mono text-[#777E90] flex-wrap">
                    <span className="truncate max-w-[96px]">{state.guestWallet}</span>
                    <span>•</span>
                    <span className="text-[#36499B] truncate max-w-[190px]">
                      {t.passIdLabel}: {state.passId}
                    </span>
                  </div>
                </div>
              </div>

              <span
                className={`px-2 py-0.5 rounded text-[11px] font-medium bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] shrink-0 ${
                  isMobile ? 'self-start' : 'self-center'
                }`}
              >
                {state.passTier}
              </span>
            </div>

            {/* Section 2: Gate & Security Specs */}
            <div
              className={`${isMobile ? 'p-3' : 'p-4'} bg-[#F8FAFF]/60 flex items-center justify-between gap-2 text-xs`}
            >
              <div className="min-w-0">
                <span className="text-[#777E90] block text-[11px] mb-0.5">{t.zoneLabel}</span>
                <span className="font-medium text-[#232323] truncate block">
                  {state.zoneValue}
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[#777E90] block text-[11px] mb-0.5">{t.securityLabel}</span>
                <span className="font-mono font-medium text-xs text-[#36499B]">
                  {state.securityCode}
                </span>
              </div>
            </div>

            {/* Section 3: Included Perks */}
            <div className={`${isMobile ? 'p-3' : 'p-4'}`}>
              <span className="text-xs font-medium text-[#232323] block mb-2">{t.perkTitle}</span>
              <ul className="space-y-2 text-xs text-[#232323]">
                {[t.perk1, t.perk2, t.perk3].map((perk, idx) => (
                  <li key={idx} className="flex items-start gap-2 min-w-0">
                    <span className="w-4 h-4 rounded-full bg-[#22BC4D]/15 text-[#22BC4D] flex items-center justify-center shrink-0 mt-0.5">
                      <CheckIcon className="w-2.5 h-2.5" />
                    </span>
                    <span className="leading-snug min-w-0 break-words">{perk}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Section 4: Check-in Desk Checklist Toggles */}
            <div className={`${isMobile ? 'p-3' : 'p-4'} space-y-2.5 bg-[#F8FAFF]/40 text-xs`}>
              <CheckBox
                checked={swagGiven}
                onChange={(checked) => setSwagGiven(Boolean(checked))}
                label={t.optSwagLabel}
              />
              <CheckBox
                checked={notifyGuest}
                onChange={(checked) => setNotifyGuest(Boolean(checked))}
                label={t.optNotifyLabel}
              />
            </div>

            {/* Section 5: Primary CTA ONLY (no Back button paired at bottom) */}
            <div className={`${isMobile ? 'p-3' : 'p-4'}`}>
              <Button
                variant="default"
                onClick={handleConfirm}
                className="w-full h-10 text-xs font-medium rounded-md bg-[#36499B] hover:bg-[#2E3E84] text-white flex items-center justify-center gap-2 shadow-xs"
              >
                <CheckIcon className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.confirmBtn}</span>
              </Button>
              {confirmed && (
                <div className="mt-2 text-center text-[11px] text-[#15803D] font-medium">
                  {t.confirmedBadge}
                </div>
              )}
            </div>
          </div>

          <footer className="pt-2 border-t border-[#E6E8EC] flex items-center justify-between gap-2 text-[11px] text-[#777E90]">
            <span className="truncate">{t.eventName}</span>
            <span className="font-mono shrink-0">{t.staffId}</span>
          </footer>
        </main>
      </div>
    </ScalablyUIProvider>
  )
}
