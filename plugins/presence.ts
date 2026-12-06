import type { IncomingMessage } from 'node:http'
import type { Duplex } from 'node:stream'
import type { Plugin } from 'vite'
import { WebSocketServer, type WebSocket } from 'ws'

type PeerInfo = {
  id: string
  name: string
  hue: number
  mode?: string
  page?: string
  frameId?: string
  x?: number
  y?: number
  worldX?: number
  worldY?: number
  updatedAt: number
}

type ClientMsg =
  | { type: 'join'; id: string; name: string; hue: number; mode?: string; page?: string; frameId?: string }
  | { type: 'meta'; mode?: string; page?: string; frameId?: string }
  | { type: 'pointer'; x: number; y: number; worldX?: number; worldY?: number }
  | { type: 'lab-state-updated'; scopes?: string[]; updatedAt?: string }
  | { type: 'ping' }

/**
 * Dev presence: WebSocket `/__presence`
 * — who's online, lightweight pointer broadcast (not full collab sync).
 */
export function presencePlugin(): Plugin {
  return {
    name: 'scalably-presence',
    configureServer(server) {
      const wss = new WebSocketServer({ noServer: true })
      const peers = new Map<WebSocket, PeerInfo>()

      const snapshot = () =>
        [...peers.values()].map((p) => ({
          id: p.id,
          name: p.name,
          hue: p.hue,
          mode: p.mode,
          page: p.page,
          frameId: p.frameId,
          x: p.x,
          y: p.y,
          worldX: p.worldX,
          worldY: p.worldY
        }))

      const send = (ws: WebSocket, data: unknown) => {
        if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(data))
      }

      const broadcast = (data: unknown, except?: WebSocket) => {
        const raw = JSON.stringify(data)
        for (const client of peers.keys()) {
          if (client === except) continue
          if (client.readyState === client.OPEN) client.send(raw)
        }
      }

      const httpServer = server.httpServer
      if (!httpServer) return

      const onUpgrade = (req: IncomingMessage, socket: Duplex, head: Buffer) => {
        const url = req.url || ''
        if (!url.startsWith('/__presence')) return
        wss.handleUpgrade(req, socket, head, (ws) => {
          wss.emit('connection', ws, req)
        })
      }
      httpServer.on('upgrade', onUpgrade)

      wss.on('connection', (ws: WebSocket) => {
        send(ws, { type: 'peers', peers: snapshot() })

        ws.on('message', (buf) => {
          let msg: ClientMsg
          try {
            msg = JSON.parse(String(buf)) as ClientMsg
          } catch {
            return
          }

          if (msg.type === 'ping') {
            send(ws, { type: 'pong' })
            return
          }

          if (msg.type === 'join') {
            if (!msg.id || !msg.name) return
            const peer: PeerInfo = {
              id: msg.id,
              name: String(msg.name).slice(0, 40),
              hue: Number.isFinite(msg.hue) ? msg.hue : 262,
              mode: msg.mode,
              page: msg.page,
              frameId: msg.frameId,
              updatedAt: Date.now()
            }
            peers.set(ws, peer)
            broadcast({ type: 'peer-join', peer }, ws)
            send(ws, { type: 'peers', peers: snapshot() })
            return
          }

          const self = peers.get(ws)
          if (!self) return

          if (msg.type === 'meta') {
            self.mode = msg.mode ?? self.mode
            self.page = msg.page ?? self.page
            self.frameId = msg.frameId ?? self.frameId
            self.updatedAt = Date.now()
            broadcast(
              {
                type: 'peer-meta',
                id: self.id,
                mode: self.mode,
                page: self.page,
                frameId: self.frameId
              },
              ws
            )
            return
          }

          if (msg.type === 'pointer') {
            if (!Number.isFinite(msg.x) || !Number.isFinite(msg.y)) return
            self.x = Math.min(1, Math.max(0, msg.x))
            self.y = Math.min(1, Math.max(0, msg.y))
            if (Number.isFinite(msg.worldX) && Number.isFinite(msg.worldY)) {
              self.worldX = Math.round(msg.worldX!)
              self.worldY = Math.round(msg.worldY!)
            } else {
              self.worldX = undefined
              self.worldY = undefined
            }
            self.updatedAt = Date.now()
            broadcast(
              {
                type: 'pointer',
                id: self.id,
                x: self.x,
                y: self.y,
                worldX: self.worldX,
                worldY: self.worldY
              },
              ws
            )
            return
          }

          if (msg.type === 'lab-state-updated') {
            broadcast(
              {
                type: 'lab-state-updated',
                fromId: self.id,
                scopes: Array.isArray(msg.scopes) ? msg.scopes : [],
                updatedAt: msg.updatedAt || new Date().toISOString()
              },
              ws
            )
          }
        })

        ws.on('close', () => {
          const peer = peers.get(ws)
          peers.delete(ws)
          if (peer) broadcast({ type: 'peer-leave', id: peer.id })
        })
      })

      // Clean HMR reloads
      const _close = server.httpServer?.close
      void _close
    }
  }
}
