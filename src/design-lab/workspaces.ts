/**
 * Studio Workspaces — chỉ 2 workspace:
 * 1) Scalably — Lab sản phẩm thật
 * 2) Demo — gom toàn bộ screen dùng cho Product Demo Tour
 */

import type { LabFrameMeta, LabFrameId } from './types'

export type WorkspaceId = 'ws-scalably' | 'ws-demo' | string

export interface LabWorkspace {
  id: WorkspaceId
  name: string
  blurb: string
  accent: string
  /**
   * include: keep frames matching ids/groups (default)
   * exclude: keep frames that do NOT match ids/groups
   */
  mode?: 'include' | 'exclude'
  match?: {
    groups?: string[]
    /** Prefix or exact id */
    ids?: string[]
  }
}

export const LAB_WORKSPACE_CHANGED = 'scalably-lab-workspace-changed'
const STORAGE_KEY = 'scalably-lab-active-workspace'
/** Frame ids created while Demo workspace was active — stay visible in Demo, hidden from Scalably. */
const DEMO_EXTRAS_KEY = 'scalably-lab-demo-extra-ids'

let demoExtrasCache: string[] | null = null

export function loadDemoExtraFrameIds(): string[] {
  if (demoExtrasCache) return demoExtrasCache
  try {
    const raw = localStorage.getItem(DEMO_EXTRAS_KEY)
    const parsed = raw ? (JSON.parse(raw) as unknown) : []
    demoExtrasCache = Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
      : []
  } catch {
    demoExtrasCache = []
  }
  return demoExtrasCache
}

/** Pin ready frames into Demo when Run AI started from the Demo workspace. */
export function rememberDemoFrameIds(ids: string[]) {
  const next = new Set(loadDemoExtraFrameIds())
  let changed = false
  for (const id of ids) {
    const clean = String(id || '').trim()
    if (!clean || clean.startsWith('gen-')) continue
    if (!next.has(clean)) {
      next.add(clean)
      changed = true
    }
  }
  if (!changed) return
  demoExtrasCache = [...next]
  try {
    localStorage.setItem(DEMO_EXTRAS_KEY, JSON.stringify(demoExtrasCache))
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent(LAB_WORKSPACE_CHANGED, { detail: { id: loadActiveWorkspaceId() } }))
  window.dispatchEvent(new Event('scalably-lab-frames-changed'))
}

/**
 * Mọi frame Product Demo Tour dùng — gom hết vào workspace Demo.
 * (prefix + exact id)
 */
export const DEMO_WORKSPACE_IDS: string[] = [
  // Checkout flow (hero demo)
  'flow-checkout-cart',
  'flow-checkout-payment',
  'flow-checkout-success',
  'flow-checkout',
  // Showcase visuals
  'community-crowdfunding-v2',
  'rewards-hub',
  'cart-checkout-v2',
  'checkout-v2',
  'checkout-v3',
  // Claim / modal variants used in demo
  'claim-pass-celebration',
  'claim-pass-modal',
  'claim-pass-minimal',
  'claim-pass-reward',
  'cancel-pass-order-modal',
  'flow-claim-select',
  'flow-claim-verify',
  'flow-claim-success',
  'flow-claim',
  'claim-pass',
  // AI Design Flow demo (Check-in Pass) — prefix covers run tags: flow-checkin-scan-q59jd…
  'flow-checkin',
  'flow-check-in',
  'check-in',
  'checkin'
]

/** Demo flow groups — prefix match so flow:check-in-q59jd / flow:check-in-pmt49 vẫn vào Demo */
export const DEMO_WORKSPACE_GROUPS: string[] = [
  'flow:checkout',
  'flow:claim-pass',
  'flow:claim',
  'flow:check-in',
  'flow:checkin'
]

export const LAB_WORKSPACES: LabWorkspace[] = [
  {
    id: 'ws-scalably',
    name: 'Scalably',
    blurb: 'Lab sản phẩm — redesign, flow, component thật',
    accent: '#36499B',
    mode: 'exclude',
    match: {
      ids: DEMO_WORKSPACE_IDS,
      groups: DEMO_WORKSPACE_GROUPS
    }
  },
  {
    id: 'ws-demo',
    name: 'Demo',
    blurb: 'Pack demo sản phẩm — Checkout, Crowdfunding, Claim, Check-in',
    accent: '#22BC4D',
    mode: 'include',
    match: {
      ids: DEMO_WORKSPACE_IDS,
      groups: DEMO_WORKSPACE_GROUPS
    }
  }
]

export function getWorkspace(id: WorkspaceId | null | undefined): LabWorkspace {
  return LAB_WORKSPACES.find((w) => w.id === id) || LAB_WORKSPACES[0]
}

export function loadActiveWorkspaceId(): WorkspaceId {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw && LAB_WORKSPACES.some((w) => w.id === raw)) return raw
    // Migrate legacy ids → Scalably
    if (raw === 'ws-all' || raw === 'ws-commerce' || raw === 'ws-community' || raw === 'ws-account') {
      return 'ws-scalably'
    }
  } catch {
    /* ignore */
  }
  return 'ws-scalably'
}

export function setActiveWorkspaceId(id: WorkspaceId) {
  try {
    localStorage.setItem(STORAGE_KEY, id)
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent(LAB_WORKSPACE_CHANGED, { detail: { id } }))
}

function idMatches(frameId: string, rules: string[]): boolean {
  return rules.some((r) => frameId === r || frameId.startsWith(`${r}-`) || frameId.startsWith(r))
}

function groupMatches(frameGroup: string | undefined, rules: string[]): boolean {
  if (!frameGroup || !rules.length) return false
  return rules.some(
    (r) => frameGroup === r || frameGroup.startsWith(`${r}-`) || frameGroup.startsWith(`${r}:`)
  )
}

function frameHitsMatch(frame: LabFrameMeta, match: NonNullable<LabWorkspace['match']>): boolean {
  const { groups = [], ids = [] } = match
  if (groupMatches(frame.group, groups)) return true
  if (ids.length && idMatches(frame.id, ids)) return true
  // Frames spawned from Demo Run AI (not in the static demo tour list)
  if (loadDemoExtraFrameIds().includes(frame.id)) return true
  return false
}

export function frameMatchesWorkspace(frame: LabFrameMeta, workspace: LabWorkspace): boolean {
  if (!workspace.match) return true
  const hit = frameHitsMatch(frame, workspace.match)
  if (workspace.mode === 'exclude') return !hit
  return hit
}

export function filterFramesByWorkspace<T extends LabFrameMeta>(
  frames: T[],
  workspaceId?: WorkspaceId | null
): T[] {
  const ws = getWorkspace(workspaceId ?? loadActiveWorkspaceId())
  if (!ws.match) return frames
  return frames.filter((f) => {
    // Skeleton / AI generating luôn hiện ở workspace đang mở
    if (f.id.startsWith('gen-') || f.group?.startsWith('gen:')) return true
    return frameMatchesWorkspace(f, ws)
  })
}

export function pickFrameInWorkspace(
  frames: { id: LabFrameId }[],
  preferred?: LabFrameId | null
): LabFrameId | null {
  if (!frames.length) return null
  if (preferred && frames.some((f) => f.id === preferred)) return preferred
  return frames[0].id
}
