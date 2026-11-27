import React from 'react'
import {
  ArrowRightIcon,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  CameraIcon,
  CheckIcon,
  DashboardIcon,
  DigitalCardIcon,
  Input,
  RotateRightIcon,
  ScalablyUIProvider,
  SearchIcon,
  SparklesIcon,
  Switch,
  UsersIcon
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { useXw1xcCheckinStore, type Xw1xcGuest } from '../xw1xcCheckinStore'

function statusMeta(guest: Xw1xcGuest, isJa: boolean) {
  if (guest.status === 'admitted') {
    return {
      label: isJa ? '入場済み' : 'Admitted',
      className: '!rounded !bg-[#143322] !text-[#22BC4D] !border !border-[#22BC4D]/40 text-[11px] font-medium'
    }
  }
  return {
    label: isJa ? '待機中' : 'Waiting',
    className: '!rounded !bg-[#162747] !text-[#60A5FA] !border !border-[#2772F0]/40 text-[11px] font-medium'
  }
}

export default function FlowCheckinScanXw1xcFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice(1280)
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, activeGuest, updateState, resetStore } = useXw1xcCheckinStore()

  const query = state.filterText.trim().toLowerCase()
  const visibleGuests = state.guests.filter((g) => {
    if (state.gateFilter !== 'all' && !g.pavilionGate.includes(state.gateFilter)) {
      return false
    }
    if (!query) return true
    return [g.passId, g.nameEn, g.nameJa, g.company, g.pavilionGate]
      .join(' ')
      .toLowerCase()
      .includes(query)
  })

  const waitingTotal = state.guests.filter((g) => g.status === 'waiting').length
  const admittedTotal = state.guests.length - waitingTotal

  const handleReaderSwitch = (e: boolean | React.ChangeEvent<HTMLInputElement>) => {
    const next = typeof e === 'boolean' ? e : Boolean(e?.target?.checked)
    updateState((prev) => ({ ...prev, opticalReaderOn: next }))
  }

  const handleCaptureQr = () => {
    const nextWaiting =
      state.guests.find((g) => g.status === 'waiting' && g.passId !== activeGuest.passId) ??
      state.guests.find((g) => g.status === 'waiting') ??
      state.guests[0]

    updateState((prev) => ({
      ...prev,
      selectedPassId: nextWaiting.passId,
      filterText: nextWaiting.passId,
      opticalReaderOn: true
    }))
  }

  const deskViews = [
    {
      id: 'flow-checkin-scan-xw1xc',
      labelEn: 'Gate Terminal',
      labelJa: '受付ターミナル',
      Icon: SearchIcon
    },
    {
      id: 'flow-checkin-confirm-xw1xc',
      labelEn: 'Guest Inspection',
      labelJa: '来場者照会',
      Icon: UsersIcon
    },
    {
      id: 'flow-checkin-done-xw1xc',
      labelEn: 'Issued Receipt',
      labelJa: '入場チケット控',
      Icon: DigitalCardIcon
    }
  ]

  const gridBackdropStyle: React.CSSProperties = {
    backgroundColor: '#070709',
    backgroundImage:
      'linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)',
    backgroundSize: '36px 36px'
  }

  const heroCardContent = (
    <section
      className={`rounded-lg border border-[#2A261B] relative ${
        isMobile ? 'p-3' : 'p-5'
      } flex ${isMobile ? 'flex-col gap-3' : 'items-center justify-between gap-6'} min-w-0`}
      style={{
        background:
          'radial-gradient(circle at 22% 35%, rgba(212, 175, 55, 0.24), rgba(10, 10, 14, 0.96) 58%), linear-gradient(125deg, #13110C 0%, #09090C 100%)'
      }}
    >
      {/* Top-right H2O brand badge matching reference image */}
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`${
            isMobile ? 'w-14 h-16' : 'w-20 h-24'
          } rounded-md border border-[#D4AF37]/50 bg-[#12100B] flex flex-col items-center justify-between p-2 shrink-0`}
        >
          <span className="text-[9px] font-medium tracking-wider text-[#FDE68A]">VIP</span>
          <Avatar className={isMobile ? 'w-8 h-8' : 'w-10 h-10'}>
            <AvatarFallback className="bg-[#231E12] text-[#FDE68A] text-[12px] font-semibold">
              {activeGuest.initials}
            </AvatarFallback>
          </Avatar>
          <span className="text-[9px] text-[#AAAAAA] truncate w-full text-center">
            {activeGuest.passId}
          </span>
        </div>

        <div className="min-w-0 flex flex-col gap-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-1.5 py-0.5 rounded bg-white text-[#09090B] text-[10px] font-semibold tracking-tight shrink-0">
              H2O MUSIC
            </span>
            <span className="text-[11px] font-medium text-[#FDE68A] truncate">
              {activeGuest.pavilionGate} · {activeGuest.boothSeat}
            </span>
          </div>

          <h1
            className={`${
              isMobile ? 'text-[18px]' : 'text-[22px]'
            } font-semibold text-white leading-tight tracking-tight break-words`}
          >
            {isJa ? '入場パス照合' : 'VIP PASS CHECK-IN'}{' '}
            <span className="italic font-medium text-[#FDE68A]">Live</span>
          </h1>

          <div className="w-fit max-w-full px-2.5 py-0.5 rounded bg-white text-[#09090B] text-[10px] font-semibold tracking-wide truncate">
            {isJa ? 'イベント入場ゲート · クイック照会' : 'H2O LIVE EVENT · VIP GATE PASS TERMINAL'}
          </div>

          <p className="text-[11px] text-[#D1D5DB] leading-snug break-words">
            {isJa
              ? `${activeGuest.nameJa}（${activeGuest.company}）のQR読取またはパス番号を確認してください`
              : `${activeGuest.nameEn} · ${activeGuest.company} — Ready for QR scan or code check`}
          </p>
        </div>
      </div>

      <div className={`flex ${isMobile ? 'flex-col gap-2 w-full' : 'flex-col items-end gap-2 shrink-0'}`}>
        <div className="flex items-center gap-2 text-[11px] text-[#D1D5DB]">
          <SparklesIcon className="w-3.5 h-3.5 text-[#FDE68A] shrink-0" />
          <span>
            {isJa
              ? `待機 ${waitingTotal} / 入場 ${admittedTotal}`
              : `${waitingTotal} waiting · ${admittedTotal} admitted`}
          </span>
        </div>
        <Button
          variant="default"
          onClick={() => navigateLabFlow('flow-checkin-confirm-xw1xc', { focus: true })}
          className={`${
            isMobile ? '!w-full !h-auto !min-h-[52px] !py-3' : '!h-auto !min-h-[40px] !px-4'
          } !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !border !border-[#2772F0]/50 !rounded-md font-medium text-[13px] gap-1.5`}
        >
          <span>
            {isJa ? `${activeGuest.passId} を照会する` : `Inspect ${activeGuest.passId}`}
          </span>
          <ArrowRightIcon className="w-4 h-4 shrink-0" />
        </Button>
      </div>
    </section>
  )

  const searchAndRosterBody = (
    <div className="flex flex-col gap-3 w-full min-w-0">
      {heroCardContent}

      {/* Lookup + QR Switch Strip */}
      <section className="rounded-lg border border-[#23232A] bg-[#101015] p-3 flex flex-col gap-2.5 min-w-0">
        <div
          className={`flex ${
            isMobile ? 'flex-col gap-2' : 'items-center gap-2.5'
          } w-full min-w-0`}
        >
          <div className="flex-1 min-w-0">
            <Input
              value={state.filterText}
              onChange={(e) => updateState((prev) => ({ ...prev, filterText: e.target.value }))}
              placeholder={
                isJa
                  ? 'OSC-2041、氏名、会社名で検索...'
                  : 'Search pass ID (OSC-2041), attendee, or company...'
              }
              className="!rounded-md !border-[#2A2A34] !bg-[#09090D] !text-white !placeholder-[#777E90] !min-h-[38px] text-[13px]"
            />
          </div>

          <div className="flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-[#2A2A34] bg-[#09090D]">
              <CameraIcon className="w-4 h-4 text-[#2772F0]" />
              <Switch
                checked={state.opticalReaderOn}
                onChange={handleReaderSwitch}
                label={isJa ? 'QR読取' : 'QR Scan'}
              />
            </div>

            {state.opticalReaderOn ? (
              <Button
                variant="outline"
                size="sm"
                onClick={handleCaptureQr}
                className="!rounded-md !border-[#FDE68A]/50 !bg-[#1A160B] hover:!bg-[#282110] !text-[#FDE68A] !min-h-[38px] !px-3 text-[12px] font-medium shrink-0"
              >
                {isJa ? 'QRテスト' : 'Read QR'}
              </Button>
            ) : null}
          </div>
        </div>
      </section>

      {/* Interactive Guest Roster Cards */}
      <section
        className={`${
          isMobile ? 'flex flex-col divide-y divide-[#1E1E26] bg-[#101015] border border-[#23232A] rounded-lg' : 'grid grid-cols-2 gap-3'
        } w-full min-w-0`}
      >
        {visibleGuests.length === 0 ? (
          <div className="col-span-2 p-5 text-center text-[13px] text-[#9CA3AF]">
            {isJa ? '該当する来場者がいません' : 'No matching pass records'}
          </div>
        ) : (
          visibleGuests.map((guest) => {
            const selected = guest.passId === activeGuest.passId
            const meta = statusMeta(guest, isJa)
            return (
              <div
                key={guest.passId}
                role="button"
                tabIndex={0}
                onClick={() => updateState((prev) => ({ ...prev, selectedPassId: guest.passId }))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    updateState((prev) => ({ ...prev, selectedPassId: guest.passId }))
                  }
                }}
                className={`cursor-pointer transition-colors min-w-0 ${
                  isMobile
                    ? `px-3 py-2.5 flex items-center justify-between gap-2 ${
                        selected ? 'bg-[#171612]' : 'bg-transparent'
                      }`
                    : `rounded-lg border p-3.5 flex flex-col gap-2.5 ${
                        selected
                          ? 'bg-[#15140F] border-[#D4AF37]'
                          : 'bg-[#101015] border-[#23232A] hover:border-[#2772F0]'
                      }`
                }`}
              >
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar className="w-8 h-8 shrink-0">
                      <AvatarFallback
                        className={`text-[11px] font-medium ${
                          selected
                            ? 'bg-[#D4AF37] text-[#09090B]'
                            : 'bg-[#1F2433] text-[#F1F5F9]'
                        }`}
                      >
                        {guest.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="text-[13px] font-medium text-white truncate">
                          {isJa ? guest.nameJa : guest.nameEn}
                        </span>
                        {selected ? (
                          <CheckIcon className="w-3.5 h-3.5 text-[#FDE68A] shrink-0" />
                        ) : null}
                      </div>
                      <div className="text-[11px] text-[#9CA3AF] truncate">
                        {guest.passId} · {guest.company}
                      </div>
                    </div>
                  </div>
                  <Badge className={`${meta.className} shrink-0`}>{meta.label}</Badge>
                </div>

                {!isMobile ? (
                  <div className="pt-2 border-t border-[#1F1F28] flex items-center justify-between gap-2 text-[11px] min-w-0">
                    <span className="text-[#FDE68A] font-medium truncate">
                      {isJa ? guest.tierJa : guest.tierEn}
                    </span>
                    <span className="text-[#9CA3AF] shrink-0">{guest.pavilionGate}</span>
                  </div>
                ) : null}
              </div>
            )
          })
        )}
      </section>
    </div>
  )

  return (
    <div
      ref={containerRef}
      style={gridBackdropStyle}
      className={`w-full ${
        isMobile ? '' : 'min-h-screen'
      } text-white font-['Poppins','Noto_Sans_JP',sans-serif]`}
    >
      <ScalablyUIProvider>
        {isMobile ? (
          <main className="w-full min-w-0 px-2 py-2 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 min-w-0 px-0.5">
              <span className="text-[11px] font-semibold text-[#FDE68A] truncate">
                H2O MUSIC · {isJa ? '受付ゲート' : 'VIP GATE DESK'}
              </span>
              <Badge className="!rounded !bg-[#1A1A22] !text-white !border !border-[#2E2E3A] text-[10px] font-medium shrink-0">
                {admittedTotal}/{state.guests.length} {isJa ? '入場' : 'In'}
              </Badge>
            </div>
            {searchAndRosterBody}
          </main>
        ) : (
          <div className="flex min-h-screen w-full">
            <aside
              className={`${
                isTablet ? 'w-[216px]' : 'w-[256px]'
              } shrink-0 bg-[#0B0B0F] border-r border-[#1E1E26] flex flex-col justify-between p-4`}
            >
              <div className="flex flex-col gap-5 min-w-0">
                <div className="flex items-start gap-2.5 pb-3 border-b border-[#1E1E26] min-w-0">
                  <div className="w-8 h-8 rounded-md bg-[#36499B] text-white flex items-center justify-center shrink-0">
                    <DashboardIcon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-white leading-tight truncate">
                      H2O MUSIC · VIP
                    </div>
                    <div className="text-[11px] text-[#9CA3AF] mt-0.5 truncate">
                      {isJa ? '受付デスクコンソール' : 'Check-in Terminal'}
                    </div>
                  </div>
                </div>

                <nav className="flex flex-col gap-1 min-w-0" aria-label="Reception views">
                  {deskViews.map((item) => {
                    const active = item.id === 'flow-checkin-scan-xw1xc'
                    const Icon = item.Icon
                    return (
                      <Button
                        key={item.id}
                        variant="outline"
                        size="sm"
                        onClick={() => navigateLabFlow(item.id, { focus: true })}
                        className={`!w-full !justify-start !px-2.5 !py-2 !h-auto !min-h-[36px] !rounded-md !border-0 text-[13px] font-medium gap-2 ${
                          active
                            ? '!bg-[#36499B] !text-white'
                            : '!bg-transparent hover:!bg-[#16161F] !text-[#D1D5DB]'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{isJa ? item.labelJa : item.labelEn}</span>
                      </Button>
                    )
                  })}
                </nav>
              </div>

              <div className="pt-4 border-t border-[#1E1E26] flex flex-col gap-2">
                <div className="flex items-center justify-between text-[11px] text-[#9CA3AF]">
                  <span>{isJa ? '選択中' : 'Active'}</span>
                  <span className="font-medium text-[#FDE68A]">{activeGuest.passId}</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetStore}
                  className="!w-full !justify-center !rounded-md !border-[#2A2A34] !bg-[#121218] hover:!bg-[#1C1C26] !text-white !min-h-[34px] text-[12px] font-medium gap-1.5"
                >
                  <RotateRightIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{isJa ? 'リセット' : 'Reset Session'}</span>
                </Button>
              </div>
            </aside>

            <main className="flex-1 min-w-0 px-6 py-5 flex flex-col gap-4">
              {searchAndRosterBody}
            </main>
          </div>
        )}
      </ScalablyUIProvider>
    </div>
  )
}
