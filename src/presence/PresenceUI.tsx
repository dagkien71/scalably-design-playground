import React from 'react'
import { usePresenceOptional } from './PresenceContext'

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

/** Who's online — fixed chip strip */
export function PresenceBar() {
  const presence = usePresenceOptional()
  if (!presence) return null
  const { connected, peers } = presence
  const count = peers.length + (connected ? 1 : 0)

  return (
    <div
      className="fixed bottom-3 right-3 z-[10040] flex items-center gap-2 pointer-events-none"
      aria-live="polite"
    >
      <div id="lab-bottom-right-dock" className="pointer-events-auto flex items-center gap-1.5" />
      <div
        className="pointer-events-auto flex items-center gap-1.5 pl-2 pr-2.5 py-1 rounded-full text-[11px] font-medium shadow-lg backdrop-blur-md"
        style={{
          background: 'rgba(22, 27, 38, 0.88)',
          color: '#E8ECF4',
          border: '1px solid rgba(255,255,255,0.1)'
        }}
        title={connected ? `${count} người đang xem Studio` : 'Presence offline (chỉ khi npm run dev)'}
      >
        <span
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{ background: connected ? '#34D399' : '#6B7280' }}
        />
        <span className="opacity-80 tabular-nums">{count}</span>
        <div className="flex -space-x-1.5 ml-0.5">
          {peers.slice(0, 5).map((p) => (
            <span
              key={p.id}
              className="w-6 h-6 rounded-full text-[9px] font-bold text-white inline-flex items-center justify-center ring-2 ring-[#161B26]"
              style={{ background: `hsl(${p.hue} 62% 48%)` }}
              title={`${p.name}${p.mode ? ` · ${p.mode}` : ''}`}
            >
              {initials(p.name)}
            </span>
          ))}
          {peers.length > 5 ? (
            <span className="w-6 h-6 rounded-full text-[9px] font-bold bg-white/15 inline-flex items-center justify-center ring-2 ring-[#161B26]">
              +{peers.length - 5}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  )
}

/** Remote cursors (viewport-normalized) */
export function PresenceCursors() {
  const presence = usePresenceOptional()
  if (!presence?.connected) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-[10030] overflow-hidden" aria-hidden>
      {presence.peers.map((p) => {
        // Lab canvas peers with world coordinates are rendered directly on the BoardCanvas
        if (p.mode === 'lab' && p.worldX != null && p.worldY != null) return null
        if (p.x == null || p.y == null) return null
        const color = `hsl(${p.hue} 62% 48%)`
        return (
          <div
            key={p.id}
            className="absolute transition-transform duration-75 ease-out"
            style={{
              left: `${p.x * 100}%`,
              top: `${p.y * 100}%`,
              transform: 'translate(-2px, -2px)'
            }}
          >
            <svg width="18" height="22" viewBox="0 0 18 22" fill="none">
              <path
                d="M1 1L1 18L6.2 13.5L10.5 21L13 19.5L8.5 12.2L15 12.2L1 1Z"
                fill={color}
                stroke="white"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </svg>
            <span
              className="absolute left-4 top-4 whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-semibold text-white shadow"
              style={{ background: color }}
            >
              {p.name}
            </span>
          </div>
        )
      })}
    </div>
  )
}
