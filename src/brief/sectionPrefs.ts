/** Persist which Brief tray accordion sections stay open — per designer habit. */

export type BriefSectionId =
  | 'intent'
  | 'flow'
  | 'options'
  | 'base'
  | 'colors'
  | 'components'
  | 'images'
  | 'notes'
  | 'collected'

export type BriefSectionOpenMap = Record<BriefSectionId, boolean>

const KEY = 'scalably-design-brief-sections'

/** First-run defaults: keep core open; hide optional pickers some designers skip. */
export const BRIEF_SECTION_DEFAULTS: BriefSectionOpenMap = {
  intent: true,
  flow: true,
  options: true,
  base: true,
  colors: true,
  components: true,
  images: false,
  notes: false,
  collected: true
}

export function loadBriefSectionPrefs(): BriefSectionOpenMap {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...BRIEF_SECTION_DEFAULTS }
    const parsed = JSON.parse(raw) as Partial<BriefSectionOpenMap>
    return { ...BRIEF_SECTION_DEFAULTS, ...parsed }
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
