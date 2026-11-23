/** Designer overrides for Lab artboards — rename / hide / duplicate (localStorage). */

import { clearArtboardPin } from './boardLayout'
import { clearFlowConnectorsForFrame } from './connectors'
import staticDimensions from './frameDimensions.json'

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

interface FrameMetaStore {
  renames: Record<string, FrameRename>
  hidden: string[]
  duplicates: FrameDuplicate[]
  dimensions?: Record<string, FrameDimensions>
}

const KEY = 'scalably-lab-frame-meta'
export const LAB_FRAMES_CHANGED = 'scalably-lab-frames-changed'

function emptyStore(): FrameMetaStore {
  return { renames: {}, hidden: [], duplicates: [], dimensions: {} }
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
      dimensions:
        parsed.dimensions && typeof parsed.dimensions === 'object' ? parsed.dimensions : {}
    }
  } catch {
    return emptyStore()
  }
}

export function loadFrameMeta(): FrameMetaStore {
  const local = loadLocalFrameMeta()
  // Merge: staticDimensions from Git disk are persistent defaults, local overrides on top
  return {
    ...local,
    dimensions: {
      ...(staticDimensions as Record<string, FrameDimensions>),
      ...(local.dimensions || {})
    }
  }
}

function saveFrameMeta(store: FrameMetaStore) {
  try {
    // Persist local-only fields (dimensions here must be local deltas, not merged with disk)
    localStorage.setItem(KEY, JSON.stringify(store))
  } catch {
    /* ignore */
  }
  notifyLabFramesChanged()
}

export function notifyLabFramesChanged() {
  window.dispatchEvent(new Event(LAB_FRAMES_CHANGED))
}

export function setFrameDimensions(id: string, dims: Partial<FrameDimensions>) {
  const local = loadLocalFrameMeta()
  if (!local.dimensions) local.dimensions = {}
  // Start from current effective dims so partial updates keep width/height/radius together
  const effective = loadFrameMeta().dimensions?.[id] || {}
  local.dimensions[id] = { ...effective, ...local.dimensions[id], ...dims }
  saveFrameMeta(local)
  notifyLabFramesChanged()

  // Persist to disk via POST /__save-dimensions so it stays in Git across pulls
  try {
    fetch('/__save-dimensions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ frameId: id, dimensions: local.dimensions[id] })
    }).catch(() => {
      /* ignore when offline or reloading */
    })
  } catch {
    /* ignore */
  }
}

export function getFrameDimensions(id: string): FrameDimensions | undefined {
  const store = loadFrameMeta()
  return store.dimensions?.[id]
}

export function resetFrameDimensions(id: string) {
  const local = loadLocalFrameMeta()
  if (local.dimensions && local.dimensions[id]) {
    delete local.dimensions[id]
    saveFrameMeta(local)
    notifyLabFramesChanged()
  }

  try {
    fetch('/__save-dimensions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ frameId: id, reset: true })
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
