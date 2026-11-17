import React from 'react'
import type { CommentAuthor } from './comments'
import { initialsFromName, type LabProfile } from './profile'

export const FALLBACK_AUTHOR: CommentAuthor = {
  name: 'Anonymous',
  initials: '?',
  hue: 220
}

export function authorFromProfile(profile: LabProfile): CommentAuthor {
  return {
    name: profile.name.trim() || 'You',
    initials: initialsFromName(profile.name),
    hue: profile.hue
  }
}

export function resolveAuthor(author?: CommentAuthor): CommentAuthor {
  if (!author?.name) return FALLBACK_AUTHOR
  return {
    name: author.name,
    initials: author.initials || initialsFromName(author.name),
    hue: typeof author.hue === 'number' ? author.hue : FALLBACK_AUTHOR.hue
  }
}

export function Avatar({
  author,
  size = 28,
  ring
}: {
  author: CommentAuthor | LabProfile
  size?: number
  ring?: boolean
}) {
  const initials =
    'initials' in author && author.initials
      ? author.initials
      : initialsFromName(author.name)
  return (
    <div
      className="shrink-0 rounded-full flex items-center justify-center text-white font-semibold select-none"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: `hsl(${author.hue} 62% 52%)`,
        boxShadow: ring ? '0 0 0 1.5px #fff' : undefined
      }}
    >
      {initials}
    </div>
  )
}
