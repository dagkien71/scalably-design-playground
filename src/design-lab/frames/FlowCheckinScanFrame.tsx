import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  Input,
  Badge,
  Logo,
  ArrowRightIcon,
  CheckIcon,
  SearchIcon,
  CameraIcon,
  RotateRightIcon,
  LinkIcon
} from '@scalably/ui'
import { useLabLocale } from '../labLocale'
import { useArtboardDevice } from '../useArtboardDevice'

export default function FlowCheckinScanFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()

  const [activeTab, setActiveTab] = useState<'qr' | 'code'>('qr')
  const [ticketCode, setTicketCode] = useState('SCB-PASS-2026-VIP')
  const [isScanning, setIsScanning] = useState(true)
  const [recentChecked, setRecentChecked] = useState(142)

  const t = {
    ja: {
      stepper: 'ステップ 1 / 3',
      stepTitle: 'パス スキャン & コード入力',
      subTitle: '来場者のQRコードをカメラにかざすか、チケット番号を手動入力してください。',
      eventTitle: 'Tokyo Web3 Summit 2026',
      gateName: 'Gate 02 · VIP Entrance',
      tabQr: 'QRスキャン (カメラ)',
      tabManual: 'コード手動入力',
      scanInstruction: '枠内にQRコードを合わせてください',
      scanNotice: 'カメラプレビュー中 · 自動検出が有効です',
      simulateScanBtn: 'QR読み取りをシミュレート',
      inputLabel: 'チケット番号 / ウォレットアドレス',
      inputPlaceholder: '例: SCB-PASS-2026-VIP または 0x...',
      verifyBtn: 'チケットを確認して次へ',
      recentLabel: '本日の受付完了人数:',
      scannerStatus: 'スキャナー接続中 (60fps)'
    },
    en: {
      stepper: 'STEP 1 / 3',
      stepTitle: 'Scan Pass or Enter Code',
      subTitle: 'Point camera at guest QR code or manually enter the ticket pass number.',
      eventTitle: 'Tokyo Web3 Summit 2026',
      gateName: 'Gate 02 · VIP Entrance',
      tabQr: 'Camera Scanner',
      tabManual: 'Manual Entry',
      scanInstruction: 'Align QR code within the frame',
      scanNotice: 'Camera active · Auto-detection enabled',
      simulateScanBtn: 'Simulate QR Detection',
      inputLabel: 'Ticket Pass Number / Wallet Address',
      inputPlaceholder: 'e.g. SCB-PASS-2026-VIP or 0x...',
      verifyBtn: 'Verify Pass & Continue',
      recentLabel: 'Checked-in guests today:',
      scannerStatus: 'Scanner ready (60fps)'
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
        {/* Top Header & Event Badge */}
        <header className="w-full max-w-xl mx-auto flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Logo variant="app" className="h-6" />
              <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-[#36499B]/10 text-[#36499B] border border-[#36499B]/20">
                Check-in Desk
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#777E90]">
              <span className="w-2 h-2 rounded-full bg-[#22BC4D] animate-pulse" />
              <span className="font-mono text-[11px]">{t.gateName}</span>
            </div>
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
              <span className="w-6 h-1.5 rounded-sm bg-[#E6E8EC]" />
              <span className="w-6 h-1.5 rounded-sm bg-[#E6E8EC]" />
            </div>
          </div>
          <p className="text-xs text-[#777E90] leading-relaxed -mt-1">
            {t.subTitle}
          </p>
        </header>

        {/* Core Main Panel */}
        <main className="w-full max-w-xl mx-auto my-3 flex-1 flex flex-col">
          <div className="bg-white border border-[#E6E8EC] rounded-lg shadow-xs overflow-hidden flex flex-col">
            {/* Mode Switch Tabs */}
            <div className="flex border-b border-[#E6E8EC] bg-[#F8FAFF]/60 text-xs font-medium">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setActiveTab('qr')}
                onKeyDown={(e) => e.key === 'Enter' && setActiveTab('qr')}
                className={`flex-1 py-2.5 px-3 flex items-center justify-center gap-2 transition-colors cursor-pointer border-b-2 select-none ${
                  activeTab === 'qr'
                    ? 'border-[#36499B] text-[#36499B] bg-white font-semibold'
                    : 'border-transparent text-[#777E90] hover:text-[#232323]'
                }`}
              >
                <CameraIcon className="w-3.5 h-3.5" />
                <span>{t.tabQr}</span>
              </div>
              <div
                role="button"
                tabIndex={0}
                onClick={() => setActiveTab('code')}
                onKeyDown={(e) => e.key === 'Enter' && setActiveTab('code')}
                className={`flex-1 py-2.5 px-3 flex items-center justify-center gap-2 transition-colors cursor-pointer border-b-2 select-none ${
                  activeTab === 'code'
                    ? 'border-[#36499B] text-[#36499B] bg-white font-semibold'
                    : 'border-transparent text-[#777E90] hover:text-[#232323]'
                }`}
              >
                <SearchIcon className="w-3.5 h-3.5" />
                <span>{t.tabManual}</span>
              </div>
            </div>

            {/* Tab 1: QR Scanner Simulation */}
            {activeTab === 'qr' && (
              <div className="p-4 flex flex-col items-center">
                {/* Simulated Viewfinder Box */}
                <div className="relative w-full aspect-4/3 max-w-[360px] bg-slate-950 rounded-lg overflow-hidden flex flex-col items-center justify-center border border-slate-800 shadow-inner">
                  {/* Scanner Grid and Reticle */}
                  <div className="absolute inset-8 border-2 border-dashed border-[#22BC4D]/70 rounded-md pointer-events-none flex items-center justify-center">
                    {/* Animated Laser Scan Bar */}
                    <div
                      className={`absolute inset-x-0 h-0.5 bg-[#22BC4D] shadow-[0_0_12px_#22BC4D] ${
                        isScanning ? 'animate-bounce' : 'opacity-0'
                      }`}
                      style={{ animationDuration: '2s' }}
                    />
                  </div>

                  {/* Corner Markers */}
                  <div className="absolute top-6 left-6 w-4 h-4 border-t-2 border-l-2 border-[#22BC4D]" />
                  <div className="absolute top-6 right-6 w-4 h-4 border-t-2 border-r-2 border-[#22BC4D]" />
                  <div className="absolute bottom-6 left-6 w-4 h-4 border-b-2 border-l-2 border-[#22BC4D]" />
                  <div className="absolute bottom-6 right-6 w-4 h-4 border-b-2 border-r-2 border-[#22BC4D]" />

                  {/* Center hint text */}
                  <span className="relative z-10 px-3 py-1 rounded bg-black/60 text-white text-[11px] font-mono tracking-tight">
                    {t.scanInstruction}
                  </span>

                  <span className="absolute bottom-2 text-[10px] font-mono text-emerald-400/80">
                    {t.scannerStatus}
                  </span>
                </div>

                <div className="w-full mt-3 flex items-center justify-between text-xs text-[#777E90]">
                  <span>{t.scanNotice}</span>
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={() => setIsScanning((prev) => !prev)}
                    onKeyDown={(e) => e.key === 'Enter' && setIsScanning((prev) => !prev)}
                    className="flex items-center gap-1 text-[11px] text-[#36499B] hover:underline cursor-pointer select-none"
                  >
                    <RotateRightIcon className="w-3 h-3" />
                    <span>{isScanning ? 'Pause' : 'Resume'}</span>
                  </span>
                </div>

                <div className="w-full mt-4 pt-3 border-t border-[#E6E8EC]">
                  <Button
                    variant="default"
                    className="w-full h-10 text-xs font-medium rounded-md bg-[#36499B] hover:bg-[#2E3E84] text-white flex items-center justify-center gap-1.5 shadow-xs"
                    onClick={() => {
                      setTicketCode('SCB-PASS-2026-VIP')
                      alert('Simulated QR decoded: SCB-PASS-2026-VIP -> Proceeding to Confirm Screen')
                    }}
                  >
                    <CheckIcon className="w-3.5 h-3.5" />
                    <span>{t.simulateScanBtn} (SCB-PASS-2026-VIP)</span>
                  </Button>
                </div>
              </div>
            )}

            {/* Tab 2: Manual Code Entry */}
            {activeTab === 'code' && (
              <div className="p-4 flex flex-col gap-3.5">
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
                  <span className="block mt-1 text-[11px] text-[#777E90]">
                    Tip: Pass ID format is typically <code className="font-mono text-[#36499B]">SCB-PASS-XXXX</code>.
                  </span>
                </div>

                <div className="bg-[#F8FAFF] border border-[#E6E8EC] rounded-md p-3 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-medium text-[#232323]">Tokyo Web3 Summit VIP Pass</span>
                    <span className="block text-[11px] text-[#777E90]">Preset Demo Code Available</span>
                  </div>
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={() => setTicketCode('SCB-PASS-2026-VIP')}
                    onKeyDown={(e) => e.key === 'Enter' && setTicketCode('SCB-PASS-2026-VIP')}
                    className="text-[11px] font-mono text-[#36499B] hover:underline cursor-pointer select-none"
                  >
                    Paste Demo
                  </span>
                </div>

                <div className="pt-2">
                  <Button
                    variant="default"
                    disabled={!ticketCode.trim()}
                    className="w-full h-10 text-xs font-medium rounded-md bg-[#36499B] hover:bg-[#2E3E84] text-white flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <span>{t.verifyBtn}</span>
                    <ArrowRightIcon className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </main>

        {/* Footer Metrics */}
        <footer className="w-full max-w-xl mx-auto pt-2 border-t border-[#E6E8EC] flex items-center justify-between text-[11px] text-[#777E90]">
          <div className="flex items-center gap-1.5">
            <span>{t.recentLabel}</span>
            <span className="font-mono font-medium text-[#36499B]">{recentChecked}</span>
          </div>
          <span className="font-mono text-[10px] text-[#777E90]/80">
            Powered by Scalably Pass Engine
          </span>
        </footer>
      </div>
    </ScalablyUIProvider>
  )
}
