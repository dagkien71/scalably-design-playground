import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import {
  briefHasContent,
  hydrateBriefImages,
  loadBrief,
  removeBriefItemAssets,
  saveBriefDurable
} from './store'
import { loadBriefFromWorkspace, syncBriefToWorkspace } from './sync'
import { serializeBriefMarkdown, serializeBriefPrompt } from './serialize'
import {
  createId,
  type BriefFlowId,
  type BriefItem,
  type BriefItemDraft,
  type DesignBrief
} from './types'

const OPEN_KEY = 'scalably-design-brief-open'

interface BriefContextValue {
  brief: DesignBrief
  open: boolean
  setOpen: (open: boolean) => void
  toggleOpen: () => void
  setIntent: (intent: string) => void
  setFlow: (flow: BriefFlowId) => void
  setInteractive: (interactive: boolean) => void
  addItem: (item: BriefItemDraft) => BriefItem
  updateItem: (id: string, patch: Partial<BriefItem>) => void
  removeItem: (id: string) => void
  clearItems: () => void
  clearAll: () => void
  togglePin: (id: string) => void
  copyAiPrompt: (opts?: {
    generatingFrameId?: string
    promptHistoryId?: string
  }) => Promise<{ ok: boolean; prompt: string; promptHistoryId?: string }>
  syncNow: () => Promise<boolean>
  itemCount: number
  /** Last successful local persist ISO time */
  savedAt: string | null
}

const BriefContext = createContext<BriefContextValue | null>(null)

export function BriefProvider({ children }: { children: React.ReactNode }) {
  const [brief, setBrief] = useState<DesignBrief>(() => loadBrief())
  const [open, setOpenState] = useState(() => {
    try {
      return localStorage.getItem(OPEN_KEY) === '1'
    } catch {
      return false
    }
  })
  const [savedAt, setSavedAt] = useState<string | null>(() => loadBrief().updatedAt || null)
  const briefRef = useRef(brief)
  briefRef.current = brief

  const setOpen = useCallback((next: boolean) => {
    setOpenState(next)
    try {
      localStorage.setItem(OPEN_KEY, next ? '1' : '0')
    } catch {
      /* ignore */
    }
  }, [])

  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const persist = useCallback(async (next: DesignBrief) => {
    setBrief(next)
    try {
      const durable = await saveBriefDurable(next)
      setBrief(durable)
      setSavedAt(durable.updatedAt)
      // Debounce workspace sync — avoid hammering Vite middleware while typing
      if (syncTimer.current) clearTimeout(syncTimer.current)
      syncTimer.current = setTimeout(() => {
        void syncBriefToWorkspace(loadBrief())
      }, 400)
      return durable
    } catch (err) {
      console.warn('[Brief] persist failed', err)
      // Keep in-memory next so designer doesn't lose work this session
      return next
    }
  }, [])

  // Hydrate images from IndexedDB + restore from workspace file if local empty
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const local = loadBrief()
      if (briefHasContent(local)) {
        const hydrated = await hydrateBriefImages(local)
        if (!cancelled) {
          setBrief(hydrated)
          setSavedAt(local.updatedAt)
          void syncBriefToWorkspace(local)
        }
        return
      }

      const remote = await loadBriefFromWorkspace()
      if (!cancelled && remote && briefHasContent(remote)) {
        const hydrated = await hydrateBriefImages(remote)
        setBrief(hydrated)
        await saveBriefDurable(hydrated)
        setSavedAt(new Date().toISOString())
        return
      }

      if (!cancelled) void syncBriefToWorkspace(local)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const setIntent = useCallback(
    (intent: string) => {
      void persist({ ...briefRef.current, intent })
    },
    [persist]
  )

  const setFlow = useCallback(
    (flow: BriefFlowId) => {
      void persist({ ...briefRef.current, flow })
    },
    [persist]
  )

  const setInteractive = useCallback(
    (interactive: boolean) => {
      void persist({ ...briefRef.current, interactive })
    },
    [persist]
  )

  const addItem = useCallback(
    (item: BriefItemDraft) => {
      const current = briefRef.current
      const full = {
        ...item,
        id: item.id || createId(item.kind),
        createdAt: new Date().toISOString()
      } as BriefItem

      const exists = current.items.some((i) => {
        if (i.kind !== full.kind) return false
        if (full.kind === 'component' && i.kind === 'component') {
          return i.componentName === full.componentName
        }
        if (full.kind === 'color' && i.kind === 'color') {
          return i.hex.toLowerCase() === full.hex.toLowerCase()
        }
        if (full.kind === 'page' && i.kind === 'page') return i.pageId === full.pageId
        if (full.kind === 'frame' && i.kind === 'frame') return i.frameId === full.frameId
        return false
      })
      if (exists) {
        setOpen(true)
        return full
      }

      void persist({ ...current, items: [...current.items, full] })
      setOpen(true)
      return full
    },
    [persist, setOpen]
  )

  const updateItem = useCallback(
    (id: string, patch: Partial<BriefItem>) => {
      const current = briefRef.current
      void persist({
        ...current,
        items: current.items.map((i) => (i.id === id ? ({ ...i, ...patch } as BriefItem) : i))
      })
    },
    [persist]
  )

  const removeItem = useCallback(
    (id: string) => {
      const current = briefRef.current
      const hit = current.items.find((i) => i.id === id)
      if (hit) void removeBriefItemAssets(hit)
      void persist({ ...current, items: current.items.filter((i) => i.id !== id) })
    },
    [persist]
  )

  const clearItems = useCallback(() => {
    const current = briefRef.current
    current.items.forEach((i) => {
      void removeBriefItemAssets(i)
    })
    void persist({ ...current, items: [] })
  }, [persist])

  const clearAll = useCallback(() => {
    const current = briefRef.current
    current.items.forEach((i) => {
      void removeBriefItemAssets(i)
    })
    void persist({
      ...current,
      intent: '',
      interactive: false,
      items: []
    })
  }, [persist])

  const togglePin = useCallback(
    (id: string) => {
      const current = briefRef.current
      void persist({
        ...current,
        items: current.items.map((i) => (i.id === id ? { ...i, pinned: !i.pinned } : i))
      })
    },
    [persist]
  )

  const copyAiPrompt = useCallback(
    async (opts?: { generatingFrameId?: string; promptHistoryId?: string }) => {
      const prompt = serializeBriefPrompt(briefRef.current, {
        generatingFrameId: opts?.generatingFrameId,
        promptHistoryId: opts?.promptHistoryId
      })
      try {
        await navigator.clipboard.writeText(prompt)
        return { ok: true, prompt, promptHistoryId: opts?.promptHistoryId }
      } catch {
        return { ok: false, prompt, promptHistoryId: opts?.promptHistoryId }
      }
    },
    []
  )

  const syncNow = useCallback(async () => syncBriefToWorkspace(loadBrief()), [])

  const value = useMemo<BriefContextValue>(
    () => ({
      brief,
      open,
      setOpen,
      toggleOpen: () => setOpen(!open),
      setIntent,
      setFlow,
      setInteractive,
      addItem,
      updateItem,
      removeItem,
      clearItems,
      clearAll,
      togglePin,
      copyAiPrompt,
      syncNow,
      itemCount: brief.items.length,
      savedAt
    }),
    [
      brief,
      open,
      setOpen,
      setIntent,
      setFlow,
      setInteractive,
      addItem,
      updateItem,
      removeItem,
      clearItems,
      clearAll,
      togglePin,
      copyAiPrompt,
      syncNow,
      savedAt
    ]
  )

  return <BriefContext.Provider value={value}>{children}</BriefContext.Provider>
}

export function useBrief(): BriefContextValue {
  const ctx = useContext(BriefContext)
  if (!ctx) throw new Error('useBrief must be used within BriefProvider')
  return ctx
}

export function useBriefOptional(): BriefContextValue | null {
  return useContext(BriefContext)
}

export { serializeBriefMarkdown, serializeBriefPrompt }
