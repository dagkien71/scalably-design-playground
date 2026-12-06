import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  Input,
  ArrowRightIcon,
  CheckIcon,
  SearchIcon,
  CameraIcon,
  RotateRightIcon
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

export default function FlowCheckinScanFrame() {
  const { containerRef, isMobile } = useArtboardDevice()
  const { locale } = useLabLocale()
  const initial = loadCheckinFlowState()

  const [activeTab, setActiveTab] = useState<'qr' | 'code'>('qr')
  const [ticketCode, setTicketCode] = useState(initial.passId)
  const [isScanning, setIsScanning] = useState(true)
  const [decodedBanner, setDecodedBanner] = useState<string | null>(null)

  const t = {
    ja: {
      pageTitle: 'チェックイン受付',
      subTitle: '来場者のQRコードをカメラにかざすか、パス番号を入力してください。',
      eventName: 'Tokyo Web3 Summit 2026',
      tabQr: 'QRスキャン',
      tabManual: 'コード入力',
      scanInstruction: '枠内にQRコードを合わせてください',
      scanNotice: '自動検出が有効です',
      pauseBtn: '一時停止',
      resumeBtn: '再開',
      simulateScanBtn: 'スキャンして確認へ',
      inputLabel: 'チケット番号 / ウォレットアドレス',
      inputPlaceholder: '例: SCB-PASS-2026-VIP または 0x...',
      presetTitle: 'デモ用 VIP パス',
      presetBtn: '入力',
      verifyBtn: 'パスを確認して次へ',
      recentLabel: '本日の受付:',
      footerEngine: 'Scalably Pass'
    },
    en: {
      pageTitle: 'Pass Check-in',
      subTitle: 'Scan guest QR code with the camera or enter the ticket pass ID manually.',
      eventName: 'Tokyo Web3 Summit 2026',
      tabQr: 'Camera Scan',
      tabManual: 'Manual Code',
      scanInstruction: 'Align QR code inside frame',
      scanNotice: 'Auto-detection active',
      pauseBtn: 'Pause',
      resumeBtn: 'Resume',
      simulateScanBtn: 'Simulate Scan & Continue',
      inputLabel: 'Ticket Pass Number / Wallet Address',
      inputPlaceholder: 'e.g. SCB-PASS-2026-VIP-088 or 0x...',
      presetTitle: 'Demo VIP Pass Preset',
      presetBtn: 'Use Demo',
      verifyBtn: 'Verify Pass & Continue',
      recentLabel: 'Checked in:',
      footerEngine: 'Scalably Pass'
    }
  }[locale === "ja" ? "ja" : "en"]

  const proceedToConfirm = (codeValue: string) => {
    const clean = codeValue.trim() || 'SCB-PASS-2026-VIP-088'
    saveCheckinFlowState({ passId: clean })
    setDecodedBanner(clean)
    navigateLabFlow(CHECKIN_FLOW_FRAMES.confirm, { focus: true })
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
          rightSlot={
            <span className="text-[11px] font-mono text-[#777E90] truncate">
              {initial.checkedInCount} {locale === 'ja' ? '名' : 'in'}
            </span>
          }
        />

        <main
          className={`w-full max-w-2xl mx-auto flex-1 flex flex-col ${
            isMobile ? 'px-2.5 py-3 gap-2.5' : 'px-6 py-6 gap-4'
          }`}
        >
          <p className="text-xs text-[#777E90] leading-relaxed">{t.subTitle}</p>

          <div className="bg-white border border-[#E6E8EC] rounded-lg shadow-xs overflow-hidden flex flex-col">
            {/* Underline Mode Switch Tabs (flex-wrap safe, no horizontal scroll) */}
            <div className="flex border-b border-[#E6E8EC] bg-[#F8FAFF]/60 text-xs font-medium">
              <Button
                variant="outline"
                onClick={() => setActiveTab('qr')}
                className={`flex-1 h-10 !rounded-none !border-0 !border-b-2 !shadow-none !ring-0 flex items-center justify-center gap-1.5 text-xs font-medium ${
                  activeTab === 'qr'
                    ? '!border-b-[#36499B] !text-[#36499B] !bg-white'
                    : '!border-b-transparent !text-[#777E90] !bg-transparent hover:!text-[#232323]'
                }`}
              >
                <CameraIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.tabQr}</span>
              </Button>
              <Button
                variant="outline"
                onClick={() => setActiveTab('code')}
                className={`flex-1 h-10 !rounded-none !border-0 !border-b-2 !shadow-none !ring-0 flex items-center justify-center gap-1.5 text-xs font-medium ${
                  activeTab === 'code'
                    ? '!border-b-[#36499B] !text-[#36499B] !bg-white'
                    : '!border-b-transparent !text-[#777E90] !bg-transparent hover:!text-[#232323]'
                }`}
              >
                <SearchIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.tabManual}</span>
              </Button>
            </div>

            {activeTab === 'qr' ? (
              <div className={`${isMobile ? 'p-3' : 'p-5'} flex flex-col items-center`}>
                {/* Camera Viewfinder */}
                <div className="relative w-full aspect-4/3 max-w-[340px] bg-slate-950 rounded-md overflow-hidden flex flex-col items-center justify-center border border-slate-800">
                  <div className="absolute inset-7 border-2 border-dashed border-[#22BC4D]/70 rounded-md pointer-events-none flex items-center justify-center">
                    <div
                      className={`absolute inset-x-0 h-0.5 bg-[#22BC4D] ${
                        isScanning ? 'animate-bounce' : 'opacity-0'
                      }`}
                      style={{ animationDuration: '2s' }}
                    />
                  </div>
                  <div className="absolute top-5 left-5 w-4 h-4 border-t-2 border-l-2 border-[#22BC4D]" />
                  <div className="absolute top-5 right-5 w-4 h-4 border-t-2 border-r-2 border-[#22BC4D]" />
                  <div className="absolute bottom-5 left-5 w-4 h-4 border-b-2 border-l-2 border-[#22BC4D]" />
                  <div className="absolute bottom-5 right-5 w-4 h-4 border-b-2 border-r-2 border-[#22BC4D]" />

                  <span className="relative z-10 px-2.5 py-1 rounded bg-black/65 text-white text-[11px] font-mono text-center max-w-[85%] truncate">
                    {t.scanInstruction}
                  </span>
                </div>

                <div className="w-full mt-3 flex items-center justify-between gap-2 text-xs text-[#777E90]">
                  <span className="truncate">{t.scanNotice}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsScanning((prev) => !prev)}
                    className="!border-0 !bg-transparent !shadow-none !px-1.5 h-7 text-[11px] font-medium !text-[#36499B] hover:underline flex items-center gap-1 shrink-0"
                  >
                    <RotateRightIcon className="w-3 h-3" />
                    <span>{isScanning ? t.pauseBtn : t.resumeBtn}</span>
                  </Button>
                </div>

                <div className="w-full mt-3.5 pt-3 border-t border-[#E6E8EC]">
                  <Button
                    variant="default"
                    onClick={() => proceedToConfirm('SCB-PASS-2026-VIP-088')}
                    className="w-full h-10 text-xs font-medium rounded-md bg-[#36499B] hover:bg-[#2E3E84] text-white flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <CheckIcon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{t.simulateScanBtn}</span>
                  </Button>
                </div>
              </div>
            ) : (
              <div className={`${isMobile ? 'p-3' : 'p-5'} flex flex-col gap-3`}>
                <div>
                  <label className="block text-xs font-medium text-[#232323] mb-1.5">
                    {t.inputLabel}
                  </label>
                  <Input
                    type="text"
                    value={ticketCode}
                    onChange={(e) => setTicketCode(e.target.value)}
                    placeholder={t.inputPlaceholder}
                    className="w-full h-10 px-3 rounded-md text-xs font-mono border border-[#E6E8EC] focus:border-[#36499B]"
                  />
                </div>

                <div className="bg-[#F8FAFF] border border-[#E6E8EC] rounded-md px-3 py-2 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <span className="font-medium text-[#232323] block truncate">{t.presetTitle}</span>
                    <span className="text-[11px] font-mono text-[#777E90] block truncate">
                      SCB-PASS-2026-VIP-088
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setTicketCode('SCB-PASS-2026-VIP-088')}
                    className="h-7 px-2.5 text-[11px] font-medium rounded border border-[#E6E8EC] text-[#36499B] bg-white shrink-0"
                  >
                    {t.presetBtn}
                  </Button>
                </div>

                <div className="pt-2 border-t border-[#E6E8EC]">
                  <Button
                    variant="default"
                    disabled={!ticketCode.trim()}
                    onClick={() => proceedToConfirm(ticketCode)}
                    className="w-full h-10 text-xs font-medium rounded-md bg-[#36499B] hover:bg-[#2E3E84] text-white flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <span className="truncate">{t.verifyBtn}</span>
                    <ArrowRightIcon className="w-3.5 h-3.5 shrink-0" />
                  </Button>
                </div>
              </div>
            )}

            {decodedBanner && (
              <div className="px-3 py-2 bg-[#E8F8EE] border-t border-[#22BC4D]/25 text-[11px] font-mono text-[#166534] truncate">
                Decoded: {decodedBanner}
              </div>
            )}
          </div>

          <footer className="pt-2 border-t border-[#E6E8EC] flex items-center justify-between gap-2 text-[11px] text-[#777E90]">
            <span className="truncate">{t.eventName}</span>
            <span className="font-mono shrink-0">{t.footerEngine}</span>
          </footer>
        </main>
      </div>
    </ScalablyUIProvider>
  )
}
