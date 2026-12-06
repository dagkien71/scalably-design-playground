import { usePresenceOptional, usePresencePeers } from './PresenceContext'

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

/** Who's online — clean header multiplayer strip */
export function PresenceBar({ className = '' }: { className?: string }) {
  const presence = usePresenceOptional()
  const peers = usePresencePeers()
  if (!presence) return null
  const { connected } = presence
  const count = peers.length + (connected ? 1 : 0)

  return (
    <div
      className={`h-8 flex items-center gap-1.5 pl-2.5 pr-3 rounded-full text-[11px] font-medium transition-all shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${className}`}
      style={{
        background: '#FFFFFF',
        color: '#646D82',
        border: '1px solid #E2E8F0'
      }}
      title={connected ? `${count} viewers active in Studio` : 'Presence offline (only when dev server is running)'}
      aria-live="polite"
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ background: connected ? '#22BC4D' : '#777E90' }}
      />
      <span className="tabular-nums text-[#232323]">{count}</span>
      {peers.length > 0 && (
        <div className="flex -space-x-1.5 ml-0.5">
          {peers.slice(0, 5).map((p) => (
            <span
              key={p.id}
              className="w-5 h-5 rounded-full text-[9px] font-medium text-white inline-flex items-center justify-center ring-1 ring-white"
              style={{ background: `hsl(${p.hue} 62% 48%)` }}
              title={`${p.name}${p.mode ? ` · ${p.mode}` : ''}`}
            >
              {initials(p.name)}
            </span>
          ))}
          {peers.length > 5 ? (
            <span className="w-5 h-5 rounded-full text-[9px] font-medium bg-[#E1EAF8] text-[#36499B] inline-flex items-center justify-center ring-1 ring-white">
              +{peers.length - 5}
            </span>
          ) : null}
        </div>
      )}
    </div>
  )
}

/** Remote cursors (viewport-normalized) */
export function PresenceCursors() {
  const presence = usePresenceOptional()
  const peers = usePresencePeers()
  if (!presence?.connected) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-[10030] overflow-hidden" aria-hidden>
      {peers.map((p) => {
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
