/** In-progress Brief → Lab artboards (skeleton while AI works). */

import { copyArtboardPin } from './boardLayout'
import { loadActiveWorkspaceId, type WorkspaceId } from './workspaces'

export type GeneratingPhase = 'generating' | 'revealing'

export interface GeneratingSession {
  id: string
  title: string
  shortLabel: string
  intent: string
  referencePageId?: string
  createdAt: string
  /** 0–100 — soft climb while generating, 100 on reveal */
  progress: number
  phase: GeneratingPhase
  /** Real Lab frame to crossfade into (same artboard slot). */
  revealFrameId?: string
  /** If redesigning an existing Lab frame, target its exact board position */
  targetFrameId?: string
  /** Target lane group (e.g. 'screens', 'components', 'gen:new-flow') */
  group?: string
  /** Whether this session belongs to a new bottom lane */
  isNewGroup?: boolean
  /** Workspace active when Run AI started — ready frames stay in this project. */
  workspaceId?: WorkspaceId
  /** Timestamp when revealing crossfade began — used to auto-expire stuck reveals. */
  revealStartedAt?: number
  /** Prompt history id — isolates parallel Run AI packs on the board. */
  promptId?: string
}

export type LabWorkStatus = {
  status: 'idle' | 'generating' | 'ready'
  /** Scope of work: 'screen' (default, whole screen) or 'element' (in-place element update) */
  scope?: 'screen' | 'element' | 'webui-sync'
  /** Primary frame to reveal in Studio (required for ready). */
  frameId?: string
  /** Multi-screen new-flow pack — all Lab frame ids created for this Brief. */
  frameIds?: string[]
  /** Skeleton ids belonging only to this job (parallel-safe). */
  jobFrameIds?: string[]
  /** Prompt history / job id for parallel Run AI. */
  promptId?: string
  /** Workspace where this Brief run was triggered. */
  activeWorkspaceId?: string
  dispatchMode?: 'primary' | 'parallel'
  /** Optional Board flow arrows — prefer element anchors (frameId + selector + xPct/yPct). */
  connectors?: Array<{
    from: string | { frameId: string; selector?: string; xPct?: number; yPct?: number; hint?: string }
    to: string | { frameId: string; selector?: string; xPct?: number; yPct?: number; hint?: string }
    label?: string
  }>
  message?: string
  updatedAt?: string
}

const KEY = 'scalably-lab-generating'
export const LAB_GENERATING_CHANGED = 'scalably-lab-generating-changed'
export const LAB_STATUS_CHANGED = 'scalably-lab-status-changed'
/** Board: keep screen position when gen artboard → ready frame. */
export const LAB_ARTBOARD_SWAP = 'scalably-lab-artboard-swap'

/** In-memory cache — progress ticks must not re-parse JSON from disk every 400ms. */
let sessionsCache: GeneratingSession[] | null = null
let progressPersistTimer: ReturnType<typeof setTimeout> | null = null

function normalizeSessions(parsed: GeneratingSession[]): GeneratingSession[] {
  const now = Date.now()
  return parsed
    .filter((s) => {
      if (s.revealFrameId && s.revealFrameId === s.id) return false
      if (s.phase === 'revealing') {
        const startedAt = s.revealStartedAt ?? Date.parse(s.createdAt)
        if (Number.isFinite(startedAt) && now - startedAt > 15000) {
          return false
        }
      }
      return true
    })
    .map((s) => ({
      ...s,
      progress: typeof s.progress === 'number' ? s.progress : 8,
      phase: s.phase === 'revealing' ? 'revealing' : 'generating'
    }))
}

export function loadGeneratingSessions(): GeneratingSession[] {
  if (sessionsCache) return sessionsCache
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) {
      sessionsCache = []
      return sessionsCache
    }
    const parsed = JSON.parse(raw) as GeneratingSession[]
    sessionsCache = Array.isArray(parsed) ? normalizeSessions(parsed) : []
    return sessionsCache
  } catch {
    sessionsCache = []
    return sessionsCache
  }
}

function persistSessionsNow(sessions: GeneratingSession[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(sessions))
  } catch {
    /* ignore */
  }
}

function saveGeneratingSessions(
  sessions: GeneratingSession[],
  opts?: { framesChanged?: boolean; persist?: 'now' | 'throttle' | 'skip' }
) {
  sessionsCache = sessions
  const persist = opts?.persist ?? 'now'
  if (persist === 'now') {
    if (progressPersistTimer) {
      clearTimeout(progressPersistTimer)
      progressPersistTimer = null
    }
    persistSessionsNow(sessions)
  } else if (persist === 'throttle') {
    if (!progressPersistTimer) {
      progressPersistTimer = setTimeout(() => {
        progressPersistTimer = null
        if (sessionsCache) persistSessionsNow(sessionsCache)
      }, 2000)
    }
  }
  window.dispatchEvent(new Event(LAB_GENERATING_CHANGED))
  if (opts?.framesChanged !== false) {
    window.dispatchEvent(new Event('scalably-lab-frames-changed'))
  }
}

export function createGeneratingSession(input: {
  intent: string
  referencePageId?: string
  title?: string
  /** Reuse id from PROMPT_HISTORY / Copy AI (multi-tab restore). */
  id?: string
}): GeneratingSession {
  return createGeneratingSessionsPack({
    intent: input.intent,
    referencePageId: input.referencePageId,
    titles: [input.title || input.intent || 'Brief design'],
    baseId: input.id
  })[0]
}

/** One skeleton artboard per screen title (new-flow pack or multi-screen redesign). */
export function createGeneratingSessionsPack(input: {
  intent: string
  referencePageId?: string
  /** Screen titles — length = number of skeletons */
  titles: string[]
  /** Primary gen id (Copy AI reserved id) */
  baseId?: string
  /** If redesigning an existing Lab frame, take its exact board slot */
  targetFrameId?: string
  /** If redesigning multiple Lab frames, take all their exact board slots */
  targetFrameIds?: string[]
  /** Target lane group */
  group?: string
  /** Whether to place in a new group at the bottom */
  isNewGroup?: boolean
  /** Keep other parallel packs; append this job's skeletons */
  append?: boolean
  promptId?: string
  /** Explicit workspace id where this Brief run originated */
  workspaceId?: WorkspaceId
}): GeneratingSession[] {
  const targetIds =
    input.targetFrameIds && input.targetFrameIds.length > 0
      ? input.targetFrameIds
      : input.targetFrameId
      ? [input.targetFrameId]
      : []

  const baseTitles = input.titles.length
    ? input.titles
    : targetIds.length
    ? targetIds.map((tid) => `Screen ${tid}`)
    : ['Brief design']

  const titles = (
    baseTitles.length < targetIds.length
      ? [...baseTitles, ...targetIds.slice(baseTitles.length).map((tid) => `Screen ${tid}`)]
      : baseTitles
  ).map((t) => t.trim() || 'Brief design')

  const baseId = input.baseId || `gen-${Date.now().toString(36)}`

  // For every targetFrameId, copy its sticky pin so skeleton[i] sits at the exact same location as target[i]
  targetIds.forEach((targetId, i) => {
    const sid = i === 0 ? baseId : `${baseId}-${i}`
    copyArtboardPin(targetId, sid)
  })

  const existing = loadGeneratingSessions()
  const samePack = existing.filter(
    (s) => s.id === baseId || s.id.startsWith(`${baseId}-`) || (input.promptId && s.promptId === input.promptId)
  )
  const alreadyPack =
    samePack.length === titles.length &&
    samePack[0]?.id === baseId &&
    samePack.every((s) => s.phase !== 'revealing')

  const workspaceId = input.workspaceId || loadActiveWorkspaceId()

  if (alreadyPack) {
    const refreshedSame = samePack.map((s, i) => ({
      ...s,
      title: titles[i] || s.title,
      intent: input.intent.trim() || s.intent,
      progress: Math.min(s.progress, 12),
      phase: 'generating' as const,
      revealFrameId: undefined,
      shortLabel: 'Generating…',
      targetFrameId: targetIds[i] || (i === 0 ? (input.targetFrameId || s.targetFrameId) : s.targetFrameId),
      group: input.group || s.group,
      isNewGroup: input.isNewGroup !== undefined ? input.isNewGroup : s.isNewGroup,
      workspaceId: s.workspaceId || workspaceId,
      promptId: input.promptId || s.promptId
    }))
    const others = existing.filter((s) => !samePack.some((x) => x.id === s.id))
    const refreshed = input.append ? [...others, ...refreshedSame] : refreshedSame
    saveGeneratingSessions(refreshed)
    void writeLabStatus({
      status: 'generating',
      frameId: refreshedSame[0].id,
      frameIds: refreshed.map((s) => s.id),
      jobFrameIds: refreshedSame.map((s) => s.id),
      promptId: input.promptId,
      message: titles.join(' · '),
      updatedAt: new Date().toISOString()
    })
    return refreshedSame
  }

  const now = new Date().toISOString()
  const sessions: GeneratingSession[] = titles.map((title, i) => ({
    id: i === 0 ? baseId : `${baseId}-${i}`,
    title,
    shortLabel: 'Generating…',
    intent: input.intent.trim(),
    referencePageId: input.referencePageId,
    targetFrameId: targetIds[i] || (i === 0 ? input.targetFrameId : undefined),
    group: input.group,
    isNewGroup: input.isNewGroup,
    workspaceId,
    promptId: input.promptId,
    createdAt: now,
    progress: 6,
    phase: 'generating'
  }))
  const merged =
    input.append && existing.length
      ? [...existing.filter((s) => !sessions.some((n) => n.id === s.id)), ...sessions]
      : sessions
  saveGeneratingSessions(merged)
  void writeLabStatus({
    status: 'generating',
    frameId: sessions[0].id,
    frameIds: merged.map((s) => s.id),
    jobFrameIds: sessions.map((s) => s.id),
    promptId: input.promptId,
    dispatchMode: input.append ? 'parallel' : 'primary',
    message: titles.join(' · '),
    updatedAt: now
  })
  return sessions
}

/** Drop only the sessions that belong to one finished parallel/primary pack. */
export function removeGeneratingSessionsByIds(ids: string[]) {
  const drop = new Set(ids.filter(Boolean))
  if (!drop.size) {
    clearGeneratingSessions()
    return
  }
  const next = loadGeneratingSessions().filter((s) => !drop.has(s.id))
  saveGeneratingSessions(next)
}

export function setGeneratingProgress(progress: number) {
  const sessions = loadGeneratingSessions()
  if (!sessions.length || sessions.some((s) => s.phase === 'revealing')) return
  const next = Math.max(0, Math.min(92, Math.round(progress)))
  if (sessions.every((s) => s.progress === next)) return
  // Progress-only: no board rebuild; throttle disk writes (memory + event stay live)
  saveGeneratingSessions(
    sessions.map((s) => ({ ...s, progress: next })),
    { framesChanged: false, persist: 'throttle' }
  )
}

/** Crossfade skeleton(s) → real frame(s) in the same artboard slots. */
export function beginGeneratingReveal(revealFrameId: string): GeneratingSession | null {
  return beginGeneratingRevealPack([revealFrameId])[0] || null
}

/** Pair each skeleton with a ready frame id (same index = same board slot). */
export function beginGeneratingRevealPack(
  revealFrameIds: string[],
  opts?: { sessionIds?: string[]; promptId?: string }
): GeneratingSession[] {
  const sessions = loadGeneratingSessions()
  if (!sessions.length) return []
  const targetIds = new Set(opts?.sessionIds?.filter(Boolean) || [])
  const pack = sessions.filter((s) => {
    if (opts?.promptId && s.promptId === opts.promptId) return true
    if (targetIds.size) return targetIds.has(s.id)
    return !opts?.sessionIds && !opts?.promptId
  })
  const packIds = new Set((pack.length ? pack : sessions).map((s) => s.id))
  const revealSource = pack.length ? pack : sessions
  const now = Date.now()
  const next = sessions.map((s) => {
    if (!packIds.has(s.id)) return s
    const idx = revealSource.findIndex((x) => x.id === s.id)
    return {
      ...s,
      phase: 'revealing' as const,
      revealStartedAt: s.revealStartedAt ?? now,
      progress: 100,
      revealFrameId: revealFrameIds[idx] || revealFrameIds[0],
      shortLabel: 'Ready'
    }
  })
  saveGeneratingSessions(next)
  return next.filter((s) => packIds.has(s.id))
}

export function clearGeneratingSessions() {
  saveGeneratingSessions([])
}

export function removeGeneratingSession(id: string) {
  saveGeneratingSessions(loadGeneratingSessions().filter((s) => s.id !== id))
}

/** Drop stuck `revealing` skeletons so newly created frames never stay hidden on Board. */
export function pruneStaleGeneratingSessions(opts?: {
  forceClearRevealing?: boolean
  maxRevealAgeMs?: number
}): boolean {
  const sessions = loadGeneratingSessions()
  if (!sessions.length) return false
  const now = Date.now()
  const maxAge = opts?.maxRevealAgeMs ?? 8000
  const next = sessions.filter((s) => {
    if (s.phase !== 'revealing') return true
    if (opts?.forceClearRevealing) return false
    const startedAt = s.revealStartedAt ?? Date.parse(s.createdAt)
    return Number.isFinite(startedAt) && now - startedAt <= maxAge
  })
  if (next.length === sessions.length) return false
  saveGeneratingSessions(next)
  return true
}

export async function writeLabStatus(status: LabWorkStatus): Promise<boolean> {
  try {
    const res = await fetch('/__lab-status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(status)
    })
    return res.ok
  } catch {
    return false
  }
}

export async function fetchLabStatus(): Promise<LabWorkStatus | null> {
  try {
    const res = await fetch('/__lab-status')
    if (!res.ok) return null
    return (await res.json()) as LabWorkStatus
  } catch {
    return null
  }
}
