import React, { useEffect, useState } from 'react'
import {
  ArrowLeftIcon,
  Badge,
  Button,
  DashboardIcon,
  DigitalCardIcon,
  RotateRightIcon,
  SearchIcon,
  UsersIcon
} from '@scalably/ui'
import { useLabLocale } from './labLocale'
import { navigateLabFlow } from './labFlowNav'

export type Xw1xcFrameId =
  | 'flow-checkin-scan-xw1xc'
  | 'flow-checkin-confirm-xw1xc'
  | 'flow-checkin-done-xw1xc'

export interface Xw1xcGuest {
  passId: string
  serialCode: string
  nameEn: string
  nameJa: string
  initials: string
  email: string
  company: string
  roleEn: string
  roleJa: string
  tierEn: string
  tierJa: string
  pavilionGate: string
  boothSeat: string
  zoneEn: string
  zoneJa: string
  status: 'waiting' | 'admitted'
  admittedAt: string | null
  wifiSsid: string
  wifiCode: string
  counterRemark: string
  receiptPrinted: boolean
}

export interface Xw1xcStoreState {
  selectedPassId: string
  filterText: string
  gateFilter: 'all' | 'S-01' | 'S-03'
  opticalReaderOn: boolean
  checks: {
    idMatched: boolean
    nfcKitIssued: boolean
    loungeGuided: boolean
  }
  guests: Xw1xcGuest[]
}

const STORAGE_KEY = 'lab-checkin-xw1xc-v1'
const SYNC_EVENT = 'xw1xc-checkin-sync'

export const INITIAL_XW1XC_GUESTS: Xw1xcGuest[] = [
  {
    passId: 'OSC-2041',
    serialCode: '2041-9012-PLT',
    nameEn: 'Aoi Nakamura',
    nameJa: '中村 葵',
    initials: 'AN',
    email: 'aoi@osakavc.jp',
    company: 'Osaka Ventures',
    roleEn: 'Managing Partner',
    roleJa: 'マネージングパートナー',
    tierEn: 'Platinum VIP',
    tierJa: 'プラチナ VIP',
    pavilionGate: 'Gate S-01',
    boothSeat: 'VIP-08',
    zoneEn: 'South Pavilion & VIP Lounge',
    zoneJa: '南パビリオン・VIPラウンジ',
    status: 'waiting',
    admittedAt: null,
    wifiSsid: 'SCO-VIP-6G',
    wifiCode: 'NKM2041',
    counterRemark: '',
    receiptPrinted: false
  },
  {
    passId: 'OSC-4189',
    serialCode: '4189-3340-SPK',
    nameEn: 'Ren Kobayashi',
    nameJa: '小林 蓮',
    initials: 'RK',
    email: 'ren.k@kansaiai.jp',
    company: 'Kansai AI Lab',
    roleEn: 'Principal Architect',
    roleJa: 'プリンシパルアーキテクト',
    tierEn: 'Keynote Speaker',
    tierJa: '基調講演スピーカー',
    pavilionGate: 'Gate S-03',
    boothSeat: 'SPK-02',
    zoneEn: 'Keynote Hall & Green Room',
    zoneJa: '基調講演ホール・控室',
    status: 'waiting',
    admittedAt: null,
    wifiSsid: 'SCO-SPK-5G',
    wifiCode: 'KBY4189',
    counterRemark: 'Stage briefing 10:30',
    receiptPrinted: false
  },
  {
    passId: 'OSC-6512',
    serialCode: '6512-7741-WKS',
    nameEn: 'Sora Fujimoto',
    nameJa: '藤本 空',
    initials: 'SF',
    email: 'sora@designbase.jp',
    company: 'DesignBase JP',
    roleEn: 'UX Researcher',
    roleJa: 'UXリサーチャー',
    tierEn: 'Workshop Pass',
    tierJa: 'ワークショップパス',
    pavilionGate: 'Gate S-01',
    boothSeat: 'WKS-14',
    zoneEn: 'Design Lab & Expo South',
    zoneJa: 'デザインラボ・南展示場',
    status: 'waiting',
    admittedAt: null,
    wifiSsid: 'SCO-GUEST',
    wifiCode: 'FJM6512',
    counterRemark: '',
    receiptPrinted: false
  },
  {
    passId: 'OSC-7730',
    serialCode: '7730-5508-MED',
    nameEn: 'Daiki Shimizu',
    nameJa: '清水 大樹',
    initials: 'DS',
    email: 'daiki@techpress.asia',
    company: 'TechPress Asia',
    roleEn: 'Chief Correspondent',
    roleJa: '特派員チーフ',
    tierEn: 'Media Partner',
    tierJa: 'メディアパス',
    pavilionGate: 'Gate S-03',
    boothSeat: 'MED-05',
    zoneEn: 'Press Desk & Main Stage',
    zoneJa: 'プレス受付・メイン会場',
    status: 'admitted',
    admittedAt: '09:24 JST',
    wifiSsid: 'SCO-PRESS',
    wifiCode: 'SMZ7730',
    counterRemark: 'Press kit verified',
    receiptPrinted: true
  }
]

export function createInitialXw1xcState(): Xw1xcStoreState {
  return {
    selectedPassId: 'OSC-2041',
    filterText: '',
    gateFilter: 'all',
    opticalReaderOn: false,
    checks: {
      idMatched: true,
      nfcKitIssued: true,
      loungeGuided: false
    },
    guests: INITIAL_XW1XC_GUESTS.map((g) => ({ ...g }))
  }
}

export function loadXw1xcState(): Xw1xcStoreState {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialXw1xcState()
    const parsed = JSON.parse(raw) as Partial<Xw1xcStoreState>
    if (!parsed || !Array.isArray(parsed.guests) || parsed.guests.length === 0) {
      return createInitialXw1xcState()
    }
    const base = createInitialXw1xcState()
    return {
      selectedPassId: parsed.selectedPassId || base.selectedPassId,
      filterText: typeof parsed.filterText === 'string' ? parsed.filterText : '',
      gateFilter:
        parsed.gateFilter === 'S-01' || parsed.gateFilter === 'S-03' ? parsed.gateFilter : 'all',
      opticalReaderOn: Boolean(parsed.opticalReaderOn),
      checks: {
        idMatched: parsed.checks?.idMatched ?? true,
        nfcKitIssued: parsed.checks?.nfcKitIssued ?? true,
        loungeGuided: parsed.checks?.loungeGuided ?? false
      },
      guests: parsed.guests
    }
  } catch {
    return createInitialXw1xcState()
  }
}

export function saveXw1xcState(next: Xw1xcStoreState): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    window.dispatchEvent(new CustomEvent(SYNC_EVENT))
  } catch {
    // Ignore storage failures in restricted contexts
  }
}

export function useXw1xcCheckinStore() {
  const [state, setState] = useState<Xw1xcStoreState>(() => loadXw1xcState())

  useEffect(() => {
    const onSync = () => setState(loadXw1xcState())
    window.addEventListener(SYNC_EVENT, onSync)
    window.addEventListener('storage', onSync)
    return () => {
      window.removeEventListener(SYNC_EVENT, onSync)
      window.removeEventListener('storage', onSync)
    }
  }, [])

  const updateState = (updater: (prev: Xw1xcStoreState) => Xw1xcStoreState) => {
    setState((prev) => {
      const next = updater(prev)
      saveXw1xcState(next)
      return next
    })
  }

  const resetStore = () => {
    const fresh = createInitialXw1xcState()
    saveXw1xcState(fresh)
    setState(fresh)
  }

  const activeGuest =
    state.guests.find((g) => g.passId === state.selectedPassId) ?? state.guests[0]

  return { state, activeGuest, updateState, resetStore }
}

interface Xw1xcReceptionShellProps {
  currentFrame: Xw1xcFrameId
  isMobile: boolean
  isTablet: boolean
  titleEn: string
  titleJa: string
  subtitleEn: string
  subtitleJa: string
  backFrameId?: Xw1xcFrameId
  children: React.ReactNode
}

export function Xw1xcReceptionShell({
  currentFrame,
  isMobile,
  isTablet,
  titleEn,
  titleJa,
  subtitleEn,
  subtitleJa,
  backFrameId,
  children
}: Xw1xcReceptionShellProps) {
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, activeGuest, updateState, resetStore } = useXw1xcCheckinStore()

  const admittedCount = state.guests.filter((g) => g.status === 'admitted').length
  const waitingCount = state.guests.length - admittedCount

  const deskViews: Array<{
    id: Xw1xcFrameId
    labelEn: string
    labelJa: string
    Icon: React.ComponentType<{ className?: string }>
  }> = [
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

  const gateOptions: Array<{ id: 'all' | 'S-01' | 'S-03'; labelEn: string; labelJa: string }> = [
    { id: 'all', labelEn: 'All South Gates', labelJa: '全南ゲート' },
    { id: 'S-01', labelEn: 'VIP Gate S-01', labelJa: 'VIP S-01' },
    { id: 'S-03', labelEn: 'Speaker S-03', labelJa: '登壇者 S-03' }
  ]

  if (isMobile) {
    return (
      <main className="w-full min-w-0 px-2 py-2 flex flex-col gap-2">
        {backFrameId ? (
          <div className="flex items-center justify-between gap-2 min-w-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateLabFlow(backFrameId, { focus: true })}
              className="!px-1.5 !py-1.5 !h-auto !min-h-[44px] !min-w-[72px] !border-0 !bg-transparent !shadow-none hover:!bg-transparent text-[#232323] hover:text-[#36499B] font-medium text-[13px] inline-flex items-center justify-start gap-1"
            >
              <ArrowLeftIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{isJa ? '戻る' : 'Back'}</span>
            </Button>
            <span className="text-[11px] text-[#777E90] truncate">
              {activeGuest.pavilionGate} · {activeGuest.passId}
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 min-w-0">
            <span className="text-[11px] font-medium text-[#36499B] truncate">
              {isJa ? '大阪コネクト 2026 · 南ゲート' : 'Scalably Connect Osaka · South'}
            </span>
            <Badge className="!rounded !bg-[#E1EAF8] !text-[#2772F0] !border-0 text-[11px] font-medium shrink-0">
              {admittedCount}/{state.guests.length} {isJa ? '入場' : 'In'}
            </Badge>
          </div>
        )}

        <div className="min-w-0">
          <h1 className="text-[18px] font-medium text-[#232323] leading-snug break-words">
            {isJa ? titleJa : titleEn}
          </h1>
          <p className="text-[12px] text-[#777E90] mt-0.5 leading-snug break-words">
            {isJa ? subtitleJa : subtitleEn}
          </p>
        </div>

        {children}
      </main>
    )
  }

  return (
    <div className="flex min-h-screen w-full bg-[#F8FAFF]">
      <aside
        className={`${
          isTablet ? 'w-[220px]' : 'w-[264px]'
        } shrink-0 bg-white border-r border-[#E6E8EC] flex flex-col justify-between p-4`}
      >
        <div className="flex flex-col gap-5 min-w-0">
          <div className="flex items-start gap-2.5 pb-3 border-b border-[#E6E8EC] min-w-0">
            <div className="w-8 h-8 rounded-md bg-[#36499B] text-white flex items-center justify-center shrink-0">
              <DashboardIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-medium text-[#232323] leading-tight truncate">
                {isJa ? '南ゲート受付デスク' : 'Pavilion Reception'}
              </div>
              <div className="text-[11px] text-[#777E90] mt-0.5 truncate">
                {isJa ? 'Scalably 大阪 2026' : 'Scalably Osaka 2026'}
              </div>
            </div>
          </div>

          <nav className="flex flex-col gap-1 min-w-0" aria-label="Reception views">
            <div className="text-[11px] font-medium text-[#777E90] px-2 mb-1">
              {isJa ? '受付画面' : 'RECEPTION DESK'}
            </div>
            {deskViews.map((item) => {
              const active = item.id === currentFrame
              const Icon = item.Icon
              return (
                <Button
                  key={item.id}
                  variant="outline"
                  size="sm"
                  onClick={() => navigateLabFlow(item.id, { focus: true })}
                  className={`!w-full !justify-start !px-2.5 !py-2 !h-auto !min-h-[36px] !rounded-md !border-0 !shadow-none text-[13px] font-medium gap-2 ${
                    active
                      ? '!bg-[#E1EAF8] !text-[#36499B] hover:!bg-[#E1EAF8]'
                      : '!bg-transparent !text-[#232323] hover:!bg-[#F8FAFF]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{isJa ? item.labelJa : item.labelEn}</span>
                </Button>
              )
            })}
          </nav>

          <div className="flex flex-col gap-1.5 min-w-0">
            <div className="text-[11px] font-medium text-[#777E90] px-1">
              {isJa ? 'レーン切替' : 'GATE FILTER'}
            </div>
            <div className="flex flex-col gap-1">
              {gateOptions.map((g) => {
                const selected = state.gateFilter === g.id
                return (
                  <Button
                    key={g.id}
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        gateFilter: g.id
                      }))
                    }
                    className={`!w-full !justify-between !px-2.5 !min-h-[32px] !rounded-md text-[12px] font-medium ${
                      selected
                        ? '!border-[#2772F0] !bg-[#F8FAFF] !text-[#2772F0]'
                        : '!border-[#E6E8EC] !bg-white !text-[#777E90] hover:!text-[#232323]'
                    }`}
                  >
                    <span className="truncate">{isJa ? g.labelJa : g.labelEn}</span>
                    <span className="text-[11px] shrink-0">
                      {g.id === 'all'
                        ? waitingCount
                        : state.guests.filter(
                            (guest) =>
                              guest.pavilionGate.includes(g.id) && guest.status === 'waiting'
                          ).length}
                    </span>
                  </Button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E6E8EC] flex flex-col gap-2">
          <div className="flex items-center justify-between text-[11px] text-[#777E90]">
            <span>{isJa ? '現在選択' : 'Active'}</span>
            <span className="font-medium text-[#232323]">{activeGuest.passId}</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={resetStore}
            className="!w-full !justify-center !rounded-md !border-[#E6E8EC] !bg-white hover:!bg-[#F8FAFF] !text-[#232323] !min-h-[34px] text-[12px] font-medium gap-1.5"
          >
            <RotateRightIcon className="w-3.5 h-3.5 shrink-0" />
            <span>{isJa ? 'デモを初期化' : 'Reset Session'}</span>
          </Button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 px-6 py-5 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4 min-w-0">
          <div className="min-w-0 flex flex-col gap-1">
            {backFrameId ? (
              <div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigateLabFlow(backFrameId, { focus: true })}
                  className="!px-0 !py-0.5 !h-auto !min-h-[34px] !border-0 !bg-transparent !shadow-none hover:!bg-transparent text-[#232323] hover:text-[#36499B] font-medium text-[13px] inline-flex items-center gap-1.5"
                >
                  <ArrowLeftIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{isJa ? '戻る' : 'Back'}</span>
                </Button>
              </div>
            ) : null}
            <h1 className="text-[20px] font-medium text-[#232323] leading-snug">
              {isJa ? titleJa : titleEn}
            </h1>
            <p className="text-[13px] text-[#777E90] leading-snug">
              {isJa ? subtitleJa : subtitleEn}
            </p>
          </div>

          <Badge className="!rounded !bg-[#E1EAF8] !text-[#2772F0] !border-0 text-[12px] font-medium shrink-0 mt-0.5">
            {activeGuest.pavilionGate} · {activeGuest.passId}
          </Badge>
        </div>

        <div className="min-w-0 w-full">{children}</div>
      </main>
    </div>
  )
}
