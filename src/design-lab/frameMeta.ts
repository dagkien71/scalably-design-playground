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

export function loadFrameMeta(): FrameMetaStore {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed = (raw ? JSON.parse(raw) : {}) as Partial<FrameMetaStore>
    const localDims = parsed.dimensions && typeof parsed.dimensions === 'object' ? parsed.dimensions : {}
    // Merge: staticDimensions from Git disk are persistent defaults, local overrides on top
    const mergedDims: Record<string, FrameDimensions> = {
      ...(staticDimensions as Record<string, FrameDimensions>),
      ...localDims
    }
    return {
      renames: parsed.renames && typeof parsed.renames === 'object' ? parsed.renames : {},
      hidden: Array.isArray(parsed.hidden) ? parsed.hidden : [],
      duplicates: Array.isArray(parsed.duplicates) ? parsed.duplicates : [],
      dimensions: mergedDims
    }
  } catch {
    return {
      renames: {},
      hidden: [],
      duplicates: [],
      dimensions: (staticDimensions as Record<string, FrameDimensions>) || {}
    }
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

export function setFrameDimensions(id: string, dims: Partial<FrameDimensions>) {
  const store = loadFrameMeta()
  if (!store.dimensions) store.dimensions = {}
  store.dimensions[id] = { ...store.dimensions[id], ...dims }
  saveFrameMeta(store)
  notifyLabFramesChanged()

  // Persist to disk via POST /__save-dimensions so it stays in Git across pulls
  try {
    fetch('/__save-dimensions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ frameId: id, dimensions: store.dimensions[id] })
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
  const store = loadFrameMeta()
  if (store.dimensions && store.dimensions[id]) {
    delete store.dimensions[id]
    saveFrameMeta(store)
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
  const store = loadFrameMeta()
  store.renames[id] = { title: label, shortLabel: label }
  // If renaming a duplicate entry, keep its record in sync
  store.duplicates = store.duplicates.map((d) =>
    d.id === id ? { ...d, title: label, shortLabel: label } : d
  )
  saveFrameMeta(store)
}

export function hideLabFrame(id: string) {
  const store = loadFrameMeta()
  if (!store.hidden.includes(id)) store.hidden = [...store.hidden, id]
  // Remove duplicate record entirely if it's a copy
  store.duplicates = store.duplicates.filter((d) => d.id !== id)
  delete store.renames[id]
  saveFrameMeta(store)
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
  const store = loadFrameMeta()
  const baseLabel = (input.shortLabel || input.title).trim() || 'Frame'
  const dup: FrameDuplicate = {
    id: `dup-${input.sourceFrameId}-${Date.now().toString(36)}`,
    sourceFrameId: input.sourceFrameId,
    title: `${input.title} · copy`,
    shortLabel: `${baseLabel} copy`,
    version: input.version || 'copy',
    createdAt: new Date().toISOString()
  }
  store.duplicates = [dup, ...store.duplicates]
  saveFrameMeta(store)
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
