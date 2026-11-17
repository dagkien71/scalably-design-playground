export type LabPresetId =
  | 'fluid'
  | 'desktop-1440'
  | 'desktop-1280'
  | 'laptop-1024'
  | 'tablet-768'
  | 'mobile-430'
  | 'mobile-390'
  | 'mobile-360'

export interface LabPreset {
  id: LabPresetId
  label: string
  shortLabel: string
  /** null = fill available canvas width */
  width: number | null
  minHeight: number
  maxHeight?: number
  radius: number
  /** phone-like chrome */
  device?: boolean
}

export const LAB_PRESETS: LabPreset[] = [
  { id: 'fluid', label: 'Fluid · fill canvas', shortLabel: 'Fluid', width: null, minHeight: 720, radius: 12 },
  { id: 'desktop-1440', label: 'Desktop 1440', shortLabel: '1440', width: 1440, minHeight: 900, radius: 12 },
  { id: 'desktop-1280', label: 'Desktop 1280', shortLabel: '1280', width: 1280, minHeight: 800, radius: 12 },
  { id: 'laptop-1024', label: 'Laptop 1024', shortLabel: '1024', width: 1024, minHeight: 720, radius: 12 },
  { id: 'tablet-768', label: 'Tablet 768', shortLabel: '768', width: 768, minHeight: 1024, radius: 16 },
  { id: 'mobile-430', label: 'iPhone 14 Pro Max · 430', shortLabel: '430', width: 430, minHeight: 932, radius: 28, device: true },
  { id: 'mobile-390', label: 'iPhone 14 · 390', shortLabel: '390', width: 390, minHeight: 844, radius: 28, device: true },
  { id: 'mobile-360', label: 'Android · 360', shortLabel: '360', width: 360, minHeight: 800, radius: 24, device: true }
]

export function getLabPreset(id: string | null | undefined): LabPreset {
  return LAB_PRESETS.find((p) => p.id === id) || LAB_PRESETS[0]
}
