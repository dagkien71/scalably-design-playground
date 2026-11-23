import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  Badge,
  Logo,
  CheckIcon,
  DownloadIcon,
  RotateRightIcon,
  ShareIcon
} from '@scalably/ui'
import { useLabLocale } from '../labLocale'
import { useArtboardDevice } from '../useArtboardDevice'

export default function FlowCheckinDoneFrame() {
  const { containerRef, isMobile } = useArtboardDevice()
  const { locale } = useLabLocale()

  const [printed, setPrinted] = useState(false)

  const t = {
    ja: {
      stepper: 'ステップ 3 / 3',
      stepTitle: '受付完了 · 入場パス発行',
      subTitle: 'チェックインが正常に完了しました。ゲートパスをお渡しして入場をご案内ください。',
      successBadge: '入場受付完了 (Confirmed)',
      passNumber: '整理番号: #VIP-042',
      guestName: '田中 健司 様 (Tanaka Kenji)',
      eventTitle: 'Tokyo Web3 Summit 2026',
      gateLabel: '指定ゲート & 座席',
      gateValue: 'Gate 02 · Zone VIP (Row A-14)',
      timeLabel: '受付時刻',
      timeValue: '2026-11-23 20:56:12 JST',
      wifiLabel: 'VIP専用会場Wi-Fi',
      wifiValue: 'SSID: Web3Summit-VIP · Key: summit2026vip',
      printBtn: '入場バッジを印刷する',
      printedMsg: '印刷ジョブを送信しました',
      nextGuestBtn: '次のお客様をスキャン受付',
      downloadReceipt: '受付レシート (PDF)'
    },
    en: {
      stepper: 'STEP 3 / 3',
      stepTitle: 'Check-in Complete · Gate Pass Ready',
      subTitle: 'Check-in confirmed successfully. Present gate ticket and guide guest to VIP entrance.',
      successBadge: 'Admission Confirmed',
      passNumber: 'Queue No: #VIP-042',
      guestName: 'Mr. Kenji Tanaka',
      eventTitle: 'Tokyo Web3 Summit 2026',
      gateLabel: 'Assigned Gate & Seating',
      gateValue: 'Gate 02 · Zone VIP (Row A-14)',
      timeLabel: 'Checked-in At',
      timeValue: 'Nov 23, 2026 · 20:56:12 JST',
      wifiLabel: 'VIP Venue Wi-Fi',
      wifiValue: 'SSID: Web3Summit-VIP · Key: summit2026vip',
      printBtn: 'Print Guest Badge',
      printedMsg: 'Print job dispatched to Badge Printer #02',
      nextGuestBtn: 'Check-in Next Guest',
      downloadReceipt: 'Download Receipt (PDF)'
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
              <Logo variant="app" className="h-6" />
              <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-[#36499B]/10 text-[#36499B] border border-[#36499B]/20">
                Gate 02 Desk
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#22BC4D] text-white shadow-xs">
              <CheckIcon className="w-3 h-3" />
              <span>{t.successBadge}</span>
            </span>
          </div>

          {/* Stepper Bar */}
          <div className="flex items-center justify-between pt-2 border-t border-[#E6E8EC]">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#22BC4D] font-medium">
                {t.stepper}
              </span>
              <h1 className="text-lg md:text-xl font-medium tracking-tight text-[#232323]">
                {t.stepTitle}
              </h1>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-6 h-1.5 rounded-sm bg-[#36499B]" />
              <span className="w-6 h-1.5 rounded-sm bg-[#36499B]" />
              <span className="w-6 h-1.5 rounded-sm bg-[#22BC4D]" />
            </div>
          </div>
          <p className="text-xs text-[#777E90] leading-relaxed -mt-1">
            {t.subTitle}
          </p>
        </header>

        {/* Main Content: Digital Gate Ticket / Pass */}
        <main className="w-full max-w-xl mx-auto my-3 flex-1 flex flex-col">
          <div className="bg-white border border-[#E6E8EC] rounded-lg shadow-xs overflow-hidden flex flex-col">
            {/* Ticket Header Stub */}
            <div className="p-4 bg-[#36499B] text-white flex items-center justify-between">
              <div>
                <span className="text-[11px] opacity-80 uppercase tracking-wider block font-mono">
                  {t.eventTitle}
                </span>
                <span className="text-base font-semibold">
                  {t.guestName}
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono font-semibold bg-white/15 px-2 py-0.5 rounded">
                  {t.passNumber}
                </span>
              </div>
            </div>

            {/* Dotted Tear-off Divider */}
            <div className="relative flex items-center justify-between px-3 py-1 bg-white">
              <div className="w-3 h-3 rounded-full bg-[#F8FAFF] -ml-4.5 border-r border-[#E6E8EC]" />
              <div className="w-full border-b border-dashed border-[#E6E8EC]" />
              <div className="w-3 h-3 rounded-full bg-[#F8FAFF] -mr-4.5 border-l border-[#E6E8EC]" />
            </div>

            {/* Ticket Body Details */}
            <div className="p-4 space-y-3.5 divide-y divide-[#E6E8EC]">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[#777E90] block text-[11px] mb-0.5">
                    {t.gateLabel}
                  </span>
                  <span className="font-semibold text-[#232323]">
                    {t.gateValue}
                  </span>
                </div>
                <div>
                  <span className="text-[#777E90] block text-[11px] mb-0.5">
                    {t.timeLabel}
                  </span>
                  <span className="font-mono text-[#232323]">
                    {t.timeValue}
                  </span>
                </div>
              </div>

              {/* Wi-Fi & Lounge Credentials */}
              <div className="pt-3">
                <span className="text-[11px] text-[#777E90] block mb-1">
                  {t.wifiLabel}
                </span>
                <div className="bg-[#F8FAFF] border border-[#E6E8EC] rounded-md px-3 py-2 text-xs font-mono text-[#36499B] flex items-center justify-between">
                  <span>{t.wifiValue}</span>
                  <span className="text-[10px] text-[#777E90]">Copy</span>
                </div>
              </div>

              {/* Simulated Gate Barcode */}
              <div className="pt-3 flex flex-col items-center">
                <div className="h-12 w-full max-w-[280px] bg-slate-900 rounded flex items-center justify-center p-1.5 shadow-2xs">
                  {/* CSS Barcode Lines */}
                  <div className="h-full w-full flex items-center justify-between px-2 bg-white">
                    {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 2].map(
                      (w, idx) => (
                        <div
                          key={idx}
                          className="h-7 bg-black"
                          style={{ width: `${w * 1.5}px` }}
                        />
                      )
                    )}
                  </div>
                </div>
                <span className="mt-1 font-mono text-[10px] text-[#777E90] tracking-widest">
                  *SCB-2026-VIP-088-OK*
                </span>
              </div>
            </div>

            {/* Action Bar */}
            <div className="p-4 bg-[#F8FAFF]/60 border-t border-[#E6E8EC] flex flex-col sm:flex-row items-center gap-2.5">
              <Button
                variant="outline"
                onClick={() => {
                  setPrinted(true)
                  alert(t.printedMsg)
                }}
                className="w-full sm:w-auto h-10 px-4 text-xs font-medium rounded-md border border-[#E6E8EC] text-[#232323] hover:bg-slate-100 flex items-center justify-center gap-1.5"
              >
                <DownloadIcon className="w-3.5 h-3.5" />
                <span>{printed ? 'Printed ✓' : t.printBtn}</span>
              </Button>

              <Button
                variant="default"
                onClick={() => {
                  alert('Resetting to Step 1 for next guest.')
                }}
                className="w-full sm:flex-1 h-10 text-xs font-medium rounded-md bg-[#36499B] hover:bg-[#2E3E84] text-white flex items-center justify-center gap-2 shadow-xs"
              >
                <RotateRightIcon className="w-3.5 h-3.5" />
                <span>{t.nextGuestBtn}</span>
              </Button>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="w-full max-w-xl mx-auto pt-2 border-t border-[#E6E8EC] flex items-center justify-between text-[11px] text-[#777E90]">
          <span>Check-in Desk #02 Active</span>
          <span className="font-mono text-[10px]">Scalably Ticket Engine v2.4</span>
        </footer>
      </div>
    </ScalablyUIProvider>
  )
}
