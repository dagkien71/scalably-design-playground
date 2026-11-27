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
import { useXw1xcCheckinStore, Xw1xcReceptionShell } from '../xw1xcCheckinStore'

const RECEIPT_BARS = [
  1, 3, 2, 1, 2, 3, 1, 1, 2, 3, 2, 1, 3, 1, 2, 1, 2, 2, 3, 1, 1, 2, 3, 1, 2, 1, 3, 2
]

export default function FlowCheckinDoneXw1xcFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice(1280)
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, activeGuest, updateState } = useXw1xcCheckinStore()
  const [copiedWifi, setCopiedWifi] = useState(false)

  const checkInTimestamp = activeGuest.admittedAt || '09:48 JST'

  const handleCopyCredentials = () => {
    try {
      navigator.clipboard?.writeText(`${activeGuest.wifiSsid} / ${activeGuest.wifiCode}`)
    } catch {
      // Ignore sandboxed clipboard denials
    }
    setCopiedWifi(true)
    window.setTimeout(() => setCopiedWifi(false), 1800)
  }

  const handleTogglePrinted = () => {
    updateState((prev) => ({
      ...prev,
      guests: prev.guests.map((g) =>
        g.passId === prev.selectedPassId ? { ...g, receiptPrinted: !g.receiptPrinted } : g
      )
    }))
  }

  const handleNextGuest = () => {
    const nextWaiting =
      state.guests.find((g) => g.status === 'waiting' && g.passId !== activeGuest.passId) ??
      state.guests[0]

    updateState((prev) => ({
      ...prev,
      selectedPassId: nextWaiting.passId,
      filterText: ''
    }))
    navigateLabFlow('flow-checkin-scan-xw1xc', { focus: true })
  }

  const entitlements = isJa
    ? ['南パビリオン全セッション入場', '専用VIP / スピーカーラウンジ', 'ネットワーキング・軽食クーポン']
    : ['South Pavilion All Sessions', 'VIP & Speaker Lounge Access', 'Networking Refreshment Pass']

  return (
    <div
      ref={containerRef}
      className={`w-full ${
        isMobile ? '' : 'min-h-screen'
      } bg-[#F8FAFF] text-[#232323] font-['Poppins','Noto_Sans_JP',sans-serif]`}
    >
      <ScalablyUIProvider>
        <Xw1xcReceptionShell
          currentFrame="flow-checkin-done-xw1xc"
          isMobile={isMobile}
          isTablet={isTablet}
          titleEn="Gate Receipt & Pavilion Pass"
          titleJa="入場承認・ゲートチケット控"
          subtitleEn="Guest entry is confirmed. Print gate receipt or hand over Wi-Fi credentials."
          subtitleJa="入場処理が完了しました。チケット控の印刷やWi-Fi情報を案内できます。"
          backFrameId="flow-checkin-confirm-xw1xc"
        >
          {isMobile ? (
            <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] w-full min-w-0">
              <div className="px-2.5 py-2.5 bg-[#EAF8EF] rounded-t-lg flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <CheckIcon className="w-4 h-4 text-[#22BC4D] shrink-0" />
                  <span className="text-[12px] font-medium text-[#22BC4D] truncate">
                    {isJa ? `入場承認 · ${checkInTimestamp}` : `Admitted · ${checkInTimestamp}`}
                  </span>
                </div>
                <span className="text-[11px] font-medium text-[#36499B] shrink-0">
                  {activeGuest.passId}
                </span>
              </div>

              <div className="px-2.5 py-2.5 flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar className="w-9 h-9 shrink-0">
                    <AvatarFallback className="bg-[#36499B] text-white text-[12px] font-medium">
                      {activeGuest.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="text-[14px] font-medium text-[#232323] truncate">
                      {isJa ? activeGuest.nameJa : activeGuest.nameEn}
                    </div>
                    <div className="text-[11px] text-[#777E90] truncate">
                      {activeGuest.company} · {isJa ? activeGuest.tierJa : activeGuest.tierEn}
                    </div>
                  </div>
                </div>
                <Badge className="!rounded !bg-[#E1EAF8] !text-[#2772F0] !border-0 text-[11px] font-medium shrink-0">
                  {activeGuest.pavilionGate} · {activeGuest.boothSeat}
                </Badge>
              </div>

              <div className="px-2.5 py-2.5 flex items-center justify-between gap-3 min-w-0">
                <div className="min-w-0 flex flex-col gap-1">
                  <div className="flex items-end gap-[2px] h-8" aria-label="Receipt barcode">
                    {RECEIPT_BARS.map((w, idx) => (
                      <span
                        key={idx}
                        style={{ width: `${w * 2}px` }}
                        className="h-full bg-[#232323] inline-block shrink-0"
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-[#777E90] truncate">
                    {activeGuest.serialCode}
                  </span>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleTogglePrinted}
                  className={`!rounded-md !min-h-[40px] !px-3 text-[12px] font-medium gap-1 shrink-0 ${
                    activeGuest.receiptPrinted
                      ? '!border-[#22BC4D] !bg-[#EAF8EF] !text-[#22BC4D]'
                      : '!border-[#E6E8EC] !bg-white !text-[#232323]'
                  }`}
                >
                  {activeGuest.receiptPrinted ? (
                    <CheckIcon className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <DownloadIcon className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>
                    {activeGuest.receiptPrinted
                      ? isJa
                        ? '印刷済'
                        : 'Printed'
                      : isJa
                        ? '控を印刷'
                        : 'Print'}
                  </span>
                </Button>
              </div>

              <div className="px-2.5 py-2.5 flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <LockIcon className="w-4 h-4 text-[#2772F0] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[12px] font-medium text-[#232323] truncate">
                      {activeGuest.wifiSsid}
                    </div>
                    <div className="text-[11px] text-[#777E90] truncate">
                      PIN: {activeGuest.wifiCode}
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyCredentials}
                  className="!rounded-md !border-[#E6E8EC] !min-h-[40px] !px-3 text-[12px] font-medium gap-1 shrink-0"
                >
                  {copiedWifi ? (
                    <CheckIcon className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
                  ) : (
                    <CopyIcon className="w-3.5 h-3.5 text-[#36499B] shrink-0" />
                  )}
                  <span>{copiedWifi ? (isJa ? '完了' : 'Copied') : isJa ? 'コピー' : 'Copy'}</span>
                </Button>
              </div>

              <div className="px-2.5 py-2.5 min-w-0">
                <Button
                  variant="default"
                  onClick={handleNextGuest}
                  className="!w-full !min-h-[44px] !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !rounded-md font-medium text-[13px] gap-1.5"
                >
                  <span>{isJa ? '次の来場者へ' : 'Ready for Next Guest'}</span>
                  <ArrowRightIcon className="w-4 h-4 shrink-0" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-12 gap-5 items-start w-full min-w-0">
              {/* Left 5-Col Vertical Thermal Gate Receipt Card */}
              <section className="col-span-5 bg-white border border-[#E6E8EC] rounded-lg divide-y divide-dashed divide-[#E6E8EC] min-w-0">
                <div className="px-4 py-3 bg-[#EAF8EF] rounded-t-lg flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckIcon className="w-4 h-4 text-[#22BC4D] shrink-0" />
                    <span className="text-[13px] font-medium text-[#22BC4D] truncate">
                      {isJa ? `承認済み · ${checkInTimestamp}` : `Admitted · ${checkInTimestamp}`}
                    </span>
                  </div>
                  <Badge className="!rounded !bg-white !text-[#22BC4D] !border-0 text-[11px] font-medium shrink-0">
                    VALID
                  </Badge>
                </div>

                <div className="p-4 flex flex-col gap-3 min-w-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar className="w-11 h-11 shrink-0">
                      <AvatarFallback className="bg-[#36499B] text-white text-[14px] font-medium">
                        {activeGuest.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="text-[16px] font-medium text-[#232323] truncate">
                        {isJa ? activeGuest.nameJa : activeGuest.nameEn}
                      </div>
                      <div className="text-[12px] text-[#777E90] truncate">
                        {activeGuest.company} · {isJa ? activeGuest.tierJa : activeGuest.tierEn}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#E6E8EC] text-[12px]">
                    <div className="min-w-0">
                      <div className="text-[#777E90] text-[11px]">{isJa ? 'ゲート' : 'GATE'}</div>
                      <div className="font-medium text-[#232323] mt-0.5">
                        {activeGuest.pavilionGate}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="text-[#777E90] text-[11px]">{isJa ? '席番' : 'BOOTH'}</div>
                      <div className="font-medium text-[#36499B] mt-0.5">
                        {activeGuest.boothSeat}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 flex flex-col items-center gap-2.5 bg-[#F8FAFF] rounded-b-lg">
                  <div className="bg-white border border-[#E6E8EC] rounded-md px-4 py-3 flex flex-col items-center gap-2 w-full">
                    <div
                      className="flex items-end justify-center gap-[2px] h-10 w-full"
                      aria-label="Receipt barcode"
                    >
                      {RECEIPT_BARS.map((w, idx) => (
                        <span
                          key={idx}
                          style={{ width: `${w * 2}px` }}
                          className="h-full bg-[#232323] inline-block shrink-0"
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-medium text-[#232323]">
                      {activeGuest.serialCode}
                    </span>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleTogglePrinted}
                    className={`!w-full !rounded-md !min-h-[38px] text-[12px] font-medium gap-1.5 ${
                      activeGuest.receiptPrinted
                        ? '!border-[#22BC4D] !bg-[#EAF8EF] !text-[#22BC4D]'
                        : '!border-[#E6E8EC] !bg-white !text-[#232323] hover:!bg-[#F8FAFF]'
                    }`}
                  >
                    {activeGuest.receiptPrinted ? (
                      <CheckIcon className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <DownloadIcon className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>
                      {activeGuest.receiptPrinted
                        ? isJa
                          ? 'チケット印刷済み'
                          : 'Gate Receipt Printed'
                        : isJa
                          ? '入場チケットを印刷'
                          : 'Print Gate Receipt'}
                    </span>
                  </Button>
                </div>
              </section>

              {/* Right 7-Col Venue Credentials, Perks & Next Action */}
              <aside className="col-span-7 flex flex-col gap-4 min-w-0">
                <div className="bg-white border border-[#E6E8EC] rounded-lg p-4 flex flex-col gap-3 min-w-0">
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <LockIcon className="w-4 h-4 text-[#2772F0] shrink-0" />
                      <span className="text-[14px] font-medium text-[#232323] truncate">
                        {isJa ? '会場Wi-Fi & パビリオン案内' : 'Venue Wi-Fi & Lounge PIN'}
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopyCredentials}
                      className="!rounded-md !border-[#E6E8EC] !min-h-[34px] text-[12px] font-medium gap-1.5 shrink-0"
                    >
                      {copiedWifi ? (
                        <CheckIcon className="w-3.5 h-3.5 text-[#22BC4D]" />
                      ) : (
                        <CopyIcon className="w-3.5 h-3.5 text-[#36499B]" />
                      )}
                      <span>
                        {copiedWifi ? (isJa ? 'コピー済み' : 'Copied') : isJa ? 'コピー' : 'Copy'}
                      </span>
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-3 border-t border-[#E6E8EC] text-[13px]">
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#777E90]">SSID</div>
                      <div className="font-medium text-[#232323] truncate">
                        {activeGuest.wifiSsid}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#777E90]">Access PIN</div>
                      <div className="font-medium text-[#2772F0] truncate">
                        {activeGuest.wifiCode}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
                  <div className="px-4 py-3 text-[13px] font-medium text-[#232323]">
                    {isJa ? 'パス特典エリア' : 'Included Pavilion Entitlements'}
                  </div>
                  {entitlements.map((item) => (
                    <div
                      key={item}
                      className="px-4 py-2.5 flex items-center gap-2 text-[13px] text-[#232323]"
                    >
                      <CheckIcon className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                  <div className="p-4 bg-[#F8FAFF] rounded-b-lg">
                    <Button
                      variant="default"
                      onClick={handleNextGuest}
                      className="!w-full !min-h-[42px] !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !rounded-md font-medium text-[13px] gap-1.5"
                    >
                      <span>{isJa ? '次の来場者を受け付ける' : 'Ready for Next Guest'}</span>
                      <ArrowRightIcon className="w-4 h-4 shrink-0" />
                    </Button>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </Xw1xcReceptionShell>
      </ScalablyUIProvider>
    </div>
  )
}
