const DB_NAME = 'scalably-brief'
const STORE = 'images'
const DB_VERSION = 1

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export async function putBriefImage(id: string, blob: Blob): Promise<void> {
  const db = await openDb()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).put(blob, id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
  db.close()
}

export async function getBriefImageBlob(id: string): Promise<Blob | null> {
  const db = await openDb()
  const blob = await new Promise<Blob | null>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly')
    const req = tx.objectStore(STORE).get(id)
    req.onsuccess = () => resolve((req.result as Blob) || null)
    req.onerror = () => reject(req.error)
  })
  db.close()
  return blob
}

export async function deleteBriefImage(id: string): Promise<void> {
  const db = await openDb()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).delete(id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
  db.close()
}

export function dataUrlToBlob(dataUrl: string): Blob | null {
  try {
    const [meta, b64] = dataUrl.split(',')
    if (!b64) return null
    const mime = /data:([^;]+)/.exec(meta)?.[1] || 'image/png'
    const bin = atob(b64)
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    return new Blob([bytes], { type: mime })
  } catch {
    return null
  }
}

export function isIdbImageRef(src: string): boolean {
  return src.startsWith('idb:')
}

export function idbImageKey(src: string): string {
  return src.slice(4)
}

export interface ExportedBriefImage {
  id: string
  name: string
  filename: string
  dataUrl: string
}

const IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif|svg)$/i

function resolveImageExt(name?: string, dataUrl?: string): string {
  const fromName = name ? IMAGE_EXT_RE.exec(name.trim())?.[1]?.toLowerCase() : undefined
  if (fromName) return fromName === 'jpeg' ? 'jpg' : fromName
  const fromMime = dataUrl ? /^data:image\/([a-z0-9+.-]+)/i.exec(dataUrl)?.[1]?.toLowerCase() : undefined
  if (fromMime) {
    if (fromMime === 'jpeg') return 'jpg'
    if (fromMime.startsWith('svg')) return 'svg'
    if (['png', 'webp', 'gif'].includes(fromMime)) return fromMime
  }
  return 'png'
}

export function briefImageFilename(id: string, name?: string, dataUrl?: string): string {
  const safeId = id.replace(/[^a-zA-Z0-9._-]/g, '_')
  const ext = resolveImageExt(name, dataUrl)
  return `brief-${safeId}.${ext}`
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export async function exportBriefImagesPayload(
  items: Array<{ id: string; kind: string; title?: string; src?: string }>,
  onlyIds?: Set<string>
): Promise<ExportedBriefImage[]> {
  const out: ExportedBriefImage[] = []
  for (const item of items) {
    if (item.kind !== 'image' || !item.src) continue
    if (onlyIds && !onlyIds.has(item.id)) continue
    let dataUrl = ''
    try {
      if (item.src.startsWith('data:')) {
        dataUrl = item.src
      } else if (item.src.startsWith('blob:')) {
        const res = await fetch(item.src)
        const blob = await res.blob()
        dataUrl = await blobToDataUrl(blob)
      } else if (isIdbImageRef(item.src)) {
        const blob = await getBriefImageBlob(idbImageKey(item.src))
        if (blob) dataUrl = await blobToDataUrl(blob)
      }
    } catch {
      // Ignore unreadable session blob
    }
    if (!dataUrl || !dataUrl.includes(',')) continue
    const name = item.title || 'pasted-image.png'
    out.push({
      id: item.id,
      name,
      filename: briefImageFilename(item.id, name, dataUrl),
      dataUrl
    })
  }
  return out
}
