import { useEffect, useState } from 'react'
import type { ProjectCommunity, ProjectNavItem, ProjectNavSection } from './ScalablyProjectShell'

export type PassLifecycleStatus = 'draft' | 'listed' | 'unlisted'
export type PassJoinScope = 'private' | 'group_members' | 'pass_holder' | 'public'
export type PassPricingMode = 'free' | 'paid'
export type PassBillingCycle = 'one_time' | 'monthly' | 'yearly'
export type PassTaxMode = 'excluded' | 'included'
export type GroupRoleMode = 'CO' | 'CL'

export type HubSettingsSectionKey =
  | 'channels'
  | 'edit-group'
  | 'privacy'
  | 'pause'
  | 'archive'
  | 'frequency-cap'
  | 'payment'
  | 'analytics'
  | 'auth-requirement'

export interface HubProject {
  id: string
  groupId: string
  name: string
  isDefault?: boolean
  passCount: number
}

export interface HubGroup {
  id: string
  name: string
  alias: string
  initials: string
  accentBg: string
  timezone: string
  description: string
  stripeReady: boolean
  lineConnected: boolean
  emailConnected: boolean
  privacy: 'public' | 'private'
  paused: boolean
  archived: boolean
  frequencyCapEnabled: boolean
  frequencyCapPerWeek: number
  analyticsMeasurementId: string
  loginRequirement: 'email_or_line' | 'line_required' | 'email_verified'
  assignedClProjectId: string | null
}

export interface HubPassRecord {
  id: string
  groupId: string
  projectId: string | null
  projectName?: string
  name: string
  status: PassLifecycleStatus
  whoCanJoin: PassJoinScope
  pricingMode: PassPricingMode
  priceJpy: number
  billingCycle: PassBillingCycle
  taxMode: PassTaxMode
  taxRatePercent: number
  maxSupply: number | null
  legacySaleQuantity: number | null
  issuedCount: number
  orderCount: number
  activationDate: string
  expirationDate: string | null
  timezone: string
  coverImage: string
  otherImages: string[]
  cardAccentColor: string
  description: string
  inviteUrl: string
  updatedAt: string
  creatorUserId?: number
}

export interface PassFormDraft {
  editingId: string | null
  groupId: string
  projectId: string | null
  name: string
  pricingMode: PassPricingMode
  priceJpy: string
  billingCycle: PassBillingCycle
  whoCanJoin: PassJoinScope
  coverImage: string
  otherImages: string[]
  expirationEnabled: boolean
  expirationDate: string
  activationDate: string
  timezone: string
  taxMode: PassTaxMode
  taxRatePercent: number
  maxSupplyUnlimited: boolean
  maxSupply: string
  cardAccentColor: string
  description: string
}

export interface PublishFieldErrors {
  name?: string
  coverImage?: string
  priceJpy?: string
  stripe?: string
}

export const PASS_HUB_FRAME_IDS = {
  list: 'group-pass-hub-list',
  editor: 'group-pass-hub-editor',
  detail: 'group-pass-hub-detail',
  settings: 'group-pass-hub-settings'
} as const

export const PASS_HUB_NAV_SECTIONS: ProjectNavSection[] = [
  {
    id: 'top',
    items: [{ key: 'home', labelEn: 'Home', labelJa: 'ホーム', icon: 'home', frameId: PASS_HUB_FRAME_IDS.list }]
  },
  {
    id: 'members-products',
    titleEn: 'Members & Products',
    titleJa: 'メンバー・商品',
    items: [
      { key: 'passes', labelEn: 'Passes', labelJa: 'パス一覧', icon: 'passes', frameId: PASS_HUB_FRAME_IDS.list },
      { key: 'store', labelEn: 'Store', labelJa: 'ストア', icon: 'store', frameId: PASS_HUB_FRAME_IDS.detail },
      { key: 'members', labelEn: 'Members', labelJa: 'メンバー', icon: 'members' },
      { key: 'orders', labelEn: 'Orders', labelJa: '注文履歴', icon: 'orders' }
    ]
  },
  {
    id: 'marketing',
    titleEn: 'Marketing',
    titleJa: 'マーケティング',
    items: [
      { key: 'links', labelEn: 'Tracking Links', labelJa: '計測リンク', icon: 'links', frameId: PASS_HUB_FRAME_IDS.detail },
      { key: 'marketing', labelEn: 'Direct Marketing', labelJa: 'ダイレクト配信', icon: 'marketing', frameId: PASS_HUB_FRAME_IDS.settings },
      { key: 'campaign', labelEn: 'Campaign', labelJa: 'キャンペーン', icon: 'campaign' },
      { key: 'portal', labelEn: 'Portal', labelJa: 'ポータル', icon: 'portal' }
    ]
  },
  {
    id: 'footer',
    items: [
      { key: 'preview', labelEn: 'View as Member', labelJa: 'メンバー表示', icon: 'preview', frameId: PASS_HUB_FRAME_IDS.detail },
      { key: 'settings', labelEn: 'Group Settings', labelJa: 'グループ設定', icon: 'settings', frameId: PASS_HUB_FRAME_IDS.settings }
    ]
  }
]

function svgArtwork(bgA: string, bgB: string, label: string, sub: string): string {
  const safeLabel = label.replace(/[<>&"]/g, '')
  const safeSub = sub.replace(/[<>&"]/g, '')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="520" viewBox="0 0 440 520"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bgA}"/><stop offset="100%" stop-color="${bgB}"/></linearGradient></defs><rect width="440" height="520" fill="url(#g)"/><circle cx="350" cy="95" r="72" fill="#FFFFFF" fill-opacity="0.08"/><rect x="34" y="34" width="84" height="26" rx="6" fill="#FFFFFF" fill-opacity="0.16"/><text x="48" y="51" font-family="Poppins,sans-serif" font-size="12" fill="#FFFFFF">SCALABLY</text><text x="34" y="428" font-family="Poppins,sans-serif" font-size="24" font-weight="600" fill="#FFFFFF">${safeLabel}</text><text x="34" y="460" font-family="Poppins,sans-serif" font-size="14" fill="#E6E8EC">${safeSub}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export const PRESET_COVER_ARTWORKS = [
  { id: 'indigo-club', label: 'Lumaris Signature', url: svgArtwork('#28377A', '#475CC4', 'Member Pass', 'Club Access') },
  { id: 'slate-vip', label: 'Tokyo Executive', url: svgArtwork('#1B2436', '#334155', 'Executive Pass', 'Annual Edition') },
  { id: 'studio-emerald', label: 'Roastery Craft', url: svgArtwork('#134E4A', '#1F7A6F', 'Craft Series', 'Seasonal Perk') },
  { id: 'violet-night', label: 'Stage Premier', url: svgArtwork('#3B2A73', '#5C43AD', 'Premier Pass', 'Priority Gate') }
]

const TODAY_ISO = '2026-12-07'

const INITIAL_GROUPS: HubGroup[] = [
  {
    id: 'grp-lumaris',
    name: 'Lumaris Membership',
    alias: 'lumaris-hub12',
    initials: 'LM',
    accentBg: '#36499B',
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    description: 'Official community membership hub for Tokyo & Global pass holders.',
    stripeReady: true,
    lineConnected: true,
    emailConnected: true,
    privacy: 'public',
    paused: false,
    archived: false,
    frequencyCapEnabled: true,
    frequencyCapPerWeek: 3,
    analyticsMeasurementId: 'G-SCALABLY09',
    loginRequirement: 'email_or_line',
    assignedClProjectId: 'proj-shibuya'
  },
  {
    id: 'grp-innovative',
    name: 'Innovative Tech Guild',
    alias: 'innovative-tech',
    initials: 'IT',
    accentBg: '#1F3A5F',
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    description: 'Single-project engineering community (0/1 Project hides Project filter).',
    stripeReady: false,
    lineConnected: false,
    emailConnected: true,
    privacy: 'private',
    paused: false,
    archived: false,
    frequencyCapEnabled: false,
    frequencyCapPerWeek: 2,
    analyticsMeasurementId: '',
    loginRequirement: 'email_verified',
    assignedClProjectId: 'proj-guild-core'
  },
  {
    id: 'grp-tokyo-105',
    name: 'Tokyo Creators (105 Projects)',
    alias: 'tokyo-creators',
    initials: 'TC',
    accentBg: '#274C77',
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    description: 'High-scale group verifying searchable Project filter beyond 100 projects.',
    stripeReady: true,
    lineConnected: false,
    emailConnected: true,
    privacy: 'public',
    paused: false,
    archived: false,
    frequencyCapEnabled: true,
    frequencyCapPerWeek: 5,
    analyticsMeasurementId: 'G-CREATORS105',
    loginRequirement: 'line_required',
    assignedClProjectId: 'proj-tc-002'
  }
]

function buildInitialProjects(): HubProject[] {
  const base: HubProject[] = [
    { id: 'proj-shibuya', groupId: 'grp-lumaris', name: 'Shibuya Flagship', passCount: 2 },
    { id: 'proj-online', groupId: 'grp-lumaris', name: 'Online Salon 2026', passCount: 2 },
    { id: 'proj-vip-events', groupId: 'grp-lumaris', name: 'Winter Summit', passCount: 1 },
    { id: 'proj-guild-core', groupId: 'grp-innovative', name: 'Core Builders', isDefault: true, passCount: 2 }
  ]
  for (let i = 1; i <= 105; i += 1) {
    const code = String(i).padStart(3, '0')
    base.push({
      id: `proj-tc-${code}`,
      groupId: 'grp-tokyo-105',
      name: i === 105 ? 'Creator Showcase 105 (Tail)' : `Creator Studio ${code}`,
      isDefault: i === 1,
      passCount: i <= 2 || i === 105 ? 1 : 0
    })
  }
  return base
}

const INITIAL_PASSES: HubPassRecord[] = [
  {
    id: 'pass-lumaris-vip',
    groupId: 'grp-lumaris',
    projectId: 'proj-shibuya',
    name: 'Lumaris Gold Member Pass',
    status: 'listed',
    whoCanJoin: 'public',
    pricingMode: 'paid',
    priceJpy: 12000,
    billingCycle: 'yearly',
    taxMode: 'excluded',
    taxRatePercent: 10,
    maxSupply: 150,
    legacySaleQuantity: null,
    issuedCount: 42,
    orderCount: 42,
    activationDate: '2026-10-01',
    expirationDate: '2027-09-30',
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    coverImage: PRESET_COVER_ARTWORKS[0].url,
    otherImages: [PRESET_COVER_ARTWORKS[1].url],
    cardAccentColor: '#36499B',
    description: 'Annual community access across Shibuya events, monthly briefings, and member perks.',
    inviteUrl: 'https://scalably.app/g/lumaris-hub12/passes/pass-lumaris-vip',
    updatedAt: '2026-12-06 16:40',
    creatorUserId: 147
  },
  {
    id: 'pass-lumaris-private',
    groupId: 'grp-lumaris',
    projectId: 'proj-online',
    name: 'Founding Advisor Invite Pass',
    status: 'listed',
    whoCanJoin: 'private',
    pricingMode: 'free',
    priceJpy: 0,
    billingCycle: 'one_time',
    taxMode: 'excluded',
    taxRatePercent: 10,
    maxSupply: 30,
    legacySaleQuantity: null,
    issuedCount: 8,
    orderCount: 0,
    activationDate: '2026-11-10',
    expirationDate: null,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    coverImage: PRESET_COVER_ARTWORKS[1].url,
    otherImages: [],
    cardAccentColor: '#1F2937',
    description: 'Private pass issued by invite link only — never listed publicly in Store.',
    inviteUrl: 'https://scalably.app/g/lumaris-hub12/passes/pass-lumaris-private',
    updatedAt: '2026-12-05 11:15'
  },
  {
    id: 'pass-lumaris-legacy-unlinked',
    groupId: 'grp-lumaris',
    projectId: null,
    name: '2025 Early Supporter (Legacy Qty)',
    status: 'listed',
    whoCanJoin: 'group_members',
    pricingMode: 'paid',
    priceJpy: 3500,
    billingCycle: 'one_time',
    taxMode: 'included',
    taxRatePercent: 10,
    maxSupply: null,
    legacySaleQuantity: 80,
    issuedCount: 54,
    orderCount: 54,
    activationDate: '2025-11-01',
    expirationDate: null,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    coverImage: PRESET_COVER_ARTWORKS[2].url,
    otherImages: [],
    cardAccentColor: '#0F766E',
    description: 'Historical pass created prior to Project structure; retains legacy sale quantity independently.',
    inviteUrl: 'https://scalably.app/g/lumaris-hub12/passes/pass-lumaris-legacy-unlinked',
    updatedAt: '2026-12-03 09:20'
  },
  {
    id: 'pass-lumaris-draft',
    groupId: 'grp-lumaris',
    projectId: 'proj-vip-events',
    name: 'Winter Summit Paid Preview',
    status: 'draft',
    whoCanJoin: 'public',
    pricingMode: 'paid',
    priceJpy: 5000,
    billingCycle: 'one_time',
    taxMode: 'excluded',
    taxRatePercent: 10,
    maxSupply: 100,
    legacySaleQuantity: null,
    issuedCount: 0,
    orderCount: 0,
    activationDate: TODAY_ISO,
    expirationDate: null,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    coverImage: '',
    otherImages: [],
    cardAccentColor: '#36499B',
    description: 'Draft pass saved with only name — missing cover photo blocks Publish until completed.',
    inviteUrl: 'https://scalably.app/g/lumaris-hub12/passes/pass-lumaris-draft',
    updatedAt: '2026-12-07 08:05'
  },
  {
    id: 'pass-lumaris-unlisted-unused',
    groupId: 'grp-lumaris',
    projectId: 'proj-online',
    name: 'Spring Study Circle (0 Issued)',
    status: 'unlisted',
    whoCanJoin: 'group_members',
    pricingMode: 'free',
    priceJpy: 0,
    billingCycle: 'one_time',
    taxMode: 'excluded',
    taxRatePercent: 10,
    maxSupply: null,
    legacySaleQuantity: null,
    issuedCount: 0,
    orderCount: 0,
    activationDate: TODAY_ISO,
    expirationDate: null,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    coverImage: PRESET_COVER_ARTWORKS[3].url,
    otherImages: [],
    cardAccentColor: '#5B21B6',
    description: 'Published with 0 holders and 0 orders — eligible for deletion or relisting.',
    inviteUrl: 'https://scalably.app/g/lumaris-hub12/passes/pass-lumaris-unlisted-unused',
    updatedAt: '2026-12-04 14:30'
  },
  {
    id: 'pass-inn-free',
    groupId: 'grp-innovative',
    projectId: 'proj-guild-core',
    name: 'Builder Community Free Pass',
    status: 'listed',
    whoCanJoin: 'public',
    pricingMode: 'free',
    priceJpy: 0,
    billingCycle: 'one_time',
    taxMode: 'excluded',
    taxRatePercent: 10,
    maxSupply: null,
    legacySaleQuantity: null,
    issuedCount: 19,
    orderCount: 0,
    activationDate: '2026-11-01',
    expirationDate: null,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    coverImage: PRESET_COVER_ARTWORKS[2].url,
    otherImages: [],
    cardAccentColor: '#0F766E',
    description: 'Free pass works even when Stripe & LINE are not connected yet.',
    inviteUrl: 'https://scalably.app/g/innovative-tech/passes/pass-inn-free',
    updatedAt: '2026-12-06 10:00'
  },
  {
    id: 'pass-inn-paid-draft',
    groupId: 'grp-innovative',
    projectId: 'proj-guild-core',
    name: 'Pro Workshop Monthly Pass',
    status: 'draft',
    whoCanJoin: 'public',
    pricingMode: 'paid',
    priceJpy: 2400,
    billingCycle: 'monthly',
    taxMode: 'excluded',
    taxRatePercent: 10,
    maxSupply: 60,
    legacySaleQuantity: null,
    issuedCount: 0,
    orderCount: 0,
    activationDate: TODAY_ISO,
    expirationDate: null,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    coverImage: PRESET_COVER_ARTWORKS[0].url,
    otherImages: [],
    cardAccentColor: '#36499B',
    description: 'Draft saves without Stripe; Publishing checks Stripe readiness.',
    inviteUrl: 'https://scalably.app/g/innovative-tech/passes/pass-inn-paid-draft',
    updatedAt: '2026-12-06 18:10'
  },
  {
    id: 'pass-tc-tail',
    groupId: 'grp-tokyo-105',
    projectId: 'proj-tc-105',
    name: 'Creator Showcase 105 Access',
    status: 'listed',
    whoCanJoin: 'public',
    pricingMode: 'paid',
    priceJpy: 4800,
    billingCycle: 'one_time',
    taxMode: 'excluded',
    taxRatePercent: 10,
    maxSupply: 200,
    legacySaleQuantity: null,
    issuedCount: 15,
    orderCount: 15,
    activationDate: '2026-11-20',
    expirationDate: null,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    coverImage: PRESET_COVER_ARTWORKS[3].url,
    otherImages: [],
    cardAccentColor: '#5B21B6',
    description: 'Verifies Project filter shows projects beyond index 100 without truncation.',
    inviteUrl: 'https://scalably.app/g/tokyo-creators/passes/pass-tc-tail',
    updatedAt: '2026-12-05 19:00'
  }
]

interface StoreState {
  activeGroupId: string
  roleMode: GroupRoleMode
  groups: HubGroup[]
  projects: HubProject[]
  passes: HubPassRecord[]
  selectedPassId: string
  activeSettingsSection: HubSettingsSectionKey
  draftForm: PassFormDraft
  staleLockSimulation: boolean
}

function createEmptyDraft(group: HubGroup, existing?: HubPassRecord | null): PassFormDraft {
  if (existing) {
    return {
      editingId: existing.id,
      groupId: existing.groupId,
      projectId: existing.projectId,
      name: existing.name,
      pricingMode: existing.pricingMode,
      priceJpy: existing.pricingMode === 'paid' ? String(existing.priceJpy) : '',
      billingCycle: existing.billingCycle,
      whoCanJoin: existing.whoCanJoin,
      coverImage: existing.coverImage,
      otherImages: [...existing.otherImages],
      expirationEnabled: existing.expirationDate !== null,
      expirationDate: existing.expirationDate ?? '',
      activationDate: existing.activationDate || TODAY_ISO,
      timezone: existing.timezone || group.timezone,
      taxMode: existing.taxMode,
      taxRatePercent: existing.taxRatePercent,
      maxSupplyUnlimited: existing.maxSupply === null,
      maxSupply: existing.maxSupply === null ? '' : String(existing.maxSupply),
      cardAccentColor: existing.cardAccentColor || '#36499B',
      description: existing.description
    }
  }
  return {
    editingId: null,
    groupId: group.id,
    projectId: null,
    name: '',
    pricingMode: 'free',
    priceJpy: '',
    billingCycle: 'one_time',
    whoCanJoin: 'public',
    coverImage: '',
    otherImages: [],
    expirationEnabled: false,
    expirationDate: '',
    activationDate: TODAY_ISO,
    timezone: group.timezone,
    taxMode: 'excluded',
    taxRatePercent: 10,
    maxSupplyUnlimited: true,
    maxSupply: '',
    cardAccentColor: '#36499B',
    description: ''
  }
}

let store: StoreState = {
  activeGroupId: 'grp-lumaris',
  roleMode: 'CO',
  groups: INITIAL_GROUPS,
  projects: buildInitialProjects(),
  passes: INITIAL_PASSES,
  selectedPassId: 'pass-lumaris-vip',
  activeSettingsSection: 'channels',
  draftForm: createEmptyDraft(INITIAL_GROUPS[0], INITIAL_PASSES[0]),
  staleLockSimulation: false
}

const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((fn) => fn())
}

export function useGroupPassHubStore() {
  const [, setTick] = useState(0)
  useEffect(() => {
    const sub = () => setTick((t) => t + 1)
    listeners.add(sub)
    return () => {
      listeners.delete(sub)
    }
  }, [])
  return store
}

export function getCommunityListForShell(): ProjectCommunity[] {
  return store.groups.map((g) => ({
    id: g.id,
    name: g.name,
    initials: g.initials,
    accentBg: g.accentBg
  }))
}

export function getActiveGroup(): HubGroup {
  return store.groups.find((g) => g.id === store.activeGroupId) ?? store.groups[0]
}

export function getProjectsForGroup(groupId: string): HubProject[] {
  return store.projects.filter((p) => p.groupId === groupId)
}

export function getVisiblePassesForGroup(groupId: string): HubPassRecord[] {
  const list = store.passes.filter((p) => p.groupId === groupId)
  if (store.roleMode === 'CL') {
    const grp = store.groups.find((g) => g.id === groupId)
    if (grp?.assignedClProjectId) {
      return list.filter((p) => p.projectId === grp.assignedClProjectId)
    }
  }
  return list
}

export function getPassById(id: string): HubPassRecord | undefined {
  return store.passes.find((p) => p.id === id)
}

export function formatJpy(amount: number, isJa: boolean): string {
  if (!amount || amount <= 0) return isJa ? '無料' : 'FREE'
  return `¥${Math.round(amount).toLocaleString('ja-JP')}`
}

export function billingCycleLabel(cycle: PassBillingCycle, isJa: boolean): string {
  switch (cycle) {
    case 'monthly':
      return isJa ? '月額サブスク' : 'Monthly Subscription'
    case 'yearly':
      return isJa ? '年額サブスク' : 'Yearly Subscription'
    default:
      return isJa ? '買い切り (1回払い)' : 'One-time Purchase'
  }
}

export function whoCanJoinLabel(scope: PassJoinScope, isJa: boolean): string {
  switch (scope) {
    case 'private':
      return isJa ? 'プライベート（リンク限定）' : 'Private (Invite Link Only)'
    case 'group_members':
      return isJa ? 'グループメンバー限定' : 'Group Members Only'
    case 'pass_holder':
      return isJa ? '特定パス保有者限定' : 'Specific Pass Holder'
    default:
      return isJa ? '公開（ストア掲載可）' : 'Public'
  }
}

export function validateDraftForm(form: PassFormDraft, isJa: boolean): PublishFieldErrors {
  const errors: PublishFieldErrors = {}
  if (!form.name.trim()) {
    errors.name = isJa ? '下書き保存にはパス名の入力が必須です。' : 'Pass name is required to save a Draft.'
  }
  return errors
}

export function validatePublishForm(
  form: PassFormDraft,
  stripeReady: boolean,
  isJa: boolean
): PublishFieldErrors {
  const errors: PublishFieldErrors = {}
  if (!form.name.trim()) {
    errors.name = isJa ? 'パス名を入力してください。' : 'Enter a Pass name before publishing.'
  }
  if (!form.coverImage.trim()) {
    errors.coverImage = isJa ? '公開にはカバー画像が必須です。' : 'A Pass cover image is required to Publish.'
  }
  if (form.pricingMode === 'paid') {
    const parsed = Number(form.priceJpy)
    if (!Number.isInteger(parsed) || parsed <= 0) {
      errors.priceJpy = isJa
        ? '有料パスの価格は1円以上の整数で入力してください。'
        : 'Paid Pass price must be a positive whole JPY integer.'
    }
    if (!stripeReady) {
      errors.stripe = isJa
        ? '有料パスを公開するにはStripe決済設定の完了が必要です。'
        : 'Stripe payout setup must be completed before publishing a Paid Pass.'
    }
  }
  return errors
}

/**
 * Idempotent Backend Default Project resolver:
 * Ensures at most 1 Default Project per Group when CO skips Project selection.
 */
function ensureDefaultProjectForGroup(groupId: string): HubProject {
  const existing = store.projects.find((p) => p.groupId === groupId && p.isDefault)
  if (existing) return existing
  const newDefault: HubProject = {
    id: `proj-default-${groupId}`,
    groupId,
    name: 'Default Project',
    isDefault: true,
    passCount: 0
  }
  store = {
    ...store,
    projects: [...store.projects, newDefault]
  }
  return newDefault
}

export function getLockedFieldsForPass(pass: HubPassRecord | undefined) {
  const hasHoldersOrOrders = Boolean(pass && pass.status !== 'draft' && (pass.issuedCount > 0 || pass.orderCount > 0))
  return {
    hasHoldersOrOrders,
    lockPricingMode: hasHoldersOrOrders,
    lockPurchaseKind: hasHoldersOrOrders,
    lockDates: hasHoldersOrOrders,
    /** Price & subscription cadence remain editable for NEW buyers when paid */
    newBuyerTermsNotice: hasHoldersOrOrders && pass?.pricingMode === 'paid'
  }
}

export function computeAvailableInStore(pass: HubPassRecord): {
  mode: 'legacy' | 'max_supply' | 'unlimited'
  remaining: number | null
  limit: number | null
} {
  if (pass.legacySaleQuantity !== null) {
    return {
      mode: 'legacy',
      limit: pass.legacySaleQuantity,
      remaining: Math.max(0, pass.legacySaleQuantity - pass.issuedCount)
    }
  }
  if (pass.maxSupply !== null) {
    return {
      mode: 'max_supply',
      limit: pass.maxSupply,
      remaining: Math.max(0, pass.maxSupply - pass.issuedCount)
    }
  }
  return { mode: 'unlimited', limit: null, remaining: null }
}

export function switchHubGroup(groupId: string) {
  const grp = store.groups.find((g) => g.id === groupId)
  if (!grp) return
  const passes = getVisiblePassesForGroup(groupId)
  store = {
    ...store,
    activeGroupId: groupId,
    selectedPassId: passes[0]?.id ?? '',
    draftForm: createEmptyDraft(grp, passes[0] ?? null)
  }
  emit()
}

export function setHubRoleMode(roleMode: GroupRoleMode) {
  store = { ...store, roleMode }
  emit()
}

export function setSelectedPass(passId: string) {
  store = { ...store, selectedPassId: passId }
  emit()
}

export function startNewPassDraft() {
  const grp = getActiveGroup()
  store = {
    ...store,
    draftForm: createEmptyDraft(grp, null)
  }
  emit()
}

export function openPassInEditor(passId: string) {
  const pass = getPassById(passId)
  const grp = store.groups.find((g) => g.id === (pass?.groupId ?? store.activeGroupId)) ?? getActiveGroup()
  store = {
    ...store,
    activeGroupId: grp.id,
    selectedPassId: pass?.id ?? store.selectedPassId,
    draftForm: createEmptyDraft(grp, pass ?? null)
  }
  emit()
}

export function updateDraftForm(patch: Partial<PassFormDraft>) {
  store = {
    ...store,
    draftForm: { ...store.draftForm, ...patch }
  }
  emit()
}

export function savePassFromEditor(mode: 'draft' | 'publish', isJa: boolean): {
  ok: boolean
  errors: PublishFieldErrors
  savedPass?: HubPassRecord
} {
  const grp = getActiveGroup()
  const form = store.draftForm
  const errors =
    mode === 'draft'
      ? validateDraftForm(form, isJa)
      : validatePublishForm(form, grp.stripeReady, isJa)

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors }
  }

  const existing = form.editingId ? getPassById(form.editingId) : undefined
  const assignedProjectId = form.projectId ?? existing?.projectId ?? ensureDefaultProjectForGroup(grp.id).id
  const parsedPrice = form.pricingMode === 'paid' ? Math.max(0, Math.round(Number(form.priceJpy) || 0)) : 0
  const parsedMaxSupply = form.maxSupplyUnlimited ? null : Math.max(1, Math.round(Number(form.maxSupply) || 1))
  const locks = getLockedFieldsForPass(existing)

  const recordId = existing?.id ?? `pass-${Date.now().toString(36)}`
  const nextRecord: HubPassRecord = {
    id: recordId,
    groupId: grp.id,
    projectId: assignedProjectId,
    name: form.name.trim(),
    status: mode === 'publish' ? 'listed' : existing?.status === 'listed' || existing?.status === 'unlisted' ? existing.status : 'draft',
    whoCanJoin: form.whoCanJoin,
    pricingMode: locks.lockPricingMode && existing ? existing.pricingMode : form.pricingMode,
    priceJpy: parsedPrice,
    billingCycle:
      locks.lockPurchaseKind && existing
        ? existing.billingCycle === 'one_time'
          ? 'one_time'
          : form.billingCycle === 'one_time'
            ? existing.billingCycle
            : form.billingCycle
        : form.pricingMode === 'free'
          ? 'one_time'
          : form.billingCycle,
    taxMode: form.taxMode,
    taxRatePercent: form.taxRatePercent,
    maxSupply: parsedMaxSupply,
    legacySaleQuantity: existing?.legacySaleQuantity ?? null,
    issuedCount: existing?.issuedCount ?? 0,
    orderCount: existing?.orderCount ?? 0,
    activationDate: locks.lockDates && existing ? existing.activationDate : form.activationDate || TODAY_ISO,
    expirationDate:
      locks.lockDates && existing
        ? existing.expirationDate
        : form.expirationEnabled && form.expirationDate
          ? form.expirationDate
          : null,
    timezone: form.timezone || grp.timezone,
    coverImage: form.coverImage,
    otherImages: [...form.otherImages],
    cardAccentColor: form.cardAccentColor,
    description: form.description,
    inviteUrl: existing?.inviteUrl ?? `https://scalably.app/g/${grp.alias}/passes/${recordId}`,
    updatedAt: '2026-12-07 14:45'
  }

  const nextPasses = existing
    ? store.passes.map((p) => (p.id === existing.id ? nextRecord : p))
    : [nextRecord, ...store.passes]

  store = {
    ...store,
    passes: nextPasses,
    selectedPassId: nextRecord.id,
    draftForm: createEmptyDraft(grp, nextRecord)
  }
  emit()
  return { ok: true, errors: {}, savedPass: nextRecord }
}

export function togglePassListing(passId: string, isJa: boolean): {
  ok: boolean
  reason?: string
  needsStripe?: boolean
} {
  const pass = getPassById(passId)
  if (!pass) return { ok: false, reason: isJa ? 'パスが見つかりません。' : 'Pass not found.' }
  const grp = store.groups.find((g) => g.id === pass.groupId) ?? getActiveGroup()

  if (pass.status === 'listed') {
    store = {
      ...store,
      passes: store.passes.map((p) => (p.id === passId ? { ...p, status: 'unlisted' } : p))
    }
    emit()
    return { ok: true }
  }

  if (pass.pricingMode === 'paid' && !grp.stripeReady) {
    return {
      ok: false,
      needsStripe: true,
      reason: isJa
        ? 'Stripe決済が無効になっているため、有料パスをストア掲載 (List) できません。支払い設定を確認してください。'
        : 'Stripe payouts are currently disconnected. Reconnect Stripe before listing this Paid Pass.'
    }
  }

  store = {
    ...store,
    passes: store.passes.map((p) => (p.id === passId ? { ...p, status: 'listed' } : p))
  }
  emit()
  return { ok: true }
}

export function serverDeletePass(passId: string, isJa: boolean): {
  ok: boolean
  blockedByServer: boolean
  reason?: string
} {
  const pass = getPassById(passId)
  if (!pass) return { ok: false, blockedByServer: false, reason: isJa ? 'パスが見つかりません。' : 'Pass not found.' }

  // Simulate server re-check catching recent concurrent claim/order even when FE thinks count was 0
  const effectiveIssued = store.staleLockSimulation && pass.status !== 'draft' ? Math.max(1, pass.issuedCount) : pass.issuedCount
  const effectiveOrders = store.staleLockSimulation && pass.status !== 'draft' ? Math.max(1, pass.orderCount) : pass.orderCount

  if (pass.status !== 'draft' && (effectiveIssued > 0 || effectiveOrders > 0)) {
    return {
      ok: false,
      blockedByServer: true,
      reason: isJa
        ? `サーバー検証により削除できません（発行済み ${effectiveIssued}件・注文 ${effectiveOrders}件が存在します）。代わりに「非公開 (Unlist)」をご利用ください。`
        : `Blocked by server policy: this Pass has ${effectiveIssued} holder(s) and ${effectiveOrders} order(s). Use Unlist instead to preserve purchase history.`
    }
  }

  const remaining = store.passes.filter((p) => p.id !== passId)
  const fallbackPass = remaining.find((p) => p.groupId === store.activeGroupId) ?? remaining[0]
  store = {
    ...store,
    passes: remaining,
    selectedPassId: store.selectedPassId === passId ? (fallbackPass?.id ?? '') : store.selectedPassId
  }
  emit()
  return { ok: true, blockedByServer: false }
}

export function setSettingsSection(section: HubSettingsSectionKey) {
  store = { ...store, activeSettingsSection: section }
  emit()
}

export function updateActiveGroupSettings(patch: Partial<HubGroup>) {
  store = {
    ...store,
    groups: store.groups.map((g) => (g.id === store.activeGroupId ? { ...g, ...patch } : g))
  }
  emit()
}

export function toggleStaleServerSimulation(enabled: boolean) {
  store = { ...store, staleLockSimulation: enabled }
  emit()
}

export function handleHubShellNav(item: ProjectNavItem, navigateFn: (frameId: string) => void) {
  if (item.key === 'marketing') {
    setSettingsSection('channels')
    navigateFn(PASS_HUB_FRAME_IDS.settings)
    return
  }
  if (item.frameId) {
    navigateFn(item.frameId)
  }
}
