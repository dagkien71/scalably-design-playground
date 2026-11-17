export type PresencePeer = {
  id: string
  name: string
  hue: number
  mode?: string
  page?: string
  frameId?: string
  x?: number
  y?: number
}

export type PresenceServerMsg =
  | { type: 'peers'; peers: PresencePeer[] }
  | { type: 'peer-join'; peer: PresencePeer }
  | { type: 'peer-leave'; id: string }
  | { type: 'peer-meta'; id: string; mode?: string; page?: string; frameId?: string }
  | { type: 'pointer'; id: string; x: number; y: number }
  | { type: 'pong' }
