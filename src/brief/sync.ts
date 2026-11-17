import type { DesignBrief } from './types'
import { serializeBriefMarkdown } from './serialize'
import { emptyBrief } from './store'

/** Push Brief to workspace file via Vite middleware so Cursor can read it. */
export async function syncBriefToWorkspace(brief: DesignBrief): Promise<boolean> {
  try {
    const markdown = serializeBriefMarkdown(brief)
    const res = await fetch('/__brief', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brief, markdown })
    })
    return res.ok
  } catch {
    return false
  }
}

/** Restore Brief JSON from workspace (fallback when localStorage is empty). */
export async function loadBriefFromWorkspace(): Promise<DesignBrief | null> {
  try {
    const res = await fetch('/__brief?format=json')
    if (!res.ok) return null
    const data = (await res.json()) as { brief?: DesignBrief }
    if (!data.brief || typeof data.brief !== 'object') return null
    return {
      ...emptyBrief(),
      ...data.brief,
      version: 1,
      items: Array.isArray(data.brief.items) ? data.brief.items : []
    }
  } catch {
    return null
  }
}
