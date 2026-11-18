export interface LabProfile {
  name: string
  /** HSL hue 0–360 for avatar */
  hue: number
}

export const AVATAR_HUES = [262, 210, 152, 18, 330, 38, 185, 280] as const

const KEY = 'scalably-lab-profile'

export const DEFAULT_PROFILE: LabProfile = {
  name: 'You',
  hue: 262
}

export function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function loadProfile(): LabProfile {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...DEFAULT_PROFILE }
    const parsed = JSON.parse(raw) as Partial<LabProfile>
    const name = typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim() : DEFAULT_PROFILE.name
    const hue =
      typeof parsed.hue === 'number' && Number.isFinite(parsed.hue)
        ? ((parsed.hue % 360) + 360) % 360
        : DEFAULT_PROFILE.hue
    return { name, hue }
  } catch {
    return { ...DEFAULT_PROFILE }
  }
}

export function saveProfile(profile: LabProfile) {
  try {
    window.dispatchEvent(new Event('scalably-profile-changed'))
  } catch {
    /* ignore */
  }
  localStorage.setItem(
    KEY,
    JSON.stringify({
      name: profile.name.trim() || DEFAULT_PROFILE.name,
      hue: profile.hue
    })
  )
}
