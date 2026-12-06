/** Brief-copied AI prompts → brief-active/PROMPT_HISTORY (+ LATEST signal). */

/** queued = copied only; active = agent/skeleton running; done = UI ready */
export type PromptHistoryStatus = 'queued' | 'pending' | 'active' | 'done'

export type PromptHistoryEntry = {
  id: string
  at: string
  source: string
  signal: string
  generatingFrameId: string
  labFrameId?: string
  message?: string
  intent: string
  status: PromptHistoryStatus
  prompt: string
  promptPreview: string
  scope?: string
  dispatchMode?: 'primary' | 'parallel'
}

export type PromptHistoryFile = {
  version: 1
  latestId: string | null
  entries: PromptHistoryEntry[]
}

export const PROMPT_HISTORY_CHANGED = 'scalably-prompt-history-changed'

const MAX_ENTRIES = 30

export function newPromptHistoryId(): string {
  return `ph-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export async function appendPromptHistory(input: {
  id?: string
  generatingFrameId: string
  intent: string
  prompt: string
  status?: PromptHistoryStatus
}): Promise<PromptHistoryEntry | null> {
  const id = input.id || newPromptHistoryId()
  const prompt = input.prompt.trim()
  const entry: PromptHistoryEntry = {
    id,
    at: new Date().toISOString(),
    source: 'brief-copy',
    signal: 'brief-ui-request',
    generatingFrameId: input.generatingFrameId,
    intent: (input.intent || '').trim(),
    status: input.status || 'pending',
    prompt,
    promptPreview: prompt.length > 180 ? `${prompt.slice(0, 178)}…` : prompt
  }

  try {
    const res = await fetch('/__prompt-history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'append', entry, maxEntries: MAX_ENTRIES })
    })
    if (!res.ok) return null
    window.dispatchEvent(new Event(PROMPT_HISTORY_CHANGED))
    return entry
  } catch {
    return null
  }
}

export async function patchPromptHistoryStatus(
  id: string,
  status: PromptHistoryStatus,
  extras?: { labFrameId?: string; message?: string }
): Promise<boolean> {
  try {
    const res = await fetch('/__prompt-history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'patch',
        id,
        status,
        labFrameId: extras?.labFrameId,
        message: extras?.message
      })
    })
    if (!res.ok) return false
    window.dispatchEvent(new Event(PROMPT_HISTORY_CHANGED))
    return true
  } catch {
    return false
  }
}

export async function fetchPromptLatest(): Promise<PromptHistoryEntry | null> {
  try {
    const res = await fetch('/__prompt-history?latest=1')
    if (!res.ok) return null
    const data = (await res.json()) as { latest?: PromptHistoryEntry | null }
    return data.latest ?? null
  } catch {
    return null
  }
}

export async function fetchPromptHistory(): Promise<PromptHistoryFile | null> {
  try {
    const res = await fetch('/__prompt-history')
    if (!res.ok) return null
    return (await res.json()) as PromptHistoryFile
  } catch {
    return null
  }
}

export type PromptJobRow = {
  id: string
  mode?: 'primary' | 'parallel'
  status: 'active' | 'done' | string
  scope?: 'screen' | 'element'
  generatingFrameId?: string
  intent?: string
}

export type PromptJobsFile = {
  version: 1
  primaryId: string | null
  jobs: PromptJobRow[]
  updatedAt?: string
}

/** Active parallel/primary Run AI jobs — source of truth for Lab skeletons. */
export async function fetchPromptJobs(): Promise<PromptJobsFile | null> {
  try {
    const res = await fetch('/__prompt-jobs')
    if (!res.ok) return null
    return (await res.json()) as PromptJobsFile
  } catch {
    return null
  }
}

/** Detect pasteable text that came from Brief Copy AI. */
export function isBriefCopiedPrompt(text: string): boolean {
  const t = text.trim()
  if (!t) return false
  if (/BRIEF_SIGNAL:\s*brief-active\/PROMPT_LATEST\.json/i.test(t)) return true
  if (/PROMPT_ID:\s*ph-[a-z0-9-]+/i.test(t)) return true
  if (/Làm UI theo Design Brief/i.test(t) && /```markdown/.test(t) && /# Design Brief/.test(t)) {
    return true
  }
  return false
}
