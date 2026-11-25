import {
  normalizeBriefFlow,
  normalizeBriefScreens,
  normalizeBriefViewports,
  type DesignBrief,
  type BriefItem
} from './types'
import {
  dataUrlToBlob,
  deleteBriefImage,
  getBriefImageBlob,
  idbImageKey,
  isIdbImageRef,
  putBriefImage
} from './imageDb'

const KEY = 'scalably-design-brief'

export function emptyBrief(): DesignBrief {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    flow: 'redesign-page',
    intent: '',
    interactive: true,
    viewports: ['desktop', 'tablet', 'mobile'],
    screens: [],
    items: []
  }
}

function normalizeBrief(parsed: Partial<DesignBrief>): DesignBrief {
  return {
    version: 1,
    updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    flow: normalizeBriefFlow(parsed.flow),
    intent: typeof parsed.intent === 'string' ? parsed.intent : '',
    // Default ON — product redesign needs working controls; only explicit false disables
    interactive: parsed.interactive === undefined ? true : Boolean(parsed.interactive),
    viewports: normalizeBriefViewports(parsed.viewports),
    screens: normalizeBriefScreens(parsed.screens),
    items: Array.isArray(parsed.items)
      ? (parsed.items as BriefItem[]).filter((i) => i.kind !== 'note' && i.kind !== 'link')
      : []
  }
}

export function loadBrief(): DesignBrief {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyBrief()
    return normalizeBrief(JSON.parse(raw) as Partial<DesignBrief>)
  } catch {
    return emptyBrief()
  }
}

/** Persistable copy: heavy image data URLs → idb: refs so reload survives quota. */
async function prepareForStorage(brief: DesignBrief): Promise<DesignBrief> {
  const items: BriefItem[] = []

  for (const item of brief.items) {
    if (item.kind !== 'image') {
      items.push(item)
      continue
    }

    if (isIdbImageRef(item.src) || item.src.startsWith('http://') || item.src.startsWith('https://')) {
      items.push(item)
      continue
    }

    if (item.src.startsWith('blob:')) {
      try {
        const res = await fetch(item.src)
        const blob = await res.blob()
        await putBriefImage(item.id, blob)
        items.push({ ...item, src: `idb:${item.id}` })
      } catch {
        items.push(item)
      }
      continue
    }

    if (item.src.startsWith('data:')) {
      const blob = dataUrlToBlob(item.src)
      if (blob) {
        await putBriefImage(item.id, blob)
        items.push({ ...item, src: `idb:${item.id}` })
      } else {
        items.push(item)
      }
      continue
    }

    items.push(item)
  }

  return { ...brief, version: 1, updatedAt: new Date().toISOString(), items }
}

/** Resolve idb: refs to object URLs for display. Falls back to workspacePath on disk. */
export async function hydrateBriefImages(brief: DesignBrief): Promise<DesignBrief> {
  const items: BriefItem[] = []
  for (const item of brief.items) {
    if (item.kind !== 'image' || !isIdbImageRef(item.src)) {
      items.push(item)
      continue
    }
    const key = idbImageKey(item.src)
    const blob = await getBriefImageBlob(key)
    if (blob) {
      items.push({ ...item, src: URL.createObjectURL(blob) })
      continue
    }

    // IndexedDB empty (reload / other tab) but Vite already wrote brief-active/images/…
    const diskPath = item.workspacePath?.trim()
    if (diskPath) {
      try {
        const res = await fetch(`/${diskPath.replace(/^\/+/, '')}`)
        if (res.ok) {
          const fileBlob = await res.blob()
          await putBriefImage(key, fileBlob)
          items.push({
            ...item,
            src: URL.createObjectURL(fileBlob),
            detail: (item.detail || '')
              .replace(/\s*\(image missing from local store\)/gi, '')
              .trim()
          })
          continue
        }
      } catch {
        /* fall through */
      }
    }

    items.push({
      ...item,
      detail: /\(image missing from local store\)/i.test(item.detail || '')
        ? item.detail
        : `${item.detail || ''} (image missing from local store)`.trim()
    })
  }
  return { ...brief, items }
}

export function saveBrief(brief: DesignBrief): DesignBrief {
  const next: DesignBrief = {
    ...brief,
    version: 1,
    updatedAt: new Date().toISOString()
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch (err) {
    console.warn('[Brief] localStorage save failed', err)
  }
  return next
}

/** Async save: moves images to IndexedDB then writes lightweight JSON to localStorage. */
export async function saveBriefDurable(brief: DesignBrief): Promise<DesignBrief> {
  const prepared = await prepareForStorage(brief)
  try {
    localStorage.setItem(KEY, JSON.stringify(prepared))
  } catch (err) {
    console.warn('[Brief] durable localStorage save failed', err)
    throw err
  }
  // Return hydrated display version (object URLs) so UI keeps showing images
  return hydrateBriefImages(prepared)
}

export async function removeBriefItemAssets(item: BriefItem) {
  if (item.kind === 'image') {
    const key = isIdbImageRef(item.src) ? idbImageKey(item.src) : item.id
    try {
      await deleteBriefImage(key)
    } catch {
      /* ignore */
    }
  }
}

export function briefHasContent(brief: DesignBrief): boolean {
  return Boolean(brief.intent.trim() || brief.items.length)
}
