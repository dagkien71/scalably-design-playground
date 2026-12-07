const GLOBAL_KEY = '__scalablyPendingBoardPanId'

type GlobalWithPanIntent = typeof globalThis & {
  [GLOBAL_KEY]?: string | null
}

/**
 * Record an explicit pan-to-frame intent and notify any mounted BoardCanvas.
 * Persists across delayed mounts, workspace switches, and Focus -> Board toggles
 * until BoardCanvas actually finds the target layout in a non-zero viewport.
 */
export function requestBoardPanToFrame(frameId: string | null | undefined): void {
  const clean = String(frameId || '').trim()
  if (!clean) return
  try {
    ;(globalThis as GlobalWithPanIntent)[GLOBAL_KEY] = clean
  } catch {
    /* ignore */
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('scalably-lab-pan-to-frame', { detail: { frameId: clean } })
    )
  }
}

export function getPendingBoardPanId(): string | null {
  try {
    return (globalThis as GlobalWithPanIntent)[GLOBAL_KEY] || null
  } catch {
    return null
  }
}

export function clearPendingBoardPanId(frameId?: string | null): void {
  try {
    const g = globalThis as GlobalWithPanIntent
    if (!frameId || g[GLOBAL_KEY] === frameId) {
      g[GLOBAL_KEY] = null
    }
  } catch {
    /* ignore */
  }
}
