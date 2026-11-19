export interface LabProfile {
  name: string
  /** HSL hue 0–360 for avatar */
  hue: number
}

export const AVATAR_HUES = [262, 210, 152, 18, 330, 38, 185, 280, 215, 142, 345, 45] as const

const KEY = 'scalably-lab-profile'

export const RANDOM_FIRST_NAMES = [
  'Aoi', 'Kenji', 'Ren', 'Yuki', 'Hana', 'Daiki', 'Sora', 'Haruto', 'Mio', 'Kaito',
  'Alex', 'Nova', 'Leo', 'Maya', 'Kai', 'Elena', 'Liam', 'Aria', 'Sam', 'Chloe',
  'Felix', 'Mika', 'Lucas', 'Niko', 'Iris', 'Zane', 'Luna', 'Kiran', 'Cora', 'Enzo'
]

export const RANDOM_LAST_NAMES = [
  'Tanaka', 'Sato', 'Takahashi', 'Mori', 'Watanabe', 'Ito', 'Kobayashi', 'Suzuki', 'Nakamura', 'Yamada',
  'Morgan', 'Chen', 'Vance', 'Lin', 'Rivera', 'Silva', 'Wright', 'Thorne', 'Parker', 'Dupont'
]

export function generateRandomProfile(): LabProfile {
  const firstName = RANDOM_FIRST_NAMES[Math.floor(Math.random() * RANDOM_FIRST_NAMES.length)]
  const lastName = RANDOM_LAST_NAMES[Math.floor(Math.random() * RANDOM_LAST_NAMES.length)]
  const hue = AVATAR_HUES[Math.floor(Math.random() * AVATAR_HUES.length)]
  return {
    name: `${firstName} ${lastName}`,
    hue
  }
}

export const DEFAULT_PROFILE: LabProfile = {
  name: 'Alex Tanaka',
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
    if (!raw) {
      // First visit: generate a random designer avatar and name, and persist immediately
      const generated = generateRandomProfile()
      saveProfile(generated)
      return generated
    }
    const parsed = JSON.parse(raw) as Partial<LabProfile>
    // If the saved profile is missing or is legacy placeholder ('You' / 'Community Designer'), generate random
    const isLegacyPlaceholder =
      !parsed.name ||
      parsed.name.trim() === '' ||
      parsed.name.trim().toLowerCase() === 'you' ||
      parsed.name.trim().toLowerCase() === 'community designer'

    if (isLegacyPlaceholder) {
      const generated = generateRandomProfile()
      saveProfile(generated)
      return generated
    }

    const name = parsed.name.trim()
    const hue =
      typeof parsed.hue === 'number' && Number.isFinite(parsed.hue)
        ? ((parsed.hue % 360) + 360) % 360
        : AVATAR_HUES[0]
    return { name, hue }
  } catch {
    const fallback = generateRandomProfile()
    return fallback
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
