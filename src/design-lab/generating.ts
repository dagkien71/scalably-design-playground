/** In-progress Brief → Lab artboards (skeleton while AI works). */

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
}

export type LabWorkStatus = {
  status: 'idle' | 'generating' | 'ready'
  frameId?: string
  message?: string
  updatedAt?: string
}

const KEY = 'scalably-lab-generating'
export const LAB_GENERATING_CHANGED = 'scalably-lab-generating-changed'
export const LAB_STATUS_CHANGED = 'scalably-lab-status-changed'
/** Board: keep screen position when gen artboard → ready frame. */
export const LAB_ARTBOARD_SWAP = 'scalably-lab-artboard-swap'

export function loadGeneratingSessions(): GeneratingSession[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as GeneratingSession[]
    if (!Array.isArray(parsed)) return []
    return parsed.map((s) => ({
      ...s,
      progress: typeof s.progress === 'number' ? s.progress : 8,
      phase: s.phase === 'revealing' ? 'revealing' : 'generating'
    }))
  } catch {
    return []
  }
}

function saveGeneratingSessions(sessions: GeneratingSession[], opts?: { framesChanged?: boolean }) {
  try {
    localStorage.setItem(KEY, JSON.stringify(sessions))
  } catch {
    /* ignore */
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
  const label = (input.title || input.intent || 'Brief design').trim() || 'Brief design'
  const short = label.length > 18 ? `${label.slice(0, 16)}…` : label
  const existing = input.id ? loadGeneratingSessions().find((s) => s.id === input.id) : undefined
  if (existing && existing.phase !== 'revealing') {
    const refreshed: GeneratingSession = {
      ...existing,
      title: label,
      intent: input.intent.trim() || existing.intent,
      progress: Math.min(existing.progress, 12),
      phase: 'generating',
      revealFrameId: undefined,
      shortLabel: 'Generating…'
    }
    saveGeneratingSessions([refreshed])
    void writeLabStatus({
      status: 'generating',
      frameId: refreshed.id,
      message: short,
      updatedAt: new Date().toISOString()
    })
    return refreshed
  }
  const session: GeneratingSession = {
    id: input.id || `gen-${Date.now().toString(36)}`,
    title: label,
    shortLabel: 'Generating…',
    intent: input.intent.trim(),
    referencePageId: input.referencePageId,
    createdAt: new Date().toISOString(),
    progress: 6,
    phase: 'generating'
  }
  saveGeneratingSessions([session])
  void writeLabStatus({
    status: 'generating',
    frameId: session.id,
    message: short,
    updatedAt: session.createdAt
  })
  return session
}

export function setGeneratingProgress(progress: number) {
  const sessions = loadGeneratingSessions()
  const cur = sessions[0]
  if (!cur || cur.phase === 'revealing') return
  const next = Math.max(0, Math.min(92, Math.round(progress)))
  if (next === cur.progress) return
  // Progress-only: don't rebuild board frame list every tick
  saveGeneratingSessions([{ ...cur, progress: next }], { framesChanged: false })
}

/** Crossfade skeleton → real frame inside the same gen artboard. */
export function beginGeneratingReveal(revealFrameId: string): GeneratingSession | null {
  const sessions = loadGeneratingSessions()
  const cur = sessions[0]
  if (!cur) return null
  const next: GeneratingSession = {
    ...cur,
    phase: 'revealing',
    progress: 100,
    revealFrameId,
    shortLabel: 'Ready'
  }
  saveGeneratingSessions([next])
  return next
}

export function clearGeneratingSessions() {
  saveGeneratingSessions([])
}

export function removeGeneratingSession(id: string) {
  saveGeneratingSessions(loadGeneratingSessions().filter((s) => s.id !== id))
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
