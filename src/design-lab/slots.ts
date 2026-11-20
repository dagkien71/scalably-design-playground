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
  component: { width: 500, height: 440, label: 'Component 500' }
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
