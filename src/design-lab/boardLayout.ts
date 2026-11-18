import type { LabFrame } from './types'

export interface BoardArtboardLayout {
  id: string
  x: number
  y: number
  width: number
  height: number
}

const GAP = 80
const ORIGIN_X = 80
const ORIGIN_Y = 80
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

/**
 * Group artboards into horizontal rows by Y proximity, then pack each row
 * left→right with even GAP (same look as the default row — even after free-move / resize).
 */
function packRowsEvenly(
  items: BoardArtboardLayout[],
  width: number,
  height: number
): BoardArtboardLayout[] {
  if (!items.length) return items

  // Same row if tops are close (after drag / old pins). Keep below ~1/6 artboard
  // height so a second row stacked above/below does not merge.
  const yThreshold = Math.max(56, Math.min(140, Math.round(height * 0.16)))
  const sorted = [...items].sort((a, b) => a.y - b.y || a.x - b.x)
  const rows: BoardArtboardLayout[][] = []

  for (const item of sorted) {
    const hit = rows.find((row) => {
      const rowY = row.reduce((s, i) => s + i.y, 0) / row.length
      return Math.abs(rowY - item.y) <= yThreshold
    })
    if (hit) hit.push(item)
    else rows.push([item])
  }

  const byId = new Map<string, BoardArtboardLayout>()
  for (const row of rows) {
    row.sort((a, b) => a.x - b.x)
    const rowY = Math.round(row.reduce((s, i) => s + i.y, 0) / row.length)
    let x = Math.round(Math.min(...row.map((i) => i.x)))
    // Snap near the default origin so the first row stays tidy
    if (Math.abs(x - ORIGIN_X) < GAP) x = ORIGIN_X

    for (const item of row) {
      byId.set(item.id, { id: item.id, x, y: rowY, width, height })
      x += width + GAP
    }
  }

  return items.map((i) => byId.get(i.id)!)
}

/** Place frames left → right; honor sticky pins; reflow rows so resize never overlaps. */
export function layoutBoardArtboards(
  frames: LabFrame[],
  width: number,
  height: number
): BoardArtboardLayout[] {
  if (!frames.length) return []

  const sticky = loadSticky()
  const drafts: BoardArtboardLayout[] = []
  let autoX = ORIGIN_X

  for (const f of frames) {
    const pin = sticky[f.id]
    if (pin) {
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
        x: autoX,
        y: ORIGIN_Y,
        width,
        height
      })
      autoX += width + GAP
    }
  }

  const packed = packRowsEvenly(drafts, width, height)

  // Keep pinned frames' stored coords in sync with packed slots (resize / reflow)
  let pinsDirty = false
  const nextSticky: StickyMap = { ...sticky }
  for (const layout of packed) {
    if (!(layout.id in sticky)) continue
    const prev = sticky[layout.id]
    if (!prev || prev.x !== layout.x || prev.y !== layout.y) {
      nextSticky[layout.id] = { x: layout.x, y: layout.y }
      pinsDirty = true
    }
  }
  if (pinsDirty) saveSticky(nextSticky)

  return packed
}

export function boardContentSize(layouts: BoardArtboardLayout[]) {
  if (!layouts.length) return { width: 2000, height: 1200 }
  const maxX = Math.max(...layouts.map((l) => l.x + l.width))
  const maxY = Math.max(...layouts.map((l) => l.y + l.height))
  return {
    width: maxX + ORIGIN_X,
    height: maxY + ORIGIN_Y
  }
}
