/**
 * FEAT-003-01 Group Passes & CO Flow shared reactive store.
 * Powers co-passes-list, co-pass-editor, co-pass-detail, and co-group-settings.
 */
import { useEffect, useState } from 'react'

export type PassPriceType = 'free' | 'paid'
export type PassBillingCycle = 'one_time' | 'monthly' | 'yearly'
export type PassVisibility = 'public' | 'members' | 'pass_holder' | 'private'
export type PassLifecycleStatus = 'draft' | 'listed' | 'unlisted'

export interface CoProject {
  id: string
  name: string
  isDefault?: boolean
}

export interface CoPassItem {
  id: string
  name: string
  status: PassLifecycleStatus
  priceType: PassPriceType
  priceJpy: number
  billingCycle: PassBillingCycle
  whoCanJoin: PassVisibility
  coverUrl: string
  extraImages: string[]
  description: string
  activationDate: string
  expirationDate: string
  noExpiration: boolean
  timezone: string
  taxMode: 'excluded' | 'included'
  maxSupply: number
  noSupplyLimit: boolean
  issuedCount: number
  ordersCount: number
  projectId: string | null
  legacySaleQty?: number | null
  cardColor: string
  updatedAt: string
}

export interface CoGroupConfig {
  id: string
  name: string
  alias: string
  privacy: 'public' | 'private' | 'invite'
  paused: boolean
  archived: boolean
  stripeReady: boolean
  lineConnected: boolean
  emailConnected: boolean
  frequencyCapPerWeek: number
  multiProjectMode: boolean
  projects: CoProject[]
}

export interface CoPassesState {
  group: CoGroupConfig
  passes: CoPassItem[]
  selectedPassId: string
  editorMode: 'create' | 'edit'
}

export const CO_PASSES_CHANGED = 'scalably-co-passes-changed'

const SAMPLE_COVERS = [
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=640&q=80',
  'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=640&q=80',
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=640&q=80',
  'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=640&q=80'
]

export const CARD_COLOR_PALETTE = [
  '#1F2937',
  '#36499B',
  '#0F766E',
  '#7C2D12',
  '#4C1D95',
  '#1E3A5F'
]

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10)
}

const DEFAULT_PROJECTS: CoProject[] = [
  { id: 'proj-default', name: 'Default Project', isDefault: true },
  { id: 'proj-roastery', name: 'Lumaris Roastery Club' },
  { id: 'proj-vip', name: 'Tokyo VIP Lounge' }
]

const INITIAL_PASSES: CoPassItem[] = [
  {
    id: 'pass-coffee-09',
    name: 'Coffee Lover Pass 09',
    status: 'listed',
    priceType: 'free',
    priceJpy: 0,
    billingCycle: 'one_time',
    whoCanJoin: 'public',
    coverUrl: SAMPLE_COVERS[0],
    extraImages: [SAMPLE_COVERS[1]],
    description:
      'Complimentary community membership pass granting member portal access, tasting notes, and priority event updates.',
    activationDate: '2026-10-01',
    expirationDate: '',
    noExpiration: true,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    taxMode: 'excluded',
    maxSupply: 100,
    noSupplyLimit: true,
    issuedCount: 0,
    ordersCount: 0,
    projectId: 'proj-default',
    legacySaleQty: null,
    cardColor: '#1F2937',
    updatedAt: '2026-12-06T09:30:00Z'
  },
  {
    id: 'pass-gold-sub',
    name: 'Lumaris Gold Membership',
    status: 'listed',
    priceType: 'paid',
    priceJpy: 3800,
    billingCycle: 'monthly',
    whoCanJoin: 'public',
    coverUrl: SAMPLE_COVERS[1],
    extraImages: [SAMPLE_COVERS[2]],
    description:
      'Monthly roastery pass with member-only seasonal beans, store discounts, and priority tasting reservations.',
    activationDate: '2026-11-01',
    expirationDate: '',
    noExpiration: true,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    taxMode: 'excluded',
    maxSupply: 200,
    noSupplyLimit: false,
    issuedCount: 14,
    ordersCount: 9,
    projectId: 'proj-roastery',
    legacySaleQty: null,
    cardColor: '#36499B',
    updatedAt: '2026-12-07T02:15:00Z'
  },
  {
    id: 'pass-private-vip',
    name: 'VIP Backstage Secret Pass',
    status: 'listed',
    priceType: 'free',
    priceJpy: 0,
    billingCycle: 'one_time',
    whoCanJoin: 'private',
    coverUrl: SAMPLE_COVERS[2],
    extraImages: [],
    description:
      'Private pass hidden from Storefront. Accessible strictly via direct invite URL for invited creators.',
    activationDate: '2026-12-01',
    expirationDate: '2027-03-31',
    noExpiration: false,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    taxMode: 'excluded',
    maxSupply: 50,
    noSupplyLimit: false,
    issuedCount: 4,
    ordersCount: 0,
    projectId: 'proj-vip',
    legacySaleQty: null,
    cardColor: '#1E3A5F',
    updatedAt: '2026-12-05T16:40:00Z'
  },
  {
    id: 'pass-legacy-autumn',
    name: 'Autumn Roastery Tasting (Legacy)',
    status: 'listed',
    priceType: 'paid',
    priceJpy: 2500,
    billingCycle: 'one_time',
    whoCanJoin: 'members',
    coverUrl: SAMPLE_COVERS[3],
    extraImages: [],
    description: 'Legacy pass retaining original sale quantity limits without altering historical orders.',
    activationDate: '2026-09-15',
    expirationDate: '',
    noExpiration: true,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    taxMode: 'included',
    maxSupply: 150,
    noSupplyLimit: false,
    issuedCount: 28,
    ordersCount: 22,
    projectId: null, // Legacy pass not linked to any project
    legacySaleQty: 120,
    cardColor: '#7C2D12',
    updatedAt: '2026-11-28T11:10:00Z'
  },
  {
    id: 'pass-draft-spring',
    name: 'Spring Founder Preview Draft',
    status: 'draft',
    priceType: 'paid',
    priceJpy: 5000,
    billingCycle: 'yearly',
    whoCanJoin: 'public',
    coverUrl: '',
    extraImages: [],
    description: '',
    activationDate: todayIsoDate(),
    expirationDate: '',
    noExpiration: true,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    taxMode: 'excluded',
    maxSupply: 100,
    noSupplyLimit: true,
    issuedCount: 0,
    ordersCount: 0,
    projectId: 'proj-default',
    legacySaleQty: null,
    cardColor: '#0F766E',
    updatedAt: '2026-12-07T04:00:00Z'
  },
  {
    id: 'pass-unlisted-holiday',
    name: 'Holiday Tasting Special',
    status: 'unlisted',
    priceType: 'paid',
    priceJpy: 4200,
    billingCycle: 'one_time',
    whoCanJoin: 'public',
    coverUrl: SAMPLE_COVERS[1],
    extraImages: [],
    description: 'Seasonal limited pass currently unlisted from the storefront.',
    activationDate: '2026-12-01',
    expirationDate: '',
    noExpiration: true,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    taxMode: 'excluded',
    maxSupply: 60,
    noSupplyLimit: false,
    issuedCount: 0,
    ordersCount: 0,
    projectId: 'proj-roastery',
    legacySaleQty: null,
    cardColor: '#4C1D95',
    updatedAt: '2026-12-04T08:20:00Z'
  }
]

const initialState: CoPassesState = {
  group: {
    id: 'grp-lumaris',
    name: 'Lumaris Community',
    alias: 'lumaris-hub12',
    privacy: 'public',
    paused: false,
    archived: false,
    stripeReady: true,
    lineConnected: false,
    emailConnected: true,
    frequencyCapPerWeek: 3,
    multiProjectMode: true,
    projects: DEFAULT_PROJECTS
  },
  passes: INITIAL_PASSES,
  selectedPassId: INITIAL_PASSES[0].id,
  editorMode: 'edit'
}

let memoryState: CoPassesState = structuredClone(initialState)

function emitChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(CO_PASSES_CHANGED))
  }
}

export function getCoPassesState(): CoPassesState {
  return memoryState
}

export function updateCoPassesState(updater: (prev: CoPassesState) => CoPassesState) {
  memoryState = updater(memoryState)
  emitChange()
}

export function startNewCoPassDraft() {
  updateCoPassesState((prev) => ({
    ...prev,
    editorMode: 'create'
  }))
}

export function selectCoPassForEdit(passId: string) {
  updateCoPassesState((prev) => ({
    ...prev,
    selectedPassId: passId,
    editorMode: 'edit'
  }))
}

export function selectCoPassForDetail(passId: string) {
  updateCoPassesState((prev) => ({
    ...prev,
    selectedPassId: passId
  }))
}

export function createBlankPassTemplate(): CoPassItem {
  return {
    id: `pass-${Date.now().toString(36)}`,
    name: '',
    status: 'draft',
    priceType: 'free',
    priceJpy: 0,
    billingCycle: 'one_time',
    whoCanJoin: 'public',
    coverUrl: '',
    extraImages: [],
    description: '',
    activationDate: todayIsoDate(),
    expirationDate: '',
    noExpiration: true,
    timezone: '(UTC+09:00) Osaka, Sapporo, Tokyo',
    taxMode: 'excluded',
    maxSupply: 100,
    noSupplyLimit: true,
    issuedCount: 0,
    ordersCount: 0,
    projectId: null, // Optional: omitted so backend binds Default Project automatically
    legacySaleQty: null,
    cardColor: '#36499B',
    updatedAt: new Date().toISOString()
  }
}

export function formatJpy(amount: number): string {
  return `¥${Math.max(0, Math.round(amount || 0)).toLocaleString('en-US')}`
}

export function useCoPassesStore(): CoPassesState {
  const [state, setState] = useState<CoPassesState>(() => getCoPassesState())
  useEffect(() => {
    const sync = () => setState(getCoPassesState())
    window.addEventListener(CO_PASSES_CHANGED, sync)
    return () => window.removeEventListener(CO_PASSES_CHANGED, sync)
  }, [])
  return state
}

export function getSampleCoverByIndex(idx: number): string {
  return SAMPLE_COVERS[idx % SAMPLE_COVERS.length]
}
