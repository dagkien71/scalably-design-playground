import type { LabFrame } from './types'
import {
  loadFrameMeta,
  normalizeFrameDimensionsEntry,
  type FrameViewport
} from './frameMeta'

export interface BoardArtboardLayout {
  id: string
  x: number
  y: number
  width: number
  height: number
}

export interface BoardSection {
  id: string
  title: string
  badge: string
  isFlow: boolean
  isComponent?: boolean
  frameIds: string[]
  x: number
  y: number
  width: number
  height: number
}

export const BOARD_GAP = 80
export const BOARD_ORIGIN_X = 80
export const BOARD_ORIGIN_Y = 120
export const BOARD_ROW_GAP = 360
export const BOARD_DEFAULT_HEIGHT = 960

const STICKY_KEY = 'scalably-lab-artboard-pins-v3'

type StickyMap = Record<string, { x: number; y: number }>

/** In-memory cache — layoutBoardArtboards runs often; avoid re-parsing localStorage each time. */
let stickyCache: StickyMap | null = null

function loadSticky(): StickyMap {
  if (stickyCache) return stickyCache
  try {
    const raw = localStorage.getItem(STICKY_KEY)
    if (!raw) {
      stickyCache = {}
      return stickyCache
    }
    const parsed = JSON.parse(raw) as StickyMap
    stickyCache = parsed && typeof parsed === 'object' ? parsed : {}
    return stickyCache
  } catch {
    stickyCache = {}
    return stickyCache
  }
}

function saveSticky(map: StickyMap) {
  stickyCache = map
  try {
    localStorage.setItem(STICKY_KEY, JSON.stringify(map))
  } catch {
    /* ignore */
  }
}

export function clearAllArtboardPins() {
  stickyCache = {}
  try {
    localStorage.removeItem(STICKY_KEY)
    localStorage.removeItem('scalably-lab-artboard-pins')
    localStorage.removeItem('scalably-lab-artboard-pins-v2')
  } catch {
    /* ignore */
  }
}

/** Pin a frame to an absolute board position (e.g. user drag). */
export function pinArtboardPosition(id: string, x: number, y: number) {
  const map = { ...loadSticky(), [id]: { x, y } }
  saveSticky(map)
}

/** Copy sticky pin from one artboard id onto another (redesign skeleton ↔ target). */
export function copyArtboardPin(fromId: string, toId: string) {
  const map = loadSticky()
  const pin = map[fromId]
  if (!pin) return
  saveSticky({ ...map, [toId]: { ...pin } })
}

/** Map skeleton slots onto ready frame ids so results appear where loading was. */
export function pinArtboardSwap(
  fromIds: string[],
  toIds: string[],
  layouts: BoardArtboardLayout[],
  targetFrameIds?: Array<string | undefined>
) {
  const map = { ...loadSticky() }
  const byId = new Map(layouts.map((l) => [l.id, l]))
  fromIds.forEach((fromId, i) => {
    const toId = toIds[i]
    if (!toId) return
    const loc = byId.get(fromId)
    if (!loc) return
    map[toId] = { x: loc.x, y: loc.y }
    delete map[fromId]
    const targetId = targetFrameIds?.[i]
    if (targetId && targetId !== toId) {
      delete map[targetId]
    }
  })
  saveSticky(map)
}

export function clearArtboardPin(id: string) {
  const map = loadSticky()
  if (!(id in map)) return
  const next = { ...map }
  delete next[id]
  saveSticky(next)
}

export function getFrameGroupKey(frame: LabFrame): string {
  if (frame.group) return frame.group
  if (frame.id.startsWith('fork-')) return 'forks'
  if (
    frame.id.startsWith('comp-') ||
    frame.id.startsWith('modal-') ||
    frame.id.startsWith('popup-') ||
    frame.id.startsWith('widget-')
  ) {
    return 'components'
  }
  if (frame.id.startsWith('flow-checkout-')) return 'flow:checkout'
  if (frame.id.startsWith('flow-')) {
    const parts = frame.id.split('-')
    return `flow:${parts[1] || 'custom'}`
  }
  if (frame.id.startsWith('perk-drop-')) return 'flow:perk-drop'
  return 'screens'
}

export function isFlowGroup(groupKey: string): boolean {
  return groupKey.startsWith('flow:')
}

/** Isolated UI component / modal / toast — artboard stays Desktop; device only affects shell. */
export function isComponentGroup(groupKey: string): boolean {
  return (
    groupKey === 'components' ||
    groupKey.startsWith('comp:') ||
    groupKey.startsWith('component:')
  )
}

export function isComponentLabFrame(f: Pick<LabFrame, 'id' | 'group' | 'title'>): boolean {
  const gKey = getFrameGroupKey(f as LabFrame)
  if (isComponentGroup(gKey)) return true
  const id = f.id.toLowerCase()
  const title = (f.title || '').toLowerCase()
  return id.includes('modal') || id.includes('popup') || title.includes('modal') || title.includes('popup')
}

function getGroupMeta(
  groupKey: string,
  count: number
): { title: string; badge: string; isFlow: boolean; isComponent?: boolean } {
  if (groupKey === 'forks') {
    return {
      title: 'Forked Reference Sandboxes',
      badge: `${count} Cloned HTML Screen${count > 1 ? 's' : ''}`,
      isFlow: false
    }
  }
  if (groupKey === 'redesigns') {
    return {
      title: 'Complex Page Redesigns',
      badge: `${count} Screen${count > 1 ? 's' : ''} · Scalably UI Parity`,
      isFlow: false
    }
  }
  if (groupKey.startsWith('gen:') || groupKey === 'generating') {
    const raw = groupKey.replace('gen:', '').replace(/^flow-/, '').replace(/^comp-/, '').replace(/^page-/, '')
    const cleanName = raw ? raw.charAt(0).toUpperCase() + raw.slice(1).replace(/-/g, ' ') : 'New Deliverable'
    return {
      title: `${cleanName} (AI Generating…)`,
      badge: `${count} Screen${count > 1 ? 's' : ''} · In Progress`,
      isFlow: true
    }
  }
  if (groupKey === 'components' || groupKey.startsWith('component:') || groupKey.startsWith('comp:')) {
    return {
      title: 'UI Components & Modals',
      badge: `${count} Component${count > 1 ? 's' : ''} · Popups, Cards & Widgets`,
      isFlow: false,
      isComponent: true
    }
  }
  if (groupKey === 'flow:claim-pass') {
    return {
      title: 'Claim Pass Flow',
      badge: `${count} Screens · Select → Confirm & Sign → Success`,
      isFlow: true
    }
  }
  if (groupKey === 'flow:register') {
    return {
      title: 'Account Registration Flow',
      badge: `${count} Screens · Credentials → Verification → Welcome`,
      isFlow: true
    }
  }
  if (groupKey === 'flow:checkout') {
    return {
      title: 'Checkout Flow',
      badge: `${count} Screens · Cart → Payment → Success`,
      isFlow: true
    }
  }
  if (groupKey === 'flow:perk-drop') {
    return {
      title: 'Perk Drop Flow',
      badge: `${count} Screens · Step 1 to 4`,
      isFlow: true
    }
  }
  if (groupKey === 'flow:e2e-auth') {
    return {
      title: '1. Auth & Verification Flow',
      badge: `${count} Screens · Sign In → Register → OTP`,
      isFlow: true
    }
  }
  if (groupKey === 'flow:e2e-commerce') {
    return {
      title: '2. Community & Storefront Flow',
      badge: `${count} Screens · Communities → Hub → Catalog → Detail`,
      isFlow: true
    }
  }
  if (groupKey === 'flow:e2e-orders') {
    return {
      title: '3. Cart, Checkout & Orders Flow',
      badge: `${count} Screens · Preview → Checkout → Receipt → History`,
      isFlow: true
    }
  }
  if (groupKey === 'flow:e2e-creator') {
    return {
      title: '4. Member Settings & Creator Ops',
      badge: `${count} Screens · Profile → Notifications → Shop → Analytics`,
      isFlow: true
    }
  }
  if (groupKey.startsWith('flow:')) {
    const name = groupKey.replace('flow:', '')
    const cleanName = name.charAt(0).toUpperCase() + name.slice(1)
    return {
      title: `${cleanName} Flow`,
      badge: `${count} Screens`,
      isFlow: true
    }
  }
  return {
    title: 'Standalone Screens & Page Redesigns',
    badge: `${count} Screens`,
    isFlow: false
  }
}

/** Determine default layout dimensions based on frame device type or component role */
export function getDefaultFrameDimensions(
  f: LabFrame,
  fallbackW: number,
  fallbackH: number
): { width: number; height: number } {
  const id = f.id.toLowerCase()
  const title = (f.title || '').toLowerCase()
  const gKey = getFrameGroupKey(f)

  // 1. Mobile devices (~390px)
  if (id.includes('mobile') || title.includes('mobile') || title.includes('~390')) {
    return { width: 390, height: 844 }
  }

  // 2. Tablet devices (~768px)
  if (id.includes('tablet') || title.includes('tablet') || title.includes('~768')) {
    return { width: 768, height: 960 }
  }

  // 3. UI Components / Modals — Desktop stage (~1280). Device presets only resize the inner shell.
  if (
    gKey === 'components' ||
    gKey.startsWith('comp:') ||
    gKey.startsWith('component:') ||
    id.includes('modal') ||
    id.includes('popup') ||
    title.includes('modal') ||
    title.includes('popup')
  ) {
    return { width: 1280, height: 800 }
  }

  // 4. Default Desktop Screen
  return { width: fallbackW || 1280, height: fallbackH || BOARD_DEFAULT_HEIGHT }
}

/**
 * Place frames organized into distinct non-overlapping lanes:
 * - Lane 0: Standalone Screens & Page Redesigns (strictly packed left-to-right at top)
 * - Lane 1+: Each Flow is placed in its own dedicated lane below, strictly packed left-to-right
 * Guaranteed: NO two screens can ever overlap horizontally or vertically.
 */
export function layoutBoardArtboards(
  frames: LabFrame[],
  width: number,
  height: number,
  /** Only use size overrides for this viewport (desktop/tablet/mobile stay independent). */
  viewport: FrameViewport = 'desktop'
): BoardArtboardLayout[] {
  if (!frames.length) return []

  const sticky = loadSticky()
  const meta = loadFrameMeta()
  const results: BoardArtboardLayout[] = []
  const effectiveHeight = Math.max(height || 0, BOARD_DEFAULT_HEIGHT)

  // Group frames: 'screens' first, followed by each existing flow/component group,
  // and any active generating new group (gen:*) is strictly placed at the very bottom
  const groupedFrames = new Map<string, LabFrame[]>()

  for (const f of frames) {
    const gKey = getFrameGroupKey(f)
    if (!groupedFrames.has(gKey)) {
      groupedFrames.set(gKey, [])
    }
    groupedFrames.get(gKey)!.push(f)
  }

  const groupOrder: string[] = []
  if (groupedFrames.has('screens')) groupOrder.push('screens')
  if (groupedFrames.has('redesigns')) groupOrder.push('redesigns')
  if (groupedFrames.has('forks')) groupOrder.push('forks')
  for (const gKey of groupedFrames.keys()) {
    if (gKey !== 'screens' && gKey !== 'redesigns' && gKey !== 'forks' && !gKey.startsWith('gen:') && !groupOrder.includes(gKey)) {
      groupOrder.push(gKey)
    }
  }
  for (const gKey of groupedFrames.keys()) {
    if (gKey.startsWith('gen:') && !groupOrder.includes(gKey)) {
      groupOrder.push(gKey)
    }
  }

  let laneY = BOARD_ORIGIN_Y

  for (const gKey of groupOrder) {
    const gFrames = groupedFrames.get(gKey)
    if (!gFrames || !gFrames.length) continue

    // Sort frames within this lane by their sticky X if available, otherwise preserve order
    const sorted = [...gFrames].sort((a, b) => {
      const pinA = sticky[a.id]?.x
      const pinB = sticky[b.id]?.x
      if (pinA != null && pinB != null) return pinA - pinB
      if (pinA != null) return -1
      if (pinB != null) return 1
      return 0
    })

    let laneX = BOARD_ORIGIN_X
    let laneMaxH = effectiveHeight

    for (const f of sorted) {
      // Components: always Desktop artboard size — Mobile/Tablet toolbar only previews the inner shell.
      const sizeViewport: FrameViewport = isComponentLabFrame(f) ? 'desktop' : viewport
      const customDims = normalizeFrameDimensionsEntry(meta.dimensions?.[f.id])[sizeViewport]
      const defaultDims = getDefaultFrameDimensions(f, width, effectiveHeight)
      const rawW = customDims?.width ?? defaultDims.width
      // Migrate legacy narrow component stages (≤520) up to Desktop stage width
      const fWidth =
        isComponentLabFrame(f) && rawW < 1024 ? defaultDims.width : rawW
      const fHeight = customDims?.height ?? defaultDims.height
      if (fHeight > laneMaxH) laneMaxH = fHeight

      results.push({
        id: f.id,
        x: laneX,
        y: laneY,
        width: fWidth,
        height: fHeight
      })

      // Strictly advance X so next screen has exact gap of BOARD_GAP (80px), preventing any overlap
      laneX += fWidth + BOARD_GAP
    }

    // Step down to next dedicated flow lane with generous vertical buffer (laneMaxH + 360px)
    laneY += laneMaxH + BOARD_ROW_GAP
  }

  return results
}

const SECTION_NAMES_KEY = 'scalably-lab-section-names-v1'

export function getCustomSectionNames(): Record<string, string> {
  try {
    const raw = localStorage.getItem(SECTION_NAMES_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function saveCustomSectionName(sectionId: string, title: string) {
  try {
    const map = getCustomSectionNames()
    const clean = title.trim()
    if (!clean) {
      delete map[sectionId]
    } else {
      map[sectionId] = clean
    }
    localStorage.setItem(SECTION_NAMES_KEY, JSON.stringify(map))
  } catch {
    /* ignore */
  }
}

/** Compute section bounding boxes for visual headers and boundary containers on canvas */
export function getBoardSections(
  frames: LabFrame[],
  layouts: BoardArtboardLayout[],
  customNames?: Record<string, string>
): BoardSection[] {
  if (!frames.length || !layouts.length) return []

  const layoutMap = new Map<string, BoardArtboardLayout>()
  for (const l of layouts) layoutMap.set(l.id, l)

  const groupMap = new Map<string, LabFrame[]>()
  for (const f of frames) {
    const gKey = getFrameGroupKey(f)
    if (!groupMap.has(gKey)) groupMap.set(gKey, [])
    groupMap.get(gKey)!.push(f)
  }

  const sections: BoardSection[] = []
  const activeCustomNames = customNames || getCustomSectionNames()

  for (const [gKey, gFrames] of groupMap.entries()) {
    const frameLayouts = gFrames
      .map((f) => layoutMap.get(f.id))
      .filter((l): l is BoardArtboardLayout => !!l)

    if (!frameLayouts.length) continue

    const minX = Math.min(...frameLayouts.map((l) => l.x))
    const minY = Math.min(...frameLayouts.map((l) => l.y))
    const maxX = Math.max(...frameLayouts.map((l) => l.x + l.width))
    const maxY = Math.max(...frameLayouts.map((l) => l.y + l.height))

    const meta = getGroupMeta(gKey, gFrames.length)
    const secId = `sec-${gKey}`
    const finalTitle = activeCustomNames[secId] || meta.title

    sections.push({
      id: secId,
      title: finalTitle,
      badge: meta.badge,
      isFlow: meta.isFlow,
      isComponent: meta.isComponent,
      frameIds: gFrames.map((f) => f.id),
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY
    })
  }

  return sections
}

export function boardContentSize(layouts: BoardArtboardLayout[]) {
  if (!layouts.length) return { width: 3000, height: 2000 }
  const maxX = Math.max(...layouts.map((l) => l.x + l.width))
  const maxY = Math.max(...layouts.map((l) => l.y + l.height))
  return {
    width: maxX + BOARD_ORIGIN_X + 400,
    height: maxY + BOARD_ORIGIN_Y + 400
  }
}
