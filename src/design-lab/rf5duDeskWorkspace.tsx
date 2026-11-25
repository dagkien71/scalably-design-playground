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

export type Rf5duFrameId =
  | 'flow-checkin-scan-rf5du'
  | 'flow-checkin-confirm-rf5du'
  | 'flow-checkin-done-rf5du'

export interface Rf5duGuestRecord {
  passId: string
  barcode: string
  nameEn: string
  nameJa: string
  initials: string
  email: string
  company: string
  roleEn: string
  roleJa: string
  tier: 'VIP All-Access' | 'Speaker' | 'General' | 'Press'
  tierJa: string
  gate: string
  seat: string
  zoneEn: string
  zoneJa: string
  status: 'pending' | 'checked_in'
  checkedInAt: string | null
  wifiSsid: string
  wifiPin: string
  deskNote: string
  badgePrinted: boolean
}

export interface Rf5duChecklistState {
  photoId: boolean
  lanyardKit: boolean
  vipAccess: boolean
}

export interface Rf5duDeskState {
  selectedPassId: string
  searchQuery: string
  cameraActive: boolean
  checklist: Rf5duChecklistState
  guests: Rf5duGuestRecord[]
}

const STORAGE_KEY = 'lab-checkin-rf5du-state-v1'
const SYNC_EVENT = 'rf5du-desk-state-sync'

export const INITIAL_RF5DU_GUESTS: Rf5duGuestRecord[] = [
  {
    passId: 'PASS-8492',
    barcode: '8492-1048-VIP',
    nameEn: 'Yuki Takahashi',
    nameJa: '高橋 ユキ',
    initials: 'YT',
    email: 'y.takahashi@scalably.co',
    company: 'Scalably Inc.',
    roleEn: 'Design Director',
    roleJa: 'デザインディレクター',
    tier: 'VIP All-Access',
    tierJa: 'VIP フルアクセス',
    gate: 'Gate A2',
    seat: 'VIP-12',
    zoneEn: 'Main Stage & VIP Lounge',
    zoneJa: 'メインステージ・VIPラウンジ',
    status: 'pending',
    checkedInAt: null,
    wifiSsid: 'STS-VIP-5G',
    wifiPin: 'TKY8492',
    deskNote: '',
    badgePrinted: false
  },
  {
    passId: 'PASS-3104',
    barcode: '3104-8821-SPK',
    nameEn: 'Kenji Sato',
    nameJa: '佐藤 健二',
    initials: 'KS',
    email: 'k.sato@nexuslab.jp',
    company: 'NexusLab',
    roleEn: 'Staff Engineer',
    roleJa: 'スタッフエンジニア',
    tier: 'Speaker',
    tierJa: '登壇者パス',
    gate: 'Gate B1',
    seat: 'SPK-04',
    zoneEn: 'Speaker Green Room',
    zoneJa: 'スピーカー控室・Hall B',
    status: 'pending',
    checkedInAt: null,
    wifiSsid: 'STS-SPK-5G',
    wifiPin: 'SPK3104',
    deskNote: 'Mic check at 10:15',
    badgePrinted: false
  },
  {
    passId: 'PASS-5721',
    barcode: '5721-3390-GEN',
    nameEn: 'Mei Watanabe',
    nameJa: '渡辺 メイ',
    initials: 'MW',
    email: 'mei@cloudworks.jp',
    company: 'CloudWorks',
    roleEn: 'Product Lead',
    roleJa: 'プロダクトリード',
    tier: 'General',
    tierJa: '一般参加パス',
    gate: 'Gate C4',
    seat: 'GA-108',
    zoneEn: 'Expo Floor & Hall C',
    zoneJa: '展示エリア・Hall C',
    status: 'pending',
    checkedInAt: null,
    wifiSsid: 'STS-GUEST',
    wifiPin: 'CW5721',
    deskNote: '',
    badgePrinted: false
  },
  {
    passId: 'PASS-1938',
    barcode: '1938-7712-PRS',
    nameEn: 'Haruto Tanaka',
    nameJa: '田中 陽翔',
    initials: 'HT',
    email: 'h.tanaka@kuroda.io',
    company: 'Kuroda Media',
    roleEn: 'Senior Editor',
    roleJa: 'シニアエディター',
    tier: 'Press',
    tierJa: 'プレスパス',
    gate: 'Gate B2',
    seat: 'PRS-09',
    zoneEn: 'Press Box & Stage',
    zoneJa: 'プレス席・メインホール',
    status: 'checked_in',
    checkedInAt: '09:18 JST',
    wifiSsid: 'STS-PRESS',
    wifiPin: 'PRS1938',
    deskNote: 'Camera rig cleared',
    badgePrinted: true
  }
]

export function buildBadgeSampleImages(guest: Rf5duGuestRecord) {
  const makeSvgUri = (width: number, height: number, scaleLabel: string) => {
    const cx = Math.round(width / 2)
    const headY = Math.round(height * 0.36)
    const headR = Math.round(Math.min(width, height) * 0.14)
    const bodyY = Math.round(height * 0.69)
    const rx = Math.round(Math.min(width, height) * 0.25)
    const ry = Math.round(Math.min(width, height) * 0.2)
    const pad = Math.round(Math.min(width, height) * 0.05)
    const fsTitle = Math.round(height * 0.052)
    const fsSub = Math.round(height * 0.036)
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
      `<rect width="${width}" height="${height}" fill="#F2F6FC"/>` +
      `<rect x="${pad}" y="${pad}" width="${width - pad * 2}" height="${height - pad * 2}" rx="12" fill="#FFFFFF" stroke="#E6E8EC" stroke-width="2"/>` +
      `<circle cx="${cx}" cy="${headY}" r="${headR}" fill="#36499B"/>` +
      `<ellipse cx="${cx}" cy="${bodyY}" rx="${rx}" ry="${ry}" fill="#2772F0"/>` +
      `<text x="${cx}" y="${headY + Math.round(fsTitle * 0.35)}" text-anchor="middle" font-family="Poppins,sans-serif" font-size="${fsTitle}" font-weight="500" fill="#FFFFFF">${guest.initials}</text>` +
      `<text x="${cx}" y="${height - pad - Math.round(fsSub * 1.4)}" text-anchor="middle" font-family="Poppins,sans-serif" font-size="${fsSub}" fill="#777E90">${guest.passId} · ${scaleLabel}</text>` +
      `</svg>`
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  }

  return {
    smallSrc: makeSvgUri(480, 320, '480px Cam'),
    largeSrc: makeSvgUri(1280, 854, '1280px Studio')
  }
}

export function createInitialRf5duState(): Rf5duDeskState {
  return {
    selectedPassId: 'PASS-8492',
    searchQuery: '',
    cameraActive: false,
    checklist: {
      photoId: true,
      lanyardKit: true,
      vipAccess: false
    },
    guests: INITIAL_RF5DU_GUESTS.map((guest) => ({ ...guest }))
  }
}

export function loadRf5duDeskState(): Rf5duDeskState {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialRf5duState()
    const parsed = JSON.parse(raw) as Partial<Rf5duDeskState>
    if (!parsed || !Array.isArray(parsed.guests) || parsed.guests.length === 0) {
      return createInitialRf5duState()
    }
    const base = createInitialRf5duState()
    return {
      selectedPassId: parsed.selectedPassId || base.selectedPassId,
      searchQuery: typeof parsed.searchQuery === 'string' ? parsed.searchQuery : '',
      cameraActive: Boolean(parsed.cameraActive),
      checklist: {
        photoId: parsed.checklist?.photoId ?? true,
        lanyardKit: parsed.checklist?.lanyardKit ?? true,
        vipAccess: parsed.checklist?.vipAccess ?? false
      },
      guests: parsed.guests
    }
  } catch {
    return createInitialRf5duState()
  }
}

export function saveRf5duDeskState(next: Rf5duDeskState): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    window.dispatchEvent(new CustomEvent(SYNC_EVENT))
  } catch {
    // Ignore storage quota errors in sandboxed iframes
  }
}

export function useRf5duDeskState() {
  const [state, setState] = useState<Rf5duDeskState>(() => loadRf5duDeskState())

  useEffect(() => {
    const handleSync = () => {
      setState(loadRf5duDeskState())
    }
    window.addEventListener(SYNC_EVENT, handleSync)
    window.addEventListener('storage', handleSync)
    return () => {
      window.removeEventListener(SYNC_EVENT, handleSync)
      window.removeEventListener('storage', handleSync)
    }
  }, [])

  const updateState = (updater: (prev: Rf5duDeskState) => Rf5duDeskState) => {
    setState((prev) => {
      const next = updater(prev)
      saveRf5duDeskState(next)
      return next
    })
  }

  const resetDemo = () => {
    const fresh = createInitialRf5duState()
    saveRf5duDeskState(fresh)
    setState(fresh)
  }

  const activeGuest =
    state.guests.find((g) => g.passId === state.selectedPassId) ?? state.guests[0]

  return { state, activeGuest, updateState, resetDemo }
}

interface Rf5duDeskShellProps {
  currentFrame: Rf5duFrameId
  isMobile: boolean
  isTablet: boolean
  titleEn: string
  titleJa: string
  subtitleEn: string
  subtitleJa: string
  backFrameId?: Rf5duFrameId
  children: React.ReactNode
}

export function Rf5duDeskShell({
  currentFrame,
  isMobile,
  isTablet,
  titleEn,
  titleJa,
  subtitleEn,
  subtitleJa,
  backFrameId,
  children
}: Rf5duDeskShellProps) {
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, activeGuest, resetDemo } = useRf5duDeskState()

  const checkedInCount = state.guests.filter((g) => g.status === 'checked_in').length
  const pendingCount = state.guests.length - checkedInCount

  const navItems: Array<{
    id: Rf5duFrameId
    labelEn: string
    labelJa: string
    Icon: React.ComponentType<{ className?: string }>
  }> = [
    {
      id: 'flow-checkin-scan-rf5du',
      labelEn: 'Gate Lookup & Queue',
      labelJa: '受付検索・待機リスト',
      Icon: SearchIcon
    },
    {
      id: 'flow-checkin-confirm-rf5du',
      labelEn: 'Pass Verification',
      labelJa: 'パス・本人確認',
      Icon: UsersIcon
    },
    {
      id: 'flow-checkin-done-rf5du',
      labelEn: 'Issued Gate Pass',
      labelJa: '発行済みゲートパス',
      Icon: DigitalCardIcon
    }
  ]

  return (
    <div className="w-full min-h-screen bg-[#F8FAFF] text-[#232323] font-['Poppins','Noto_Sans_JP',sans-serif]">
        {isMobile ? (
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
                  East Hall · {activeGuest.passId}
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 min-w-0">
                <span className="text-[11px] font-medium text-[#36499B] truncate">
                  {isJa ? '東京テックサミット 2026 · 受付B' : 'Tokyo Tech Summit · Desk B'}
                </span>
                <Badge className="!rounded !bg-[#E1EAF8] !text-[#36499B] !border-0 text-[11px] font-medium shrink-0">
                  {checkedInCount}/{state.guests.length} {isJa ? '受付済' : 'In'}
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
        ) : (
          <div className="flex min-h-screen w-full bg-[#F8FAFF]">
            <aside
              className={`${
                isTablet ? 'w-[216px]' : 'w-[256px]'
              } shrink-0 bg-white border-r border-[#E6E8EC] flex flex-col justify-between p-4`}
            >
              <div className="flex flex-col gap-5 min-w-0">
                <div className="flex items-start gap-2.5 pb-3 border-b border-[#E6E8EC] min-w-0">
                  <div className="w-8 h-8 rounded-md bg-[#E1EAF8] text-[#36499B] flex items-center justify-center shrink-0">
                    <DashboardIcon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-[#232323] leading-tight truncate">
                      {isJa ? '受付デスクコンソール' : 'Check-in Console'}
                    </div>
                    <div className="text-[11px] text-[#777E90] mt-0.5 truncate">
                      {isJa ? '東京テックサミット · 東ホール' : 'Tokyo Summit · East Hall'}
                    </div>
                  </div>
                </div>

                <nav className="flex flex-col gap-1 min-w-0" aria-label="Desk Views">
                  <div className="text-[11px] font-medium text-[#777E90] px-2 mb-1">
                    {isJa ? '運用ビュー' : 'DESK WORKBENCH'}
                  </div>
                  {navItems.map((item) => {
                    const active = item.id === currentFrame
                    const IconComponent = item.Icon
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
                        <IconComponent className="w-4 h-4 shrink-0" />
                        <span className="truncate">{isJa ? item.labelJa : item.labelEn}</span>
                      </Button>
                    )
                  })}
                </nav>

                <div className="rounded-lg border border-[#E6E8EC] bg-[#F8FAFF] divide-y divide-[#E6E8EC]">
                  <div className="px-3 py-2 flex items-center justify-between text-[12px]">
                    <span className="text-[#777E90]">{isJa ? '受付済み' : 'Checked In'}</span>
                    <span className="font-medium text-[#22BC4D]">{checkedInCount}</span>
                  </div>
                  <div className="px-3 py-2 flex items-center justify-between text-[12px]">
                    <span className="text-[#777E90]">{isJa ? '待機中' : 'Waiting'}</span>
                    <span className="font-medium text-[#2772F0]">{pendingCount}</span>
                  </div>
                  <div className="px-3 py-2 flex items-center justify-between text-[12px] min-w-0 gap-2">
                    <span className="text-[#777E90] shrink-0">
                      {isJa ? '選択パス' : 'Active'}
                    </span>
                    <span className="font-medium text-[#232323] truncate">{activeGuest.passId}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E6E8EC] flex flex-col gap-2">
                <div className="text-[11px] text-[#777E90]">
                  {isJa ? '担当: 受付カウンター B-04' : 'Operator: Counter B-04'}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetDemo}
                  className="!w-full !justify-center !rounded-md !border-[#E6E8EC] !bg-white hover:!bg-[#F8FAFF] !text-[#232323] !min-h-[34px] text-[12px] font-medium gap-1.5"
                >
                  <RotateRightIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{isJa ? 'デモ状態をリセット' : 'Reset Desk Demo'}</span>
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
                        className="!px-0 !py-0.5 !h-auto !min-h-[32px] !border-0 !bg-transparent !shadow-none hover:!bg-transparent text-[#232323] hover:text-[#36499B] font-medium text-[13px] inline-flex items-center gap-1.5"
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

                <div className="flex items-center gap-2 shrink-0 pt-0.5">
                  <Badge className="!rounded !bg-[#E1EAF8] !text-[#36499B] !border-0 text-[12px] font-medium">
                    East Hall · {activeGuest.gate}
                  </Badge>
                </div>
              </div>

              <div className="min-w-0 w-full">{children}</div>
            </main>
          </div>
        )}
    </div>
  )
}
