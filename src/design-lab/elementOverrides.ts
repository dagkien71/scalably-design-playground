/**
 * Auto-Save & Source Persist for Design Lab Manual Element Overrides
 *
 * - Edits go to localStorage immediately (survive F5).
 * - "Save to Source" POSTs them into `frameOverrides.json` (Git-tracked),
 *   mirroring how artboard dimensions persist via `frameDimensions.json`.
 */

import staticOverrides from './frameOverrides.json'

const STORAGE_KEY = 'scalably-lab-element-overrides'

export interface ElementOverrideRecord {
  cssText: string
  updatedAt: number
}

export interface ScreenOverridesStore {
  [screenId: string]: {
    [elementKey: string]: ElementOverrideRecord
  }
}

/**
 * Generate a deterministic DOM path relative to the frame root container
 */
export function getDeterministicDomPath(el: HTMLElement, root: HTMLElement): string {
  if (el.id) return `#${CSS.escape(el.id)}`

  const path: string[] = []
  let current: HTMLElement | null = el

  while (current && current !== root) {
    const parent = current.parentElement
    if (!parent) break
    const index = Array.from(parent.children).indexOf(current)
    const tag = current.tagName.toLowerCase()
    path.unshift(`${tag}:nth-child(${index + 1})`)
    current = parent
  }

  return path.join(' > ')
}

function loadLocalOverrides(): ScreenOverridesStore {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as ScreenOverridesStore
  } catch {
    /* ignore parse errors */
  }
  return {}
}

function saveLocalOverrides(store: ScreenOverridesStore) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
  } catch {
    /* ignore storage errors */
  }
}

/**
 * Immediate post-save layer until Vite HMR reloads frameOverrides.json.
 * Without this, clearing localStorage would wipe visuals before the import updates.
 */
let runtimeDiskLayer: ScreenOverridesStore = {}

function diskOverrides(): ScreenOverridesStore {
  const base = (staticOverrides as ScreenOverridesStore) || {}
  const ids = new Set([...Object.keys(base), ...Object.keys(runtimeDiskLayer)])
  const out: ScreenOverridesStore = {}
  for (const id of ids) {
    out[id] = { ...(base[id] || {}), ...(runtimeDiskLayer[id] || {}) }
  }
  return out
}

function emitChanged(screenId: string) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('scalably-overrides-changed', { detail: { screenId } }))
  }
}

/**
 * Auto-save an element's inline style overrides (local only until Save to Source)
 */
export function saveElementOverride(screenId: string, elementKey: string, cssText: string) {
  if (!screenId || !elementKey) return
  const store = loadLocalOverrides()
  if (!store[screenId]) store[screenId] = {}

  if (!cssText || cssText.trim() === '') {
    delete store[screenId][elementKey]
    if (Object.keys(store[screenId]).length === 0) {
      delete store[screenId]
    }
  } else {
    store[screenId][elementKey] = {
      cssText,
      updatedAt: Date.now()
    }
  }

  saveLocalOverrides(store)
  emitChanged(screenId)
}

/**
 * Remove an element's override (e.g. on Reset) — local buffer only
 */
export function removeElementOverride(screenId: string, elementKey: string) {
  if (!screenId || !elementKey) return
  const store = loadLocalOverrides()
  if (store[screenId] && store[screenId][elementKey]) {
    delete store[screenId][elementKey]
    if (Object.keys(store[screenId]).length === 0) {
      delete store[screenId]
    }
    saveLocalOverrides(store)
    emitChanged(screenId)
  }
}

/**
 * Clear all unsaved (local) overrides for a screen
 */
export function clearScreenOverrides(screenId: string) {
  if (!screenId) return
  const store = loadLocalOverrides()
  if (store[screenId]) {
    delete store[screenId]
    saveLocalOverrides(store)
    emitChanged(screenId)
  }
}

/** Local-only overrides (unsaved) */
export function getLocalScreenOverrides(
  screenId: string
): Record<string, ElementOverrideRecord> {
  return loadLocalOverrides()[screenId] || {}
}

/**
 * Merged overrides for a screen: disk (Git) + local (unsaved wins)
 */
export function getScreenOverrides(screenId: string): Record<string, ElementOverrideRecord> {
  const fromDisk = diskOverrides()[screenId] || {}
  const fromLocal = loadLocalOverrides()[screenId] || {}
  return { ...fromDisk, ...fromLocal }
}

/**
 * Count of unsaved local edits (amber badge / Save button)
 */
export function getScreenOverridesCount(screenId: string): number {
  return Object.keys(getLocalScreenOverrides(screenId)).length
}

export function hasScreenOverrides(screenId: string): boolean {
  return getScreenOverridesCount(screenId) > 0
}

export function getAllEditedScreenIds(): string[] {
  const store = loadLocalOverrides()
  return Object.keys(store).filter((id) => Object.keys(store[id] || {}).length > 0)
}

/**
 * Persist local overrides into `src/design-lab/frameOverrides.json` via Vite middleware.
 * Only clears the local buffer after the disk write succeeds.
 */
export async function commitScreenOverridesToSource(screenId: string): Promise<{
  ok: boolean
  count: number
  error?: string
}> {
  const local = getLocalScreenOverrides(screenId)
  const count = Object.keys(local).length
  if (!screenId || count === 0) return { ok: true, count: 0 }

  try {
    const res = await fetch('/__save-overrides', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ frameId: screenId, overrides: local })
    })
    if (!res.ok) {
      const text = await res.text().catch(() => '')
      return { ok: false, count, error: text || `HTTP ${res.status}` }
    }
    const data = (await res.json().catch(() => null)) as {
      overrides?: Record<string, ElementOverrideRecord> | null
    } | null
    // Keep visuals alive before HMR picks up the new JSON file
    runtimeDiskLayer[screenId] = {
      ...(runtimeDiskLayer[screenId] || {}),
      ...(data?.overrides || local)
    }
    clearScreenOverrides(screenId)
    return { ok: true, count }
  } catch (e) {
    return { ok: false, count, error: e instanceof Error ? e.message : String(e) }
  }
}

/**
 * Restore disk + local overrides onto a mounted frame root
 */
export function applyScreenOverrides(root: HTMLElement, screenId: string): number {
  if (!root || !screenId) return 0
  const screenData = getScreenOverrides(screenId)
  if (!screenData || !Object.keys(screenData).length) return 0

  let appliedCount = 0

  for (const [key, record] of Object.entries(screenData)) {
    try {
      const targetEl = root.querySelector<HTMLElement>(key)
      if (targetEl && record.cssText) {
        targetEl.style.cssText = record.cssText
        appliedCount++
      }
    } catch {
      /* ignore invalid selector query */
    }
  }

  return appliedCount
}
