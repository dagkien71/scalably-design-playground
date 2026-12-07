import React from 'react'
import { LockIcon, StatusBadge } from '@scalably/ui'
import { type ProjectNavSection } from '../ScalablyProjectShell'

export type PassStatus = 'draft' | 'listed' | 'unlisted'
export type PassPrivacy = 'public' | 'private'
export type BillingCycle = 'one-time' | 'monthly' | 'yearly'
export type ExpirationType = 'none' | 'date' | 'duration'

export interface GroupPassItem {
  id: string
  name: string
  status: PassStatus
  privacy: PassPrivacy
  isPaid: boolean
  priceJpy: number
  billingCycle: BillingCycle
  projectId: string | null
  projectName: string | null
  holdersCount: number
  ordersCount: number
  maxSupply: number | null
  legacySaleQuantity: number | null
  expirationType: ExpirationType
  expirationValue: string
  cardColor: string
  coverLabel: string
  coverGradient: string
  description: string
  activationDate: string
  timezone: string
  taxIncluded: boolean
}

export interface GroupProjectOption {
  id: string
  name: string
  isDefault?: boolean
}

/**
 * Generates 105+ projects so Project Filter behavior validates:
 * - No 100-item truncation
 * - Conditional visibility (hidden when group has 0 or 1 project)
 * - Unassigned legacy passes preserved when "All" is selected
 */
export const GROUP_PROJECTS_MULTI: GroupProjectOption[] = [
  { id: 'proj-default', name: 'Default Project', isDefault: true },
  { id: 'proj-vip', name: 'VIP Membership 2026' },
  { id: 'proj-summer', name: 'Summer Arena Pass' },
  ...Array.from({ length: 102 }, (_, i) => ({
    id: `proj-extra-${i + 4}`,
    name: `Partner Track ${String(i + 4).padStart(3, '0')}`
  }))
]

export const GROUP_PROJECTS_SINGLE: GroupProjectOption[] = [
  { id: 'proj-default', name: 'Default Project', isDefault: true }
]

/** Sidebar sections modeled strictly on Live UI Root (`auth-community-147*.png`) */
export const FEAT003_NAV_SECTIONS: ProjectNavSection[] = [
  {
    id: 'shop',
    titleEn: 'Shop',
    titleJa: 'ショップ',
    items: [
      {
        key: 'passes',
        labelEn: 'Passes',
        labelJa: 'パス管理',
        icon: 'passes',
        frameId: 'feat003-passes-list'
      },
      {
        key: 'store',
        labelEn: 'Product List',
        labelJa: '商品一覧',
        icon: 'store'
      },
      {
        key: 'orders',
        labelEn: 'Orders History',
        labelJa: '注文履歴',
        icon: 'orders'
      },
      {
        key: 'about',
        labelEn: 'About Us',
        labelJa: 'グループ概要',
        icon: 'portal'
      }
    ]
  },
  {
    id: 'campaign',
    titleEn: 'Campaign',
    titleJa: 'キャンペーン',
    items: [
      {
        key: 'campaign',
        labelEn: 'Campaigns',
        labelJa: 'キャンペーン一覧',
        icon: 'campaign'
      },
      {
        key: 'links',
        labelEn: 'Tracking Links',
        labelJa: '計測リンク',
        icon: 'links'
      }
    ]
  },
  {
    id: 'admin',
    titleEn: 'Group',
    titleJa: 'グループ設定',
    items: [
      {
        key: 'settings',
        labelEn: 'Group Settings',
        labelJa: 'グループ設定',
        icon: 'settings',
        frameId: 'feat003-group-settings'
      }
    ]
  }
]

export const PASS_COLOR_SWATCHES = [
  { value: '#36499B', label: 'Scalably Indigo' },
  { value: '#1E293B', label: 'Midnight Slate' },
  { value: '#0F172A', label: 'Deep Obsidian' },
  { value: '#1F4E5F', label: 'Ocean Teal' },
  { value: '#4338CA', label: 'Royal Cobalt' }
] as const

export const INITIAL_GROUP_PASSES: GroupPassItem[] = [
  {
    id: 'pass-001',
    name: 'Lumaris Official Member Pass',
    status: 'listed',
    privacy: 'public',
    isPaid: false,
    priceJpy: 0,
    billingCycle: 'one-time',
    projectId: 'proj-default',
    projectName: 'Default Project',
    holdersCount: 148,
    ordersCount: 148,
    maxSupply: 500,
    legacySaleQuantity: null,
    expirationType: 'none',
    expirationValue: '',
    cardColor: '#36499B',
    coverLabel: 'LUM-01',
    coverGradient: 'linear-gradient(145deg, #172554 0%, #36499B 65%, #4F68C9 100%)',
    description: 'Standard community membership pass for all Lumaris members.',
    activationDate: '2026-01-01',
    timezone: 'Asia/Tokyo',
    taxIncluded: true
  },
  {
    id: 'pass-002',
    name: 'Dream Partner Pro (Monthly)',
    status: 'listed',
    privacy: 'public',
    isPaid: true,
    priceJpy: 2500,
    billingCycle: 'monthly',
    projectId: 'proj-vip',
    projectName: 'VIP Membership 2026',
    holdersCount: 34,
    ordersCount: 68,
    maxSupply: 200,
    legacySaleQuantity: 180,
    expirationType: 'duration',
    expirationValue: '30 days',
    cardColor: '#1E293B',
    coverLabel: 'PRO-M',
    coverGradient: 'linear-gradient(145deg, #0F172A 0%, #1E293B 60%, #334155 100%)',
    description: 'Monthly recurring partner pass with exclusive store perks.',
    activationDate: '2026-02-01',
    timezone: 'Asia/Tokyo',
    taxIncluded: true
  },
  {
    id: 'pass-003',
    name: 'VIP Backstage Invite Only',
    status: 'listed',
    privacy: 'private',
    isPaid: false,
    priceJpy: 0,
    billingCycle: 'one-time',
    projectId: 'proj-summer',
    projectName: 'Summer Arena Pass',
    holdersCount: 0,
    ordersCount: 0,
    maxSupply: 50,
    legacySaleQuantity: null,
    expirationType: 'date',
    expirationValue: '2026-12-31',
    cardColor: '#0F172A',
    coverLabel: 'VIP-PRV',
    coverGradient: 'linear-gradient(145deg, #090D16 0%, #1E293B 70%, #36499B 100%)',
    description: 'Private pass accessible only via direct invite link. Not visible in Store.',
    activationDate: '2026-06-01',
    timezone: 'Asia/Tokyo',
    taxIncluded: true
  },
  {
    id: 'pass-004',
    name: 'Annual Supporter 2026 Draft',
    status: 'draft',
    privacy: 'public',
    isPaid: true,
    priceJpy: 12000,
    billingCycle: 'yearly',
    projectId: null,
    projectName: null,
    holdersCount: 0,
    ordersCount: 0,
    maxSupply: null,
    legacySaleQuantity: null,
    expirationType: 'none',
    expirationValue: '',
    cardColor: '#1F4E5F',
    coverLabel: 'SUP-26',
    coverGradient: 'linear-gradient(145deg, #0F2933 0%, #1F4E5F 60%, #2D6A7E 100%)',
    description: 'Draft pass saved with name only before cover & Stripe completion.',
    activationDate: '2026-03-01',
    timezone: 'Asia/Tokyo',
    taxIncluded: true
  },
  {
    id: 'pass-005',
    name: 'Autumn Archive Legacy Pass',
    status: 'unlisted',
    privacy: 'public',
    isPaid: true,
    priceJpy: 5000,
    billingCycle: 'one-time',
    projectId: null,
    projectName: null,
    holdersCount: 12,
    ordersCount: 12,
    maxSupply: null,
    legacySaleQuantity: 100,
    expirationType: 'none',
    expirationValue: '',
    cardColor: '#4338CA',
    coverLabel: 'LEG-05',
    coverGradient: 'linear-gradient(145deg, #1E1B4B 0%, #3730A3 65%, #4F46E5 100%)',
    description: 'Unlisted legacy pass without project attachment; preserves legacy sale quantity.',
    activationDate: '2025-10-01',
    timezone: 'Asia/Tokyo',
    taxIncluded: false
  }
]

export function formatJpy(amount: number, isJa = false): string {
  const safe = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0))
  if (safe === 0) return isJa ? '無料' : 'FREE'
  return `¥${safe.toLocaleString('en-US')}`
}

export function billingCycleLabel(cycle: BillingCycle, isJa = false): string {
  if (cycle === 'monthly') return isJa ? '月額サブスク' : 'Monthly'
  if (cycle === 'yearly') return isJa ? '年額サブスク' : 'Yearly'
  return isJa ? '買い切り' : 'One-time'
}

/**
 * UI Root Membership Card Bezel Frame (`auth-access-limited-cards.png` & `auth-community-project-create-pass.png`):
 * Outer crisp `#FFFFFF` frame with the signature twin punch-hole header and portrait artwork panel.
 */
export function Feat003PassCardFrame({
  name,
  coverLabel,
  cardColor,
  coverGradient,
  isPaid,
  priceJpy,
  billingCycle,
  privacy,
  isJa = false,
  compact = false
}: {
  name: string
  coverLabel: string
  cardColor: string
  coverGradient?: string
  isPaid: boolean
  priceJpy: number
  billingCycle: BillingCycle
  privacy: PassPrivacy
  isJa?: boolean
  compact?: boolean
}) {
  return (
    <div
      data-figma-component="Scalably / Card / Item"
      className={`bg-white border border-[#E6E8EC] rounded-lg min-w-0 ${
        compact ? 'p-2' : 'p-3'
      }`}
    >
      {/* Signature twin punch-hole top strip matching UI Root cards */}
      <div className="flex items-center justify-center gap-2 pb-2">
        <span className="w-2 h-2 rounded-full bg-[#F1F3F6] border border-[#E6E8EC]" />
        <span className="w-10 h-1.5 rounded-full bg-[#F1F3F6] border border-[#E6E8EC]" />
        <span className="w-2 h-2 rounded-full bg-[#F1F3F6] border border-[#E6E8EC]" />
      </div>

      {/* Framed Pass Artwork */}
      <div
        className={`relative rounded-md flex flex-col justify-between text-white ${
          compact ? 'aspect-[4/3] p-2.5' : 'aspect-[4/3] p-3.5'
        }`}
        style={{
          background: coverGradient || cardColor
        }}
      >
        <div className="flex items-center justify-between gap-1.5 min-w-0">
          <span className="text-[10px] font-medium tracking-wider uppercase opacity-90 truncate">
            {coverLabel || 'PASS'}
          </span>
          {privacy === 'private' && (
            <span className="inline-flex items-center gap-1 bg-black/35 text-white text-[10px] px-1.5 py-0.5 rounded">
              <LockIcon className="w-2.5 h-2.5" />
              {isJa ? '非公開' : 'Private'}
            </span>
          )}
        </div>

        <div className="min-w-0 space-y-0.5">
          <div className="text-[11px] uppercase tracking-wider opacity-75">
            {isJa ? 'メンバーシップパス' : 'Membership Pass'}
          </div>
          <div
            className={`font-medium leading-snug line-clamp-2 ${
              compact ? 'text-[13px]' : 'text-[15px]'
            }`}
          >
            {name.trim() || (isJa ? '無題のパス' : 'Untitled Pass')}
          </div>
        </div>
      </div>

      {/* Price Strip below artwork matching UI Root */}
      <div className="pt-2.5 flex items-center justify-between gap-2 min-w-0">
        <span className="text-[13px] font-medium text-[#36499B] truncate">
          {isPaid ? formatJpy(priceJpy, isJa) : isJa ? '無料' : 'FREE'}
        </span>
        {isPaid && (
          <StatusBadge status="info" variant="soft" size="sm" className="!rounded !text-[10px]">
            {billingCycleLabel(billingCycle, isJa)}
          </StatusBadge>
        )}
      </div>
    </div>
  )
}

/**
 * UI Root Zebra Info Table (`auth-community-project-pass-detail.png`):
 * Alternating `#F8FAFF` and `#FFFFFF` rows wrapped in a crisp `1px` `#E6E8EC` frame.
 */
export interface ZebraRow {
  key: string
  label: string
  value: React.ReactNode
  action?: React.ReactNode
}

export function Feat003ZebraTable({ rows }: { rows: ZebraRow[] }) {
  return (
    <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
      {rows.map((row, idx) => (
        <div
          key={row.key}
          className={`px-3.5 py-2.5 flex items-center justify-between gap-3 min-w-0 ${
            idx % 2 === 0 ? 'bg-[#F8FAFF]' : 'bg-white'
          } ${idx === 0 ? 'rounded-t-lg' : ''} ${idx === rows.length - 1 ? 'rounded-b-lg' : ''}`}
        >
          <div className="flex flex-1 flex-wrap items-center gap-x-4 gap-y-0.5 min-w-0">
            <span className="text-[12px] text-[#777E90] w-[150px] shrink-0">{row.label}</span>
            <span className="text-[13px] font-medium text-[#232323] min-w-0 break-words flex-1">
              {row.value}
            </span>
          </div>
          {row.action && <div className="shrink-0">{row.action}</div>}
        </div>
      ))}
    </div>
  )
}
