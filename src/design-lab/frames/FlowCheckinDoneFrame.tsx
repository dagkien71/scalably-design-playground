import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  RotateRightIcon
} from '@scalably/ui'
import { useLabLocale } from '../labLocale'
import { useArtboardDevice } from '../useArtboardDevice'
import { navigateLabFlow } from '../labFlowNav'
import {
  CHECKIN_FLOW_FRAMES,
  CheckinPageHeader,
  loadCheckinFlowState
} from '../checkinFlowShared'

export default function FlowCheckinDoneFrame() {
  const { containerRef, isMobile } = useArtboardDevice()
  const { locale } = useLabLocale()
  const state = loadCheckinFlowState()

  const [printed, setPrinted] = useState(false)
  const [copiedWifi, setCopiedWifi] = useState(false)

  const t = {
    ja: {
      pageTitle: '入場パス発行完了',
      subTitle: '受付が完了しました。デジタルゲートパスを提示して入場をご案内ください。',
      confirmedTag: '完了',
      guestName: state.guestNameJa,
      eventTitle: 'Tokyo Web3 Summit 2026',
      passNumber: `整理番号 ${state.queueNo}`,
      gateLabel: 'ゲート & 座席',
      gateValue: 'Gate 02 · Zone VIP (Row A-14)',
      timeLabel: '受付時刻',
      timeValue: '2026-11-25 12:08 JST',
      wifiLabel: 'VIP専用 Wi-Fi',
      wifiValue: 'Web3Summit-VIP · Pass: summit2026vip',
      copyBtn: 'コピー',
      copiedBtn: 'コピー済',
      printBtn: '入場バッジを印刷',
      printedBtn: '印刷送信済み ✓',
      nextGuestBtn: '次のお客様を受け付ける',
      footerRight: 'Scalably Ticket Engine'
    },
    en: {
      pageTitle: 'Gate Pass Ready',
      subTitle: 'Guest check-in confirmed. Present ticket barcode and guide to VIP entrance.',
      confirmedTag: 'Confirmed',
      guestName: state.guestNameEn,
      eventTitle: 'Tokyo Web3 Summit 2026',
      passNumber: `Queue ${state.queueNo}`,
      gateLabel: 'Gate & Seating',
      gateValue: 'Gate 02 · Zone VIP (Row A-14)',
      timeLabel: 'Checked In',
      timeValue: 'Nov 25, 2026 · 12:08 JST',
      wifiLabel: 'VIP Venue Wi-Fi',
      wifiValue: 'Web3Summit-VIP · Key: summit2026vip',
      copyBtn: 'Copy',
      copiedBtn: 'Copied',
      printBtn: 'Print Guest Badge',
      printedBtn: 'Sent to Printer ✓',
      nextGuestBtn: 'Check-in Next Guest',
      footerRight: 'Scalably Ticket Engine'
    }
  }[locale === "ja" ? "ja" : "en"]

  const handleCopyWifi = () => {
    void navigator.clipboard?.writeText('Web3Summit-VIP / summit2026vip').catch(() => null)
    setCopiedWifi(true)
    window.setTimeout(() => setCopiedWifi(false), 1800)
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
          onBack={() => navigateLabFlow(CHECKIN_FLOW_FRAMES.confirm, { focus: true })}
          rightSlot={
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-[#22BC4D]/10 text-[#15803D] border border-[#22BC4D]/30 shrink-0">
              <CheckIcon className="w-3 h-3 shrink-0" />
              <span>{t.confirmedTag}</span>
            </span>
          }
        />

        <main
          className={`w-full max-w-2xl mx-auto flex-1 flex flex-col ${
            isMobile ? 'px-2.5 py-3 gap-2.5' : 'px-6 py-6 gap-4'
          }`}
        >
          <p className="text-xs text-[#777E90] leading-relaxed">{t.subTitle}</p>

          {/* Digital Gate Ticket Card */}
          <div className="bg-white border border-[#E6E8EC] rounded-lg shadow-xs overflow-hidden flex flex-col">
            {/* Ticket Top Stub */}
            <div
              className={`${isMobile ? 'p-3.5' : 'p-4'} bg-[#36499B] text-white flex items-center justify-between gap-3`}
            >
              <div className="min-w-0">
                <span className="text-[10px] opacity-80 uppercase tracking-wider block font-mono truncate">
                  {t.eventTitle}
                </span>
                <span className={`${isMobile ? 'text-sm' : 'text-base'} font-medium block truncate mt-0.5`}>
                  {t.guestName}
                </span>
              </div>
              <span className="text-[11px] font-mono font-medium bg-white/15 px-2 py-1 rounded shrink-0">
                {t.passNumber}
              </span>
            </div>

            {/* Tear-off Divider */}
            <div className="relative flex items-center justify-between px-3 py-1 bg-white">
              <div className="w-3 h-3 rounded-full bg-[#F8FAFF] -ml-4.5 border-r border-[#E6E8EC]" />
              <div className="w-full border-b border-dashed border-[#E6E8EC]" />
              <div className="w-3 h-3 rounded-full bg-[#F8FAFF] -mr-4.5 border-l border-[#E6E8EC]" />
            </div>

            {/* Ticket Details */}
            <div className={`${isMobile ? 'p-3 space-y-3' : 'p-4 space-y-3.5'} divide-y divide-[#E6E8EC]`}>
              <div className={`grid ${isMobile ? 'grid-cols-1 gap-2.5' : 'grid-cols-2 gap-3'} text-xs`}>
                <div className="min-w-0">
                  <span className="text-[#777E90] block text-[11px] mb-0.5">{t.gateLabel}</span>
                  <span className="font-medium text-[#232323] block truncate">{t.gateValue}</span>
                </div>
                <div className="min-w-0">
                  <span className="text-[#777E90] block text-[11px] mb-0.5">{t.timeLabel}</span>
                  <span className="font-mono text-[#232323] block truncate">{t.timeValue}</span>
                </div>
              </div>

              {/* Wi-Fi Credentials */}
              <div className="pt-3">
                <span className="text-[11px] text-[#777E90] block mb-1">{t.wifiLabel}</span>
                <div className="bg-[#F8FAFF] border border-[#E6E8EC] rounded-md px-2.5 py-1.5 text-[11px] font-mono text-[#36499B] flex items-center justify-between gap-2">
                  <span className="truncate min-w-0">{t.wifiValue}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopyWifi}
                    className="!h-6 !px-2 text-[10px] font-sans font-medium bg-white border border-[#E6E8EC] rounded text-[#232323] shrink-0 flex items-center gap-1"
                  >
                    <CopyIcon className="w-3 h-3 text-[#2772F0]" />
                    <span>{copiedWifi ? t.copiedBtn : t.copyBtn}</span>
                  </Button>
                </div>
              </div>

              {/* Gate Barcode */}
              <div className="pt-3 flex flex-col items-center">
                <div className="h-12 w-full max-w-[260px] bg-slate-900 rounded-md flex items-center justify-center p-1.5">
                  <div className="h-full w-full flex items-center justify-between px-2 bg-white">
                    {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1].map(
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
                <span className="mt-1.5 font-mono text-[10px] text-[#777E90] tracking-widest truncate max-w-full">
                  *{state.passId}*
                </span>
              </div>
            </div>

            {/* Action Footer */}
            <div
              className={`${isMobile ? 'p-3 flex-col' : 'p-4 flex-row'} bg-[#F8FAFF]/60 border-t border-[#E6E8EC] flex items-center gap-2`}
            >
              <Button
                variant="outline"
                onClick={() => setPrinted(true)}
                className={`${isMobile ? 'w-full' : 'w-auto'} h-9 px-3.5 text-xs font-medium rounded-md border border-[#E6E8EC] bg-white text-[#232323] hover:bg-slate-50 flex items-center justify-center gap-1.5`}
              >
                <DownloadIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{printed ? t.printedBtn : t.printBtn}</span>
              </Button>

              <Button
                variant="default"
                onClick={() => navigateLabFlow(CHECKIN_FLOW_FRAMES.scan, { focus: true })}
                className={`${isMobile ? 'w-full' : 'flex-1'} h-9 text-xs font-medium rounded-md bg-[#36499B] hover:bg-[#2E3E84] text-white flex items-center justify-center gap-2 shadow-xs`}
              >
                <RotateRightIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.nextGuestBtn}</span>
              </Button>
            </div>
          </div>

          <footer className="pt-2 border-t border-[#E6E8EC] flex items-center justify-between gap-2 text-[11px] text-[#777E90]">
            <span className="truncate">Gate 02 · {state.queueNo}</span>
            <span className="font-mono shrink-0">{t.footerRight}</span>
          </footer>
        </main>
      </div>
    </ScalablyUIProvider>
  )
}
