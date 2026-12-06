import { pushSharedLabPatch } from './sharedLabState'

export type CommentAnchor =
  | { type: 'coords'; xPct: number; yPct: number }
  | { type: 'element'; selector: string; xPct: number; yPct: number }

export interface CommentAuthor {
  name: string
  initials: string
  hue: number
}

export interface LabComment {
  id: string
  frameId: string
  text: string
  anchor: CommentAnchor
  createdAt: string
  resolved?: boolean
  author?: CommentAuthor
}

const storageKey = (frameId: string) => `scalably-lab-comments:${frameId}`

export function loadComments(frameId: string): LabComment[] {
  try {
    const raw = localStorage.getItem(storageKey(frameId))
    if (!raw) return []
    const parsed = JSON.parse(raw) as LabComment[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveComments(frameId: string, comments: LabComment[]) {
  localStorage.setItem(storageKey(frameId), JSON.stringify(comments))
  pushSharedLabPatch({ commentsByFrame: { [frameId]: comments } })
}

export function uid() {
  return `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

function esc(s: string) {
  return typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(s) : s.replace(/([^\w-])/g, '\\$1')
}

/** Prefer #id, else first few classes as selector. */
export function elementSelector(el: HTMLElement): string | null {
  if (el.id) return `#${esc(el.id)}`
  const classes = [...el.classList].filter((c) => c && !c.startsWith('inspect-') && !c.startsWith('comment-'))
  if (!classes.length) return null
  const pick = classes.slice(0, 3).map(esc).join('.')
  return `.${pick}`
}
