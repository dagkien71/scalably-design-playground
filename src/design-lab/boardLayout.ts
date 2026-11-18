import type { LabFrame } from './types'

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
  x: number
  y: number
  width: number
  height: number
}

const GAP = 80
const ORIGIN_X = 80
const ORIGIN_Y = 100
const ROW_GAP = 260
const STICKY_KEY = 'scalably-lab-artboard-pins'

type StickyMap = Record<string, { x: number; y: number }>

function loadSticky(): StickyMap {
  try {
    const raw = localStorage.getItem(STICKY_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as StickyMap
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function saveSticky(map: StickyMap) {
  try {
    localStorage.setItem(STICKY_KEY, JSON.stringify(map))
  } catch {
    /* ignore */
  }
}

/** Pin a frame to an absolute board position (e.g. skeleton → ready swap). */
export function pinArtboardPosition(id: string, x: number, y: number) {
  const map = loadSticky()
  map[id] = { x, y }
  saveSticky(map)
}

/** Map skeleton slots onto ready frame ids so results appear where loading was. */
export function pinArtboardSwap(fromIds: string[], toIds: string[], layouts: BoardArtboardLayout[]) {
  const map = loadSticky()
  fromIds.forEach((fromId, i) => {
    const toId = toIds[i]
    if (!toId) return
    const loc = layouts.find((l) => l.id === fromId)
    if (!loc) return
    map[toId] = { x: loc.x, y: loc.y }
    delete map[fromId]
  })
  saveSticky(map)
}

export function clearArtboardPin(id: string) {
  const map = loadSticky()
  if (!(id in map)) return
  delete map[id]
  saveSticky(map)
}

export function getFrameGroupKey(frame: LabFrame): string {
  if (frame.group) return frame.group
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

function getGroupMeta(groupKey: string, count: number): { title: string; badge: string; isFlow: boolean } {
  if (groupKey === 'flow:checkout') {
    return {
      title: 'Checkout Flow',
      badge: `${count} Screens · Cart → Payment → Success`,
      isFlow: true
    }
  }
  if (groupKey === 'flow:perk-drop') {
    return {
      title: 'Perk Drop Creation Flow',
      badge: `${count} Screens · Step 1 to 4`,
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

/** Place frames organized into distinct lanes: Standalone Screens at top, Flows separated below. */
export function layoutBoardArtboards(
  frames: LabFrame[],
  width: number,
  height: number
): BoardArtboardLayout[] {
  if (!frames.length) return []

  const sticky = loadSticky()
  const drafts: BoardArtboardLayout[] = []

  // Group frames: 'screens' first, followed by each distinct flow
  const groupOrder: string[] = ['screens']
  const groupedFrames = new Map<string, LabFrame[]>()

  for (const f of frames) {
    const gKey = getFrameGroupKey(f)
    if (!groupedFrames.has(gKey)) {
      groupedFrames.set(gKey, [])
      if (!groupOrder.includes(gKey)) groupOrder.push(gKey)
    }
    groupedFrames.get(gKey)!.push(f)
  }

  let currentY = ORIGIN_Y

  for (const gKey of groupOrder) {
    const gList = groupedFrames.get(gKey)
    if (!gList || !gList.length) continue

    let rowX = ORIGIN_X
    const isFlow = isFlowGroup(gKey)

    for (const f of gList) {
      const pin = sticky[f.id]
      // If frame is in a flow and was previously pinned to the single top row (pin.y < 300),
      // relocate it to its dedicated flow lane so flows stay grouped together.
      const shouldRelocate = isFlow && pin && pin.y < 300

      if (pin && !shouldRelocate) {
        drafts.push({
          id: f.id,
          x: pin.x,
          y: pin.y,
          width,
          height
        })
      } else {
        drafts.push({
          id: f.id,
          x: rowX,
          y: currentY,
          width,
          height
        })
        rowX += width + GAP
      }
    }

    // Step down to next row with generous vertical buffer
    currentY += height + ROW_GAP
  }

  return drafts
}

/** Compute section bounding boxes for visual headers and boundary containers on canvas */
export function getBoardSections(
  frames: LabFrame[],
  layouts: BoardArtboardLayout[]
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

    sections.push({
      id: `sec-${gKey}`,
      title: meta.title,
      badge: meta.badge,
      isFlow: meta.isFlow,
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY
    })
  }

  return sections
}

export function boardContentSize(layouts: BoardArtboardLayout[]) {
  if (!layouts.length) return { width: 2000, height: 1200 }
  const maxX = Math.max(...layouts.map((l) => l.x + l.width))
  const maxY = Math.max(...layouts.map((l) => l.y + l.height))
  return {
    width: maxX + ORIGIN_X + 200,
    height: maxY + ORIGIN_Y + 300
  }
}
