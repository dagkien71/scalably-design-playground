import React, { useMemo, useState } from 'react'
import {
  Alert,
  ArrowRightIcon,
  Avatar,
  AvatarFallback,
  Button,
  CameraIcon,
  Card,
  CodeInput,
  ResetIcon,
  SearchInput,
  Select,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { FrlhiGateShell } from '../frlhiGateShell'
import { useFrlhiGateState, type AttendeeStatus, type GateLaneId } from '../frlhiGateState'

export default function FlowCheckinScanFrlhiFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, selectedAttendee, update } = useFrlhiGateState()

  const [codeDraft, setCodeDraft] = useState(selectedAttendee.passCode)
  const [scanToast, setScanToast] = useState<string | null>(null)

  const qrCells = useMemo(() => {
    const size = 21
    const cells: Array<{ x: number; y: number }> = []
    const inFinder = (r: number, c: number, top: number, left: number) => {
      const dr = r - top
      const dc = c - left
      if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return null
      if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true
      if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return true
      return false
    }
    const seedStr = `${selectedAttendee.id}-${selectedAttendee.passCode}`
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const f1 = inFinder(r, c, 0, 0)
        const f2 = inFinder(r, c, 0, size - 7)
        const f3 = inFinder(r, c, size - 7, 0)
        if (f1 !== null) {
          if (f1) cells.push({ x: c, y: r })
          continue
        }
        if (f2 !== null) {
          if (f2) cells.push({ x: c, y: r })
          continue
        }
        if (f3 !== null) {
          if (f3) cells.push({ x: c, y: r })
          continue
        }
        const sep =
          (r === 7 && c <= 7) ||
          (c === 7 && r <= 7) ||
          (r === 7 && c >= size - 8) ||
          (c === size - 8 && r <= 7) ||
          (r === size - 8 && c <= 7) ||
          (c === 7 && r >= size - 8)
        if (sep) continue
        if (r === 6 || c === 6) {
          if ((r + c) % 2 === 0) cells.push({ x: c, y: r })
          continue
        }
        const ch = seedStr.charCodeAt((r * size + c) % seedStr.length)
        if (((ch * 17 + r * 31 + c * 13) % 5) < 2 || (r === 16 && c === 16)) {
          cells.push({ x: c, y: r })
        }
      }
    }
    return cells
  }, [selectedAttendee.id, selectedAttendee.passCode])

  const laneOptions = useMemo(
    () => [
      { value: 'all', label: isJa ? '全レーン表示' : 'All Gate Lanes' },
      { value: 'north-vip', label: isJa ? '北口 VIP レーン' : 'North VIP Lane' },
      { value: 'main-plaza', label: isJa ? 'メイン広場レーン' : 'Main Plaza Lane' },
      { value: 'media-desk', label: isJa ? 'メディア受付レーン' : 'Media Desk Lane' }
    ],
    [isJa]
  )

  const cameraOptions = useMemo(
    () => [
      { value: 'desk-cam-a', label: isJa ? '受付デスクカメラ A' : 'Front Desk Cam A' },
      { value: 'handheld-usb', label: isJa ? 'USB ハンディスキャナ' : 'Handheld USB Scanner' }
    ],
    [isJa]
  )

  const filteredAttendees = useMemo(() => {
    const q = state.searchQuery.trim().toLowerCase()
    return state.attendees.filter((a) => {
      if (state.activeLane !== 'all' && a.lane !== state.activeLane) return false
      if (state.statusFilter !== 'all' && a.status !== state.statusFilter) return false
      if (!q) return true
      return (
        a.nameEn.toLowerCase().includes(q) ||
        a.nameJa.toLowerCase().includes(q) ||
        a.serialNumber.toLowerCase().includes(q) ||
        a.passCode.includes(q) ||
        a.org.toLowerCase().includes(q)
      )
    })
  }, [state.attendees, state.activeLane, state.statusFilter, state.searchQuery])

  const counts = useMemo(() => {
    const inLane = state.attendees.filter(
      (a) => state.activeLane === 'all' || a.lane === state.activeLane
    )
    return {
      all: inLane.length,
      pending: inLane.filter((a) => a.status === 'pending').length,
      admitted: inLane.filter((a) => a.status === 'admitted').length,
      flagged: inLane.filter((a) => a.status === 'flagged').length
    }
  }, [state.attendees, state.activeLane])

  const handleSelectAttendee = (attendeeId: string, passCode: string) => {
    setCodeDraft(passCode)
    update((prev) => ({ ...prev, selectedId: attendeeId }))
    setScanToast(
      isJa ? `パスコード ${passCode} を照合しました` : `Matched pass code ${passCode}`
    )
    window.setTimeout(() => setScanToast(null), 2600)
  }

  const handleCodeMatch = (code: string) => {
    setCodeDraft(code)
    if (code.length < 6) return
    const found = state.attendees.find((a) => a.passCode === code)
    if (found) {
      update((prev) => ({ ...prev, selectedId: found.id }))
      setScanToast(
        isJa
          ? `${found.nameJa} (${found.serialNumber}) を読み込みました`
          : `Loaded ${found.nameEn} (${found.serialNumber})`
      )
    } else {
      setScanToast(
        isJa ? `コード ${code} は予約リストに見つかりません` : `No pass matched code ${code}`
      )
    }
    window.setTimeout(() => setScanToast(null), 2600)
  }

  const openVerifyScreen = (attendeeId?: string) => {
    if (attendeeId) {
      update((prev) => ({
        ...prev,
        selectedId: attendeeId,
        checks: {
          idVerified: true,
          signatureChecked: true,
          wristbandPaired: false,
          lanyardIssued: true,
          wifiEnabled: true
        }
      }))
    }
    navigateLabFlow('flow-checkin-confirm-frlhi')
  }

  const renderStatus = (status: AttendeeStatus) => {
    if (status === 'admitted') {
      return (
        <StatusBadge status="success" variant="soft" size="sm">
          {isJa ? '入場済' : 'Admitted'}
        </StatusBadge>
      )
    }
    if (status === 'flagged') {
      return (
        <StatusBadge status="error" variant="soft" size="sm">
          {isJa ? '要確認' : 'Flagged'}
        </StatusBadge>
      )
    }
    return (
      <StatusBadge status="info" variant="soft" size="sm">
        {isJa ? '待機中' : 'Pending'}
      </StatusBadge>
    )
  }

  /* Entry Workbench Section (Optical QR vs 6-Digit Code Input) */
  const workbenchPane = (
    <div className="space-y-2.5 min-w-0 w-full">
      <Tabs
        value={state.scanMode}
        onValueChange={(v) =>
          update((prev) => ({ ...prev, scanMode: v === 'code' ? 'code' : 'camera' }))
        }
        variant="line"
      >
        <TabsList className="w-full flex-wrap justify-start border-b border-[#E6E8EC]">
          <TabsTrigger value="camera" className="text-[13px] font-medium">
            {isJa ? 'QR カメラ読取' : 'Optical QR Scan'}
          </TabsTrigger>
          <TabsTrigger value="code" className="text-[13px] font-medium">
            {isJa ? '6桁コード手入力' : 'Manual Pass Code'}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="camera" className="pt-2.5 space-y-2.5 min-w-0">
          {/* Optical Viewfinder Frame */}
          <div className="rounded-lg border border-[#E6E8EC] bg-[#161B26] p-2.5 text-white space-y-2 min-w-0 w-full">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <CameraIcon className="w-4 h-4 text-[#E1EAF8] shrink-0" />
                <span className="text-[12px] font-medium truncate">
                  {state.cameraSource === 'desk-cam-a'
                    ? isJa
                      ? '受付カメラ A · HD'
                      : 'Front Desk Cam A · HD'
                    : isJa
                      ? 'USB スキャナ接続中'
                      : 'USB Handheld Ready'}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  update((prev) => ({ ...prev, scannerActive: !prev.scannerActive }))
                }
                style={{ minHeight: 28 }}
                className="!h-7 !px-2.5 !text-[11px] !bg-white/10 !text-white !border-white/20 hover:!bg-white/20 rounded-md shrink-0"
              >
                {state.scannerActive
                  ? isJa
                    ? '一時停止'
                    : 'Pause'
                  : isJa
                    ? '再開'
                    : 'Resume'}
              </Button>
            </div>

            {/* Clean Architectural Scan Reticle */}
            <div
              className={`relative rounded-md border border-white/15 bg-[#0F131C] flex flex-col items-center justify-center w-full ${
                isMobile ? 'h-[144px]' : 'h-[184px]'
              }`}
            >
              <div className="w-28 h-24 relative flex items-center justify-center">
                <span className="absolute top-0 left-0 w-3.5 h-3.5 border-t-2 border-l-2 border-[#2772F0]" />
                <span className="absolute top-0 right-0 w-3.5 h-3.5 border-t-2 border-r-2 border-[#2772F0]" />
                <span className="absolute bottom-0 left-0 w-3.5 h-3.5 border-b-2 border-l-2 border-[#2772F0]" />
                <span className="absolute bottom-0 right-0 w-3.5 h-3.5 border-b-2 border-r-2 border-[#2772F0]" />

                {state.scannerActive ? (
                  <div className="relative bg-white p-1.5 rounded-[4px] shadow-xs flex items-center justify-center">
                    <svg
                      viewBox="0 0 21 21"
                      className="w-[68px] h-[68px] block"
                      shapeRendering="crispEdges"
                      aria-label={`QR Code ${selectedAttendee.passCode}`}
                    >
                      <rect width="21" height="21" fill="#FFFFFF" />
                      {qrCells.map((cell, idx) => (
                        <rect
                          key={idx}
                          x={cell.x}
                          y={cell.y}
                          width="1"
                          height="1"
                          fill="#232323"
                        />
                      ))}
                    </svg>
                    <div className="absolute inset-x-0.5 top-1/2 -translate-y-1/2 h-[2px] bg-[#22BC4D]/85 shadow-2xs pointer-events-none" />
                  </div>
                ) : (
                  <p className="text-[11px] text-[#777E90]">
                    {isJa ? 'カメラ待機中' : 'Scanner paused'}
                  </p>
                )}
              </div>
              <p className="text-[11px] text-[#E1EAF8]/80 font-mono mt-1.5">
                {state.scannerActive
                  ? isJa
                    ? `QR #${selectedAttendee.passCode} 読取中`
                    : `QR #${selectedAttendee.passCode}`
                  : isJa
                    ? 'スキャン停止中'
                    : 'Camera paused'}
              </p>
            </div>

            {/* Camera Source & Quick Pass Simulation Controls */}
            <div className="flex flex-col gap-2 pt-0.5 min-w-0">
              <div className={isMobile ? 'w-full min-w-0' : 'w-full flex items-center justify-between gap-2 min-w-0'}>
                <div className={isMobile ? 'w-full' : 'w-48 shrink-0'}>
                  <Select
                    size="sm"
                    value={state.cameraSource}
                    onChange={(v) =>
                      update((prev) => ({
                        ...prev,
                        cameraSource: v === 'handheld-usb' ? 'handheld-usb' : 'desk-cam-a'
                      }))
                    }
                    options={cameraOptions}
                    className="w-full"
                  />
                </div>

                <div className={`flex flex-wrap items-center gap-1.5 ${isMobile ? 'pt-1.5' : ''}`}>
                  {state.attendees.slice(0, 3).map((sample) => (
                    <Button
                      key={sample.id}
                      variant="outline"
                      size="sm"
                      onClick={() => handleSelectAttendee(sample.id, sample.passCode)}
                      className="!h-7 !px-2 !text-[11px] !bg-white/10 !text-white !border-white/20 hover:!bg-[#36499B] rounded-md shrink-0"
                    >
                      #{sample.passCode}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="code" className="pt-3 space-y-3 min-w-0">
          <div className="space-y-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <label className="block text-[12px] font-medium text-[#232323] truncate">
                {isJa ? '6桁パスコードを入力' : 'Enter 6-Digit Pass Code'}
              </label>
              <span className="text-[11px] font-mono text-[#36499B] shrink-0">
                #{selectedAttendee.passCode}
              </span>
            </div>
            <div className="w-full max-w-full min-w-0">
              <CodeInput
                variant="inline"
                length={6}
                size={isMobile ? 'sm' : 'md'}
                value={codeDraft}
                onChange={handleCodeMatch}
                onComplete={(code) => state.attendees.some((a) => a.passCode === code)}
                clearOnError={false}
                resendCountdown={false}
                message={null}
                className="!p-0 !border-0 !bg-transparent !shadow-none !max-w-full w-full"
                rowClassName="!justify-start !gap-1.5"
                cellClassName={
                  isMobile
                    ? '!w-10 !h-11 !rounded-md !text-[18px] !font-semibold'
                    : '!w-11 !h-12 !rounded-md !text-[20px] !font-semibold'
                }
              />
            </div>
            <p className="text-[11px] text-[#777E90] break-words">
              {isJa
                ? 'クイックテスト: 882410 (VIP) · 319204 (登壇者) · 550192 (一般)'
                : 'Quick fill: 882410 (VIP) · 319204 (Speaker) · 550192 (General)'}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-0.5 min-w-0">
              {state.attendees.slice(0, 4).map((sample) => (
                <Button
                  key={sample.id}
                  variant="outline"
                  size="sm"
                  onClick={() => handleCodeMatch(sample.passCode)}
                  style={{ minHeight: 28 }}
                  className="!h-7 !px-2.5 !text-[11px] rounded-md border-[#E6E8EC] text-[#232323]"
                >
                  {sample.passCode} · {sample.tier}
                </Button>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {scanToast && (
        <Alert status="info" variant="soft" size="sm">
          {scanToast}
        </Alert>
      )}
    </div>
  )

  /* Matched Attendee Snapshot Pane */
  const snapshotPane = (
    <div className="flex flex-col justify-between gap-3 h-full min-w-0 w-full">
      <div className="space-y-2.5 min-w-0">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#777E90] truncate">
            {isJa ? '照合済み来場者' : 'Active Lookup Match'}
          </span>
          <div className="shrink-0">{renderStatus(selectedAttendee.status)}</div>
        </div>

        <div className="flex items-center gap-2.5 min-w-0 pt-0.5">
          <Avatar className="h-10 w-10 shrink-0">
            <AvatarFallback className="bg-[#E1EAF8] text-[#36499B] text-[12px] font-medium">
              {selectedAttendee.initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-medium text-[#232323] truncate">
              {isJa ? selectedAttendee.nameJa : selectedAttendee.nameEn}
            </p>
            <p className="text-[12px] text-[#777E90] truncate">
              {selectedAttendee.org} · {isJa ? selectedAttendee.roleJa : selectedAttendee.roleEn}
            </p>
          </div>
        </div>

        {/* Hairline Spec Sheet (Single surface, zero Card-in-Card) */}
        <div className="border-t border-b border-[#E6E8EC] divide-y divide-[#E6E8EC] text-[12px] min-w-0">
          <div className="py-1.5 flex items-center justify-between gap-2 min-w-0">
            <span className="text-[#777E90] shrink-0">{isJa ? 'パス番号' : 'Pass Serial'}</span>
            <span className="font-mono font-medium text-[#232323] truncate">
              {selectedAttendee.serialNumber}
            </span>
          </div>
          <div className="py-1.5 flex items-center justify-between gap-2 min-w-0">
            <span className="text-[#777E90] shrink-0">{isJa ? 'パス種別' : 'Access Tier'}</span>
            <span className="inline-block px-2 py-0.5 rounded bg-[#E1EAF8] text-[#36499B] text-[11px] font-medium whitespace-nowrap">
              {isJa ? selectedAttendee.tierJa : selectedAttendee.tier}
            </span>
          </div>
          <div className="py-1.5 flex items-center justify-between gap-2 min-w-0">
            <span className="text-[#777E90] shrink-0">{isJa ? 'ゲート・座席' : 'Gate & Seat'}</span>
            <span className="font-medium text-[#232323] truncate">
              {selectedAttendee.gate} · {selectedAttendee.seat}
            </span>
          </div>
          <div className="py-1.5 flex items-center justify-between gap-2 min-w-0">
            <span className="text-[#777E90] shrink-0">{isJa ? 'ウォレット' : 'Wallet'}</span>
            <span className="font-mono text-[11px] text-[#777E90] truncate">
              {selectedAttendee.wallet}
            </span>
          </div>
        </div>
      </div>

      {/* Single Primary CTA */}
      <Button
        variant="default"
        onClick={() => openVerifyScreen()}
        rightIcon={<ArrowRightIcon className="w-4 h-4 text-white" />}
        style={{ minHeight: 40 }}
        className="w-full !h-10 !bg-[#36499B] hover:!bg-[#2E3E84] !text-white rounded-md text-[13px] font-medium"
      >
        {isJa ? '本人確認へ進む' : 'Inspect & Verify Pass'}
      </Button>
    </div>
  )

  return (
    <div ref={containerRef} className="w-full max-w-full min-w-0">
      <FrlhiGateShell
        activeFrame="flow-checkin-scan-frlhi"
        isMobile={isMobile}
        isTablet={isTablet}
      >
        <div className={isMobile ? 'space-y-2.5 min-w-0' : 'space-y-4 min-w-0'}>
          {/* Page Title Block inside Content (No sticky top bar!) */}
          <div
            className={`flex gap-2 min-w-0 ${
              isMobile ? 'flex-col' : 'items-end justify-between'
            }`}
          >
            <div className="min-w-0 flex-1">
              <h1
                className={`font-medium tracking-tight text-[#232323] break-words ${
                  isMobile ? 'text-[18px]' : 'text-[20px]'
                }`}
              >
                {isJa ? '入場パス スキャン・受付' : 'Gate Check-in & Pass Scanner'}
              </h1>
              <p className="text-[12px] text-[#777E90] mt-0.5 break-words">
                {isJa
                  ? 'QRスキャンまたは6桁コード入力で来場者を照合し、入場確認へ進みます。'
                  : 'Scan an attendee QR code or enter a 6-digit pass code to launch verification.'}
              </p>
            </div>

            {!isMobile && (
              <div className="flex items-center gap-2 shrink-0">
                <div className="w-44">
                  <Select
                    size="sm"
                    value={state.activeLane}
                    onChange={(v) =>
                      update((prev) => ({
                        ...prev,
                        activeLane: (v as GateLaneId) || 'all'
                      }))
                    }
                    options={laneOptions}
                  />
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<ResetIcon className="w-3.5 h-3.5" />}
                  onClick={() =>
                    update((prev) => ({
                      ...prev,
                      searchQuery: '',
                      statusFilter: 'all',
                      activeLane: 'all'
                    }))
                  }
                  className="!h-8 rounded-md text-[12px] border-[#E6E8EC]"
                >
                  {isJa ? 'リセット' : 'Reset'}
                </Button>
              </div>
            )}
          </div>

          {/* Primary Top Surface: Single Unified Sheet on Mobile (single gutter px-2.5) vs Split Desk Workbench on Desktop */}
          {isMobile ? (
            <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] w-full min-w-0">
              <div className="px-2.5 py-2.5 min-w-0">{snapshotPane}</div>
              <div className="px-2.5 py-2.5 min-w-0">{workbenchPane}</div>
            </div>
          ) : (
            <Card className="!bg-white !border !border-[#E6E8EC] !rounded-lg !p-4 shadow-xs">
              <div className="grid grid-cols-12 gap-5 items-stretch">
                <div className="col-span-7 min-w-0">{workbenchPane}</div>
                <div className="col-span-5 border-l border-[#E6E8EC] pl-5 min-w-0">
                  {snapshotPane}
                </div>
              </div>
            </Card>
          )}

          {/* Lower Section: Arrival Queue Ledger */}
          <div className="bg-white border border-[#E6E8EC] rounded-lg w-full min-w-0">
            {/* Search & Status Filter Toolbar */}
            <div
              className={`border-b border-[#E6E8EC] flex gap-2 min-w-0 ${
                isMobile ? 'flex-col px-2.5 py-2.5' : 'flex-row items-center justify-between px-4 py-3'
              }`}
            >
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                {(
                  [
                    { key: 'all', en: 'All', ja: 'すべて', count: counts.all },
                    { key: 'pending', en: 'Pending', ja: '待機中', count: counts.pending },
                    { key: 'admitted', en: 'Admitted', ja: '入場済', count: counts.admitted },
                    { key: 'flagged', en: 'Flagged', ja: '要確認', count: counts.flagged }
                  ] as const
                ).map((item) => {
                  const isAct = state.statusFilter === item.key
                  return (
                    <Button
                      key={item.key}
                      variant="text"
                      size="sm"
                      onClick={() =>
                        update((prev) => ({ ...prev, statusFilter: item.key }))
                      }
                      style={{ minHeight: 28 }}
                      className={`!h-7 !px-2 !text-[12px] rounded-md !border shrink-0 ${
                        isAct
                          ? '!bg-[#E1EAF8] !text-[#36499B] !border-[#36499B]/30 !font-medium'
                          : '!bg-white !text-[#777E90] !border-[#E6E8EC] hover:!text-[#232323]'
                      }`}
                    >
                      {isJa ? item.ja : item.en} ({item.count})
                    </Button>
                  )
                })}
              </div>

              <div className={isMobile ? 'w-full min-w-0' : 'w-64 shrink-0'}>
                <SearchInput
                  value={state.searchQuery}
                  onChange={(e) =>
                    update((prev) => ({ ...prev, searchQuery: e.target.value }))
                  }
                  onSearch={(val) =>
                    update((prev) => ({ ...prev, searchQuery: val }))
                  }
                  placeholder={isJa ? '氏名・コード検索...' : 'Search guest or serial...'}
                  containerClassName="w-full min-w-0"
                  clearable
                />
              </div>
            </div>

            {/* Responsive Queue Rendering: Vertical Unified Sheet on Mobile, @scalably/ui Table on Tablet/Desktop */}
            {filteredAttendees.length === 0 ? (
              <div className="p-5 text-center text-[12px] text-[#777E90]">
                {isJa
                  ? '条件に一致する来場者が見つかりません。'
                  : 'No attendees match your active lane or search query.'}
              </div>
            ) : isMobile ? (
              <div className="divide-y divide-[#E6E8EC] min-w-0">
                {filteredAttendees.map((row) => {
                  const isSel = row.id === selectedAttendee.id
                  return (
                    <div
                      key={row.id}
                      className={`px-2.5 py-2.5 flex flex-col gap-1.5 min-w-0 ${
                        isSel ? 'bg-[#F8FAFF]' : 'bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 min-w-0">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <Avatar className="h-7 w-7 shrink-0">
                            <AvatarFallback className="bg-[#E1EAF8] text-[#36499B] text-[10px] font-medium">
                              {row.initials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-medium text-[#232323] truncate">
                              {isJa ? row.nameJa : row.nameEn}
                            </p>
                            <p className="text-[11px] text-[#777E90] truncate">
                              {row.org}
                            </p>
                          </div>
                        </div>
                        <div className="shrink-0">{renderStatus(row.status)}</div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-0.5 min-w-0">
                        <div className="text-[11px] text-[#777E90] truncate flex-1 min-w-0">
                          <span className="font-mono text-[#232323]">{row.passCode}</span>
                          {' · '}
                          <span>{isJa ? row.tierJa : row.tier}</span>
                          {' · '}
                          <span>{row.gate}</span>
                        </div>
                        <Button
                          variant={isSel ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => openVerifyScreen(row.id)}
                          style={{ minHeight: 28 }}
                          className={`!h-7 !px-2.5 !text-[11px] rounded-md shrink-0 ${
                            isSel
                              ? '!bg-[#36499B] !text-white'
                              : '!border-[#E6E8EC] !text-[#232323]'
                          }`}
                        >
                          {isJa ? '確認' : 'Verify'}
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <Table className="w-full">
                <TableHeader>
                  <TableRow className="bg-[#F8FAFF]">
                    <TableHead className="text-[11px] font-medium text-[#777E90]">
                      {isJa ? '来場者' : 'Attendee'}
                    </TableHead>
                    <TableHead className="text-[11px] font-medium text-[#777E90]">
                      {isJa ? 'パスコード' : 'Pass Serial'}
                    </TableHead>
                    {!isTablet && (
                      <TableHead className="text-[11px] font-medium text-[#777E90]">
                        {isJa ? '種別' : 'Tier'}
                      </TableHead>
                    )}
                    <TableHead className="text-[11px] font-medium text-[#777E90]">
                      {isJa ? 'ゲート / 席' : 'Gate / Seat'}
                    </TableHead>
                    <TableHead className="text-[11px] font-medium text-[#777E90]">
                      {isJa ? '状態' : 'Status'}
                    </TableHead>
                    <TableHead className="text-right text-[11px] font-medium text-[#777E90]">
                      {isJa ? '操作' : 'Action'}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAttendees.map((row) => {
                    const isSel = row.id === selectedAttendee.id
                    return (
                      <TableRow
                        key={row.id}
                        className={isSel ? 'bg-[#F2F6FC]/70' : 'hover:bg-[#F8FAFF]'}
                      >
                        <TableCell>
                          <div className="flex items-center gap-2 min-w-0">
                            <Avatar className="h-7 w-7 shrink-0">
                              <AvatarFallback className="bg-[#E1EAF8] text-[#36499B] text-[10px] font-medium">
                                {row.initials}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="text-[13px] font-medium text-[#232323] truncate">
                                {isJa ? row.nameJa : row.nameEn}
                              </p>
                              <p className="text-[11px] text-[#777E90] truncate">
                                {row.org}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-[12px] text-[#232323]">
                          {row.serialNumber}
                        </TableCell>
                        {!isTablet && (
                          <TableCell>
                            <span className="inline-block px-2 py-0.5 rounded bg-[#E1EAF8] text-[#36499B] text-[11px] font-medium whitespace-nowrap">
                              {isJa ? row.tierJa : row.tier}
                            </span>
                          </TableCell>
                        )}
                        <TableCell className="text-[12px] text-[#232323]">
                          {row.gate} · <span className="text-[#777E90]">{row.seat}</span>
                        </TableCell>
                        <TableCell>{renderStatus(row.status)}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant={isSel ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => openVerifyScreen(row.id)}
                            className={`!h-7 !px-3 !text-[12px] rounded-md ${
                              isSel
                                ? '!bg-[#36499B] !text-white'
                                : '!border-[#E6E8EC] !text-[#232323]'
                            }`}
                          >
                            {isJa ? '確認する' : 'Verify'}
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      </FrlhiGateShell>
    </div>
  )
}
