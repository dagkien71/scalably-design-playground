export interface LabProfile {
  name: string
  /** HSL hue 0–360 for avatar */
  hue: number
}

export const AVATAR_HUES = [262, 210, 152, 18, 330, 38, 185, 280, 215, 142, 345, 45] as const

const KEY = 'scalably-lab-profile'

/** In-memory cache so concurrent loadProfile calls never re-roll a new guest name. */
let cachedProfile: LabProfile | null = null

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

function normalizeHue(hue: unknown): number {
  if (typeof hue === 'number' && Number.isFinite(hue)) {
    return ((hue % 360) + 360) % 360
  }
  return AVATAR_HUES[0]
}

function isLegacyPlaceholderName(name: unknown): boolean {
  if (typeof name !== 'string') return true
  const trimmed = name.trim()
  if (!trimmed) return true
  const lower = trimmed.toLowerCase()
  return lower === 'you' || lower === 'community designer'
}

/**
 * Load the designer profile.
 * First visit: generate a friendly random name once and persist forever in localStorage.
 * Later visits / presence reconnects: always return the same stored name.
 * Only saveProfile() (user edit) overwrites it.
 */
export function loadProfile(): LabProfile {
  if (cachedProfile) return cachedProfile

  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) {
      const generated = generateRandomProfile()
      saveProfile(generated)
      return cachedProfile ?? generated
    }

    const parsed = JSON.parse(raw) as Partial<LabProfile>

    // One-time migration for legacy placeholders — then persist so we never re-roll again.
    if (isLegacyPlaceholderName(parsed.name)) {
      const generated = generateRandomProfile()
      saveProfile(generated)
      return cachedProfile ?? generated
    }

    const profile: LabProfile = {
      name: String(parsed.name).trim(),
      hue: normalizeHue(parsed.hue)
    }
    cachedProfile = profile
    return profile
  } catch {
    // localStorage unavailable / corrupt JSON — still stabilize for this session
    if (!cachedProfile) {
      const fallback = generateRandomProfile()
      try {
        saveProfile(fallback)
      } catch {
        cachedProfile = fallback
      }
    }
    return cachedProfile ?? DEFAULT_PROFILE
  }
}

export function saveProfile(profile: LabProfile) {
  const next: LabProfile = {
    name: profile.name.trim() || DEFAULT_PROFILE.name,
    hue: normalizeHue(profile.hue)
  }
  cachedProfile = next

  // Persist BEFORE notifying listeners so loadProfile() during the event never re-rolls.
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* private mode / quota — keep in-memory cache */
  }

  try {
    window.dispatchEvent(new Event('scalably-profile-changed'))
  } catch {
    /* ignore */
  }
}
