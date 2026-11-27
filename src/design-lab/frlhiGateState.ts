import { useEffect, useState } from 'react'

export type FrlhiFrameId =
  | 'flow-checkin-scan-frlhi'
  | 'flow-checkin-confirm-frlhi'
  | 'flow-checkin-done-frlhi'

export type AttendeeStatus = 'pending' | 'admitted' | 'flagged'
export type GateLaneId = 'all' | 'north-vip' | 'main-plaza' | 'media-desk'

export interface FrlhiAttendee {
  id: string
  passCode: string
  serialNumber: string
  nameEn: string
  nameJa: string
  initials: string
  org: string
  roleEn: string
  roleJa: string
  email: string
  wallet: string
  tier: 'VIP Founder' | 'Speaker' | 'General' | 'Press'
  tierJa: string
  lane: Exclude<GateLaneId, 'all'>
  gate: string
  zoneEn: string
  zoneJa: string
  seat: string
  perksEn: string[]
  perksJa: string[]
  status: AttendeeStatus
  checkedInAt: string | null
  flagReason: string | null
  wifiSsid: string
  wifiPin: string
  note: string
}

export interface FrlhiChecks {
  idVerified: boolean
  signatureChecked: boolean
  wristbandPaired: boolean
  lanyardIssued: boolean
  wifiEnabled: boolean
}

export interface FrlhiGateState {
  communityId: string
  activeLane: GateLaneId
  selectedId: string
  scanMode: 'camera' | 'code'
  scannerActive: boolean
  cameraSource: 'desk-cam-a' | 'handheld-usb'
  searchQuery: string
  statusFilter: 'all' | AttendeeStatus
  checks: FrlhiChecks
  badgePrinted: boolean
  digitalSent: boolean
  attendees: FrlhiAttendee[]
}

const STORAGE_KEY = 'scalably-frlhi-gate-state-v1'
const SYNC_EVENT = 'scalably-frlhi-gate-sync'

export const INITIAL_ATTENDEES: FrlhiAttendee[] = [
  {
    id: 'att-1',
    passCode: '882410',
    serialNumber: 'LUM-2026-8824',
    nameEn: 'Ren Kobayashi',
    nameJa: '小林 蓮',
    initials: 'RK',
    org: 'Scalably Ventures',
    roleEn: 'Executive Partner',
    roleJa: 'エグゼクティブパートナー',
    email: 'ren.kobayashi@scalably.co',
    wallet: '0x71C9...4F2A',
    tier: 'VIP Founder',
    tierJa: 'VIP 創設パス',
    lane: 'north-vip',
    gate: 'Gate A2',
    zoneEn: 'North VIP Lounge',
    zoneJa: '北口 VIPラウンジ',
    seat: 'VIP-14',
    perksEn: ['Priority Arena Entry', 'VIP Lounge & Catering', 'Founder Merch Pack'],
    perksJa: ['アリーナ優先入場', 'VIPラウンジ・軽食利用', '創設者限定グッズ'],
    status: 'pending',
    checkedInAt: null,
    flagReason: null,
    wifiSsid: 'LUM-VIP-5G',
    wifiPin: 'REN8824',
    note: ''
  },
  {
    id: 'att-2',
    passCode: '319204',
    serialNumber: 'LUM-2026-3192',
    nameEn: 'Mina Suzuki',
    nameJa: '鈴木 美奈',
    initials: 'MS',
    org: 'Tokyo Guild Studio',
    roleEn: 'Keynote Speaker',
    roleJa: '基調講演スピーカー',
    email: 'mina@tokyoguild.jp',
    wallet: '0x3B82...9E11',
    tier: 'Speaker',
    tierJa: '登壇者パス',
    lane: 'north-vip',
    gate: 'Gate A1',
    zoneEn: 'Backstage Green Room',
    zoneJa: '登壇者控室・バックステージ',
    seat: 'SPK-03',
    perksEn: ['Speaker Green Room', 'AV Rehearsal Access', 'Priority Escort'],
    perksJa: ['スピーカー控室利用', '音響リハーサル入場', '優先アテンド'],
    status: 'pending',
    checkedInAt: null,
    flagReason: null,
    wifiSsid: 'LUM-STAGE-PRO',
    wifiPin: 'SPK3192',
    note: 'Soundcheck scheduled at 11:00 JST'
  },
  {
    id: 'att-3',
    passCode: '550192',
    serialNumber: 'LUM-2026-5501',
    nameEn: 'Takumi Ito',
    nameJa: '伊藤 拓海',
    initials: 'TI',
    org: 'CloudBridge JP',
    roleEn: 'Community Member',
    roleJa: 'コミュニティ会員',
    email: 't.ito@cloudbridge.jp',
    wallet: '0x94D1...118C',
    tier: 'General',
    tierJa: '一般入場パス',
    lane: 'main-plaza',
    gate: 'Gate B4',
    zoneEn: 'Main Arena Floor',
    zoneJa: 'メインアリーナ・一般フロア',
    seat: 'GA-214',
    perksEn: ['Main Stage Seating', 'Digital Collectible Claim'],
    perksJa: ['メインステージ観覧', '来場記念NFT受取権利'],
    status: 'pending',
    checkedInAt: null,
    flagReason: null,
    wifiSsid: 'LUM-GUEST',
    wifiPin: 'ARENA26',
    note: ''
  },
  {
    id: 'att-4',
    passCode: '104788',
    serialNumber: 'LUM-2026-1047',
    nameEn: 'Claire Vance',
    nameJa: 'クレア・ヴァンス',
    initials: 'CV',
    org: 'Asia Tech Press',
    roleEn: 'Lead Correspondent',
    roleJa: 'チーフ記者',
    email: 'claire@asiatechpress.com',
    wallet: '0x5A20...C077',
    tier: 'Press',
    tierJa: 'プレスパスメディア',
    lane: 'media-desk',
    gate: 'Gate C1',
    zoneEn: 'Press Balcony & Photo Pit',
    zoneJa: '報道バルコニー・撮影エリア',
    seat: 'PRS-08',
    perksEn: ['Press Pit Clearance', 'High-Speed Upload Desk'],
    perksJa: ['カメラピット入場許可', '報道専用高速回線ブース'],
    status: 'admitted',
    checkedInAt: '09:42 JST',
    flagReason: null,
    wifiSsid: 'LUM-PRESS-5G',
    wifiPin: 'ATP1047',
    note: '2 camera bodies inspected'
  },
  {
    id: 'att-5',
    passCode: '673041',
    serialNumber: 'LUM-2026-6730',
    nameEn: 'Daichi Nakamura',
    nameJa: '中村 大地',
    initials: 'DN',
    org: 'Kansai Esport Club',
    roleEn: 'Team Manager',
    roleJa: 'チームマネージャー',
    email: 'daichi@kansaiesport.jp',
    wallet: '0x18F4...7D90',
    tier: 'General',
    tierJa: '一般入場パス',
    lane: 'main-plaza',
    gate: 'Gate B2',
    zoneEn: 'Main Arena Floor',
    zoneJa: 'メインアリーナ・一般フロア',
    seat: 'GA-109',
    perksEn: ['Main Stage Seating'],
    perksJa: ['メインステージ観覧'],
    status: 'flagged',
    checkedInAt: null,
    flagReason: 'Duplicate QR scan from mobile wallet — verify photo ID',
    wifiSsid: 'LUM-GUEST',
    wifiPin: 'ARENA26',
    note: 'Ask guest for secondary photo ID'
  }
]

const DEFAULT_STATE: FrlhiGateState = {
  communityId: 'lumaris',
  activeLane: 'all',
  selectedId: 'att-1',
  scanMode: 'camera',
  scannerActive: true,
  cameraSource: 'desk-cam-a',
  searchQuery: '',
  statusFilter: 'all',
  checks: {
    idVerified: true,
    signatureChecked: true,
    wristbandPaired: false,
    lanyardIssued: true,
    wifiEnabled: true
  },
  badgePrinted: false,
  digitalSent: false,
  attendees: INITIAL_ATTENDEES
}

export function loadFrlhiState(): FrlhiGateState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STATE
    const parsed = JSON.parse(raw) as Partial<FrlhiGateState>
    if (!parsed || !Array.isArray(parsed.attendees) || parsed.attendees.length === 0) {
      return DEFAULT_STATE
    }
    return {
      ...DEFAULT_STATE,
      ...parsed,
      checks: { ...DEFAULT_STATE.checks, ...(parsed.checks || {}) }
    }
  } catch {
    return DEFAULT_STATE
  }
}

export function saveFrlhiState(updater: (prev: FrlhiGateState) => FrlhiGateState) {
  const prev = loadFrlhiState()
  const next = updater(prev)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: next }))
}

export function useFrlhiGateState() {
  const [state, setState] = useState<FrlhiGateState>(() => loadFrlhiState())

  useEffect(() => {
    const onSync = (e: Event) => {
      const next = (e as CustomEvent<FrlhiGateState>).detail
      if (next) setState(next)
      else setState(loadFrlhiState())
    }
    window.addEventListener(SYNC_EVENT, onSync)
    return () => window.removeEventListener(SYNC_EVENT, onSync)
  }, [])

  const selectedAttendee =
    state.attendees.find((a) => a.id === state.selectedId) || state.attendees[0]

  return {
    state,
    selectedAttendee,
    update: saveFrlhiState
  }
}
