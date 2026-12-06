/** Board flow connectors — element→element, orthogonal elbows (draggable). */
import { pushSharedLabPatch } from './sharedLabState'

export type FlowConnectorSide = 'left' | 'right' | 'top' | 'bottom'

/** Anchor on a concrete UI node inside a Lab artboard. */
export interface FlowElementAnchor {
  frameId: string
  /** CSS selector scoped under `.design-lab-root` */
  selector: string
  /** Fallback center if selector misses (0–100 inside content root) */
  xPct: number
  yPct: number
  /** Short text hint (button label, etc.) */
  hint?: string
}

export interface FlowConnector {
  id: string
  from: FlowElementAnchor
  to: FlowElementAnchor
  label?: string
  /** Vertical corridor X (drag thanh dọc) — board world */
  elbowX?: number
  /** Horizontal corridor Y (drag thanh ngang) — board world */
  elbowY?: number
  /** @deprecated migrated → elbowX or elbowY */
  elbowPos?: number
  createdAt: string
}

export const LAB_CONNECTORS_CHANGED = 'scalably-lab-connectors-changed'
const KEY = 'scalably-lab-flow-connectors'
const PURGE_KEY = 'scalably-lab-connectors-purged-v3'

// Auto-purge legacy pre-drawn connectors once so old UI arrows are deleted
try {
  if (typeof window !== 'undefined' && !localStorage.getItem(PURGE_KEY)) {
    localStorage.removeItem(KEY)
    localStorage.setItem(PURGE_KEY, '1')
  }
} catch {
  /* ignore */
}

function notify() {
  window.dispatchEvent(new Event(LAB_CONNECTORS_CHANGED))
}

function isAnchor(v: unknown): v is FlowElementAnchor {
  if (!v || typeof v !== 'object') return false
  const a = v as FlowElementAnchor
  return (
    typeof a.frameId === 'string' &&
    typeof a.selector === 'string' &&
    typeof a.xPct === 'number' &&
    typeof a.yPct === 'number'
  )
}

/** Migrate legacy frame→frame connectors into center anchors. */
function normalizeConnector(raw: Record<string, unknown>): FlowConnector | null {
  if (typeof raw.id !== 'string') return null
  if (isAnchor(raw.from) && isAnchor(raw.to)) {
    const elbowPos = typeof raw.elbowPos === 'number' ? raw.elbowPos : undefined
    let elbowX = typeof raw.elbowX === 'number' ? raw.elbowX : undefined
    let elbowY = typeof raw.elbowY === 'number' ? raw.elbowY : undefined
    // Legacy single elbowPos → prefer X (old HVH handle)
    if (elbowX == null && elbowY == null && elbowPos != null) elbowX = elbowPos
    return {
      id: raw.id,
      from: raw.from,
      to: raw.to,
      label: typeof raw.label === 'string' ? raw.label : undefined,
      elbowX,
      elbowY,
      createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString()
    }
  }
  // Legacy: fromId / toId = whole page
  if (typeof raw.fromId === 'string' && typeof raw.toId === 'string' && raw.fromId !== raw.toId) {
    return {
      id: raw.id,
      from: {
        frameId: raw.fromId,
        selector: ':scope',
        xPct: 92,
        yPct: 50,
        hint: 'frame'
      },
      to: {
        frameId: raw.toId,
        selector: ':scope',
        xPct: 8,
        yPct: 50,
        hint: 'frame'
      },
      label: typeof raw.label === 'string' ? raw.label : undefined,
      createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString()
    }
  }
  return null
}

function loadRaw(): FlowConnector[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown[]
    if (!Array.isArray(parsed)) return []
    return parsed
      .map((item) => normalizeConnector(item as Record<string, unknown>))
      .filter((c): c is FlowConnector => !!c && c.from.frameId !== c.to.frameId)
  } catch {
    return []
  }
}

function save(list: FlowConnector[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    /* ignore */
  }
  pushSharedLabPatch({ connectors: list })
  notify()
}

export function loadFlowConnectors(): FlowConnector[] {
  return loadRaw()
}

export function addFlowConnector(input: {
  from: FlowElementAnchor
  to: FlowElementAnchor
  label?: string
}): FlowConnector | null {
  if (!input.from?.frameId || !input.to?.frameId) return null
  if (input.from.frameId === input.to.frameId) return null
  const list = loadRaw()
  const dup = list.find(
    (c) =>
      c.from.frameId === input.from.frameId &&
      c.from.selector === input.from.selector &&
      c.to.frameId === input.to.frameId &&
      c.to.selector === input.to.selector
  )
  if (dup) return dup
  const conn: FlowConnector = {
    id: `fc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    from: input.from,
    to: input.to,
    label: input.label?.trim() || undefined,
    createdAt: new Date().toISOString()
  }
  save([...list, conn])
  return conn
}

export function updateFlowConnectorElbow(
  id: string,
  patch: { elbowX?: number; elbowY?: number }
) {
  const list = loadRaw()
  const next = list.map((c) => {
    if (c.id !== id) return c
    return {
      ...c,
      elbowX: patch.elbowX != null ? patch.elbowX : c.elbowX,
      elbowY: patch.elbowY != null ? patch.elbowY : c.elbowY,
      elbowPos: undefined
    }
  })
  save(next)
}

export function removeFlowConnector(id: string) {
  save(loadRaw().filter((c) => c.id !== id))
}

export function clearAllFlowConnectors() {
  save([])
}

export function clearFlowConnectorsForFrame(frameId: string) {
  const list = loadRaw()
  const next = list.filter((c) => c.from.frameId !== frameId && c.to.frameId !== frameId)
  if (next.length === list.length) return
  save(next)
}

export type StatusConnector = {
  from: string | Partial<FlowElementAnchor> & { frameId: string }
  to: string | Partial<FlowElementAnchor> & { frameId: string }
  label?: string
}

function coerceAnchor(raw: StatusConnector['from']): FlowElementAnchor | null {
  if (typeof raw === 'string') {
    return { frameId: raw, selector: ':scope', xPct: 50, yPct: 50, hint: 'frame' }
  }
  if (!raw?.frameId) return null
  return {
    frameId: raw.frameId,
    selector: raw.selector || ':scope',
    xPct: typeof raw.xPct === 'number' ? raw.xPct : 50,
    yPct: typeof raw.yPct === 'number' ? raw.yPct : 50,
    hint: raw.hint
  }
}

/** Apply AI connectors — element anchors preferred. No auto page→page chain. */
export function applyFlowConnectorsFromStatus(
  connectors: StatusConnector[] | undefined,
  _frameIds?: string[]
) {
  if (!Array.isArray(connectors) || !connectors.length) return
  for (const c of connectors) {
    if (!c) continue
    const from = coerceAnchor(c.from)
    const to = coerceAnchor(c.to)
    if (!from || !to) continue
    addFlowConnector({ from, to, label: c.label })
  }
}

export type Rect = { x: number; y: number; width: number; height: number }
export type Pt = { x: number; y: number }

function center(r: Rect): Pt {
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
}

function sidePoint(r: Rect, side: FlowConnectorSide): Pt {
  switch (side) {
    case 'left':
      return { x: r.x, y: r.y + r.height / 2 }
    case 'right':
      return { x: r.x + r.width, y: r.y + r.height / 2 }
    case 'top':
      return { x: r.x + r.width / 2, y: r.y }
    case 'bottom':
      return { x: r.x + r.width / 2, y: r.y + r.height }
  }
}

export function pickSides(from: Rect, to: Rect): {
  fromSide: FlowConnectorSide
  toSide: FlowConnectorSide
} {
  const a = center(from)
  const b = center(to)
  const dx = b.x - a.x
  const dy = b.y - a.y
  if (Math.abs(dx) >= Math.abs(dy)) {
    return {
      fromSide: dx >= 0 ? 'right' : 'left',
      toSide: dx >= 0 ? 'left' : 'right'
    }
  }
  return {
    fromSide: dy >= 0 ? 'bottom' : 'top',
    toSide: dy >= 0 ? 'top' : 'bottom'
  }
}

export interface OrthoHandle {
  x: number
  y: number
  axis: 'x' | 'y'
}

export interface OrthoPath {
  d: string
  points: Pt[]
  /** Vertical corridor handle (kéo trái/phải) */
  handleX: OrthoHandle | null
  /** Horizontal corridor handle (kéo lên/xuống) */
  handleY: OrthoHandle | null
  mid: Pt
  end: Pt
}

export type ElbowOpts = { elbowX?: number; elbowY?: number; elbowPos?: number }

/**
 * Orthogonal route with BOTH corridors editable:
 * exit → (midX, exit.y) → (midX, midY) → (enter.x, midY) → enter
 * Drag midX (thanh dọc) and midY (thanh ngang) independently to dodge UI.
 */
export function orthogonalPath(
  from: Rect,
  to: Rect,
  elbows?: ElbowOpts | number
): OrthoPath {
  const opts: ElbowOpts =
    typeof elbows === 'number' ? { elbowX: elbows } : elbows || {}
  const legacy = opts.elbowPos
  const { fromSide, toSide } = pickSides(from, to)
  const p0 = sidePoint(from, fromSide)
  const p1 = sidePoint(to, toSide)
  const stub = 16

  const exit: Pt = { ...p0 }
  const enter: Pt = { ...p1 }
  if (fromSide === 'left') exit.x -= stub
  if (fromSide === 'right') exit.x += stub
  if (fromSide === 'top') exit.y -= stub
  if (fromSide === 'bottom') exit.y += stub
  if (toSide === 'left') enter.x -= stub
  if (toSide === 'right') enter.x += stub
  if (toSide === 'top') enter.y -= stub
  if (toSide === 'bottom') enter.y += stub

  // Defaults match classic HVH: vertical mid between screens, horizontal at target Y
  const defaultMidX = (exit.x + enter.x) / 2
  const defaultMidY = enter.y
  const midX =
    opts.elbowX != null && Number.isFinite(opts.elbowX)
      ? opts.elbowX
      : legacy != null && Number.isFinite(legacy)
        ? legacy
        : defaultMidX
  const midY =
    opts.elbowY != null && Number.isFinite(opts.elbowY) ? opts.elbowY : defaultMidY

  // Always route through both corridors so either segment can clear UI
  const points: Pt[] = [
    p0,
    exit,
    { x: midX, y: exit.y },
    { x: midX, y: midY },
    { x: enter.x, y: midY },
    enter,
    p1
  ]

  // Deduplicate consecutive identical points (when midY ≈ exit.y etc.)
  const cleaned: Pt[] = []
  for (const p of points) {
    const prev = cleaned[cleaned.length - 1]
    if (prev && Math.abs(prev.x - p.x) < 0.5 && Math.abs(prev.y - p.y) < 0.5) continue
    cleaned.push(p)
  }

  const d = cleaned
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ')

  const handleX: OrthoHandle = {
    x: midX,
    y: (exit.y + midY) / 2,
    axis: 'x'
  }
  const handleY: OrthoHandle = {
    x: (midX + enter.x) / 2,
    y: midY,
    axis: 'y'
  }

  return {
    d,
    points: cleaned,
    handleX,
    handleY,
    mid: { x: midX, y: midY },
    end: p1
  }
}

/** Build a stable CSS path under the artboard root (same idea as Inspect). */
export function elementCssPath(el: Element, root: Element): string {
  const parts: string[] = []
  let node: Element | null = el
  while (node && node !== root && parts.length < 8) {
    let part = node.tagName.toLowerCase()
    if (node.id) {
      part += `#${CSS.escape ? CSS.escape(node.id) : node.id}`
      parts.unshift(part)
      break
    }
    const cls = [...node.classList]
      .filter((c) => c && !c.startsWith('inspect-') && !c.startsWith('comment-'))
      .slice(0, 2)
    if (cls.length) {
      part +=
        '.' +
        cls.map((c) => (CSS.escape ? CSS.escape(c) : c)).join('.')
    }
    const parent = node.parentElement
    if (parent) {
      const siblings = [...parent.children].filter((c) => c.tagName === node!.tagName)
      if (siblings.length > 1) part += `:nth-of-type(${siblings.indexOf(node) + 1})`
    }
    parts.unshift(part)
    node = node.parentElement
  }
  return parts.join(' > ') || ':scope'
}

export function buildElementAnchor(
  frameId: string,
  el: HTMLElement,
  root: HTMLElement
): FlowElementAnchor {
  const rootRect = root.getBoundingClientRect()
  const r = el.getBoundingClientRect()
  const xPct =
    rootRect.width > 0
      ? ((r.left + r.width / 2 - rootRect.left) / rootRect.width) * 100
      : 50
  const yPct =
    rootRect.height > 0
      ? ((r.top + r.height / 2 - rootRect.top) / rootRect.height) * 100
      : 50
  const hint = (el.innerText || el.getAttribute('aria-label') || el.tagName)
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40)
  return {
    frameId,
    selector: elementCssPath(el, root),
    xPct: Math.round(xPct * 10) / 10,
    yPct: Math.round(yPct * 10) / 10,
    hint: hint || undefined
  }
}
