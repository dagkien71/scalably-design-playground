import {
  normalizeBriefFlow,
  normalizeBriefScreens,
  normalizeBriefViewports,
  type DesignBrief
} from './types'
import { serializeBriefMarkdown } from './serialize'
import { emptyBrief } from './store'
import { getActiveTargetSlot } from '../design-lab/slots'

/** Push Brief to workspace file via Vite middleware so Cursor can read it. */
export async function syncBriefToWorkspace(brief: DesignBrief): Promise<boolean> {
  try {
    const slot = getActiveTargetSlot()
    const briefWithSlot: DesignBrief = slot
      ? {
          ...brief,
          targetSlot: {
            id: slot.id,
            title: slot.title,
            width: slot.width,
            height: slot.height,
            preset: slot.preset
          }
        }
      : brief

    const markdown = serializeBriefMarkdown(briefWithSlot)
    const res = await fetch('/__brief', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brief: briefWithSlot, markdown })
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
      flow: normalizeBriefFlow(data.brief.flow),
      viewports: normalizeBriefViewports(data.brief.viewports),
      screens: normalizeBriefScreens(data.brief.screens),
      items: Array.isArray(data.brief.items)
        ? data.brief.items.filter((i) => i.kind !== 'note' && i.kind !== 'link')
        : []
    }
  } catch {
    return null
  }
}
