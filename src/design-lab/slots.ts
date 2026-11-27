import { layoutBoardArtboards } from './boardLayout'
import { getAllLabFrames } from './registry'

export type SlotPreset = 'desktop' | 'mobile' | 'component'

export interface ArtboardSlot {
  id: string
  title: string
  x: number
  y: number
  width: number
  height: number
  preset: SlotPreset
  createdAt: string
}

const STORAGE_KEY = 'scalably-lab-artboard-slots-v1'
const ACTIVE_TARGET_KEY = 'scalably-lab-active-target-slot-id'
export const LAB_SLOTS_CHANGED = 'scalably-lab-slots-changed'

export const PRESET_DIMENSIONS: Record<SlotPreset, { width: number; height: number; label: string }> = {
  desktop: { width: 1280, height: 800, label: 'Desktop 1280' },
  mobile: { width: 390, height: 844, label: 'Mobile 390' },
  component: { width: 1280, height: 800, label: 'Component stage 1280' }
}

export function loadArtboardSlots(): ArtboardSlot[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as ArtboardSlot[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveArtboardSlots(slots: ArtboardSlot[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(slots))
  } catch {
    /* ignore */
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(LAB_SLOTS_CHANGED))
  }
}

export function addArtboardSlot(slot: ArtboardSlot) {
  const current = loadArtboardSlots()
  const next = [...current, slot]
  saveArtboardSlots(next)
  setActiveTargetSlotId(slot.id)
}

export function removeArtboardSlot(id: string) {
  const current = loadArtboardSlots()
  const next = current.filter((s) => s.id !== id)
  saveArtboardSlots(next)
  if (getActiveTargetSlotId() === id) {
    setActiveTargetSlotId(null)
  }
}

export function updateArtboardSlot(id: string, patch: Partial<ArtboardSlot>) {
  const current = loadArtboardSlots()
  const next = current.map((s) => (s.id === id ? { ...s, ...patch } : s))
  saveArtboardSlots(next)
}

export function clearAllArtboardSlots() {
  saveArtboardSlots([])
  setActiveTargetSlotId(null)
}

export function getActiveTargetSlotId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_TARGET_KEY) || null
  } catch {
    return null
  }
}

export function setActiveTargetSlotId(id: string | null) {
  try {
    if (id) {
      localStorage.setItem(ACTIVE_TARGET_KEY, id)
    } else {
      localStorage.removeItem(ACTIVE_TARGET_KEY)
    }
  } catch {
    /* ignore */
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(LAB_SLOTS_CHANGED))
  }
}

export function getActiveTargetSlot(): ArtboardSlot | null {
  const id = getActiveTargetSlotId()
  const slots = loadArtboardSlots()
  if (!slots.length) return null
  if (id) {
    const match = slots.find((s) => s.id === id)
    if (match) return match
  }
  return null
}

export function consumeActiveTargetSlot(): ArtboardSlot | null {
  const slot = getActiveTargetSlot()
  if (slot) {
    removeArtboardSlot(slot.id)
    setActiveTargetSlotId(null)
    return slot
  }
  return null
}

const SLOT_ROW_GAP = 80

type Box = { x: number; y: number; w: number; h: number }

function occupiedBoxes(ignoreIds: string[] = []): Box[] {
  const frames = layoutBoardArtboards(getAllLabFrames(), 1280, 900)
  const slots = loadArtboardSlots().filter((s) => !ignoreIds.includes(s.id))
  return [
    ...frames.map((f) => ({ x: f.x, y: f.y, w: f.width, h: f.height })),
    ...slots.map((s) => ({ x: s.x, y: s.y, w: s.width, h: s.height }))
  ]
}

function hits(boxes: Box[], x: number, y: number, w: number, h: number) {
  return boxes.some(
    (b) => x < b.x + b.w + 32 && x + w > b.x - 32 && y < b.y + b.h + 32 && y + h > b.y - 32
  )
}

export function slotCoversArtboard(
  x: number,
  y: number,
  w: number,
  h: number,
  ignoreIds: string[] = []
) {
  return hits(occupiedBoxes(ignoreIds), x, y, w, h)
}

/** Hàng slot nằm dưới mọi screen, không đè artboard. */
export function findClearRowOrigin(
  count: number,
  width: number,
  height: number,
  ignoreIds: string[] = []
): { x: number; y: number } {
  const boxes = occupiedBoxes(ignoreIds)
  const rowW = count * width + Math.max(0, count - 1) * SLOT_ROW_GAP
  const x = 80
  let y = boxes.length ? Math.max(...boxes.map((b) => b.y + b.h)) + 160 : 160
  let guard = 0
  while (hits(boxes, x, y, rowW, height) && guard < 40) {
    y += height + 160
    guard += 1
  }
  return { x, y }
}

/**
 * User đặt 1 slot. Brief có N màn → đủ N slot cùng hàng, bắt đầu từ slot đó.
 * Nếu hàng đè screen, cả hàng được đẩy xuống vùng trống.
 */
export function ensureSlotRow(count: number, titles: string[] = []): ArtboardSlot[] {
  const anchor = getActiveTargetSlot()
  if (!anchor || count < 1) return anchor ? [anchor] : []

  const row = loadArtboardSlots()
    .filter((s) => Math.abs(s.y - anchor.y) < 16)
    .sort((a, b) => a.x - b.x)
  const start = Math.max(0, row.findIndex((s) => s.id === anchor.id))
  const existing = row.slice(start)
  const ignoreIds = existing.map((s) => s.id)
  const rowW = count * anchor.width + Math.max(0, count - 1) * SLOT_ROW_GAP
  const blocked = hits(occupiedBoxes(ignoreIds), anchor.x, anchor.y, rowW, anchor.height)
  const origin = blocked
    ? findClearRowOrigin(count, anchor.width, anchor.height, ignoreIds)
    : { x: anchor.x, y: anchor.y }
  const result: ArtboardSlot[] = []

  for (let i = 0; i < count; i++) {
    const title = titles[i]?.trim() || existing[i]?.title || `Screen ${i + 1}`
    const x = Math.round(origin.x + i * (anchor.width + SLOT_ROW_GAP))
    const y = origin.y
    if (existing[i]) {
      updateArtboardSlot(existing[i].id, {
        title,
        x,
        y,
        width: anchor.width,
        height: anchor.height,
        preset: anchor.preset
      })
      result.push({
        ...existing[i],
        title,
        x,
        y,
        width: anchor.width,
        height: anchor.height,
        preset: anchor.preset
      })
    } else {
      const slot: ArtboardSlot = {
        id: `slot-${Date.now().toString(36)}-${i}`,
        title,
        x,
        y,
        width: anchor.width,
        height: anchor.height,
        preset: anchor.preset,
        createdAt: new Date().toISOString()
      }
      const current = loadArtboardSlots()
      saveArtboardSlots([...current, slot])
      result.push(slot)
    }
  }

  setActiveTargetSlotId(anchor.id)
  return result
}

/** Bỏ placeholder sau khi skeleton đã chiếm đúng tọa độ slot. */
export function consumeSlotRow(slots: ArtboardSlot[]) {
  for (const slot of slots) removeArtboardSlot(slot.id)
  setActiveTargetSlotId(null)
}
