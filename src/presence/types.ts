export type PresencePeer = {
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
}

export type PresenceServerMsg =
  | { type: 'peers'; peers: PresencePeer[] }
  | { type: 'peer-join'; peer: PresencePeer }
  | { type: 'peer-leave'; id: string }
  | { type: 'peer-meta'; id: string; mode?: string; page?: string; frameId?: string }
  | { type: 'pointer'; id: string; x: number; y: number; worldX?: number; worldY?: number }
  | { type: 'lab-state-updated'; fromId?: string; scopes?: string[]; updatedAt?: string }
  | { type: 'pong' }
