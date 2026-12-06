import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode
} from 'react'
import { loadProfile } from '../design-lab/profile'
import type { PresencePeer, PresenceServerMsg } from './types'

const CLIENT_ID_KEY = 'scalably-presence-client-id'

function getSessionUser() {
  try {
    let id = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(CLIENT_ID_KEY) : null
    if (!id) {
      id = `u-${Math.random().toString(36).slice(2, 10)}`
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem(CLIENT_ID_KEY, id)
      }
    }
    const profile = loadProfile()
    let hue = profile.hue
    let name = profile.name
    // If two tabs on same machine with default profile, distinguish them
    let tabIdx = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('scalably-presence-tab-index') : null
    if (!tabIdx) {
      tabIdx = String(Math.floor(Math.random() * 8))
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem('scalably-presence-tab-index', tabIdx)
      }
    }
    const idx = Number(tabIdx)
    const hues = [262, 210, 152, 18, 330, 38, 185, 280]
    if (hue === 262) {
      hue = hues[idx % hues.length]
    }
    if (name === 'You' && idx > 0) {
      name = `You (${idx + 1})`
    }
    return { id, name, hue }
  } catch {
    const id = `u-${Math.random().toString(36).slice(2, 10)}`
    return { id, name: 'You', hue: 262 }
  }
}

type PresenceContextValue = {
  selfId: string
  connected: boolean
  setViewMeta: (meta: { mode?: string; page?: string; frameId?: string }) => void
  sendPointer: (coords: { x: number; y: number; worldX?: number; worldY?: number }) => void
}

const PresenceContext = createContext<PresenceContextValue | null>(null)

/**
 * Peers live in a separate external store so pointer moves (~30ms) do NOT
 * invalidate PresenceContext and re-render BoardCanvas / DesignLab / frames.
 */
let peersSnapshot: PresencePeer[] = []
const peersListeners = new Set<() => void>()

function emitPeers(next: PresencePeer[]) {
  peersSnapshot = next
  peersListeners.forEach((l) => l())
}

function subscribePeers(onStoreChange: () => void) {
  peersListeners.add(onStoreChange)
  return () => {
    peersListeners.delete(onStoreChange)
  }
}

function getPeersSnapshot() {
  return peersSnapshot
}

export function PresenceProvider({
  children,
  enabled = true
}: {
  children: ReactNode
  /** Off in production static host without WS */
  enabled?: boolean
}) {
  const sessionUser = useMemo(() => getSessionUser(), [])
  const sessionUserRef = useRef(sessionUser)
  sessionUserRef.current = sessionUser
  const selfId = sessionUser.id
  const [connected, setConnected] = useState(false)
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

  const sendPointer = useCallback((coords: { x: number; y: number; worldX?: number; worldY?: number }) => {
    const ws = wsRef.current
    if (!ws || ws.readyState !== WebSocket.OPEN) return
    const now = performance.now()
    if (now - lastPointerAt.current < 30) return
    lastPointerAt.current = now
    ws.send(JSON.stringify({ type: 'pointer', ...coords }))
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
        const user = sessionUserRef.current
        // Always re-read persisted profile on (re)connect — never re-roll the guest name.
        const profile = loadProfile()
        ws.send(
          JSON.stringify({
            type: 'join',
            id: user.id,
            name: profile.name || user.name,
            hue: profile.hue ?? user.hue,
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
          emitPeers(msg.peers.filter((p) => p.id !== selfId))
          return
        }
        if (msg.type === 'peer-join') {
          if (msg.peer.id === selfId) return
          emitPeers([...peersSnapshot.filter((p) => p.id !== msg.peer.id), msg.peer])
          return
        }
        if (msg.type === 'peer-leave') {
          emitPeers(peersSnapshot.filter((p) => p.id !== msg.id))
          return
        }
        if (msg.type === 'peer-meta') {
          emitPeers(
            peersSnapshot.map((p) =>
              p.id === msg.id
                ? { ...p, mode: msg.mode ?? p.mode, page: msg.page ?? p.page, frameId: msg.frameId ?? p.frameId }
                : p
            )
          )
          return
        }
        if (msg.type === 'pointer') {
          emitPeers(
            peersSnapshot.map((p) =>
              p.id === msg.id
                ? { ...p, x: msg.x, y: msg.y, worldX: msg.worldX, worldY: msg.worldY }
                : p
            )
          )
          return
        }
        if (msg.type === 'lab-state-updated') {
          window.dispatchEvent(
            new CustomEvent('scalably-remote-lab-state-updated', { detail: msg })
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
      const x = e.clientX / Math.max(window.innerWidth, 1)
      const y = e.clientY / Math.max(window.innerHeight, 1)
      sendPointer({ x, y })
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
          name: profile.name || sessionUserRef.current.name,
          hue: profile.hue ?? sessionUserRef.current.hue,
          ...metaRef.current
        })
      )
    }
    const onLocalPush = (ev: Event) => {
      const ws = wsRef.current
      if (!ws || ws.readyState !== WebSocket.OPEN) return
      const detail = (ev as CustomEvent<{ scopes?: string[]; updatedAt?: string }>).detail
      ws.send(
        JSON.stringify({
          type: 'lab-state-updated',
          scopes: detail?.scopes || [],
          updatedAt: detail?.updatedAt || new Date().toISOString()
        })
      )
    }
    window.addEventListener('scalably-profile-changed', onProfile)
    window.addEventListener('scalably-local-lab-state-pushed', onLocalPush)

    return () => {
      closed = true
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scalably-profile-changed', onProfile)
      window.removeEventListener('scalably-local-lab-state-pushed', onLocalPush)
      if (retryTimer != null) window.clearTimeout(retryTimer)
      if (pingTimer != null) window.clearInterval(pingTimer)
      wsRef.current?.close()
      wsRef.current = null
      emitPeers([])
    }
  }, [enabled, selfId, sendPointer])

  // Stable identity — peers are NOT in this value (see usePresencePeers).
  const value = useMemo(
    () => ({ selfId, connected, setViewMeta, sendPointer }),
    [selfId, connected, setViewMeta, sendPointer]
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

/** Subscribe to peer list / cursor updates without re-rendering canvas consumers. */
export function usePresencePeers(): PresencePeer[] {
  return useSyncExternalStore(subscribePeers, getPeersSnapshot, getPeersSnapshot)
}
