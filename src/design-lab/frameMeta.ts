/** Designer overrides for Lab artboards — rename / hide / duplicate (localStorage). */

import { clearArtboardPin } from './boardLayout'
import { clearFlowConnectorsForFrame } from './connectors'
import staticDimensions from './frameDimensions.json'
import type { LabPresetId } from './presets'

export interface FrameRename {
  title: string
  shortLabel: string
}

export interface FrameDuplicate {
  id: string
  sourceFrameId: string
  title: string
  shortLabel: string
  version: string
  createdAt: string
}

export interface FrameDimensions {
  width?: number
  height?: number
  radius?: number
}

/** Independent size buckets — editing Desktop never overwrites Mobile/Tablet. */
export type FrameViewport = 'desktop' | 'tablet' | 'mobile'

export type FrameDimensionsByViewport = Partial<Record<FrameViewport, FrameDimensions>>

interface FrameMetaStore {
  renames: Record<string, FrameRename>
  hidden: string[]
  duplicates: FrameDuplicate[]
  /** Per-frame, per-viewport sizes (nested). Legacy flat dims are normalized on read. */
  dimensions?: Record<string, FrameDimensionsByViewport>
}

const KEY = 'scalably-lab-frame-meta'
export const LAB_FRAMES_CHANGED = 'scalably-lab-frames-changed'

const VIEWPORTS: FrameViewport[] = ['desktop', 'tablet', 'mobile']

function emptyStore(): FrameMetaStore {
  return { renames: {}, hidden: [], duplicates: [], dimensions: {} }
}

export function resolveViewportFromWidth(width?: number | null): FrameViewport {
  if (width == null || !Number.isFinite(width)) return 'desktop'
  if (width <= 500) return 'mobile'
  if (width <= 900) return 'tablet'
  return 'desktop'
}

export function resolveViewportFromPreset(id: string | null | undefined): FrameViewport {
  if (!id) return 'desktop'
  if (id.startsWith('mobile')) return 'mobile'
  if (id === 'tablet-768') return 'tablet'
  return 'desktop'
}

function isFlatDims(v: unknown): v is FrameDimensions {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  const hasNested = VIEWPORTS.some((vp) => vp in o)
  if (hasNested) return false
  return 'width' in o || 'height' in o || 'radius' in o
}

/** Normalize legacy flat `{width,height}` into a single viewport bucket. */
export function normalizeFrameDimensionsEntry(raw: unknown): FrameDimensionsByViewport {
  if (!raw || typeof raw !== 'object') return {}
  if (isFlatDims(raw)) {
    return { [resolveViewportFromWidth(raw.width)]: { ...raw } }
  }
  const o = raw as Record<string, unknown>
  const out: FrameDimensionsByViewport = {}
  for (const vp of VIEWPORTS) {
    const bucket = o[vp]
    if (bucket && typeof bucket === 'object' && !Array.isArray(bucket)) {
      out[vp] = bucket as FrameDimensions
    }
  }
  return out
}

function normalizeDimensionsMap(
  map: Record<string, unknown> | undefined
): Record<string, FrameDimensionsByViewport> {
  const out: Record<string, FrameDimensionsByViewport> = {}
  if (!map || typeof map !== 'object') return out
  for (const [id, raw] of Object.entries(map)) {
    out[id] = normalizeFrameDimensionsEntry(raw)
  }
  return out
}

/** Parse localStorage only — never write the disk+local merge back into LS. */
function loadLocalFrameMeta(): FrameMetaStore {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed = (raw ? JSON.parse(raw) : {}) as Partial<FrameMetaStore>
    return {
      renames: parsed.renames && typeof parsed.renames === 'object' ? parsed.renames : {},
      hidden: Array.isArray(parsed.hidden) ? parsed.hidden : [],
      duplicates: Array.isArray(parsed.duplicates) ? parsed.duplicates : [],
      dimensions: normalizeDimensionsMap(parsed.dimensions as Record<string, unknown> | undefined)
    }
  } catch {
    return emptyStore()
  }
}

function loadDiskDimensions(): Record<string, FrameDimensionsByViewport> {
  return normalizeDimensionsMap(staticDimensions as Record<string, unknown>)
}

function mergeDimsByViewport(
  disk: FrameDimensionsByViewport,
  local: FrameDimensionsByViewport
): FrameDimensionsByViewport {
  const out: FrameDimensionsByViewport = {}
  for (const vp of VIEWPORTS) {
    if (disk[vp] || local[vp]) {
      out[vp] = { ...(disk[vp] || {}), ...(local[vp] || {}) }
    }
  }
  return out
}

export function loadFrameMeta(): FrameMetaStore {
  const local = loadLocalFrameMeta()
  const disk = loadDiskDimensions()
  const ids = new Set([...Object.keys(disk), ...Object.keys(local.dimensions || {})])
  const dimensions: Record<string, FrameDimensionsByViewport> = {}
  for (const id of ids) {
    dimensions[id] = mergeDimsByViewport(
      disk[id] || {},
      normalizeFrameDimensionsEntry(local.dimensions?.[id])
    )
  }
  return {
    ...local,
    dimensions
  }
}

function saveFrameMeta(store: FrameMetaStore) {
  try {
    localStorage.setItem(KEY, JSON.stringify(store))
  } catch {
    /* ignore */
  }
  notifyLabFramesChanged()
}

export function notifyLabFramesChanged() {
  window.dispatchEvent(new Event(LAB_FRAMES_CHANGED))
}

/**
 * Read size for one viewport only.
 * Falls back: requested → same family → nothing (caller uses preset defaults).
 */
export function getFrameDimensions(
  id: string,
  viewport: FrameViewport = 'desktop'
): FrameDimensions | undefined {
  const store = loadFrameMeta()
  const byVp = normalizeFrameDimensionsEntry(store.dimensions?.[id])
  return byVp[viewport]
}

/** All viewport buckets for a frame (for debugging / inspector labels). */
export function getFrameDimensionsByViewport(id: string): FrameDimensionsByViewport {
  const store = loadFrameMeta()
  return normalizeFrameDimensionsEntry(store.dimensions?.[id])
}

export function setFrameDimensions(
  id: string,
  dims: Partial<FrameDimensions>,
  viewport: FrameViewport = 'desktop'
) {
  const local = loadLocalFrameMeta()
  if (!local.dimensions) local.dimensions = {}
  const byVp = normalizeFrameDimensionsEntry(local.dimensions[id])
  const effective = getFrameDimensions(id, viewport) || {}
  byVp[viewport] = { ...effective, ...byVp[viewport], ...dims }
  local.dimensions[id] = byVp
  saveFrameMeta(local)
  notifyLabFramesChanged()

  try {
    fetch('/__save-dimensions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        frameId: id,
        viewport,
        dimensions: byVp[viewport]
      })
    }).catch(() => {
      /* ignore when offline or reloading */
    })
  } catch {
    /* ignore */
  }
}

/** Reset one viewport (default) or all viewports when `viewport` is omitted and `all` is true. */
export function resetFrameDimensions(
  id: string,
  viewport: FrameViewport = 'desktop',
  opts?: { all?: boolean }
) {
  const local = loadLocalFrameMeta()
  if (!local.dimensions) local.dimensions = {}

  if (opts?.all) {
    delete local.dimensions[id]
  } else {
    const byVp = normalizeFrameDimensionsEntry(local.dimensions[id])
    delete byVp[viewport]
    if (Object.keys(byVp).length === 0) delete local.dimensions[id]
    else local.dimensions[id] = byVp
  }
  saveFrameMeta(local)
  notifyLabFramesChanged()

  try {
    fetch('/__save-dimensions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        opts?.all
          ? { frameId: id, reset: true }
          : { frameId: id, viewport, resetViewport: true }
      )
    }).catch(() => {
      /* ignore */
    })
  } catch {
    /* ignore */
  }
}

export function renameLabFrame(id: string, name: string) {
  const label = name.trim()
  if (!label) return
  const local = loadLocalFrameMeta()
  local.renames[id] = { title: label, shortLabel: label }
  local.duplicates = local.duplicates.map((d) =>
    d.id === id ? { ...d, title: label, shortLabel: label } : d
  )
  saveFrameMeta(local)
}

export function hideLabFrame(id: string) {
  const local = loadLocalFrameMeta()
  if (!local.hidden.includes(id)) local.hidden = [...local.hidden, id]
  local.duplicates = local.duplicates.filter((d) => d.id !== id)
  delete local.renames[id]
  saveFrameMeta(local)
  clearArtboardPin(id)
  clearFlowConnectorsForFrame(id)
}

export function isLabFrameHidden(id: string): boolean {
  return loadFrameMeta().hidden.includes(id)
}

export function duplicateLabFrame(input: {
  sourceFrameId: string
  title: string
  shortLabel: string
  version?: string
}): FrameDuplicate {
  const local = loadLocalFrameMeta()
  const baseLabel = (input.shortLabel || input.title).trim() || 'Frame'
  const dup: FrameDuplicate = {
    id: `dup-${input.sourceFrameId}-${Date.now().toString(36)}`,
    sourceFrameId: input.sourceFrameId,
    title: `${input.title} · copy`,
    shortLabel: `${baseLabel} copy`,
    version: input.version || 'copy',
    createdAt: new Date().toISOString()
  }
  local.duplicates = [dup, ...local.duplicates]
  saveFrameMeta(local)
  return dup
}

/** Resolve component source id through duplicate chain. */
export function resolveSourceFrameId(id: string): string {
  const store = loadFrameMeta()
  let cur = id
  const seen = new Set<string>()
  while (true) {
    if (seen.has(cur)) return cur
    seen.add(cur)
    const dup = store.duplicates.find((d) => d.id === cur)
    if (!dup) return cur
    cur = dup.sourceFrameId
  }
}

/** @deprecated Use resolveViewportFromPreset — kept for call-site clarity */
export function viewportForPreset(id: LabPresetId): FrameViewport {
  return resolveViewportFromPreset(id)
}
