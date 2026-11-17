import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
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
  peers: PresencePeer[]
  setViewMeta: (meta: { mode?: string; page?: string; frameId?: string }) => void
  sendPointer: (coords: { x: number; y: number; worldX?: number; worldY?: number }) => void
}

const PresenceContext = createContext<PresenceContextValue | null>(null)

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
        ws.send(
          JSON.stringify({
            type: 'join',
            id: user.id,
            name: user.name,
            hue: user.hue,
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
            list.map((p) =>
              p.id === msg.id
                ? { ...p, x: msg.x, y: msg.y, worldX: msg.worldX, worldY: msg.worldY }
                : p
            )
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
  }, [enabled, selfId, sendPointer])

  const value = useMemo(
    () => ({ selfId, connected, peers, setViewMeta, sendPointer }),
    [selfId, connected, peers, setViewMeta, sendPointer]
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
