import React, { useState } from 'react'
import {
  ArrowRightIcon,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  LockIcon,
  ScalablyUIProvider
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { Rf5duDeskShell, useRf5duDeskState } from '../rf5duDeskWorkspace'

const BARCODE_WEIGHTS = [
  2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 3, 2, 1, 2, 1, 3, 1, 2, 2, 1, 2, 1, 3
]

export default function FlowCheckinDoneRf5duFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice(1280)
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, activeGuest, updateState } = useRf5duDeskState()
  const [wifiCopied, setWifiCopied] = useState(false)

  const admittedTime = activeGuest.checkedInAt || '09:42 JST'

  const handleCopyWifi = () => {
    try {
      navigator.clipboard?.writeText(`${activeGuest.wifiSsid} / ${activeGuest.wifiPin}`)
    } catch {
      // Ignore clipboard permission denials in sandboxed previews
    }
    setWifiCopied(true)
    window.setTimeout(() => setWifiCopied(false), 1800)
  }

  const handleToggleBadgePrinted = () => {
    updateState((prev) => ({
      ...prev,
      guests: prev.guests.map((g) =>
        g.passId === prev.selectedPassId ? { ...g, badgePrinted: !g.badgePrinted } : g
      )
    }))
  }

  const handleNextAttendee = () => {
    const nextPending =
      state.guests.find((g) => g.status === 'pending' && g.passId !== activeGuest.passId) ??
      state.guests[0]

    updateState((prev) => ({
      ...prev,
      selectedPassId: nextPending.passId,
      searchQuery: ''
    }))
    navigateLabFlow('flow-checkin-scan-rf5du', { focus: true })
  }

  return (
    <div
      ref={containerRef}
      className="w-full min-h-screen bg-[#F8FAFF] text-[#232323] font-['Poppins','Noto_Sans_JP',sans-serif]"
    >
      <ScalablyUIProvider>
        <Rf5duDeskShell
          currentFrame="flow-checkin-done-rf5du"
          isMobile={isMobile}
          isTablet={isTablet}
          titleEn="Gate Pass Issued & Ready"
          titleJa="ゲートパス発行完了"
          subtitleEn="Attendee clearance recorded. Hand over badge or copy venue Wi-Fi credentials below."
          subtitleJa="入場受付が完了しました。バッジ印刷または会場Wi-Fi情報の案内を行えます。"
          backFrameId="flow-checkin-confirm-rf5du"
        >
          {isMobile ? (
            <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] w-full min-w-0">
              <div className="px-2.5 py-2.5 bg-[#36499B] text-white rounded-t-lg flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <CheckIcon className="w-4 h-4 text-[#22BC4D] shrink-0" />
                  <span className="text-[12px] font-medium truncate">
                    {isJa ? `入場承認 · ${admittedTime}` : `Admitted · ${admittedTime}`}
                  </span>
                </div>
                <span className="text-[11px] font-medium text-[#E1EAF8] shrink-0">
                  {activeGuest.passId}
                </span>
              </div>

              <div className="px-2.5 py-2.5 flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar className="w-9 h-9 shrink-0">
                    <AvatarFallback className="bg-[#E1EAF8] text-[#36499B] text-[12px] font-medium">
                      {activeGuest.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="text-[14px] font-medium text-[#232323] truncate">
                      {isJa ? activeGuest.nameJa : activeGuest.nameEn}
                    </div>
                    <div className="text-[12px] text-[#777E90] truncate">
                      {activeGuest.company} · {isJa ? activeGuest.tierJa : activeGuest.tier}
                    </div>
                  </div>
                </div>
                <Badge className="!rounded !bg-[#EAF8EF] !text-[#22BC4D] !border-0 text-[11px] font-medium shrink-0">
                  {activeGuest.gate} · {activeGuest.seat}
                </Badge>
              </div>

              <div className="px-2.5 py-2.5 flex items-center justify-between gap-3 min-w-0">
                <div className="min-w-0 flex flex-col gap-1">
                  <div className="flex items-end gap-[2px] h-8" aria-label="Gate pass barcode">
                    {BARCODE_WEIGHTS.map((w, idx) => (
                      <span
                        key={idx}
                        style={{ width: `${w * 2}px` }}
                        className="h-full bg-[#232323] inline-block shrink-0"
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-[#777E90] truncate">
                    {activeGuest.barcode}
                  </span>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleToggleBadgePrinted}
                  className={`!rounded-md !min-h-[40px] !px-3 text-[12px] font-medium gap-1 shrink-0 ${
                    activeGuest.badgePrinted
                      ? '!border-[#22BC4D] !bg-[#EAF8EF] !text-[#22BC4D]'
                      : '!border-[#E6E8EC] !bg-white !text-[#232323]'
                  }`}
                >
                  {activeGuest.badgePrinted ? (
                    <CheckIcon className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <DownloadIcon className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>
                    {activeGuest.badgePrinted
                      ? isJa
                        ? '印刷済'
                        : 'Printed'
                      : isJa
                        ? 'バッジ印刷'
                        : 'Print'}
                  </span>
                </Button>
              </div>

              <div className="px-2.5 py-2.5 flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <LockIcon className="w-4 h-4 text-[#2772F0] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[12px] font-medium text-[#232323] truncate">
                      Wi-Fi: {activeGuest.wifiSsid}
                    </div>
                    <div className="text-[11px] text-[#777E90] truncate">
                      PIN: {activeGuest.wifiPin}
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyWifi}
                  className="!rounded-md !border-[#E6E8EC] !min-h-[40px] !px-3 text-[12px] font-medium gap-1 shrink-0"
                >
                  {wifiCopied ? (
                    <CheckIcon className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
                  ) : (
                    <CopyIcon className="w-3.5 h-3.5 text-[#36499B] shrink-0" />
                  )}
                  <span>{wifiCopied ? (isJa ? 'コピー済' : 'Copied') : isJa ? 'コピー' : 'Copy'}</span>
                </Button>
              </div>

              <div className="px-2.5 py-2.5 min-w-0">
                <Button
                  variant="default"
                  onClick={handleNextAttendee}
                  className="!w-full !min-h-[44px] !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !rounded-md font-medium text-[13px] gap-1.5"
                >
                  <span>{isJa ? '次の来場者をスキャン' : 'Scan Next Attendee'}</span>
                  <ArrowRightIcon className="w-4 h-4 shrink-0" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4 w-full min-w-0">
              <section className="bg-white border border-[#E6E8EC] rounded-lg grid grid-cols-12 w-full min-w-0">
                <div className="col-span-8 p-5 flex flex-col justify-between gap-4 border-r border-dashed border-[#E6E8EC] min-w-0">
                  <div className="flex items-center justify-between gap-3 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-6 h-6 rounded bg-[#EAF8EF] text-[#22BC4D] flex items-center justify-center shrink-0">
                        <CheckIcon className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-[13px] font-medium text-[#22BC4D] truncate">
                        {isJa ? `チェックイン完了 · ${admittedTime}` : `Admitted · ${admittedTime}`}
                      </span>
                    </div>
                    <Badge className="!rounded !bg-[#E1EAF8] !text-[#2772F0] !border-0 text-[11px] font-medium shrink-0">
                      {isJa ? activeGuest.tierJa : activeGuest.tier}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-3.5 min-w-0">
                    <Avatar className="w-12 h-12 shrink-0">
                      <AvatarFallback className="bg-[#36499B] text-white text-[15px] font-medium">
                        {activeGuest.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="text-[18px] font-medium text-[#232323] leading-snug truncate">
                        {isJa ? activeGuest.nameJa : activeGuest.nameEn}
                      </div>
                      <div className="text-[13px] text-[#777E90] truncate">
                        {activeGuest.company} · {isJa ? activeGuest.roleJa : activeGuest.roleEn}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 pt-3 border-t border-[#E6E8EC] min-w-0">
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#777E90]">
                        {isJa ? '入場ゲート' : 'ENTRY GATE'}
                      </div>
                      <div className="text-[14px] font-medium text-[#232323] mt-0.5 truncate">
                        {activeGuest.gate}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#777E90]">
                        {isJa ? '指定席 / 枠' : 'SEAT / ZONE'}
                      </div>
                      <div className="text-[14px] font-medium text-[#232323] mt-0.5 truncate">
                        {activeGuest.seat}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#777E90]">
                        {isJa ? 'パス番号' : 'PASS ID'}
                      </div>
                      <div className="text-[14px] font-medium text-[#36499B] mt-0.5 truncate">
                        {activeGuest.passId}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-span-4 bg-[#36499B] text-white p-5 rounded-r-lg flex flex-col justify-between gap-4 min-w-0">
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <span className="text-[11px] font-medium text-[#E1EAF8] truncate">
                      {isJa ? 'ゲートパス控票' : 'GATE STUB'}
                    </span>
                    <span className="text-[11px] text-[#E1EAF8] shrink-0">East Hall</span>
                  </div>

                  <div className="bg-white rounded-md p-3 flex flex-col items-center gap-2">
                    <div
                      className="flex items-end justify-center gap-[2px] h-10 w-full"
                      aria-label="Gate pass barcode"
                    >
                      {BARCODE_WEIGHTS.map((w, idx) => (
                        <span
                          key={idx}
                          style={{ width: `${w * 2}px` }}
                          className="h-full bg-[#232323] inline-block shrink-0"
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-medium text-[#232323]">
                      {activeGuest.barcode}
                    </span>
                  </div>

                  <div className="text-[11px] text-[#E1EAF8] truncate">
                    {isJa ? `許可エリア: ${activeGuest.zoneJa}` : `Zone: ${activeGuest.zoneEn}`}
                  </div>
                </div>
              </section>

              <div className="grid grid-cols-2 gap-5 w-full min-w-0">
                <section className="bg-white border border-[#E6E8EC] rounded-lg p-4 flex flex-col justify-between gap-3 min-w-0">
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <LockIcon className="w-4 h-4 text-[#2772F0] shrink-0" />
                      <span className="text-[14px] font-medium text-[#232323] truncate">
                        {isJa ? '会場Wi-Fi / ラウンジPIN' : 'Venue Wi-Fi Credentials'}
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopyWifi}
                      className="!rounded-md !border-[#E6E8EC] !min-h-[34px] text-[12px] font-medium gap-1.5 shrink-0"
                    >
                      {wifiCopied ? (
                        <CheckIcon className="w-3.5 h-3.5 text-[#22BC4D]" />
                      ) : (
                        <CopyIcon className="w-3.5 h-3.5 text-[#36499B]" />
                      )}
                      <span>
                        {wifiCopied ? (isJa ? 'コピー完了' : 'Copied') : isJa ? 'コピー' : 'Copy'}
                      </span>
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E6E8EC] text-[13px]">
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#777E90]">SSID</div>
                      <div className="font-medium text-[#232323] truncate">
                        {activeGuest.wifiSsid}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#777E90]">Access PIN</div>
                      <div className="font-medium text-[#232323] truncate">
                        {activeGuest.wifiPin}
                      </div>
                    </div>
                  </div>
                </section>

                <section className="bg-white border border-[#E6E8EC] rounded-lg p-4 flex flex-col justify-between gap-3 min-w-0">
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <span className="text-[14px] font-medium text-[#232323] truncate">
                      {isJa ? 'バッジ出力・次のお客様' : 'Badge Output & Next Guest'}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleToggleBadgePrinted}
                      className={`!rounded-md !min-h-[34px] text-[12px] font-medium gap-1.5 shrink-0 ${
                        activeGuest.badgePrinted
                          ? '!border-[#22BC4D] !bg-[#EAF8EF] !text-[#22BC4D]'
                          : '!border-[#E6E8EC] !bg-white !text-[#232323] hover:!bg-[#F8FAFF]'
                      }`}
                    >
                      {activeGuest.badgePrinted ? (
                        <CheckIcon className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <DownloadIcon className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>
                        {activeGuest.badgePrinted
                          ? isJa
                            ? '印刷済み'
                            : 'Badge Printed'
                          : isJa
                            ? 'バッジ印刷'
                            : 'Print Badge'}
                      </span>
                    </Button>
                  </div>

                  <Button
                    variant="default"
                    onClick={handleNextAttendee}
                    className="!w-full !min-h-[40px] !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !rounded-md font-medium text-[13px] gap-1.5"
                  >
                    <span>{isJa ? '次の来場者をスキャン' : 'Check In Next Attendee'}</span>
                    <ArrowRightIcon className="w-4 h-4 shrink-0" />
                  </Button>
                </section>
              </div>
            </div>
          )}
        </Rf5duDeskShell>
      </ScalablyUIProvider>
    </div>
  )
}
