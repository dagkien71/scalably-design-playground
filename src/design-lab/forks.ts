export interface LabFork {
  id: string
  sourcePageId: string
  title: string
  shortLabel: string
  /** Snapshot of reference HTML at fork time */
  html: string
  /** What you want to change (for AI / notes) */
  intent: string
  createdAt: string
}

const KEY = 'scalably-lab-forks'

export const DEFAULT_FORKS: LabFork[] = [
  {
    id: 'fork-auth-campaign-mgmt',
    sourcePageId: 'auth-campaign-mgmt',
    title: 'Campaign Management · fork',
    shortLabel: 'Fork · Campaigns',
    html: '',
    intent: 'Redesign campaign operations table with metrics, filters, and Scalably tokens',
    createdAt: new Date().toISOString()
  },
  {
    id: 'fork-auth-community-147-crowdfunding',
    sourcePageId: 'auth-community-147-crowdfunding',
    title: 'Community Crowdfunding · fork',
    shortLabel: 'Fork · Crowdfunding',
    html: '',
    intent: 'Redesign crowdfunding progress, milestone roadmap, and reward tiers',
    createdAt: new Date().toISOString()
  },
  {
    id: 'fork-auth-community-147-members',
    sourcePageId: 'auth-community-147-members',
    title: 'Community Members Directory · fork',
    shortLabel: 'Fork · Members',
    html: '',
    intent: 'Redesign members directory with role badges and Assign Leader modal',
    createdAt: new Date().toISOString()
  },
  {
    id: 'fork-auth-community-project-create-pass',
    sourcePageId: 'auth-community-project-create-pass',
    title: 'Create Digital Pass · fork',
    shortLabel: 'Fork · Create Pass',
    html: '',
    intent: 'Redesign digital pass creator studio with live holographic card preview',
    createdAt: new Date().toISOString()
  },
  {
    id: 'fork-auth-cart',
    sourcePageId: 'auth-cart',
    title: 'Cart & Order Review · fork',
    shortLabel: 'Fork · Cart',
    html: '',
    intent: 'Redesign multi-item shopping cart with quantity steppers and voucher discount',
    createdAt: new Date().toISOString()
  }
]

export function loadForks(): LabFork[] {
  try {
    const raw = localStorage.getItem(KEY)
    let userForks: LabFork[] = []
    if (raw) {
      const parsed = JSON.parse(raw) as LabFork[]
      if (Array.isArray(parsed)) userForks = parsed
    }
    const existingIds = new Set(userForks.map((f) => f.id))
    const missingDefaults = DEFAULT_FORKS.filter((d) => !existingIds.has(d.id))
    if (missingDefaults.length > 0) {
      const merged = [...userForks, ...missingDefaults]
      saveForks(merged)
      return merged
    }
    return userForks
  } catch {
    return DEFAULT_FORKS
  }
}

export function saveForks(forks: LabFork[]) {
  localStorage.setItem(KEY, JSON.stringify(forks))
  try {
    window.dispatchEvent(new Event('scalably-lab-frames-changed'))
  } catch {
    /* ignore */
  }
}

export function getFork(id: string): LabFork | null {
  return loadForks().find((f) => f.id === id) || null
}

export function createFork(input: {
  sourcePageId: string
  title: string
  html: string
  intent?: string
}): LabFork {
  const short =
    input.title.length > 22 ? `${input.title.slice(0, 20)}…` : input.title
  const fork: LabFork = {
    id: `fork-${input.sourcePageId}-${Date.now().toString(36)}`,
    sourcePageId: input.sourcePageId,
    title: `${input.title} · fork`,
    shortLabel: `Fork · ${short}`,
    html: input.html,
    intent: (input.intent || '').trim(),
    createdAt: new Date().toISOString()
  }
  const next = [fork, ...loadForks()]
  saveForks(next)
  return fork
}

export function updateForkIntent(id: string, intent: string) {
  const forks = loadForks().map((f) =>
    f.id === id ? { ...f, intent: intent.trim() } : f
  )
  saveForks(forks)
}

/** Navigate inside a fork sandbox to another Reference snapshot. */
export function updateForkPage(
  id: string,
  input: { sourcePageId: string; title: string; html: string }
): LabFork | null {
  let updated: LabFork | null = null
  const short =
    input.title.length > 22 ? `${input.title.slice(0, 20)}…` : input.title
  const forks = loadForks().map((f) => {
    if (f.id !== id) return f
    updated = {
      ...f,
      sourcePageId: input.sourcePageId,
      title: `${input.title} · fork`,
      shortLabel: `Fork · ${short}`,
      html: input.html
    }
    return updated
  })
  if (updated) saveForks(forks)
  return updated
}

export function deleteFork(id: string) {
  saveForks(loadForks().filter((f) => f.id !== id))
}

export function renameFork(id: string, name: string): LabFork | null {
  const label = name.trim()
  if (!label) return null
  let updated: LabFork | null = null
  const forks = loadForks().map((f) => {
    if (f.id !== id) return f
    updated = { ...f, title: label, shortLabel: label }
    return updated
  })
  if (updated) saveForks(forks)
  return updated
}

export function duplicateFork(id: string): LabFork | null {
  const source = getFork(id)
  if (!source) return null
  const fork: LabFork = {
    id: `fork-${source.sourcePageId}-${Date.now().toString(36)}`,
    sourcePageId: source.sourcePageId,
    title: `${source.title.replace(/ · fork$/i, '')} · fork copy`,
    shortLabel: `${source.shortLabel.replace(/^Fork · /, '')} copy`,
    html: source.html,
    intent: source.intent,
    createdAt: new Date().toISOString()
  }
  saveForks([fork, ...loadForks()])
  return fork
}
