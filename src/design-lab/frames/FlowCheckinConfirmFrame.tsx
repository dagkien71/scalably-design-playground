import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  Badge,
  Logo,
  ArrowLeftIcon,
  CheckIcon,
  CloseIcon,
  CheckBox
} from '@scalably/ui'
import { useLabLocale } from '../labLocale'
import { useArtboardDevice } from '../useArtboardDevice'

export default function FlowCheckinConfirmFrame() {
  const { containerRef, isMobile } = useArtboardDevice()
  const { locale } = useLabLocale()

  const [swagGiven, setSwagGiven] = useState(true)
  const [notifyGuest, setNotifyGuest] = useState(true)
  const [isCheckedIn, setIsCheckedIn] = useState(false)

  const t = {
    ja: {
      stepper: 'ステップ 2 / 3',
      stepTitle: '来場者 & パス情報の照合',
      subTitle: 'パスの有効性と来場者身元を確認し、入場受付を完了させてください。',
      passStatusValid: '有効なパス (未入場)',
      passTier: 'VIP Founder Pass',
      passId: 'ID: SCB-PASS-2026-VIP-088',
      guestName: '田中 健司 (Tanaka Kenji)',
      guestWallet: '0x7a83...4c9f',
      guestRole: 'Genesis Contributor',
      zoneLabel: '入場エリア / 座席',
      zoneValue: 'VIP Zone A · Row A-14',
      perkTitle: '付帯特典 (Perks):',
      perk1: 'VIPラウンジ終日アクセス & 優先ドリンク',
      perk2: 'オフィシャル限定Swag Bag (Tシャツ・バッジ)',
      perk3: '公式アフターパーティー特別招待枠',
      optSwagLabel: '限定Swag Bagをお渡し済み',
      optNotifyLabel: '来場者にチェックイン通知を送信',
      confirmBtn: 'チェックインを確定する (入場受付)',
      backBtn: '前の画面に戻る',
      confirmedMsg: '受付が完了しました！ステップ3 (Done) へ進みます。'
    },
    en: {
      stepper: 'STEP 2 / 3',
      stepTitle: 'Confirm Guest & Pass Info',
      subTitle: 'Verify pass authenticity and guest identity to finalize check-in.',
      passStatusValid: 'Valid Pass (Pending Entry)',
      passTier: 'VIP Founder Pass',
      passId: 'ID: SCB-PASS-2026-VIP-088',
      guestName: 'Kenji Tanaka',
      guestWallet: '0x7a83...4c9f',
      guestRole: 'Genesis Contributor',
      zoneLabel: 'Assigned Zone / Seat',
      zoneValue: 'VIP Zone A · Row A-14',
      perkTitle: 'Included Perks:',
      perk1: 'All-day VIP Lounge & Complimentary Drinks',
      perk2: 'Official Swag Bag (Limited Tee & Pin Set)',
      perk3: 'VIP Official Afterparty Access Pass',
      optSwagLabel: 'Welcome Swag Bag handed to guest',
      optNotifyLabel: 'Send check-in confirmation to guest',
      confirmBtn: 'Confirm Check-in & Allow Entry',
      backBtn: 'Back to Scanner',
      confirmedMsg: 'Guest successfully checked-in! Proceeding to Step 3 (Done).'
    }
  }[locale]

  return (
    <ScalablyUIProvider>
      <div
        ref={containerRef}
        className={`w-full min-h-screen bg-[#F8FAFF] text-[#232323] font-sans flex flex-col justify-between ${
          isMobile ? 'px-2.5 py-3' : 'px-6 py-6'
        }`}
      >
        {/* Header Bar */}
        <header className="w-full max-w-xl mx-auto flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Logo variant="dark" />
              <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-[#36499B]/10 text-[#36499B] border border-[#36499B]/20">
                Verification Desk
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#22BC4D]/10 text-[#22BC4D] border border-[#22BC4D]/30">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22BC4D]" />
              <span>{t.passStatusValid}</span>
            </span>
          </div>

          {/* Stepper Bar */}
          <div className="flex items-center justify-between pt-2 border-t border-[#E6E8EC]">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#36499B] font-medium">
                {t.stepper}
              </span>
              <h1 className="text-lg md:text-xl font-medium tracking-tight text-[#232323]">
                {t.stepTitle}
              </h1>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-6 h-1.5 rounded-sm bg-[#36499B]" />
              <span className="w-6 h-1.5 rounded-sm bg-[#36499B]" />
              <span className="w-6 h-1.5 rounded-sm bg-[#E6E8EC]" />
            </div>
          </div>
          <p className="text-xs text-[#777E90] leading-relaxed -mt-1">
            {t.subTitle}
          </p>
        </header>

        {/* Main Content: Single Unified Sheet */}
        <main className="w-full max-w-xl mx-auto my-3 flex-1 flex flex-col">
          <div className="bg-white border border-[#E6E8EC] rounded-lg shadow-xs divide-y divide-[#E6E8EC]">
            {/* Section 1: Guest Identity & Pass Header */}
            <div className="p-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-lg bg-[#36499B] text-white flex items-center justify-center font-semibold text-sm shrink-0 shadow-xs">
                  KT
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#232323] truncate">
                      {t.guestName}
                    </span>
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-medium bg-[#36499B]/10 text-[#36499B]">
                      {t.guestRole}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 text-xs text-[#777E90]">
                    <span className="font-mono">{t.guestWallet}</span>
                    <span>•</span>
                    <span className="font-mono text-[#36499B]">{t.passId}</span>
                  </div>
                </div>
              </div>

              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-amber-500/10 text-amber-700 border border-amber-500/30 shrink-0">
                {t.passTier}
              </span>
            </div>

            {/* Section 2: Gate & Seating Specs */}
            <div className="p-4 bg-[#F8FAFF]/50 flex items-center justify-between text-xs">
              <div>
                <span className="text-[#777E90] block text-[11px] mb-0.5">
                  {t.zoneLabel}
                </span>
                <span className="font-semibold text-sm text-[#232323]">
                  {t.zoneValue}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[#777E90] block text-[11px] mb-0.5">
                  Security Code
                </span>
                <span className="font-mono font-semibold text-xs text-[#36499B]">
                  SEC-9921
                </span>
              </div>
            </div>

            {/* Section 3: Included Perks List */}
            <div className="p-4">
              <span className="text-xs font-semibold text-[#232323] block mb-2">
                {t.perkTitle}
              </span>
              <ul className="space-y-2 text-xs text-[#232323]">
                <li className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-[#22BC4D]/15 text-[#22BC4D] flex items-center justify-center shrink-0">
                    <CheckIcon className="w-2.5 h-2.5" />
                  </span>
                  <span>{t.perk1}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-[#22BC4D]/15 text-[#22BC4D] flex items-center justify-center shrink-0">
                    <CheckIcon className="w-2.5 h-2.5" />
                  </span>
                  <span>{t.perk2}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-[#22BC4D]/15 text-[#22BC4D] flex items-center justify-center shrink-0">
                    <CheckIcon className="w-2.5 h-2.5" />
                  </span>
                  <span>{t.perk3}</span>
                </li>
              </ul>
            </div>

            {/* Section 4: Check-in Desk Checklist Toggles */}
            <div className="p-4 space-y-2.5 bg-[#F8FAFF]/40 text-xs">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={swagGiven}
                  onChange={(e) => setSwagGiven(e.target.checked)}
                  className="rounded text-[#36499B] focus:ring-[#36499B] w-4 h-4 cursor-pointer"
                />
                <span className="text-[#232323]">{t.optSwagLabel}</span>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyGuest}
                  onChange={(e) => setNotifyGuest(e.target.checked)}
                  className="rounded text-[#36499B] focus:ring-[#36499B] w-4 h-4 cursor-pointer"
                />
                <span className="text-[#232323]">{t.optNotifyLabel}</span>
              </label>
            </div>

            {/* Section 5: Action Buttons */}
            <div className="p-4 flex flex-col sm:flex-row items-center gap-2.5">
              <Button
                variant="outline"
                className="w-full sm:w-auto h-10 px-4 text-xs font-medium rounded-md border border-[#E6E8EC] text-[#232323] hover:bg-slate-50 flex items-center justify-center gap-1.5"
              >
                <ArrowLeftIcon className="w-3.5 h-3.5" />
                <span>{t.backBtn}</span>
              </Button>

              <Button
                variant="default"
                onClick={() => {
                  setIsCheckedIn(true)
                  alert(t.confirmedMsg)
                }}
                className="w-full sm:flex-1 h-10 text-xs font-medium rounded-md bg-[#36499B] hover:bg-[#2E3E84] text-white flex items-center justify-center gap-2 shadow-xs"
              >
                <CheckIcon className="w-4 h-4" />
                <span>{t.confirmBtn}</span>
              </Button>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="w-full max-w-xl mx-auto pt-2 border-t border-[#E6E8EC] flex items-center justify-between text-[11px] text-[#777E90]">
          <span>Event: Tokyo Web3 Summit 2026</span>
          <span className="font-mono text-[10px]">Staff ID: #OP-882</span>
        </footer>
      </div>
    </ScalablyUIProvider>
  )
}
