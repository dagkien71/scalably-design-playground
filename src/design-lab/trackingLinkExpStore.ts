import { useEffect, useState } from 'react'

export type LinkExpireAction = 'show_expired_page' | 'redirect_fallback'

export interface TrackingLinkRecord {
  id: string
  name: string
  shortCode: string
  destinationUrl: string
  totalClicks: number
  uniqueClicks: number
  joinedCount: number
  conversions: number
  expirationEnabled: boolean
  /** UTC Unix timestamp in milliseconds (per CR-003-01 backend spec) */
  expiresAtMs: number | null
  /** IANA timezone saved with the link (e.g. 'Asia/Tokyo', 'Asia/Ho_Chi_Minh') */
  timezone: string
  /** Strictly ONLY the 2 REQ-003 (04/12/2026) approved options */
  onExpireAction: LinkExpireAction
  fallbackUrl: string
  hasPriorValidAttribution: boolean
  updatedAt: string
}

export interface ClickSimulationLog {
  linkId: string
  linkName: string
  atMs: number
  expired: boolean
  action: 'normal_redirect' | 'show_expired_page' | 'redirect_fallback'
  targetUrl?: string
  attributionRecorded: boolean
  priorAttributionPreserved: boolean
}

export interface TrackingLinkExpState {
  links: TrackingLinkRecord[]
  editingLinkId: string | null
  creatingNew: boolean
  previewLinkId: string
  lastClickSim: ClickSimulationLog | null
}

export const CR003_FRAME_IDS = {
  list: 'cr003-tracking-links-list',
  editor: 'cr003-tracking-link-editor',
  expiredPage: 'cr003-link-expired-page'
} as const

export function getBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Tokyo'
  } catch {
    return 'Asia/Tokyo'
  }
}

export function isTrackingLinkExpired(link: TrackingLinkRecord, nowMs = Date.now()): boolean {
  if (!link.expirationEnabled || link.expiresAtMs == null) return false
  return nowMs >= link.expiresAtMs
}

export function formatMsInTimezone(ms: number | null, tz: string, isJa: boolean): string {
  if (ms == null || !Number.isFinite(ms)) return isJa ? '期限なし' : 'No expiration'
  try {
    return new Intl.DateTimeFormat(isJa ? 'ja-JP' : 'en-US', {
      timeZone: tz,
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(new Date(ms))
  } catch {
    return new Date(ms).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
  }
}

export function msToLocalDateParts(ms: number | null, tz: string): { date: string; time: string } {
  const target = ms != null && Number.isFinite(ms) ? new Date(ms) : new Date(Date.now() + 7 * 86400 * 1000)
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).formatToParts(target)
    const get = (t: string) => parts.find((p) => p.type === t)?.value || '00'
    const hh = get('hour') === '24' ? '00' : get('hour')
    return {
      date: `${get('year')}-${get('month')}-${get('day')}`,
      time: `${hh}:${get('minute')}`
    }
  } catch {
    const iso = target.toISOString()
    return { date: iso.slice(0, 10), time: iso.slice(11, 16) }
  }
}

/**
 * Convert YYYY-MM-DD + HH:mm in the given IANA timezone to UTC Unix timestamp (ms).
 * Uses Intl offset calculation so browser/selected timezone maps cleanly to UTC ms.
 */
export function localDatePartsToUtcMs(dateStr: string, timeStr: string, tz: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr) || !/^\d{2}:\d{2}$/.test(timeStr)) return null
  const [y, m, d] = dateStr.split('-').map(Number)
  const [hh, mm] = timeStr.split(':').map(Number)
  const naiveUtc = Date.UTC(y, m - 1, d, hh, mm, 0, 0)
  try {
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    })
    const parts = fmt.formatToParts(new Date(naiveUtc))
    const get = (t: string) => Number(parts.find((p) => p.type === t)?.value || 0)
    const tzHour = get('hour') === 24 ? 0 : get('hour')
    const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), tzHour, get('minute'), get('second'))
    const offsetMs = asUtc - naiveUtc
    return naiveUtc - offsetMs
  } catch {
    return naiveUtc
  }
}

export function isValidHttpUrl(raw: string): boolean {
  const s = raw.trim()
  if (!s) return false
  try {
    const u = new URL(s)
    return u.protocol === 'https:' || u.protocol === 'http:'
  } catch {
    return false
  }
}

const NOW_BASE = Date.now()
const DEFAULT_TZ = getBrowserTimezone()

const INITIAL_LINKS: TrackingLinkRecord[] = [
  {
    id: 'tl-spring-vip',
    name: 'Spring Pass Launch · Discord',
    shortCode: 'spring-vip',
    destinationUrl: 'https://lumaris.scalably.com/passes/spring-vip',
    totalClicks: 1284,
    uniqueClicks: 912,
    joinedCount: 146,
    conversions: 89,
    expirationEnabled: true,
    expiresAtMs: NOW_BASE + 5 * 24 * 60 * 60 * 1000,
    timezone: DEFAULT_TZ,
    onExpireAction: 'show_expired_page',
    fallbackUrl: '',
    hasPriorValidAttribution: true,
    updatedAt: '2026-12-07T09:15:00.000Z'
  },
  {
    id: 'tl-flash-24h',
    name: 'Early Bird Flash Promo',
    shortCode: 'flash-24h',
    destinationUrl: 'https://lumaris.scalably.com/passes/early-bird',
    totalClicks: 842,
    uniqueClicks: 619,
    joinedCount: 94,
    conversions: 61,
    expirationEnabled: true,
    expiresAtMs: NOW_BASE - 18 * 60 * 60 * 1000,
    timezone: 'Asia/Tokyo',
    onExpireAction: 'redirect_fallback',
    fallbackUrl: 'https://lumaris.scalably.com/store',
    hasPriorValidAttribution: true,
    updatedAt: '2026-12-06T14:30:00.000Z'
  },
  {
    id: 'tl-ref-tokyo',
    name: 'Member Referral · Event QR',
    shortCode: 'ref-tokyo',
    destinationUrl: 'https://lumaris.scalably.com/passes/tokyo-2026',
    totalClicks: 519,
    uniqueClicks: 388,
    joinedCount: 72,
    conversions: 40,
    expirationEnabled: true,
    expiresAtMs: NOW_BASE - 3 * 24 * 60 * 60 * 1000,
    timezone: 'Asia/Tokyo',
    onExpireAction: 'show_expired_page',
    fallbackUrl: '',
    hasPriorValidAttribution: true,
    updatedAt: '2026-12-04T11:00:00.000Z'
  },
  {
    id: 'tl-invite-main',
    name: 'Legacy Community Invite',
    shortCode: 'invite-main',
    destinationUrl: 'https://lumaris.scalably.com/join',
    totalClicks: 2410,
    uniqueClicks: 1805,
    joinedCount: 312,
    conversions: 158,
    expirationEnabled: false,
    expiresAtMs: null,
    timezone: DEFAULT_TZ,
    onExpireAction: 'show_expired_page',
    fallbackUrl: '',
    hasPriorValidAttribution: true,
    updatedAt: '2026-11-28T08:00:00.000Z'
  }
]

let sharedState: TrackingLinkExpState = {
  links: INITIAL_LINKS,
  editingLinkId: INITIAL_LINKS[0].id,
  creatingNew: false,
  previewLinkId: INITIAL_LINKS[2].id,
  lastClickSim: null
}

const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((fn) => fn())
}

export function updateTrackingLinkExpState(
  updater: (prev: TrackingLinkExpState) => TrackingLinkExpState
) {
  sharedState = updater(sharedState)
  emit()
}

export function selectLinkForEdit(linkId: string) {
  updateTrackingLinkExpState((prev) => ({
    ...prev,
    editingLinkId: linkId,
    creatingNew: false
  }))
}

export function startNewTrackingLink() {
  updateTrackingLinkExpState((prev) => ({
    ...prev,
    editingLinkId: null,
    creatingNew: true
  }))
}

export function selectLinkForExpiredPreview(linkId: string) {
  updateTrackingLinkExpState((prev) => ({
    ...prev,
    previewLinkId: linkId
  }))
}

export function toggleTrackingLinkExpiration(linkId: string, enabled: boolean) {
  updateTrackingLinkExpState((prev) => ({
    ...prev,
    links: prev.links.map((item) => {
      if (item.id !== linkId) return item
      return {
        ...item,
        expirationEnabled: enabled,
        expiresAtMs: enabled && item.expiresAtMs == null ? Date.now() + 7 * 86400 * 1000 : item.expiresAtMs,
        onExpireAction: item.onExpireAction || 'show_expired_page',
        updatedAt: new Date().toISOString()
      }
    })
  }))
}

export function saveTrackingLinkRecord(record: TrackingLinkRecord) {
  updateTrackingLinkExpState((prev) => {
    const exists = prev.links.some((l) => l.id === record.id)
    const nextLinks = exists
      ? prev.links.map((l) => (l.id === record.id ? record : l))
      : [record, ...prev.links]
    return {
      ...prev,
      links: nextLinks,
      editingLinkId: record.id,
      creatingNew: false,
      previewLinkId: record.expirationEnabled ? record.id : prev.previewLinkId
    }
  })
}

export function simulateTrackingLinkClick(linkId: string): ClickSimulationLog | null {
  const link = sharedState.links.find((l) => l.id === linkId)
  if (!link) return null
  const nowMs = Date.now()
  const expired = isTrackingLinkExpired(link, nowMs)

  if (!expired) {
    const log: ClickSimulationLog = {
      linkId: link.id,
      linkName: link.name,
      atMs: nowMs,
      expired: false,
      action: 'normal_redirect',
      targetUrl: link.destinationUrl,
      attributionRecorded: true,
      priorAttributionPreserved: true
    }
    updateTrackingLinkExpState((prev) => ({
      ...prev,
      lastClickSim: log,
      links: prev.links.map((l) =>
        l.id === link.id
          ? { ...l, totalClicks: l.totalClicks + 1, uniqueClicks: l.uniqueClicks + 1 }
          : l
      )
    }))
    return log
  }

  // Expired: strictly block clicks/unique/cookies/last-touch attribution per CR-003-01
  const log: ClickSimulationLog = {
    linkId: link.id,
    linkName: link.name,
    atMs: nowMs,
    expired: true,
    action: link.onExpireAction,
    targetUrl: link.onExpireAction === 'redirect_fallback' ? link.fallbackUrl : undefined,
    attributionRecorded: false,
    priorAttributionPreserved: link.hasPriorValidAttribution
  }
  updateTrackingLinkExpState((prev) => ({
    ...prev,
    previewLinkId: link.id,
    lastClickSim: log
  }))
  return log
}

export function useTrackingLinkExpState(): TrackingLinkExpState {
  const [snap, setSnap] = useState<TrackingLinkExpState>(sharedState)
  useEffect(() => {
    const sync = () => setSnap(sharedState)
    listeners.add(sync)
    sync()
    return () => {
      listeners.delete(sync)
    }
  }, [])
  return snap
}
