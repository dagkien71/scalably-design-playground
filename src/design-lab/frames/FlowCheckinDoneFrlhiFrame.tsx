import React, { useState } from 'react'
import {
  Alert,
  ArrowLeftIcon,
  ArrowRightIcon,
  Avatar,
  AvatarFallback,
  Button,
  Card,
  CheckIcon,
  CopyIcon,
  DigitalCardIcon,
  DownloadIcon,
  ShareIcon,
  StatusBadge
} from '@scalably/ui'
import { LabModal } from '../labPortal'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { FrlhiGateShell } from '../frlhiGateShell'
import { useFrlhiGateState } from '../frlhiGateState'

export default function FlowCheckinDoneFrlhiFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, selectedAttendee, update } = useFrlhiGateState()

  const [copied, setCopied] = useState(false)
  const [printModalOpen, setPrintModalOpen] = useState(false)

  const checkInTimestamp = selectedAttendee.checkedInAt || '10:48 JST'
  const boardingToken = `GATE-${selectedAttendee.passCode}`

  const handleCopyToken = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(boardingToken).catch(() => null)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const handleScanNext = () => {
    const nextPending =
      state.attendees.find(
        (a) => a.status === 'pending' && a.id !== selectedAttendee.id
      ) || state.attendees[0]

    update((prev) => ({
      ...prev,
      selectedId: nextPending.id,
      badgePrinted: false,
      digitalSent: false
    }))
    navigateLabFlow('flow-checkin-scan-frlhi')
  }

  const qrMatrixCells = Array.from({ length: 49 }, (_, idx) => {
    const seed = selectedAttendee.passCode.charCodeAt(idx % selectedAttendee.passCode.length)
    const row = Math.floor(idx / 7)
    const col = idx % 7
    const isCorner =
      (row < 2 && col < 2) || (row < 2 && col > 4) || (row > 4 && col < 2)
    return isCorner || (seed + idx * 3) % 2 === 0
  })

  const ticketLeftMain = (
    <div className={`space-y-3 min-w-0 ${isMobile ? 'px-2.5 py-2.5' : 'p-5 flex-1'}`}>
      <div className="flex items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <DigitalCardIcon className="w-4 h-4 text-[#36499B] shrink-0" />
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#36499B] truncate">
            {isJa ? 'Lumaris 公式ゲートパス' : 'Lumaris Arena Boarding Pass'}
          </span>
        </div>
        <span className="px-2 py-0.5 rounded bg-[#E1EAF8] text-[#36499B] text-[11px] font-medium shrink-0">
          {isJa ? selectedAttendee.tierJa : selectedAttendee.tier}
        </span>
      </div>

      {/* Holder Info */}
      <div className="flex items-center gap-3 min-w-0">
        <Avatar className="h-10 w-10 shrink-0">
          <AvatarFallback className="bg-[#36499B] text-white text-[12px] font-medium">
            {selectedAttendee.initials}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h2 className="text-[16px] font-medium text-[#232323] truncate">
            {isJa ? selectedAttendee.nameJa : selectedAttendee.nameEn}
          </h2>
          <p className="text-[12px] text-[#777E90] truncate">
            {selectedAttendee.org} · {selectedAttendee.serialNumber}
          </p>
        </div>
      </div>

      {/* 3-Column Transit Matrix (Gate / Zone / Seat) */}
      <div className="grid grid-cols-3 border border-[#E6E8EC] rounded-md divide-x divide-[#E6E8EC] bg-[#F8FAFF]">
        <div className="px-2.5 py-2 min-w-0">
          <span className="block text-[10px] uppercase text-[#777E90]">
            {isJa ? 'ゲート' : 'Gate'}
          </span>
          <span className="block text-[13px] font-medium text-[#232323] truncate mt-0.5">
            {selectedAttendee.gate}
          </span>
        </div>
        <div className="px-2.5 py-2 min-w-0">
          <span className="block text-[10px] uppercase text-[#777E90]">
            {isJa ? 'シート' : 'Seat'}
          </span>
          <span className="block text-[13px] font-medium text-[#36499B] truncate mt-0.5">
            {selectedAttendee.seat}
          </span>
        </div>
        <div className="px-2.5 py-2 min-w-0">
          <span className="block text-[10px] uppercase text-[#777E90]">
            {isJa ? '承認時刻' : 'Admitted'}
          </span>
          <span className="block text-[12px] font-medium text-[#22BC4D] truncate mt-0.5">
            {checkInTimestamp}
          </span>
        </div>
      </div>

      {/* Optional Wi-Fi & Lanyard summary line */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#777E90] pt-0.5">
        {state.checks.wifiEnabled && (
          <span>
            Wi-Fi: <span className="font-mono text-[#232323]">{selectedAttendee.wifiSsid}</span>
            {' · PIN '}
            <span className="font-mono text-[#232323]">{selectedAttendee.wifiPin}</span>
          </span>
        )}
        <span>
          {state.checks.lanyardIssued
            ? isJa
              ? '✓ VIPストラップ配布済み'
              : '✓ Lanyard kit handed over'
            : isJa
              ? 'デジタルパスのみ'
              : 'Digital entry only'}
        </span>
      </div>
    </div>
  )

  const ticketStubRight = (
    <div
      className={`flex flex-col items-center justify-center gap-2 min-w-0 ${
        isMobile
          ? 'p-3 border-t border-dashed border-[#E6E8EC] bg-[#F8FAFF]'
          : 'w-[220px] shrink-0 p-4 border-l border-dashed border-[#E6E8EC] bg-[#F8FAFF]'
      }`}
    >
      {/* Crisp Deterministic Boarding QR */}
      <div className="p-2 bg-white border border-[#E6E8EC] rounded-md">
        <div className="grid grid-cols-7 gap-0.5 w-20 h-20">
          {qrMatrixCells.map((on, i) => (
            <div
              key={i}
              className={on ? 'bg-[#232323] rounded-[1px]' : 'bg-transparent'}
            />
          ))}
        </div>
      </div>

      {/* Barcode strip */}
      <svg width="136" height="22" viewBox="0 0 136 22" className="opacity-85">
        {[2, 4, 2, 1, 3, 2, 1, 4, 2, 2, 1, 3, 2, 1, 2, 4, 1, 2, 3, 2].map((w, idx) => {
          const x = idx * 6.6
          return (
            <rect
              key={idx}
              x={x}
              y={0}
              width={w}
              height={22}
              fill={idx % 2 === 0 ? '#232323' : '#36499B'}
            />
          )
        })}
      </svg>

      <div className="flex items-center gap-1.5">
        <span className="font-mono text-[11px] font-medium text-[#232323]">
          {boardingToken}
        </span>
        <Button
          variant="text"
          size="md"
          onClick={handleCopyToken}
          aria-label="Copy pass token"
          style={{ minHeight: 32, minWidth: 32 }}
          className="!p-1.5 !border-0 text-[#36499B]"
        >
          {copied ? <CheckIcon className="w-3.5 h-3.5 text-[#22BC4D]" /> : <CopyIcon className="w-3.5 h-3.5" />}
        </Button>
      </div>
    </div>
  )

  return (
    <div ref={containerRef} className="w-full">
      <FrlhiGateShell
        activeFrame="flow-checkin-done-frlhi"
        isMobile={isMobile}
        isTablet={isTablet}
      >
        <div className={isMobile ? 'space-y-3' : 'space-y-4'}>
          {/* Strict Ghost Black Back Control at Top-Left of Content */}
          <div>
            <Button
              variant="text"
              onClick={() => navigateLabFlow('flow-checkin-confirm-frlhi')}
              leftIcon={<ArrowLeftIcon className="w-4 h-4 text-[#232323]" />}
              style={{ minHeight: 34 }}
              className="!border-0 !bg-transparent !text-[#232323] hover:!bg-[#F2F6FC] !px-0 text-[13px] font-medium"
            >
              {isJa ? '戻る' : 'Back'}
            </Button>
          </div>

          {/* Content Title Row */}
          <div
            className={`flex gap-2 min-w-0 ${
              isMobile ? 'flex-col' : 'items-center justify-between'
            }`}
          >
            <div className="min-w-0">
              <h1
                className={`font-medium tracking-tight text-[#232323] ${
                  isMobile ? 'text-[18px]' : 'text-[20px]'
                }`}
              >
                {isJa ? 'ゲートパス発行完了' : 'Entry Cleared · Gate Pass Ready'}
              </h1>
              <p className="text-[12px] text-[#777E90] mt-0.5">
                {isJa
                  ? `${selectedAttendee.gate} からの入場が承認されました。デジタルパスまたはバッジを発行してください。`
                  : `Admission logged for ${selectedAttendee.gate}. Print a thermal badge or dispatch pass copy below.`}
              </p>
            </div>
            <div className="shrink-0">
              <StatusBadge status="success" variant="soft">
                {isJa ? '入場承認済み' : 'Admitted'}
              </StatusBadge>
            </div>
          </div>

          {/* Focal Horizontal Ticket Stub (Desktop/Tablet) or Vertical Unified Ticket (Mobile) */}
          <div className="bg-white border border-[#E6E8EC] rounded-lg shadow-xs overflow-hidden">
            <div className={isMobile ? 'flex flex-col' : 'flex flex-row items-stretch'}>
              {ticketLeftMain}
              {ticketStubRight}
            </div>
          </div>

          {/* Dispatch Actions + Operational Audit Trail */}
          {isMobile ? (
            <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC]">
              <div className="px-2.5 py-2.5 space-y-2.5">
                <h3 className="text-[13px] font-medium text-[#232323]">
                  {isJa ? 'バッジ印刷・パス送信' : 'Badge Print & Digital Dispatch'}
                </h3>
                <div className="flex flex-col gap-2">
                  <Button
                    variant="outline"
                    leftIcon={<DownloadIcon className="w-4 h-4" />}
                    onClick={() => setPrintModalOpen(true)}
                    className="w-full !h-9 rounded-md border-[#E6E8EC] text-[#232323] text-[12px]"
                  >
                    {state.badgePrinted
                      ? isJa
                        ? 'サーマルバッジ印刷済み ✓'
                        : 'Thermal Badge Printed ✓'
                      : isJa
                        ? 'サーマルバッジを印刷'
                        : 'Print Thermal Badge'}
                  </Button>
                  <Button
                    variant="outline"
                    leftIcon={<ShareIcon className="w-4 h-4" />}
                    onClick={() => update((prev) => ({ ...prev, digitalSent: true }))}
                    className="w-full !h-9 rounded-md border-[#E6E8EC] text-[#232323] text-[12px]"
                  >
                    {state.digitalSent
                      ? isJa
                        ? 'LINE・メールへ送信完了 ✓'
                        : 'Sent to LINE / Email ✓'
                      : isJa
                        ? 'LINE・メールへ控え送信'
                        : 'Send Copy to LINE / Email'}
                  </Button>
                </div>
                {state.digitalSent && (
                  <Alert status="success" variant="soft" size="sm">
                    {isJa
                      ? `${selectedAttendee.email} へ控えを送信しました。`
                      : `Digital pass dispatched to ${selectedAttendee.email}.`}
                  </Alert>
                )}
              </div>

              <div className="px-2.5 py-2.5 space-y-2">
                <h3 className="text-[13px] font-medium text-[#232323]">
                  {isJa ? 'チェックイン履歴ログ' : 'Verification Audit Log'}
                </h3>
                <div className="space-y-1.5 text-[12px]">
                  <div className="flex justify-between gap-2">
                    <span className="text-[#232323]">
                      {isJa ? 'パスコード照合' : 'Pass QR & Serial Verified'}
                    </span>
                    <span className="text-[#777E90] font-mono">10:46 JST</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#232323]">
                      {isJa ? '本人確認・ゲート割当' : `Cleared for ${selectedAttendee.gate}`}
                    </span>
                    <span className="text-[#777E90] font-mono">{checkInTimestamp}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className={`grid gap-4 ${isTablet ? 'grid-cols-1' : 'grid-cols-12'}`}>
              <Card
                className={`!bg-white !border !border-[#E6E8EC] !rounded-lg !p-4 shadow-xs space-y-3 ${
                  isTablet ? '' : 'col-span-7'
                }`}
              >
                <h3 className="text-[14px] font-medium text-[#232323]">
                  {isJa ? 'バッジ印刷・デジタル配信' : 'Badge Print & Digital Dispatch'}
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  <Button
                    variant="outline"
                    leftIcon={<DownloadIcon className="w-4 h-4" />}
                    onClick={() => setPrintModalOpen(true)}
                    className="!h-9 rounded-md border-[#E6E8EC] text-[#232323] text-[13px]"
                  >
                    {state.badgePrinted
                      ? isJa
                        ? 'サーマルバッジ印刷済み ✓'
                        : 'Thermal Badge Printed ✓'
                      : isJa
                        ? 'サーマルバッジを印刷'
                        : 'Print Thermal Badge'}
                  </Button>
                  <Button
                    variant="outline"
                    leftIcon={<ShareIcon className="w-4 h-4" />}
                    onClick={() => update((prev) => ({ ...prev, digitalSent: true }))}
                    className="!h-9 rounded-md border-[#E6E8EC] text-[#232323] text-[13px]"
                  >
                    {state.digitalSent
                      ? isJa
                        ? '控え送信完了 ✓'
                        : 'Sent to LINE / Email ✓'
                      : isJa
                        ? 'LINE / メールへ送信'
                        : 'Send Copy to LINE / Email'}
                  </Button>
                </div>
                {state.digitalSent && (
                  <Alert status="success" variant="soft" size="sm">
                    {isJa
                      ? `${selectedAttendee.email} 宛に入場パス控えを送信しました。`
                      : `Digital pass receipt sent to ${selectedAttendee.email}.`}
                  </Alert>
                )}
              </Card>

              <Card
                className={`!bg-white !border !border-[#E6E8EC] !rounded-lg !p-4 shadow-xs space-y-2.5 ${
                  isTablet ? '' : 'col-span-5'
                }`}
              >
                <h3 className="text-[14px] font-medium text-[#232323]">
                  {isJa ? 'ゲート処理ログ' : 'Verification Audit Log'}
                </h3>
                <div className="divide-y divide-[#E6E8EC] text-[12px]">
                  <div className="py-1.5 flex items-center justify-between gap-2">
                    <span className="text-[#232323]">
                      {isJa ? 'QR・シリアル一致' : 'Serial & Wallet Matched'}
                    </span>
                    <span className="font-mono text-[#777E90]">10:46 JST</span>
                  </div>
                  <div className="py-1.5 flex items-center justify-between gap-2">
                    <span className="text-[#232323]">
                      {isJa ? '本人確認承認' : `ID Cleared (${selectedAttendee.gate})`}
                    </span>
                    <span className="font-mono text-[#777E90]">{checkInTimestamp}</span>
                  </div>
                  <div className="py-1.5 flex items-center justify-between gap-2">
                    <span className="text-[#232323]">
                      {isJa ? 'オンチェーン記録' : 'Check-in Logged'}
                    </span>
                    <span className="font-mono text-[#22BC4D]">Synced</span>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* Single Bottom Primary CTA */}
          <div>
            <Button
              variant="default"
              onClick={handleScanNext}
              rightIcon={<ArrowRightIcon className="w-4 h-4 text-white" />}
              className="w-full !h-10 !bg-[#36499B] hover:!bg-[#2E3E84] !text-white rounded-md text-[13px] font-medium"
            >
              {isJa ? '次の来場者をスキャン' : 'Scan Next Attendee'}
            </Button>
          </div>
        </div>

        {/* Thermal Badge Print Preview LabModal */}
        <LabModal
          isOpen={printModalOpen}
          onClose={() => setPrintModalOpen(false)}
          title={isJa ? 'サーマルバッジ印刷プレビュー' : 'Thermal Badge Print Preview'}
        >
          <div className="p-4 space-y-3 font-['Poppins','Noto_Sans_JP',sans-serif]">
            <div className="mx-auto max-w-[260px] border border-[#E6E8EC] rounded-lg p-4 bg-white text-center space-y-2">
              <p className="text-[10px] uppercase tracking-wider text-[#36499B] font-medium">
                Lumaris Finals Tokyo
              </p>
              <p className="text-[16px] font-medium text-[#232323]">
                {isJa ? selectedAttendee.nameJa : selectedAttendee.nameEn}
              </p>
              <p className="text-[12px] text-[#777E90]">{selectedAttendee.org}</p>
              <div className="pt-2 border-t border-dashed border-[#E6E8EC] flex justify-between text-[11px] font-mono text-[#232323]">
                <span>{selectedAttendee.gate}</span>
                <span>{selectedAttendee.seat}</span>
                <span>{selectedAttendee.tier}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setPrintModalOpen(false)}
                className="rounded-md border-[#E6E8EC] text-[#232323]"
              >
                {isJa ? '閉じる' : 'Close'}
              </Button>
              <Button
                variant="default"
                onClick={() => {
                  update((prev) => ({ ...prev, badgePrinted: true }))
                  setPrintModalOpen(false)
                }}
                className="!bg-[#36499B] hover:!bg-[#2E3E84] !text-white rounded-md"
              >
                {isJa ? '印刷を実行 (62×100mm)' : 'Print Badge (62×100mm)'}
              </Button>
            </div>
          </div>
        </LabModal>
      </FrlhiGateShell>
    </div>
  )
}
