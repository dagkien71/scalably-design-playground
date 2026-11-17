/** Persist which Brief tray accordion sections stay open — per designer habit. */

export type BriefSectionId =
  | 'intent'
  | 'flow'
  | 'base'
  | 'colors'
  | 'components'
  | 'collected'

export type BriefSectionOpenMap = Record<BriefSectionId, boolean>

const KEY = 'scalably-design-brief-sections'

/** First-run defaults: keep core open; hide optional pickers some designers skip. */
export const BRIEF_SECTION_DEFAULTS: BriefSectionOpenMap = {
  intent: true,
  flow: true,
  base: true,
  colors: true,
  components: true,
  collected: true
}

export function loadBriefSectionPrefs(): BriefSectionOpenMap {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...BRIEF_SECTION_DEFAULTS }
    const parsed = JSON.parse(raw) as Partial<BriefSectionOpenMap> & {
      notes?: boolean
      images?: boolean
      options?: boolean
    }
    const {
      notes: _droppedNotes,
      images: _droppedImages,
      options: _droppedOptions,
      ...rest
    } = parsed
    return { ...BRIEF_SECTION_DEFAULTS, ...rest }
  } catch {
    return { ...BRIEF_SECTION_DEFAULTS }
  }
}

export function saveBriefSectionPrefs(map: BriefSectionOpenMap) {
  try {
    localStorage.setItem(KEY, JSON.stringify(map))
  } catch {
    /* ignore quota */
  }
}
