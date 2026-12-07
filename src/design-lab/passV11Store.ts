import { useEffect, useState } from 'react'
import type { ProjectCommunity, ProjectNavItem, ProjectNavSection } from './ScalablyProjectShell'

export type V11PassStatus = 'draft' | 'listed' | 'unlisted'
export type V11JoinScope = 'private' | 'group_members' | 'pass_holder' | 'public'
export type V11PricingMode = 'free' | 'paid'
export type V11BillingCycle = 'one_time' | 'monthly' | 'yearly'
export type V11TaxMode = 'excluded' | 'included'
export type V11Role = 'CO' | 'CL'

export type V11SettingsKey =
  | 'channels'
  | 'login-requirement'
  | 'general-settings'
  | 'analytics'
  | 'group-privacy'
  | 'frequency-cap'
  | 'pause-group'
  | 'archive-group'

export interface V11Project {
  id: string
  groupId: string
  name: string
  createdAtOrder: number
}

export interface V11Group {
  id: string
  name: string
  alias: string
  initials: string
  accentBg: string
  timezone: string
  description: string
  stripeConnected: boolean
  lineConnected: boolean
  emailConnected: boolean
  loginRequirement: 'email_or_line' | 'line_only' | 'verified_email'
  privacy: 'public' | 'private'
  analyticsId: string
  frequencyCapEnabled: boolean
  frequencyCapWeekly: number
  paused: boolean
  archived: boolean
  assignedClProjectId: string | null
}

export interface V11PassRecord {
  id: string
  groupId: string
  projectId: string | null
  name: string
  status: V11PassStatus
  whoCanJoin: V11JoinScope
  pricingMode: V11PricingMode
  priceJpy: number
  billingCycle: V11BillingCycle
  taxMode: V11TaxMode
  taxRatePercent: number
  maxSupply: number | null
  legacyListingQuantity: number | null
  issuedCount: number
  orderCount: number
  activationDate: string
  expirationDate: string | null
  timezone: string
  coverImage: string
  additionalImages: string[]
  cardBgColor: string
  cardTextColor: string
  description: string
  shareUrl: string
}

export interface V11EditorForm {
  editingId: string | null
  groupId: string
  projectId: string | null
  name: string
  pricingMode: V11PricingMode
  priceJpy: string
  billingCycle: V11BillingCycle
  whoCanJoin: V11JoinScope
  coverImage: string
  additionalImages: string[]
  hasExpiration: boolean
  expirationDate: string
  activationDate: string
  timezone: string
  taxMode: V11TaxMode
  taxRatePercent: number
  unlimitedSupply: boolean
  maxSupply: string
  cardBgColor: string
  cardTextColor: string
  description: string
}

export interface V11ValidationErrors {
  name?: string
  coverImage?: string
  priceJpy?: string
  maxSupply?: string
  stripe?: string
}

export const V11_FRAME_IDS = {
  list: 'pass-v11-list',
  editor: 'pass-v11-editor',
  detail: 'pass-v11-detail',
  store: 'pass-v11-store',
  settings: 'pass-v11-settings'
} as const

export const V11_NAV_SECTIONS: ProjectNavSection[] = [
  {
    id: 'top',
    items: [{ key: 'home', labelEn: 'Home', labelJa: 'ホーム', icon: 'home', frameId: V11_FRAME_IDS.list }]
  },
  {
    id: 'members-products',
    titleEn: 'Members & Products',
    titleJa: 'メンバー・商品',
    items: [
      { key: 'passes', labelEn: 'Passes', labelJa: 'パス一覧', icon: 'passes', frameId: V11_FRAME_IDS.list },
      { key: 'store', labelEn: 'Listed Passes', labelJa: 'ストア掲載', icon: 'store', frameId: V11_FRAME_IDS.store },
      { key: 'members', labelEn: 'Members', labelJa: 'メンバー', icon: 'members' },
      { key: 'orders', labelEn: 'Orders', labelJa: '注文履歴', icon: 'orders' }
    ]
  },
  {
    id: 'marketing',
    titleEn: 'Marketing',
    titleJa: 'マーケティング',
    items: [
      { key: 'links', labelEn: 'Tracking Links', labelJa: '計測リンク', icon: 'links', frameId: V11_FRAME_IDS.detail },
      { key: 'marketing', labelEn: 'Direct Marketing', labelJa: 'ダイレクト配信', icon: 'marketing', frameId: V11_FRAME_IDS.settings },
      { key: 'campaign', labelEn: 'Campaign', labelJa: 'キャンペーン', icon: 'campaign' },
      { key: 'portal', labelEn: 'Portal', labelJa: 'ポータル', icon: 'portal' }
    ]
  },
  {
    id: 'footer',
    items: [
      { key: 'preview', labelEn: 'View as Member', labelJa: 'メンバー表示', icon: 'preview', frameId: V11_FRAME_IDS.store },
      { key: 'settings', labelEn: 'Group Settings', labelJa: 'グループ設定', icon: 'settings', frameId: V11_FRAME_IDS.settings }
    ]
  }
]

function buildCardArtwork(bg1: string, bg2: string, heading: string, caption: string): string {
  const clean = (s: string) => s.replace(/[<>&"]/g, '')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="480" viewBox="0 0 420 480"><defs><linearGradient id="v" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs><rect width="420" height="480" fill="url(#v)"/><circle cx="332" cy="86" r="64" fill="#FFFFFF" fill-opacity="0.10"/><rect x="30" y="30" width="90" height="24" rx="5" fill="#FFFFFF" fill-opacity="0.18"/><text x="42" y="46" font-family="Poppins,sans-serif" font-size="11" fill="#FFFFFF">PASS COVER</text><text x="30" y="394" font-family="Poppins,sans-serif" font-size="22" font-weight="600" fill="#FFFFFF">${clean(heading)}</text><text x="30" y="424" font-family="Poppins,sans-serif" font-size="13" fill="#E6E8EC">${clean(caption)}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export const V11_COVER_SAMPLES = [
  { id: 'indigo', label: 'Indigo Hub', url: buildCardArtwork('#29387D', '#4A5FC6', 'Membership Pass', 'Tokyo Edition') },
  { id: 'slate', label: 'Slate Studio', url: buildCardArtwork('#1E293B', '#334155', 'Studio Access', 'Private Tier') },
  { id: 'teal', label: 'Harbor Craft', url: buildCardArtwork('#115E59', '#0F766E', 'Roastery Pass', 'Monthly Perk') },
  { id: 'royal', label: 'Evening Stage', url: buildCardArtwork('#312E81', '#4338CA', 'Annual Summit', 'Priority Entry') }
]

const TODAY_ISO = '2026-12-07'

const INITIAL_GROUPS: V11Group[] = [
  {
    id: 'v11-grp-b',
    name: 'Lumaris Hub (3 Projects)',
    alias: 'lumaris-hub',
    initials: 'LM',
    accentBg: '#36499B',
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    description: 'Group B from AC-01/AC-04: 3 Projects, Stripe Connected, Paid subscription & Legacy Listing Qty.',
    stripeConnected: true,
    lineConnected: true,
    emailConnected: true,
    loginRequirement: 'email_or_line',
    privacy: 'public',
    analyticsId: 'G-LUMARIS26',
    frequencyCapEnabled: true,
    frequencyCapWeekly: 3,
    paused: false,
    archived: false,
    assignedClProjectId: 'v11-proj-2'
  },
  {
    id: 'v11-grp-a',
    name: 'Shibuya Single (1 Project)',
    alias: 'shibuya-single',
    initials: 'SS',
    accentBg: '#1F3A5F',
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    description: 'Group A from AC-01: 1 Project — all Project filters & labels are completely hidden.',
    stripeConnected: true,
    lineConnected: true,
    emailConnected: true,
    loginRequirement: 'email_or_line',
    privacy: 'public',
    analyticsId: '',
    frequencyCapEnabled: false,
    frequencyCapWeekly: 2,
    paused: false,
    archived: false,
    assignedClProjectId: 'v11-proj-a1'
  },
  {
    id: 'v11-grp-c',
    name: 'Creator Lab (No Stripe/LINE)',
    alias: 'creator-lab',
    initials: 'CL',
    accentBg: '#274C77',
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    description: 'Group C from AC-03: 0 Projects, Stripe & LINE disconnected (Draft & Free Publish allowed).',
    stripeConnected: false,
    lineConnected: false,
    emailConnected: true,
    loginRequirement: 'line_only',
    privacy: 'private',
    analyticsId: '',
    frequencyCapEnabled: false,
    frequencyCapWeekly: 1,
    paused: false,
    archived: false,
    assignedClProjectId: null
  }
]

const INITIAL_PROJECTS: V11Project[] = [
  // Group B (3 projects -> oldest createdAtOrder=1 becomes Default Project!)
  { id: 'v11-proj-1', groupId: 'v11-grp-b', name: 'Project 1 (Oldest Default)', createdAtOrder: 1 },
  { id: 'v11-proj-2', groupId: 'v11-grp-b', name: 'Project 2 · Salon', createdAtOrder: 2 },
  { id: 'v11-proj-3', groupId: 'v11-grp-b', name: 'Project 3 · Winter VIP', createdAtOrder: 3 },
  // Group A (1 project -> hidden completely!)
  { id: 'v11-proj-a1', groupId: 'v11-grp-a', name: 'Hidden Single Project', createdAtOrder: 1 }
]

const INITIAL_PASSES: V11PassRecord[] = [
  {
    id: 'v11-pass-1',
    groupId: 'v11-grp-b',
    projectId: 'v11-proj-1',
    name: 'Pass 1 · Draft Free Intro',
    status: 'draft',
    whoCanJoin: 'public',
    pricingMode: 'free',
    priceJpy: 0,
    billingCycle: 'one_time',
    taxMode: 'excluded',
    taxRatePercent: 10,
    maxSupply: null,
    legacyListingQuantity: null,
    issuedCount: 0,
    orderCount: 0,
    activationDate: TODAY_ISO,
    expirationDate: null,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    coverImage: V11_COVER_SAMPLES[0].url,
    additionalImages: [],
    cardBgColor: '#36499B',
    cardTextColor: '#FFFFFF',
    description: 'Draft pass ready to edit or publish with 1-click Publish Check.',
    shareUrl: 'https://scalably.app/g/lumaris-hub/passes/v11-pass-1/share'
  },
  {
    id: 'v11-pass-2',
    groupId: 'v11-grp-b',
    projectId: 'v11-proj-2',
    name: 'Pass 2 · Paid Monthly (1 Holder)',
    status: 'listed',
    whoCanJoin: 'public',
    pricingMode: 'paid',
    priceJpy: 1000,
    billingCycle: 'monthly',
    taxMode: 'excluded',
    taxRatePercent: 10,
    maxSupply: 100,
    legacyListingQuantity: null,
    issuedCount: 1,
    orderCount: 1,
    activationDate: '2026-11-01',
    expirationDate: '2027-11-01',
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    coverImage: V11_COVER_SAMPLES[1].url,
    additionalImages: [V11_COVER_SAMPLES[0].url],
    cardBgColor: '#1F2937',
    cardTextColor: '#FFFFFF',
    description: 'AC-04 Pass 2: has 1 paid subscriber — delete blocked, price editable for new buyers only.',
    shareUrl: 'https://scalably.app/g/lumaris-hub/passes/v11-pass-2/share'
  },
  {
    id: 'v11-pass-3',
    groupId: 'v11-grp-b',
    projectId: 'v11-proj-3',
    name: 'Pass 3 · Legacy Listing Qty 50',
    status: 'listed',
    whoCanJoin: 'group_members',
    pricingMode: 'paid',
    priceJpy: 3200,
    billingCycle: 'one_time',
    taxMode: 'included',
    taxRatePercent: 10,
    maxSupply: 100,
    legacyListingQuantity: 50,
    issuedCount: 12,
    orderCount: 12,
    activationDate: '2026-10-15',
    expirationDate: null,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    coverImage: V11_COVER_SAMPLES[2].url,
    additionalImages: [],
    cardBgColor: '#0F766E',
    cardTextColor: '#FFFFFF',
    description: 'AC-04 Pass 3: legacy Listing Quantity = 50 preserved independently of Max Supply = 100.',
    shareUrl: 'https://scalably.app/g/lumaris-hub/passes/v11-pass-3/share'
  },
  {
    id: 'v11-pass-4',
    groupId: 'v11-grp-b',
    projectId: 'v11-proj-2',
    name: 'Private Advisor Pass (Listed, Hidden on Store)',
    status: 'listed',
    whoCanJoin: 'private',
    pricingMode: 'free',
    priceJpy: 0,
    billingCycle: 'one_time',
    taxMode: 'excluded',
    taxRatePercent: 10,
    maxSupply: 20,
    legacyListingQuantity: null,
    issuedCount: 3,
    orderCount: 0,
    activationDate: '2026-11-20',
    expirationDate: null,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    coverImage: V11_COVER_SAMPLES[3].url,
    additionalImages: [],
    cardBgColor: '#FFFFFF',
    cardTextColor: '#232323',
    description: 'Published as Private Pass — Listed for invite links, strictly excluded from public Store.',
    shareUrl: 'https://scalably.app/g/lumaris-hub/passes/v11-pass-4/share'
  },
  {
    id: 'v11-pass-5',
    groupId: 'v11-grp-b',
    projectId: 'v11-proj-1',
    name: 'Unlisted Spring Circle (0 Holders)',
    status: 'unlisted',
    whoCanJoin: 'public',
    pricingMode: 'free',
    priceJpy: 0,
    billingCycle: 'one_time',
    taxMode: 'excluded',
    taxRatePercent: 10,
    maxSupply: null,
    legacyListingQuantity: null,
    issuedCount: 0,
    orderCount: 0,
    activationDate: TODAY_ISO,
    expirationDate: null,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    coverImage: V11_COVER_SAMPLES[0].url,
    additionalImages: [],
    cardBgColor: '#36499B',
    cardTextColor: '#FFFFFF',
    description: 'Published Pass with 0 holders & 0 orders — eligible for Delete or relisting.',
    shareUrl: 'https://scalably.app/g/lumaris-hub/passes/v11-pass-5/share'
  },
  // Group A (1 Project -> 3 passes)
  {
    id: 'v11-pass-a1',
    groupId: 'v11-grp-a',
    projectId: 'v11-proj-a1',
    name: 'Studio Founding Pass',
    status: 'listed',
    whoCanJoin: 'public',
    pricingMode: 'paid',
    priceJpy: 5000,
    billingCycle: 'yearly',
    taxMode: 'excluded',
    taxRatePercent: 10,
    maxSupply: 50,
    legacyListingQuantity: null,
    issuedCount: 8,
    orderCount: 8,
    activationDate: '2026-10-01',
    expirationDate: null,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    coverImage: V11_COVER_SAMPLES[0].url,
    additionalImages: [],
    cardBgColor: '#36499B',
    cardTextColor: '#FFFFFF',
    description: 'Single-project Group pass: Project terminology is completely hidden in UI.',
    shareUrl: 'https://scalably.app/g/shibuya-single/passes/v11-pass-a1/share'
  },
  {
    id: 'v11-pass-a2',
    groupId: 'v11-grp-a',
    projectId: 'v11-proj-a1',
    name: 'Coffee Workshop Draft',
    status: 'draft',
    whoCanJoin: 'group_members',
    pricingMode: 'free',
    priceJpy: 0,
    billingCycle: 'one_time',
    taxMode: 'excluded',
    taxRatePercent: 10,
    maxSupply: null,
    legacyListingQuantity: null,
    issuedCount: 0,
    orderCount: 0,
    activationDate: TODAY_ISO,
    expirationDate: null,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    coverImage: '',
    additionalImages: [],
    cardBgColor: '#1F2937',
    cardTextColor: '#FFFFFF',
    description: 'Draft in 1-project group.',
    shareUrl: 'https://scalably.app/g/shibuya-single/passes/v11-pass-a2/share'
  },
  {
    id: 'v11-pass-a3',
    groupId: 'v11-grp-a',
    projectId: 'v11-proj-a1',
    name: 'Past Event Access',
    status: 'unlisted',
    whoCanJoin: 'public',
    pricingMode: 'free',
    priceJpy: 0,
    billingCycle: 'one_time',
    taxMode: 'excluded',
    taxRatePercent: 10,
    maxSupply: null,
    legacyListingQuantity: null,
    issuedCount: 0,
    orderCount: 0,
    activationDate: TODAY_ISO,
    expirationDate: null,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    coverImage: V11_COVER_SAMPLES[2].url,
    additionalImages: [],
    cardBgColor: '#0F766E',
    cardTextColor: '#FFFFFF',
    description: 'Unlisted free pass in 1-project group.',
    shareUrl: 'https://scalably.app/g/shibuya-single/passes/v11-pass-a3/share'
  },
  // Group C (0 Projects, No Stripe, No LINE)
  {
    id: 'v11-pass-c1',
    groupId: 'v11-grp-c',
    projectId: null,
    name: 'Paid Membership Draft (No Stripe Yet)',
    status: 'draft',
    whoCanJoin: 'public',
    pricingMode: 'paid',
    priceJpy: 2000,
    billingCycle: 'monthly',
    taxMode: 'excluded',
    taxRatePercent: 10,
    maxSupply: 40,
    legacyListingQuantity: null,
    issuedCount: 0,
    orderCount: 0,
    activationDate: TODAY_ISO,
    expirationDate: null,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    coverImage: V11_COVER_SAMPLES[1].url,
    additionalImages: [],
    cardBgColor: '#36499B',
    cardTextColor: '#FFFFFF',
    description: 'Saved Draft without Stripe; publishing checks Stripe Connect readiness.',
    shareUrl: 'https://scalably.app/g/creator-lab/passes/v11-pass-c1/share'
  }
]

interface StoreState {
  activeGroupId: string
  role: V11Role
  groups: V11Group[]
  projects: V11Project[]
  passes: V11PassRecord[]
  selectedPassId: string
  detailActiveTab: 'overview' | 'share' | 'settings'
  settingsKey: V11SettingsKey
  form: V11EditorForm
}

export function getOldestDefaultProjectId(groupId: string, projects = store.projects): string | null {
  const list = projects
    .filter((p) => p.groupId === groupId)
    .sort((a, b) => a.createdAtOrder - b.createdAtOrder)
  return list[0]?.id ?? null
}

function buildEditorForm(group: V11Group, pass?: V11PassRecord | null, projects?: V11Project[]): V11EditorForm {
  const defaultProjId = getOldestDefaultProjectId(group.id, projects)
  if (pass) {
    return {
      editingId: pass.id,
      groupId: pass.groupId,
      projectId: pass.projectId ?? defaultProjId,
      name: pass.name,
      pricingMode: pass.pricingMode,
      priceJpy: pass.pricingMode === 'paid' ? String(pass.priceJpy) : '',
      billingCycle: pass.billingCycle,
      whoCanJoin: pass.whoCanJoin,
      coverImage: pass.coverImage,
      additionalImages: [...pass.additionalImages],
      hasExpiration: pass.expirationDate !== null,
      expirationDate: pass.expirationDate ?? '',
      activationDate: pass.activationDate || TODAY_ISO,
      timezone: pass.timezone || group.timezone,
      taxMode: pass.taxMode,
      taxRatePercent: pass.taxRatePercent,
      unlimitedSupply: pass.maxSupply === null,
      maxSupply: pass.maxSupply === null ? '' : String(pass.maxSupply),
      cardBgColor: pass.cardBgColor || '#36499B',
      cardTextColor: pass.cardTextColor || '#FFFFFF',
      description: pass.description
    }
  }
  return {
    editingId: null,
    groupId: group.id,
    projectId: defaultProjId,
    name: '',
    pricingMode: 'free',
    priceJpy: '',
    billingCycle: 'one_time',
    whoCanJoin: 'public',
    coverImage: '',
    additionalImages: [],
    hasExpiration: false,
    expirationDate: '',
    activationDate: TODAY_ISO,
    timezone: group.timezone,
    taxMode: 'excluded',
    taxRatePercent: 10,
    unlimitedSupply: true,
    maxSupply: '',
    cardBgColor: '#36499B',
    cardTextColor: '#FFFFFF',
    description: ''
  }
}

let store: StoreState = {
  activeGroupId: 'v11-grp-b',
  role: 'CO',
  groups: INITIAL_GROUPS,
  projects: INITIAL_PROJECTS,
  passes: INITIAL_PASSES,
  selectedPassId: 'v11-pass-2',
  detailActiveTab: 'share',
  settingsKey: 'channels',
  form: buildEditorForm(INITIAL_GROUPS[0], INITIAL_PASSES[1], INITIAL_PROJECTS)
}

const listeners = new Set<() => void>()
function notify() {
  listeners.forEach((l) => l())
}

export function usePassV11Store() {
  const [, setTick] = useState(0)
  useEffect(() => {
    const fn = () => setTick((v) => v + 1)
    listeners.add(fn)
    return () => {
      listeners.delete(fn)
    }
  }, [])
  return store
}

export function getV11Communities(): ProjectCommunity[] {
  return store.groups.map((g) => ({
    id: g.id,
    name: g.name,
    initials: g.initials,
    accentBg: g.accentBg
  }))
}

export function getV11ActiveGroup(): V11Group {
  return store.groups.find((g) => g.id === store.activeGroupId) ?? store.groups[0]
}

export function getV11Projects(groupId: string): V11Project[] {
  return store.projects
    .filter((p) => p.groupId === groupId)
    .sort((a, b) => a.createdAtOrder - b.createdAtOrder)
}

export function getV11Passes(groupId: string): V11PassRecord[] {
  const list = store.passes.filter((p) => p.groupId === groupId)
  if (store.role === 'CL') {
    const grp = store.groups.find((g) => g.id === groupId)
    return grp?.assignedClProjectId
      ? list.filter((p) => p.projectId === grp.assignedClProjectId)
      : []
  }
  return list
}

export function getV11Pass(id: string): V11PassRecord | undefined {
  return store.passes.find((p) => p.id === id)
}

export function formatJpyInteger(amount: number, isJa: boolean): string {
  if (!amount || amount <= 0) return isJa ? '無料' : 'FREE'
  return `¥${Math.round(amount).toLocaleString('ja-JP')}`
}

export function getV11Locks(pass: V11PassRecord | undefined) {
  const locked = Boolean(pass && pass.status !== 'draft' && (pass.issuedCount > 0 || pass.orderCount > 0))
  return {
    hasHoldersOrOrders: locked,
    lockPricingMode: locked,
    lockBillingKind: locked,
    lockDates: locked,
    showNewBuyerPriceNotice: locked && pass?.pricingMode === 'paid'
  }
}

export function validateV11Draft(form: V11EditorForm, isJa: boolean): V11ValidationErrors {
  const errs: V11ValidationErrors = {}
  if (!form.name.trim()) {
    errs.name = isJa ? '下書きを保存するにはパス名の入力が必須です。' : 'Pass name is required to save Draft.'
  }
  return errs
}

export function validateV11Publish(
  form: V11EditorForm,
  group: V11Group,
  existingPass: V11PassRecord | undefined,
  isJa: boolean
): V11ValidationErrors {
  const errs: V11ValidationErrors = {}
  if (!form.name.trim()) {
    errs.name = isJa ? 'パス名を入力してください。' : 'Pass name is required.'
  }
  if (!form.coverImage.trim()) {
    errs.coverImage = isJa ? 'カバー画像（必須）を設定してください。' : 'Pass cover image is required to Publish.'
  }
  if (form.pricingMode === 'paid') {
    const val = Number(form.priceJpy)
    if (!Number.isInteger(val) || val <= 0) {
      errs.priceJpy = isJa ? '有料パスの価格は1円以上の整数(¥)で入力してください。' : 'Price must be a whole JPY integer (> ¥0).'
    }
    if (!group.stripeConnected) {
      errs.stripe = isJa
        ? '有料パスを公開するにはStripe Connectの設定が必要です。'
        : 'Stripe payout setup is required before publishing a Paid Pass.'
    }
  }
  if (!form.unlimitedSupply) {
    const nextMax = Number(form.maxSupply)
    const minAllowed = existingPass?.issuedCount ?? 0
    if (!Number.isInteger(nextMax) || nextMax < Math.max(1, minAllowed)) {
      errs.maxSupply = isJa
        ? `Max Supplyは発行済み数 (${minAllowed}) 以上の整数を指定してください。`
        : `Max Supply cannot be lower than issued count (${minAllowed}).`
    }
  }
  return errs
}

export function switchV11Group(groupId: string) {
  const grp = store.groups.find((g) => g.id === groupId)
  if (!grp) return
  const passes = getV11Passes(groupId)
  store = {
    ...store,
    activeGroupId: groupId,
    selectedPassId: passes[0]?.id ?? '',
    form: buildEditorForm(grp, passes[0] ?? null, store.projects)
  }
  notify()
}

export function setV11Role(role: V11Role) {
  store = { ...store, role }
  notify()
}

export function setV11DetailTab(tab: 'overview' | 'share' | 'settings') {
  store = { ...store, detailActiveTab: tab }
  notify()
}

export function setV11SettingsKey(key: V11SettingsKey) {
  store = { ...store, settingsKey: key }
  notify()
}

export function startV11NewPass() {
  const grp = getV11ActiveGroup()
  store = {
    ...store,
    form: buildEditorForm(grp, null, store.projects)
  }
  notify()
}

export function openV11EditPass(passId: string) {
  const pass = getV11Pass(passId)
  const grp = store.groups.find((g) => g.id === (pass?.groupId ?? store.activeGroupId)) ?? getV11ActiveGroup()
  store = {
    ...store,
    activeGroupId: grp.id,
    selectedPassId: pass?.id ?? store.selectedPassId,
    form: buildEditorForm(grp, pass ?? null, store.projects)
  }
  notify()
}

export function selectV11Pass(passId: string, tab: 'overview' | 'share' | 'settings' = 'share') {
  store = { ...store, selectedPassId: passId, detailActiveTab: tab }
  notify()
}

export function patchV11Form(patch: Partial<V11EditorForm>) {
  store = { ...store, form: { ...store.form, ...patch } }
  notify()
}

export function patchV11Group(patch: Partial<V11Group>) {
  store = {
    ...store,
    groups: store.groups.map((g) => (g.id === store.activeGroupId ? { ...g, ...patch } : g))
  }
  notify()
}

export function saveV11Pass(mode: 'draft' | 'publish', isJa: boolean): {
  ok: boolean
  errors: V11ValidationErrors
  saved?: V11PassRecord
} {
  const grp = getV11ActiveGroup()
  const existing = store.form.editingId ? getV11Pass(store.form.editingId) : undefined
  const errors =
    mode === 'draft'
      ? validateV11Draft(store.form, isJa)
      : validateV11Publish(store.form, grp, existing, isJa)

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors }
  }

  const locks = getV11Locks(existing)
  const oldestDefaultId = getOldestDefaultProjectId(grp.id, store.projects)
  const resolvedProjectId = store.form.projectId ?? existing?.projectId ?? oldestDefaultId
  const id = existing?.id ?? `v11-pass-${Date.now().toString(36)}`
  const nextStatus: V11PassStatus =
    mode === 'publish' ? 'listed' : existing?.status === 'listed' || existing?.status === 'unlisted' ? existing.status : 'draft'

  const nextPass: V11PassRecord = {
    id,
    groupId: grp.id,
    projectId: resolvedProjectId,
    name: store.form.name.trim(),
    status: nextStatus,
    whoCanJoin: store.form.whoCanJoin,
    pricingMode: locks.lockPricingMode && existing ? existing.pricingMode : store.form.pricingMode,
    priceJpy:
      (locks.lockPricingMode && existing ? existing.pricingMode : store.form.pricingMode) === 'paid'
        ? Math.max(1, Math.round(Number(store.form.priceJpy) || 1))
        : 0,
    billingCycle:
      locks.lockBillingKind && existing
        ? existing.billingCycle === 'one_time'
          ? 'one_time'
          : store.form.billingCycle === 'one_time'
            ? existing.billingCycle
            : store.form.billingCycle
        : store.form.pricingMode === 'free'
          ? 'one_time'
          : store.form.billingCycle,
    taxMode: store.form.taxMode,
    taxRatePercent: store.form.taxRatePercent,
    maxSupply: store.form.unlimitedSupply ? null : Math.max(1, Math.round(Number(store.form.maxSupply) || 1)),
    legacyListingQuantity: existing?.legacyListingQuantity ?? null,
    issuedCount: existing?.issuedCount ?? 0,
    orderCount: existing?.orderCount ?? 0,
    activationDate: locks.lockDates && existing ? existing.activationDate : store.form.activationDate || TODAY_ISO,
    expirationDate:
      locks.lockDates && existing
        ? existing.expirationDate
        : store.form.hasExpiration && store.form.expirationDate
          ? store.form.expirationDate
          : null,
    timezone: store.form.timezone || grp.timezone,
    coverImage: store.form.coverImage,
    additionalImages: [...store.form.additionalImages],
    cardBgColor: store.form.cardBgColor,
    cardTextColor: store.form.cardTextColor,
    description: store.form.description,
    shareUrl: existing?.shareUrl ?? `https://scalably.app/g/${grp.alias}/passes/${id}/share`
  }

  const nextPasses = existing
    ? store.passes.map((p) => (p.id === existing.id ? nextPass : p))
    : [nextPass, ...store.passes]

  store = {
    ...store,
    passes: nextPasses,
    selectedPassId: nextPass.id,
    detailActiveTab: mode === 'publish' ? 'share' : store.detailActiveTab,
    form: buildEditorForm(grp, nextPass, store.projects)
  }
  notify()
  return { ok: true, errors: {}, saved: nextPass }
}

export function toggleV11Listing(passId: string, isJa: boolean): {
  ok: boolean
  reason?: string
  needsStripe?: boolean
} {
  const pass = getV11Pass(passId)
  if (!pass) return { ok: false, reason: isJa ? 'パスが見つかりません。' : 'Pass not found.' }
  const grp = store.groups.find((g) => g.id === pass.groupId) ?? getV11ActiveGroup()

  if (pass.status === 'listed') {
    store = {
      ...store,
      passes: store.passes.map((p) => (p.id === passId ? { ...p, status: 'unlisted' } : p))
    }
    notify()
    return { ok: true }
  }

  if (pass.pricingMode === 'paid' && !grp.stripeConnected) {
    return {
      ok: false,
      needsStripe: true,
      reason: isJa
        ? 'Stripe Connectが未設定または切断されているため有料パスを公開 (List) できません。'
        : 'Cannot List Paid Pass because Stripe Connect is disconnected. Complete Stripe setup first.'
    }
  }

  store = {
    ...store,
    passes: store.passes.map((p) => (p.id === passId ? { ...p, status: 'listed' } : p))
  }
  notify()
  return { ok: true }
}

export function deleteV11Pass(passId: string, isJa: boolean): { ok: boolean; reason?: string } {
  const pass = getV11Pass(passId)
  if (!pass) return { ok: false, reason: 'Not found' }
  if (pass.status !== 'draft' && (pass.issuedCount > 0 || pass.orderCount > 0)) {
    return {
      ok: false,
      reason: isJa
        ? `保有者 (${pass.issuedCount}件) または注文 (${pass.orderCount}件) が存在するため削除できません。Unlistのみ実行できます。`
        : `Blocked by server policy: Pass has ${pass.issuedCount} holder(s) and ${pass.orderCount} order(s). Use Unlist instead.`
    }
  }
  const rest = store.passes.filter((p) => p.id !== passId)
  const fallback = rest.find((p) => p.groupId === store.activeGroupId) ?? rest[0]
  store = {
    ...store,
    passes: rest,
    selectedPassId: store.selectedPassId === passId ? (fallback?.id ?? '') : store.selectedPassId
  }
  notify()
  return { ok: true }
}

export function handleV11SidebarNav(item: ProjectNavItem, navigateFn: (frameId: string) => void) {
  if (item.key === 'marketing') {
    setV11SettingsKey('channels')
    navigateFn(V11_FRAME_IDS.settings)
    return
  }
  if (item.frameId) {
    navigateFn(item.frameId)
  }
}
