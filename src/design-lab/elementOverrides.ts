/**
 * Auto-Save & Source Persist for Design Lab Manual Element Overrides
 *
 * - Edits go to localStorage immediately (survive F5).
 * - Overrides are stored PER VIEWPORT (desktop / tablet / mobile) so a large
 *   Desktop font size never overwrites a small Mobile font size.
 * - "Save to Source" POSTs into `frameOverrides.json` (Git-tracked).
 */

import {
  resolveViewportFromWidth,
  type FrameViewport
} from './frameMeta'
import staticOverrides from './frameOverrides.json'
import { pushSharedLabPatch } from './sharedLabState'

const STORAGE_KEY = 'scalably-lab-element-overrides'
const VIEWPORTS: FrameViewport[] = ['desktop', 'tablet', 'mobile']

export interface ElementOverrideRecord {
  cssText: string
  /** Optional text override — set when Inspector Content field is edited. */
  textContent?: string
  updatedAt: number
}

export type ElementOverrideMap = Record<string, ElementOverrideRecord>

/** Nested by viewport. Legacy flat maps are normalized on read. */
export type ScreenOverrideBuckets = Partial<Record<FrameViewport, ElementOverrideMap>> & {
  /** Pre-viewport flat map — used as fallback until re-saved per viewport */
  _legacy?: ElementOverrideMap
}

export type ScreenOverridesStore = Record<string, ScreenOverrideBuckets | ElementOverrideMap>

const BASE_ATTR = 'data-lab-override-base'
const TEXT_BASE_ATTR = 'data-lab-override-text-base'
const APPLIED_ATTR = 'data-lab-override-vp'

/** Read editable text from a node (prefers direct text node; falls back to textContent). */
export function getEditableElementText(el: HTMLElement): string {
  if (el.childElementCount === 0) return el.textContent ?? ''
  const significant = Array.from(el.childNodes).filter(
    (n) => n.nodeType === Node.TEXT_NODE && (n.textContent || '').trim().length > 0
  ) as Text[]
  if (significant.length >= 1) return significant[0].textContent ?? ''
  return el.textContent ?? ''
}

/**
 * Apply text without destroying element children when possible.
 * - Leaf / text-only nodes: set textContent
 * - Mixed nodes with a direct text node: update that text node only
 */
export function applyEditableElementText(el: HTMLElement, next: string) {
  if (el.childElementCount === 0) {
    el.textContent = next
    return
  }
  const significant = Array.from(el.childNodes).filter(
    (n) => n.nodeType === Node.TEXT_NODE && (n.textContent || '').trim().length > 0
  ) as Text[]
  if (significant.length >= 1) {
    significant[0].textContent = next
    return
  }
  const emptyText = Array.from(el.childNodes).find(
    (n) => n.nodeType === Node.TEXT_NODE
  ) as Text | undefined
  if (emptyText) {
    emptyText.textContent = next
    return
  }
  el.insertBefore(document.createTextNode(next), el.firstChild)
}

/** Snapshot original text once, before the first text override mutates the node. */
export function captureTextOverrideBase(el: HTMLElement) {
  if (!el.hasAttribute(TEXT_BASE_ATTR)) {
    el.setAttribute(TEXT_BASE_ATTR, getEditableElementText(el))
  }
}

/** Restore original text if a text override base was captured; clear the marker. */
export function restoreTextOverrideBase(el: HTMLElement) {
  if (!el.hasAttribute(TEXT_BASE_ATTR)) return
  applyEditableElementText(el, el.getAttribute(TEXT_BASE_ATTR) ?? '')
  el.removeAttribute(TEXT_BASE_ATTR)
}

function isElementMap(v: unknown): v is ElementOverrideMap {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  if (VIEWPORTS.some((vp) => vp in o) || '_legacy' in o) return false
  return Object.values(o).every(
    (rec) =>
      rec &&
      typeof rec === 'object' &&
      typeof (rec as ElementOverrideRecord).cssText === 'string'
  )
}

function normalizeBuckets(raw: unknown): ScreenOverrideBuckets {
  if (!raw || typeof raw !== 'object') return {}
  // Pre-viewport flat map lived as a single shared style — treat as Desktop only
  // so Mobile/Tablet are no longer permanently overwritten by the last Web edit.
  if (isElementMap(raw)) {
    return { desktop: raw }
  }
  const o = raw as Record<string, unknown>
  const out: ScreenOverrideBuckets = {}
  for (const vp of VIEWPORTS) {
    if (o[vp] && typeof o[vp] === 'object') {
      out[vp] = o[vp] as ElementOverrideMap
    }
  }
  if (o._legacy && typeof o._legacy === 'object') {
    out._legacy = o._legacy as ElementOverrideMap
  }
  return out
}

export function detectViewportFromRoot(root: HTMLElement | null | undefined): FrameViewport {
  if (!root) return 'desktop'
  return resolveViewportFromWidth(root.clientWidth || root.offsetWidth)
}

export function detectViewportForScreen(screenId: string): FrameViewport {
  if (typeof document === 'undefined' || !screenId) return 'desktop'
  try {
    const root = document.querySelector(
      `[data-export-frame-id="${CSS.escape(screenId)}"]`
    ) as HTMLElement | null
    return detectViewportFromRoot(root)
  } catch {
    return 'desktop'
  }
}

/**
 * Canonical DOM root for override path keys.
 * Always prefer `.inspect-root` so Board/Focus/sidebar/overlay share one selector space.
 * Falls back to `.design-lab-root` / `[data-export-frame-id]` when inspect host is missing.
 */
export function resolveOverrideRoot(
  from?: HTMLElement | null,
  screenId?: string
): HTMLElement | null {
  if (typeof document === 'undefined') return null

  const pick = (lab: HTMLElement | null): HTMLElement | null => {
    if (!lab) return null
    const inspect = lab.querySelector('.inspect-root') as HTMLElement | null
    return inspect || lab
  }

  if (from) {
    if (from.classList.contains('inspect-root')) return from
    const inspect = from.closest('.inspect-root') as HTMLElement | null
    if (inspect) return inspect
    const lab = from.closest('.design-lab-root') as HTMLElement | null
    const resolved = pick(lab)
    if (resolved) return resolved
  }

  if (screenId) {
    try {
      const lab = document.querySelector(
        `[data-export-frame-id="${CSS.escape(screenId)}"]`
      ) as HTMLElement | null
      return pick(lab)
    } catch {
      return null
    }
  }

  return null
}

/** Resolve an override key against inspect-root, with legacy design-lab-root fallback. */
function queryOverrideTarget(root: HTMLElement, key: string): HTMLElement | null {
  try {
    const direct = root.querySelector<HTMLElement>(key)
    if (direct) return direct
  } catch {
    /* ignore invalid selector */
  }

  if (root.classList.contains('inspect-root')) {
    const lab = root.closest('.design-lab-root') as HTMLElement | null
    if (lab && lab !== root) {
      try {
        const viaLab = lab.querySelector<HTMLElement>(key)
        if (viaLab && root.contains(viaLab)) return viaLab
      } catch {
        /* ignore */
      }
    }
  } else {
    const inspect = root.querySelector('.inspect-root') as HTMLElement | null
    if (inspect) {
      try {
        const viaInspect = inspect.querySelector<HTMLElement>(key)
        if (viaInspect) return viaInspect
      } catch {
        /* ignore */
      }
    }
  }

  return null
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

function loadLocalStore(): ScreenOverridesStore {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as ScreenOverridesStore
  } catch {
    /* ignore */
  }
  return {}
}

function saveLocalStore(store: ScreenOverridesStore) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
    pushSharedLabPatch({ overrides: store })
  } catch {
    /* ignore */
  }
}

/** Immediate post-save layer until Vite HMR reloads frameOverrides.json. */
let runtimeDiskLayer: ScreenOverridesStore = {}

function diskStore(): ScreenOverridesStore {
  const base = (staticOverrides as ScreenOverridesStore) || {}
  const ids = new Set([...Object.keys(base), ...Object.keys(runtimeDiskLayer)])
  const out: ScreenOverridesStore = {}
  for (const id of ids) {
    const diskB = normalizeBuckets(base[id])
    const runB = normalizeBuckets(runtimeDiskLayer[id])
    out[id] = mergeBuckets(diskB, runB)
  }
  return out
}

function mergeBuckets(a: ScreenOverrideBuckets, b: ScreenOverrideBuckets): ScreenOverrideBuckets {
  const out: ScreenOverrideBuckets = {}
  if (a._legacy || b._legacy) {
    out._legacy = { ...(a._legacy || {}), ...(b._legacy || {}) }
  }
  for (const vp of VIEWPORTS) {
    if (a[vp] || b[vp]) {
      out[vp] = { ...(a[vp] || {}), ...(b[vp] || {}) }
    }
  }
  return out
}

function emitChanged(screenId: string, viewport?: FrameViewport) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('scalably-overrides-changed', { detail: { screenId, viewport } })
    )
  }
}

function getBucketsForScreen(screenId: string): ScreenOverrideBuckets {
  const disk = normalizeBuckets(diskStore()[screenId])
  const local = normalizeBuckets(loadLocalStore()[screenId])
  return mergeBuckets(disk, local)
}

function getLocalBuckets(screenId: string): ScreenOverrideBuckets {
  return normalizeBuckets(loadLocalStore()[screenId])
}

/**
 * Merged element map for one viewport.
 * Viewport-specific wins over legacy shared overrides.
 */
export function getScreenOverrides(
  screenId: string,
  viewport?: FrameViewport
): ElementOverrideMap {
  const vp = viewport || detectViewportForScreen(screenId)
  const buckets = getBucketsForScreen(screenId)
  return {
    ...(buckets._legacy || {}),
    ...(buckets[vp] || {})
  }
}

/** Local-only map for the active viewport (unsaved badge / Save to Source). */
export function getLocalScreenOverrides(
  screenId: string,
  viewport?: FrameViewport
): ElementOverrideMap {
  const vp = viewport || detectViewportForScreen(screenId)
  const buckets = getLocalBuckets(screenId)
  return { ...(buckets[vp] || {}) }
}

export function getScreenOverridesCount(screenId: string, viewport?: FrameViewport): number {
  if (viewport) {
    return Object.keys(getLocalScreenOverrides(screenId, viewport)).length
  }
  const buckets = getLocalBuckets(screenId)
  let sum = Object.keys(buckets._legacy || {}).length
  for (const vp of VIEWPORTS) {
    sum += Object.keys(buckets[vp] || {}).length
  }
  return sum
}

export function hasScreenOverrides(screenId: string, viewport?: FrameViewport): boolean {
  return getScreenOverridesCount(screenId, viewport) > 0
}

export function getAllEditedScreenIds(): string[] {
  const store = loadLocalStore()
  return Object.keys(store).filter((id) => {
    const b = normalizeBuckets(store[id])
    if (b._legacy && Object.keys(b._legacy).length) return true
    return VIEWPORTS.some((vp) => Object.keys(b[vp] || {}).length > 0)
  })
}

/** Snapshot original inline style once, before any Lab edit mutates the node. */
export function captureOverrideBase(el: HTMLElement) {
  if (!el.hasAttribute(BASE_ATTR)) {
    el.setAttribute(BASE_ATTR, el.style.cssText)
  }
}

/** Mark which viewport currently owns the live inline override on this node. */
export function stampOverrideViewport(el: HTMLElement, viewport: FrameViewport) {
  captureOverrideBase(el)
  el.setAttribute(APPLIED_ATTR, viewport)
}

function allOverrideKeys(screenId: string): string[] {
  const buckets = getBucketsForScreen(screenId)
  const keys = new Set<string>()
  if (buckets._legacy) Object.keys(buckets._legacy).forEach((k) => keys.add(k))
  for (const vp of VIEWPORTS) {
    Object.keys(buckets[vp] || {}).forEach((k) => keys.add(k))
  }
  return [...keys]
}

function restoreElementBase(el: HTMLElement) {
  const base = el.getAttribute(BASE_ATTR)
  el.style.cssText = base ?? ''
  // Restore text only when a text override base was captured (text was edited)
  if (el.hasAttribute(TEXT_BASE_ATTR)) {
    applyEditableElementText(el, el.getAttribute(TEXT_BASE_ATTR) ?? '')
  }
  el.removeAttribute(APPLIED_ATTR)
  // Keep BASE_ATTR / TEXT_BASE_ATTR so later viewports can restore to the same pristine state
}

/**
 * Auto-save an element's inline style (and optional text) for the current artboard viewport.
 * Pass `el` so the node is tagged — required so switching Mobile/Web can strip Web styles.
 * Pass `options.textContent` when the Inspector Content field changes; omit to keep any prior text override.
 */
export function saveElementOverride(
  screenId: string,
  elementKey: string,
  cssText: string,
  viewport?: FrameViewport,
  el?: HTMLElement | null,
  options?: { textContent?: string }
) {
  if (!screenId || !elementKey) return
  const vp = viewport || detectViewportForScreen(screenId)
  const store = loadLocalStore()
  const buckets = normalizeBuckets(store[screenId])
  if (!buckets[vp]) buckets[vp] = {}

  const existing = buckets[vp]![elementKey]
  const nextText =
    options && 'textContent' in options ? options.textContent : existing?.textContent
  const hasCss = Boolean(cssText && cssText.trim())
  const hasText = nextText !== undefined

  if (!hasCss && !hasText) {
    delete buckets[vp]![elementKey]
    if (Object.keys(buckets[vp]!).length === 0) delete buckets[vp]
    if (el) restoreElementBase(el)
  } else {
    const record: ElementOverrideRecord = {
      cssText: cssText || '',
      updatedAt: Date.now()
    }
    if (hasText) record.textContent = nextText
    buckets[vp]![elementKey] = record
    // Drop shared/legacy copy of this key so other viewports stay independent
    if (buckets._legacy?.[elementKey]) {
      delete buckets._legacy[elementKey]
      if (Object.keys(buckets._legacy).length === 0) delete buckets._legacy
    }
    if (el) stampOverrideViewport(el, vp)
  }

  if (
    !buckets._legacy &&
    VIEWPORTS.every((v) => !buckets[v] || Object.keys(buckets[v]!).length === 0)
  ) {
    delete store[screenId]
  } else {
    store[screenId] = buckets
  }

  saveLocalStore(store)
  emitChanged(screenId, vp)
}

export function removeElementOverride(
  screenId: string,
  elementKey: string,
  viewport?: FrameViewport
) {
  if (!screenId || !elementKey) return
  const vp = viewport || detectViewportForScreen(screenId)
  const store = loadLocalStore()
  const buckets = normalizeBuckets(store[screenId])
  let changed = false
  if (buckets[vp]?.[elementKey]) {
    delete buckets[vp]![elementKey]
    if (Object.keys(buckets[vp]!).length === 0) delete buckets[vp]
    changed = true
  }
  // Also clear legacy key so Reset works for old saves
  if (buckets._legacy?.[elementKey]) {
    delete buckets._legacy[elementKey]
    if (Object.keys(buckets._legacy).length === 0) delete buckets._legacy
    changed = true
  }
  if (!changed) return
  store[screenId] = buckets
  saveLocalStore(store)
  emitChanged(screenId, vp)
}

/** Clear unsaved local overrides for one viewport (or all if viewport omitted + all). */
export function clearScreenOverrides(screenId: string, viewport?: FrameViewport) {
  if (!screenId) return
  const store = loadLocalStore()
  if (!store[screenId]) return
  if (!viewport) {
    delete store[screenId]
  } else {
    const buckets = normalizeBuckets(store[screenId])
    delete buckets[viewport]
    if (
      !buckets._legacy &&
      VIEWPORTS.every((v) => !buckets[v] || Object.keys(buckets[v]!).length === 0)
    ) {
      delete store[screenId]
    } else {
      store[screenId] = buckets
    }
  }
  saveLocalStore(store)
  emitChanged(screenId, viewport)
}

/**
 * Persist local overrides for one viewport into frameOverrides.json.
 */
export async function commitScreenOverridesToSource(
  screenId: string,
  viewport?: FrameViewport
): Promise<{ ok: boolean; count: number; error?: string; viewport?: FrameViewport }> {
  if (!screenId) return { ok: true, count: 0 }

  if (viewport) {
    const local = getLocalScreenOverrides(screenId, viewport)
    const count = Object.keys(local).length
    if (count === 0) return { ok: true, count: 0, viewport }

    try {
      const res = await fetch('/__save-overrides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ frameId: screenId, viewport, overrides: local })
      })
      if (!res.ok) {
        const text = await res.text().catch(() => '')
        return { ok: false, count, error: text || `HTTP ${res.status}`, viewport }
      }
      const data = (await res.json().catch(() => null)) as {
        overrides?: ElementOverrideMap | null
      } | null

      const prev = normalizeBuckets(runtimeDiskLayer[screenId])
      prev[viewport] = {
        ...(prev[viewport] || {}),
        ...(data?.overrides || local)
      }
      runtimeDiskLayer[screenId] = prev

      clearScreenOverrides(screenId, viewport)
      return { ok: true, count, viewport }
    } catch (e) {
      return {
        ok: false,
        count,
        error: e instanceof Error ? e.message : String(e),
        viewport
      }
    }
  }

  // Commit ALL viewports & legacy for this screen
  const buckets = getLocalBuckets(screenId)
  let totalCount = Object.keys(buckets._legacy || {}).length
  for (const vp of VIEWPORTS) {
    totalCount += Object.keys(buckets[vp] || {}).length
  }
  if (totalCount === 0) return { ok: true, count: 0 }

  try {
    const res = await fetch('/__save-overrides', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ frameId: screenId, allBuckets: buckets })
    })
    if (!res.ok) {
      const text = await res.text().catch(() => '')
      return { ok: false, count: totalCount, error: text || `HTTP ${res.status}` }
    }

    const prev = normalizeBuckets(runtimeDiskLayer[screenId])
    runtimeDiskLayer[screenId] = mergeBuckets(prev, buckets)

    clearScreenOverrides(screenId)
    return { ok: true, count: totalCount }
  } catch (e) {
    return {
      ok: false,
      count: totalCount,
      error: e instanceof Error ? e.message : String(e)
    }
  }
}

/**
 * Restore overrides for the artboard's current viewport onto a mounted frame root.
 * Always strips styles from OTHER viewports first (live Web drag must not stick on Mobile).
 */
export function applyScreenOverrides(
  root: HTMLElement,
  screenId: string,
  viewport?: FrameViewport
): number {
  if (!root || !screenId) return 0
  const vp = viewport || detectViewportFromRoot(root)

  // 1) Restore every node tagged from a prior apply / live edit
  root.querySelectorAll<HTMLElement>(`[${APPLIED_ATTR}]`).forEach((el) => {
    restoreElementBase(el)
  })

  // 2) Also reset every selector known in ANY viewport bucket
  //    (covers live Web edits that forgot to stamp APPLIED_ATTR)
  for (const key of allOverrideKeys(screenId)) {
    const el = queryOverrideTarget(root, key)
    if (el) restoreElementBase(el)
  }

  // 3) Apply ONLY the active viewport's overrides
  const screenData = getScreenOverrides(screenId, vp)
  if (!screenData || !Object.keys(screenData).length) return 0

  let appliedCount = 0

  for (const [key, record] of Object.entries(screenData)) {
    const targetEl = queryOverrideTarget(root, key)
    if (!targetEl) continue
    const hasCss = Boolean(record.cssText && record.cssText.trim())
    const hasText = record.textContent !== undefined
    if (!hasCss && !hasText) continue

    captureOverrideBase(targetEl)
    if (hasCss) {
      targetEl.style.cssText = record.cssText
    }
    if (hasText) {
      captureTextOverrideBase(targetEl)
      applyEditableElementText(targetEl, record.textContent as string)
    }
    targetEl.setAttribute(APPLIED_ATTR, vp)
    appliedCount++
  }

  return appliedCount
}
