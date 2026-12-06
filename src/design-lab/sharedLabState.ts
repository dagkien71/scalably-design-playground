import type { FlowConnector } from './connectors'
import type { LabComment } from './comments'
import type { ScreenOverridesStore } from './elementOverrides'

export interface SharedLabStatePayload {
  version: 1
  updatedAt?: string
  connectors?: FlowConnector[]
  commentsByFrame?: Record<string, LabComment[]>
  overrides?: ScreenOverridesStore
}

export const LAB_REMOTE_STATE_EVENT = 'scalably-remote-lab-state-updated'
export const LAB_LOCAL_STATE_PUSHED_EVENT = 'scalably-local-lab-state-pushed'
export const LAB_COMMENTS_CHANGED_EVENT = 'scalably-lab-comments-changed'
export const LAB_SHARED_SYNC_STATUS_EVENT = 'scalably-lab-shared-sync-status'

const CONNECTORS_KEY = 'scalably-lab-flow-connectors'
const OVERRIDES_KEY = 'scalably-lab-element-overrides'
const COMMENT_PREFIX = 'scalably-lab-comments:'

let applyingRemote = false
let debounceTimer: number | null = null
let pendingPatch: Partial<SharedLabStatePayload> = {}
let lastSyncAt: string | null = null

export function isApplyingRemoteLabState(): boolean {
  return applyingRemote
}

export function getLastSharedSyncAt(): string | null {
  return lastSyncAt
}

function setLastSyncAt(iso: string | null) {
  lastSyncAt = iso
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(LAB_SHARED_SYNC_STATUS_EVENT, { detail: { updatedAt: iso } })
    )
  }
}

export function collectAllLocalComments(): Record<string, LabComment[]> {
  if (typeof localStorage === 'undefined') return {}
  const out: Record<string, LabComment[]> = {}
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (!k || !k.startsWith(COMMENT_PREFIX)) continue
      const frameId = k.slice(COMMENT_PREFIX.length)
      const raw = localStorage.getItem(k)
      if (!raw) continue
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) out[frameId] = parsed
    }
  } catch {
    /* ignore */
  }
  return out
}

function readLocalConnectors(): FlowConnector[] {
  try {
    const raw = localStorage.getItem(CONNECTORS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function readLocalOverrides(): ScreenOverridesStore {
  try {
    const raw = localStorage.getItem(OVERRIDES_KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function applyRemoteState(state: SharedLabStatePayload) {
  if (typeof window === 'undefined' || !state) return
  applyingRemote = true
  try {
    if (Array.isArray(state.connectors)) {
      localStorage.setItem(CONNECTORS_KEY, JSON.stringify(state.connectors))
      window.dispatchEvent(new Event('scalably-lab-connectors-changed'))
    }
    if (state.commentsByFrame && typeof state.commentsByFrame === 'object') {
      for (const [frameId, list] of Object.entries(state.commentsByFrame)) {
        if (Array.isArray(list)) {
          localStorage.setItem(`${COMMENT_PREFIX}${frameId}`, JSON.stringify(list))
        }
      }
      window.dispatchEvent(new Event(LAB_COMMENTS_CHANGED_EVENT))
    }
    if (state.overrides && typeof state.overrides === 'object') {
      localStorage.setItem(OVERRIDES_KEY, JSON.stringify(state.overrides))
      window.dispatchEvent(
        new CustomEvent('scalably-overrides-changed', { detail: { screenId: '*', remote: true } })
      )
    }
    if (state.updatedAt) setLastSyncAt(state.updatedAt)
  } catch {
    /* ignore */
  } finally {
    applyingRemote = false
  }
}

export async function hydrateSharedLabState(): Promise<void> {
  if (typeof window === 'undefined') return
  try {
    const res = await fetch('/__lab-state', { cache: 'no-store' })
    if (!res.ok) return
    const data = (await res.json()) as { ok?: boolean; state?: SharedLabStatePayload }
    const state = data?.state
    if (!state) return

    const serverHasData =
      (Array.isArray(state.connectors) && state.connectors.length > 0) ||
      (state.commentsByFrame && Object.keys(state.commentsByFrame).length > 0) ||
      (state.overrides && Object.keys(state.overrides).length > 0)

    if (serverHasData) {
      applyRemoteState(state)
      return
    }

    // First-time seed: push local browser state to shared host state if present
    const localConnectors = readLocalConnectors()
    const localComments = collectAllLocalComments()
    const localOverrides = readLocalOverrides()
    const localHasData =
      localConnectors.length > 0 ||
      Object.keys(localComments).length > 0 ||
      Object.keys(localOverrides).length > 0
    if (localHasData) {
      await flushSharedLabPatch({
        connectors: localConnectors,
        commentsByFrame: localComments,
        overrides: localOverrides
      })
    }
  } catch {
    /* ignore in static preview */
  }
}

async function flushSharedLabPatch(patch: Partial<SharedLabStatePayload>): Promise<void> {
  try {
    const res = await fetch('/__lab-state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch)
    })
    if (!res.ok) return
    const data = (await res.json()) as { ok?: boolean; state?: SharedLabStatePayload }
    const updatedAt = data?.state?.updatedAt || new Date().toISOString()
    setLastSyncAt(updatedAt)
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent(LAB_LOCAL_STATE_PUSHED_EVENT, {
          detail: { scopes: Object.keys(patch), updatedAt }
        })
      )
    }
  } catch {
    /* ignore */
  }
}

export function pushSharedLabPatch(patch: Partial<SharedLabStatePayload>): void {
  if (typeof window === 'undefined' || applyingRemote) return
  pendingPatch = {
    ...pendingPatch,
    ...patch,
    ...(patch.commentsByFrame
      ? {
          commentsByFrame: {
            ...(pendingPatch.commentsByFrame || {}),
            ...patch.commentsByFrame
          }
        }
      : {})
  }
  if (debounceTimer != null) window.clearTimeout(debounceTimer)
  debounceTimer = window.setTimeout(() => {
    const toSend = pendingPatch
    pendingPatch = {}
    debounceTimer = null
    void flushSharedLabPatch(toSend)
  }, 220)
}
