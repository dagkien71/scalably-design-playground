import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import { loadProfile } from '../design-lab/profile'
import type { PresencePeer, PresenceServerMsg } from './types'

const CLIENT_ID_KEY = 'scalably-presence-client-id'

function getClientId() {
  try {
    let id = localStorage.getItem(CLIENT_ID_KEY)
    if (!id) {
      id = `u-${Math.random().toString(36).slice(2, 10)}`
      localStorage.setItem(CLIENT_ID_KEY, id)
    }
    return id
  } catch {
    return `u-${Math.random().toString(36).slice(2, 10)}`
  }
}

type PresenceContextValue = {
  selfId: string
  connected: boolean
  peers: PresencePeer[]
  setViewMeta: (meta: { mode?: string; page?: string; frameId?: string }) => void
}

const PresenceContext = createContext<PresenceContextValue | null>(null)

export function PresenceProvider({
  children,
  enabled = true
}: {
  children: React.ReactNode
  /** Off in production static host without WS */
  enabled?: boolean
}) {
  const selfId = useMemo(() => getClientId(), [])
  const [connected, setConnected] = useState(false)
  const [peers, setPeers] = useState<PresencePeer[]>([])
  const wsRef = useRef<WebSocket | null>(null)
  const metaRef = useRef<{ mode?: string; page?: string; frameId?: string }>({})
  const lastPointerAt = useRef(0)

  const setViewMeta = useCallback((meta: { mode?: string; page?: string; frameId?: string }) => {
    metaRef.current = { ...metaRef.current, ...meta }
    const ws = wsRef.current
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'meta', ...metaRef.current }))
    }
  }, [])

  useEffect(() => {
    if (!enabled) return
    if (typeof window === 'undefined') return
    // Only when Vite dev server (presence plugin) is available
    if (!import.meta.env.DEV) return

    let closed = false
    let retryTimer: number | null = null
    let pingTimer: number | null = null

    const connect = () => {
      if (closed) return
      const proto = window.location.protocol === 'https:' ? 'wss' : 'ws'
      const ws = new WebSocket(`${proto}://${window.location.host}/__presence`)
      wsRef.current = ws

      ws.onopen = () => {
        setConnected(true)
        const profile = loadProfile()
        ws.send(
          JSON.stringify({
            type: 'join',
            id: selfId,
            name: profile.name || 'Guest',
            hue: profile.hue ?? 262,
            ...metaRef.current
          })
        )
        pingTimer = window.setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'ping' }))
        }, 20000)
      }

      ws.onmessage = (ev) => {
        let msg: PresenceServerMsg
        try {
          msg = JSON.parse(String(ev.data)) as PresenceServerMsg
        } catch {
          return
        }
        if (msg.type === 'pong') return
        if (msg.type === 'peers') {
          setPeers(msg.peers.filter((p) => p.id !== selfId))
          return
        }
        if (msg.type === 'peer-join') {
          if (msg.peer.id === selfId) return
          setPeers((list) => {
            const without = list.filter((p) => p.id !== msg.peer.id)
            return [...without, msg.peer]
          })
          return
        }
        if (msg.type === 'peer-leave') {
          setPeers((list) => list.filter((p) => p.id !== msg.id))
          return
        }
        if (msg.type === 'peer-meta') {
          setPeers((list) =>
            list.map((p) =>
              p.id === msg.id
                ? { ...p, mode: msg.mode ?? p.mode, page: msg.page ?? p.page, frameId: msg.frameId ?? p.frameId }
                : p
            )
          )
          return
        }
        if (msg.type === 'pointer') {
          setPeers((list) =>
            list.map((p) => (p.id === msg.id ? { ...p, x: msg.x, y: msg.y } : p))
          )
        }
      }

      ws.onclose = () => {
        setConnected(false)
        wsRef.current = null
        if (pingTimer != null) window.clearInterval(pingTimer)
        if (!closed) retryTimer = window.setTimeout(connect, 1500)
      }

      ws.onerror = () => {
        ws.close()
      }
    }

    connect()

    const onMove = (e: PointerEvent) => {
      const ws = wsRef.current
      if (!ws || ws.readyState !== WebSocket.OPEN) return
      const now = performance.now()
      if (now - lastPointerAt.current < 40) return
      lastPointerAt.current = now
      const x = e.clientX / Math.max(window.innerWidth, 1)
      const y = e.clientY / Math.max(window.innerHeight, 1)
      ws.send(JSON.stringify({ type: 'pointer', x, y }))
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    const onProfile = () => {
      const ws = wsRef.current
      if (!ws || ws.readyState !== WebSocket.OPEN) return
      const profile = loadProfile()
      ws.send(
        JSON.stringify({
          type: 'join',
          id: selfId,
          name: profile.name || 'Guest',
          hue: profile.hue ?? 262,
          ...metaRef.current
        })
      )
    }
    window.addEventListener('scalably-profile-changed', onProfile)

    return () => {
      closed = true
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scalably-profile-changed', onProfile)
      if (retryTimer != null) window.clearTimeout(retryTimer)
      if (pingTimer != null) window.clearInterval(pingTimer)
      wsRef.current?.close()
      wsRef.current = null
    }
  }, [enabled, selfId])

  const value = useMemo(
    () => ({ selfId, connected, peers, setViewMeta }),
    [selfId, connected, peers, setViewMeta]
  )

  return <PresenceContext.Provider value={value}>{children}</PresenceContext.Provider>
}

export function usePresence() {
  const ctx = useContext(PresenceContext)
  if (!ctx) throw new Error('usePresence must be used within PresenceProvider')
  return ctx
}

export function usePresenceOptional() {
  return useContext(PresenceContext)
}
