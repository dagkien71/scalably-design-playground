import React, { useEffect, useMemo, useState, useRef, useCallback } from 'react'
import { Database, MessageSquare, PanelLeft, SlidersHorizontal } from 'lucide-react'
import { BoardCanvas } from './BoardCanvas'
import { isComponentLabFrame, layoutBoardArtboards } from './boardLayout'
import { CommentOverlay } from './CommentLayer'
import { CommentsPanel } from './CommentsPanel'
import { InspectOverlay } from './ElementInspector'
import { InspectorSidebar } from './InspectorSidebar'
import { LayersRail, LayersSidebar, LAYERS_OPEN_KEY } from './LayersSidebar'
import { loadFlowConnectors, LAB_CONNECTORS_CHANGED } from './connectors'
import { getLabPreset, LAB_PRESETS, type LabPresetId } from './presets'
import { loadLabTheme, type LabChromeTheme } from './labTheme'
import { loadProfile, type LabProfile } from './profile'
import { useLabComments } from './useLabComments'
import { LabPortalProvider } from './labPortal'
import { useLabFrames } from './useLabFrames'
import {
  getFrameDimensions,
  resolveViewportFromPreset,
  setFrameDimensions,
  type FrameViewport
} from './frameMeta'
import { loadGeneratingSessions } from './generating'
import { getAllLabFrames, LAB_FRAMES } from './registry'
import { LabLocaleProvider, useLabLocale } from './labLocale'
import { useBrief } from '../brief'
import FocusCanvas from './FocusCanvas'
import { ProductDemoTour, type DemoTourActions } from './ProductDemoTour'
import { PrototypePlayer } from './PrototypePlayer'
import {
  hydrateSharedLabState,
  LAB_REMOTE_STATE_EVENT
} from './sharedLabState'
import { useLabBridge } from './LabBridgeContext'
import { LAB_FLOW_NAV, type LabFlowNavDetail } from './labFlowNav'
import {
  LAB_CHROME_THEME_EVENT,
  type LabHeaderActions,
  type LabHeaderSnapshot
} from './labHeaderBridge'
import {
  filterFramesByWorkspace,
  loadActiveWorkspaceId,
  pickFrameInWorkspace,
  resolveWorkspaceForFrame,
  setActiveWorkspaceId
} from './workspaces'
import { requestBoardPanToFrame } from './boardPanIntent'
import { findLabFrameRootElement } from './exportToFigma'
import { setupGlobalHistoryShortcuts } from './historyManager'
import type { LabFrameId } from './types'
import type { ElementComputedSpecs } from './elementSpecs'
import {
  applyElementSelection,
  type ElementSelectHandler,
  type ElementSelectOptions
} from './elementSelection'
import './tokens.css'
import './figma-tokens.css'

type LabViewMode = 'board' | 'focus'

const PRESET_KEY = 'scalably-lab-selected-preset'
const CUSTOM_WIDTH_KEY = 'scalably-lab-custom-width'
const ZOOM_KEY = 'scalably-lab-zoom'
const VIEW_MODE_KEY = 'scalably-lab-view-mode'

interface Props {
  frameId: LabFrameId
  onSelectFrame: (id: LabFrameId) => void
  viewport?: 'desktop' | 'tablet' | 'mobile'
  onHeaderSnapshot?: (s: LabHeaderSnapshot) => void
  headerActionsRef?: React.MutableRefObject<LabHeaderActions | null>
  isActive?: boolean
}

function DesignLabInner({
  frameId,
  onSelectFrame,
  viewport = 'desktop',
  onHeaderSnapshot,
  headerActionsRef,
  isActive = true
}: Props) {
  const { brief, open: isBriefOpen, toggleOpen: toggleBriefOpen } = useBrief()
  const { locale, setLocale, t } = useLabLocale()
  const labBridge = useLabBridge()
  const { frames: labFrames, frame } = useLabFrames(frameId)
  const [focusPortalEl, setFocusPortalEl] = useState<HTMLElement | null>(null)

  const [viewMode, setViewMode] = useState<LabViewMode>(() => {
    try {
      const saved = localStorage.getItem(VIEW_MODE_KEY)
      if (saved === 'board' || saved === 'focus') return saved
    } catch {
      /* ignore */
    }
    return 'board'
  })

  const [presetId, setPresetId] = useState<LabPresetId>(() => {
    try {
      // Global viewport preference only — never infer from a frame's saved size
      // (Desktop/Tablet/Mobile sizes are stored independently per frame.)
      const saved = localStorage.getItem(PRESET_KEY) as LabPresetId | null
      if (saved && LAB_PRESETS.some((p) => p.id === saved)) {
        return saved
      }
    } catch {
      /* ignore */
    }
    return viewport === 'mobile'
      ? 'mobile-390'
      : viewport === 'tablet'
        ? 'tablet-768'
        : 'desktop-1280'
  })

  const [customWidth, setCustomWidth] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_WIDTH_KEY)
      if (saved) return saved
    } catch {
      /* ignore */
    }
    return ''
  })

  const [zoom, setZoom] = useState(() => {
    try {
      const saved = localStorage.getItem(ZOOM_KEY)
      if (saved) {
        const num = Number(saved)
        if (Number.isFinite(num) && num >= 5 && num <= 300) return num
      }
    } catch {
      /* ignore */
    }
    return 50
  })

  const activeViewport: FrameViewport = resolveViewportFromPreset(presetId)

  const selectPreset = (id: LabPresetId) => {
    setPresetId(id)
    setCustomWidth('')
    try {
      localStorage.setItem(PRESET_KEY, id)
      localStorage.removeItem(CUSTOM_WIDTH_KEY)
    } catch {
      /* ignore */
    }
    // Do NOT write preset defaults into frame dimensions — that used to overwrite
    // Mobile size when switching to Desktop (and vice versa).
  }

  const handleCustomWidthChange = (val: string) => {
    setCustomWidth(val)
    try {
      if (val) {
        localStorage.setItem(CUSTOM_WIDTH_KEY, val)
      } else {
        localStorage.removeItem(CUSTOM_WIDTH_KEY)
      }
    } catch {
      /* ignore */
    }
    const num = Number.parseInt(val, 10)
    if (frame.id && Number.isFinite(num) && num >= 280 && num <= 1920) {
      setFrameDimensions(frame.id, { width: num }, activeViewport)
    }
  }

  const zoomSaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleZoomChange = useCallback((z: number | ((prev: number) => number)) => {
    setZoom((prev) => {
      const next = typeof z === 'function' ? z(prev) : z
      if (!Number.isFinite(next) || next === prev) return prev
      if (zoomSaveTimeoutRef.current) clearTimeout(zoomSaveTimeoutRef.current)
      zoomSaveTimeoutRef.current = setTimeout(() => {
        try {
          localStorage.setItem(ZOOM_KEY, String(next))
        } catch {
          /* ignore */
        }
      }, 250)
      return next
    })
  }, [])

  const handleViewModeChange = (mode: LabViewMode) => {
    if (mode === 'board' && frameId && !frameId.startsWith('gen-') && frameId !== 'welcome') {
      if (!labFrames.some((f) => f.id === frameId)) {
        const allKnown = getAllLabFrames({ includeRevealTargets: true })
        const ownerWs = resolveWorkspaceForFrame(frameId, allKnown)
        if (ownerWs && ownerWs.id !== loadActiveWorkspaceId()) {
          setActiveWorkspaceId(ownerWs.id)
        }
      }
      requestBoardPanToFrame(frameId)
      window.setTimeout(() => {
        window.dispatchEvent(new CustomEvent('scalably-lab-pan-to-frame', { detail: { frameId } }))
      }, 100)
      window.setTimeout(() => {
        window.dispatchEvent(new CustomEvent('scalably-lab-pan-to-frame', { detail: { frameId } }))
      }, 260)
    }
    setViewMode(mode)
    try {
      localStorage.setItem(VIEW_MODE_KEY, mode)
    } catch {
      /* ignore */
    }
    if (mode === 'focus') {
      try {
        localStorage.removeItem('scalably-lab-focus-pan')
      } catch {
        /* ignore */
      }
      window.setTimeout(() => window.dispatchEvent(new Event('scalably-lab-focus-fit')), 80)
      window.setTimeout(() => window.dispatchEvent(new Event('scalably-lab-focus-fit')), 320)
    }
  }

  // Keep the designer's global Desktop/Tablet/Mobile choice when switching frames.
  // Per-frame sizes for the active viewport are applied via artboard useMemo below.

  // Global Undo / Redo keyboard shortcuts (Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z)
  useEffect(() => {
    return setupGlobalHistoryShortcuts()
  }, [])

  // Forks stay on Board; bump preset to desktop width so full-page clones fit
  useEffect(() => {
    if (!String(frameId).startsWith('fork-')) return
    setPresetId((p) => (p === 'fluid' || String(p).startsWith('mobile') ? 'desktop-1280' : p))
  }, [frameId])

  // Only redirect when the current frame is truly gone (hidden/deleted).
  // Skip while the list is empty (HMR / brief reload) so we don't yank to frame[0].
  // CRITICAL: never fall back to labFrames[0] for gen-* skeletons — that pans the Board
  // back to the first artboard when AI ready clears the loading slot.
  useEffect(() => {
    if (!labFrames.length || !frameId) return
    if (labFrames.some((f) => f.id === frameId)) return

    // If frameId exists in another workspace (e.g. opened from link, Brief, History, or Focus → Board),
    // align active workspace immediately so BoardCanvas renders & pans to it just like Focus.
    if (!String(frameId).startsWith('gen-') && frameId !== 'welcome') {
      const allKnown = getAllLabFrames({ includeRevealTargets: true })
      if (allKnown.some((f) => f.id === frameId)) {
        const ownerWs = resolveWorkspaceForFrame(frameId, allKnown)
        if (ownerWs && ownerWs.id !== loadActiveWorkspaceId()) {
          setActiveWorkspaceId(ownerWs.id)
          requestBoardPanToFrame(frameId)
          window.setTimeout(() => {
            window.dispatchEvent(
              new CustomEvent('scalably-lab-pan-to-frame', { detail: { frameId } })
            )
          }, 120)
        }
        return
      }
    }
    if (LAB_FRAMES.some((f) => f.id === frameId)) return

    // If frameId is a generating session, check if it revealed into a target frame
    const sessions = loadGeneratingSessions()
    const gen = sessions.find((s) => s.id === frameId)
    if (gen?.revealFrameId) {
      onSelectFrame(gen.revealFrameId)
      return
    }

    // Skeleton was cleared during finalizeReveal — wait for App to select ready frameId.
    // Do NOT schedule a fallback to frames[0] (that caused the canvas jump bug).
    if (String(frameId).startsWith('gen-')) {
      return
    }

    const timer = setTimeout(() => {
      const currentSessions = loadGeneratingSessions()
      const currentGen = currentSessions.find((s) => s.id === frameId)
      if (currentGen?.revealFrameId) {
        onSelectFrame(currentGen.revealFrameId)
        return
      }
      // Still never yank gen-* leftovers to the first board frame
      if (String(frameId).startsWith('gen-')) return
      if (!labFrames.some((f) => f.id === frameId) && !LAB_FRAMES.some((f) => f.id === frameId)) {
        onSelectFrame(labFrames[0].id)
      }
    }, 450)
    return () => clearTimeout(timer)
  }, [labFrames, frameId, onSelectFrame])
  const [inspectMode, setInspectMode] = useState(false)
  const [selectedElements, setSelectedElements] = useState<ElementComputedSpecs[]>([])
  const [commentMode, setCommentMode] = useState(false)
  const [commentsPanelOpen, setCommentsPanelOpen] = useState(false)
  const [demoOpen, setDemoOpen] = useState(false)
  const [prototypeOpen, setPrototypeOpen] = useState(false)

  useEffect(() => {
    void hydrateSharedLabState()
    const onRemote = () => {
      void hydrateSharedLabState()
    }
    window.addEventListener(LAB_REMOTE_STATE_EVENT, onRemote)
    return () => {
      window.removeEventListener(LAB_REMOTE_STATE_EVENT, onRemote)
    }
  }, [])
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem('scalably-lab-inspector-open') !== '0'
    } catch {
      return true
    }
  })
  const [layersOpen, setLayersOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LAYERS_OPEN_KEY) !== '0'
    } catch {
      return true
    }
  })
  const [connectors, setConnectors] = useState(() => loadFlowConnectors())

  const demoActions = useMemo<DemoTourActions>(
    () => ({
      setViewMode: (mode) => handleViewModeChange(mode),
      selectPreset,
      setInspectMode: (on) => {
        setInspectMode(on)
        if (on) {
          setCommentMode(false)
          setCommentsPanelOpen(false)
        }
      },
      setInspectorOpen: (on) => {
        setInspectorOpen(on)
        if (on) {
          try {
            localStorage.setItem('scalably-lab-inspector-open', '1')
          } catch {
            /* ignore */
          }
          setCommentsPanelOpen(false)
        }
      },
      setZoom: (z) => handleZoomChange(z),
      selectFrame: (id) => onSelectFrame(id),
      openBrief: () => {
        if (!isBriefOpen) toggleBriefOpen()
      },
      closeBrief: () => {
        if (isBriefOpen) toggleBriefOpen()
      },
      enterFocus: (id) => {
        if (id) onSelectFrame(id)
        handleViewModeChange('focus')
        // Clear stale Focus pan so Fit can center cleanly
        try {
          localStorage.removeItem('scalably-lab-focus-pan')
        } catch {
          /* ignore */
        }
        window.setTimeout(() => {
          window.dispatchEvent(new Event('scalably-lab-focus-fit'))
        }, 120)
        window.setTimeout(() => {
          window.dispatchEvent(new Event('scalably-lab-focus-fit'))
        }, 400)
      },
      fitFocus: () => {
        window.dispatchEvent(new Event('scalably-lab-focus-fit'))
      },
      openReferencePage: (pageId) => {
        labBridge?.openReferencePage?.(pageId as import('../types/pages').PageId)
      },
      forkPageToLab: (pageId, opts) =>
        labBridge?.forkPageToLab?.(pageId as import('../types/pages').PageId, opts) ?? null
    }),
    // selectPreset / handleZoomChange / handleViewModeChange are stable enough per render
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isBriefOpen, toggleBriefOpen, onSelectFrame, selectPreset, handleZoomChange, labBridge]
  )

  // Product frames → navigateLabFlow() chuyển màn thật (Cart→Payment→Success)
  useEffect(() => {
    const onFlowNav = (e: Event) => {
      const detail = (e as CustomEvent<LabFlowNavDetail>).detail
      if (!detail?.frameId) return
      onSelectFrame(detail.frameId as LabFrameId)
      setInspectMode(false)
      if (detail.focus === false) return
      handleViewModeChange('focus')
      try {
        localStorage.removeItem('scalably-lab-focus-pan')
      } catch {
        /* ignore */
      }
      window.setTimeout(() => window.dispatchEvent(new Event('scalably-lab-focus-fit')), 120)
      window.setTimeout(() => window.dispatchEvent(new Event('scalably-lab-focus-fit')), 400)
    }
    window.addEventListener(LAB_FLOW_NAV, onFlowNav)
    return () => window.removeEventListener(LAB_FLOW_NAV, onFlowNav)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onSelectFrame])

  const demoPreferredFrame = useMemo(() => {
    // Prefer polished Checkout / Crowdfunding / celebration popup for demos
    const prefer = [
      'flow-checkout-cart',
      'community-crowdfunding-v2',
      'rewards-hub',
      'flow-checkout-payment',
      'claim-pass-celebration',
      'welcome'
    ]
    for (const id of prefer) {
      if (labFrames.some((f) => f.id === id)) return id as LabFrameId
    }
    return (labFrames[0]?.id || frame.id) as LabFrameId
  }, [labFrames, frame.id])

  useEffect(() => {
    const sync = () => setConnectors(loadFlowConnectors())
    window.addEventListener(LAB_CONNECTORS_CHANGED, sync)
    return () => window.removeEventListener(LAB_CONNECTORS_CHANGED, sync)
  }, [])

  useEffect(() => {
    if (!isActive) return
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedElements([])
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [isActive])

  const toggleInspector = () => {
    setInspectorOpen((cur) => {
      const next = !cur
      if (next) {
        setCommentsPanelOpen(false)
      }
      try {
        localStorage.setItem('scalably-lab-inspector-open', next ? '1' : '0')
      } catch {
        /* ignore */
      }
      return next
    })
  }

  const toggleLayers = () => {
    setLayersOpen((cur) => {
      const next = !cur
      try {
        localStorage.setItem(LAYERS_OPEN_KEY, next ? '1' : '0')
      } catch {
        /* ignore */
      }
      return next
    })
  }

  const handleOpenLayers = useCallback(() => {
    setLayersOpen(true)
    try {
      localStorage.setItem(LAYERS_OPEN_KEY, '1')
    } catch {
      /* ignore */
    }
  }, [])

  const handleCloseLayers = useCallback(() => {
    setLayersOpen(false)
    try {
      localStorage.setItem(LAYERS_OPEN_KEY, '0')
    } catch {
      /* ignore */
    }
  }, [])

  const handleClearSelectedElement = useCallback(() => {
    setSelectedElements([])
  }, [])

  const handleCloseInspector = useCallback(() => {
    setInspectorOpen(false)
    try {
      localStorage.setItem('scalably-lab-inspector-open', '0')
    } catch {
      /* ignore */
    }
  }, [])

  const handleToggleFocusMode = useCallback(() => {
    setViewMode((v) => {
      const next = v === 'board' ? 'focus' : 'board'
      if (next === 'focus') {
        try {
          localStorage.removeItem('scalably-lab-focus-pan')
        } catch {
          /* ignore */
        }
        window.setTimeout(() => window.dispatchEvent(new Event('scalably-lab-focus-fit')), 80)
        window.setTimeout(() => window.dispatchEvent(new Event('scalably-lab-focus-fit')), 320)
      }
      try {
        localStorage.setItem(VIEW_MODE_KEY, next)
      } catch {
        /* ignore */
      }
      return next
    })
  }, [])

  const handleInspectElement = useCallback<ElementSelectHandler>(
    (specs, opts?: ElementSelectOptions) => {
      setSelectedElements((prev) => applyElementSelection(prev, specs, opts))
      const hasSelection =
        specs !== null && (Array.isArray(specs) ? specs.length > 0 : true)
      if (hasSelection && !inspectorOpen) {
        setCommentsPanelOpen(false)
        setInspectorOpen(true)
        try {
          localStorage.setItem('scalably-lab-inspector-open', '1')
        } catch {
          /* ignore */
        }
      }
    },
    [inspectorOpen]
  )

  const handleSelectFrame = (id: LabFrameId) => {
    if (id !== frameId) {
      setSelectedElements([])
    }
    onSelectFrame(id)
    if (!inspectorOpen && !commentsPanelOpen) {
      setInspectorOpen(true)
      try {
        localStorage.setItem('scalably-lab-inspector-open', '1')
      } catch {
        /* ignore */
      }
    }
  }

  const [profile] = useState<LabProfile>(() => loadProfile())
  const [chromeTheme, setChromeTheme] = useState<LabChromeTheme>(() => loadLabTheme())

  useEffect(() => {
    const onTheme = (e: Event) => {
      const next = (e as CustomEvent<LabChromeTheme>).detail
      if (next === 'light' || next === 'dark') setChromeTheme(next)
    }
    window.addEventListener(LAB_CHROME_THEME_EVENT, onTheme)
    return () => window.removeEventListener(LAB_CHROME_THEME_EVENT, onTheme)
  }, [])

  const {
    comments,
    activeId,
    setActiveId,
    addComment,
    removeComment,
    resolveComment,
    clearSelection
  } = useLabComments(frame.id)

  const preset = getLabPreset(presetId)
  const parsedCustom = Number.parseInt(customWidth, 10)
  const useCustom = Number.isFinite(parsedCustom) && parsedCustom >= 280 && parsedCustom <= 1920

  const isComponentFrame = isComponentLabFrame(frame)

  const artboard = useMemo(() => {
    // UI components: stage stays Desktop (~1280). Toolbar device only previews the inner shell.
    const sizeViewport: FrameViewport = isComponentFrame ? 'desktop' : activeViewport
    const saved = getFrameDimensions(frame.id, sizeViewport)
    const desktopFallbackW = 1280
    const desktopFallbackH = 800
    let width = useCustom
      ? parsedCustom
      : saved?.width ?? (isComponentFrame ? desktopFallbackW : preset.width)
    if (isComponentFrame && !useCustom && width < 1024) width = desktopFallbackW
    const minHeight =
      saved?.height ?? (isComponentFrame ? desktopFallbackH : preset.minHeight)
    const radius =
      saved?.radius ??
      (useCustom ? (parsedCustom <= 500 ? 24 : 12) : isComponentFrame ? 12 : preset.radius)
    return {
      width,
      minHeight,
      maxHeight: isComponentFrame
        ? Math.max(minHeight + 40, 820)
        : preset.device
          ? minHeight + 40
          : preset.maxHeight,
      radius,
      label: useCustom
        ? `Custom ${parsedCustom}`
        : isComponentFrame
          ? `Component stage · ${activeViewport}`
          : saved?.width && saved.width !== preset.width
            ? `${preset.shortLabel} · saved`
            : preset.label
    }
  }, [preset, useCustom, parsedCustom, frame.id, activeViewport, isComponentFrame])

  useEffect(() => {
    window.dispatchEvent(new Event('scalably-lab-preview-device'))
  }, [activeViewport])

  const isForkFrame = String(frame.id).startsWith('fork-')

  const boardStyle: React.CSSProperties = {
    width: artboard.width == null ? '100%' : artboard.width,
    maxWidth: artboard.width == null ? 1440 : artboard.width,
    minHeight: isForkFrame ? Math.max(artboard.minHeight, 900) : artboard.minHeight,
    // Full-page forks must scroll inside artboard, not get clipped by maxHeight
    maxHeight: isForkFrame ? undefined : artboard.maxHeight,
    borderRadius: artboard.radius,
    transform: zoom === 100 ? undefined : `scale(${zoom / 100})`,
    transformOrigin: 'top center'
  }

  const openCount = comments.filter((c) => !c.resolved).length

  const setCommentModeOn = (on: boolean) => {
    setCommentMode(on)
    if (!on) {
      clearSelection()
      setCommentsPanelOpen(false)
    } else {
      setInspectMode(false)
      setInspectorOpen(false)
      setCommentsPanelOpen(true)
    }
  }

  const focusWidth =
    artboard.width == null ? '100%' : Math.min(artboard.width, 1440)

  // Publish live state + actions to the shared StudioTopNav header
  useEffect(() => {
    onHeaderSnapshot?.({
      viewMode,
      commentMode,
      openCommentCount: openCount,
      connectorCount: connectors.length,
      frames: labFrames,
      activeFrame: frame
    })
  }, [onHeaderSnapshot, viewMode, commentMode, openCount, connectors.length, labFrames, frame])

  if (headerActionsRef) {
    headerActionsRef.current = {
      setViewMode: (m) => {
        handleViewModeChange(m)
        if (m === 'board') handleZoomChange((z) => (z > 75 ? 50 : z))
      },
      toggleCommentMode: () => {
        setCommentModeOn(!commentMode)
        if (!commentMode) setInspectMode(false)
      },
      openPrototype: () => setPrototypeOpen(true),
      selectWorkspace: (wsId) => {
        const pool = filterFramesByWorkspace(getAllLabFrames(), wsId)
        if (!pool.length) {
          setViewMode('board')
          try {
            localStorage.setItem(VIEW_MODE_KEY, 'board')
          } catch {
            /* ignore */
          }
          return
        }
        const next = pickFrameInWorkspace(pool, frameId)
        if (next && next !== frameId) onSelectFrame(next)
      },
      applyViewportPreset: (vp) => {
        selectPreset(
          vp === 'mobile' ? 'mobile-390' : vp === 'tablet' ? 'tablet-768' : 'desktop-1280'
        )
      },
      getExportTargetElement: () => findLabFrameRootElement(frame.id),
      ensureBoardMode: () => {
        if (viewMode !== 'board') handleViewModeChange('board')
      }
    }
  }

  // Lock browser window scrolling while in Lab (only canvas pans/zooms)
  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow
    const prevHtmlOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    window.scrollTo(0, 0)
    return () => {
      document.body.style.overflow = prevBodyOverflow
      document.documentElement.style.overflow = prevHtmlOverflow
    }
  }, [])

  const selectedBoardLayout = useMemo(() => {
    const all = layoutBoardArtboards(
      labFrames,
      artboard.width ?? 1280,
      artboard.maxHeight ?? artboard.minHeight ?? 820,
      activeViewport
    )
    return all.find((l) => l.id === frame.id)
  }, [labFrames, frame.id, artboard.width, artboard.maxHeight, artboard.minHeight, activeViewport])

  const boardArtboardProp = useMemo(
    () => ({
      width: artboard.width ?? 1280,
      minHeight: artboard.minHeight,
      maxHeight: artboard.maxHeight,
      radius: artboard.radius,
      label: artboard.label
    }),
    [artboard.width, artboard.minHeight, artboard.maxHeight, artboard.radius, artboard.label]
  )

  return (
    <div
      className="design-lab-shell flex-1 min-h-0 overflow-hidden flex flex-col"
      data-theme={chromeTheme}
      data-lang={locale}
    >
      {/* Canvas Sub-Toolbar (header bar is unified in StudioTopNav above) */}
      <div
        className="lab-chrome-header relative z-30 shrink-0 px-4 py-1.5 border-b border-[var(--chrome-border)] bg-[var(--chrome-panel)]"
        style={{ contain: 'layout', transform: 'translateZ(0)' }}
      >
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="lab-chrome-label text-[10px] uppercase tracking-wider shrink-0 font-semibold text-slate-400 dark:text-slate-500">
              {t({ en: 'Size', ja: 'サイズ', vi: 'Cỡ' })}
            </span>
            <div
              data-demo="size-presets"
              className="flex items-center gap-1 overflow-x-auto no-scrollbar min-w-0"
            >
              {LAB_PRESETS.map((p) => {
                const active = !useCustom && presetId === p.id
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectPreset(p.id)}
                    className={`lab-chrome-chip shrink-0 px-2 py-0.5 rounded-md text-[11px] font-medium border transition cursor-pointer ${active
                      ? 'is-active border-[#36499B] bg-[#36499B]/10 text-[#36499B] dark:border-[#8B5CF6] dark:bg-[#8B5CF6]/15 dark:text-[#a78bfa]'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    title={p.label}
                  >
                    {p.id === 'fluid'
                      ? t({ en: 'Fluid', ja: '可変', vi: 'Tự do' })
                      : p.shortLabel}
                  </button>
                )
              })}
            </div>
            <label className="lab-chrome-field shrink-0 flex items-center gap-1 text-[11px] text-slate-500">
              <span>{t({ en: 'W', ja: '幅', vi: 'Rộng' })}</span>
              <input
                type="number"
                min={280}
                max={1920}
                placeholder="px"
                value={customWidth}
                onChange={(e) => handleCustomWidthChange(e.target.value)}
                className="lab-chrome-input w-16 h-6 rounded-md px-1.5 text-[11px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
              />
            </label>
            <label className="lab-chrome-field shrink-0 flex items-center gap-1 text-[11px] text-slate-500 ml-2">
              <span>{t({ en: 'Zoom', ja: 'ズーム', vi: 'Thu phóng' })}</span>
              <select
                value={zoom}
                onChange={(e) => handleZoomChange(Number(e.target.value))}
                className="lab-chrome-input h-6 rounded-md px-1 text-[11px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
              >
                {[5, 10, 15, 25, 50, 75, 90, 100, 125, 150, 200].map((z) => (
                  <option key={z} value={z}>
                    {z}%
                  </option>
                ))}
                {![5, 10, 15, 25, 50, 75, 90, 100, 125, 150, 200].includes(zoom) ? (
                  <option value={zoom}>{zoom}%</option>
                ) : null}
              </select>
            </label>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {/* Layers Sidebar Toggle (Ghost) */}
            <button
              type="button"
              data-demo="layers"
              onClick={toggleLayers}
              className={`flex items-center gap-1.5 h-6 px-2 rounded-md text-[11px] font-medium transition cursor-pointer ${layersOpen
                ? 'bg-[#EEF2FF] text-[#36499B] dark:bg-[#36499B]/20 dark:text-[#93C5FD]'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800'
                }`}
              title={t({
                en: 'Toggle Layers sidebar',
                ja: 'レイヤーパネルを開閉',
                vi: 'Bật/tắt thanh Layers'
              })}
            >
              <PanelLeft className="w-3.5 h-3.5" />
              <span>{t({ en: 'Layers', ja: 'レイヤー', vi: 'Layers' })}</span>
            </button>

            {/* Inspector Sidebar Toggle (Ghost) */}
            <button
              type="button"
              data-demo="inspector"
              onClick={toggleInspector}
              className={`flex items-center gap-1.5 h-6 px-2 rounded-md text-[11px] font-medium transition cursor-pointer ${inspectorOpen
                ? 'bg-[#8B5CF6]/15 text-[#8B5CF6]'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800'
                }`}
              title={t({
                en: 'Toggle Figma Inspector sidebar',
                ja: 'インスペクターパネルを開閉',
                vi: 'Bật/tắt thanh Inspector'
              })}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{t({ en: 'Inspector', ja: 'インスペクター', vi: 'Inspector' })}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 min-w-0 flex overflow-hidden">
        {layersOpen ? (
          <LayersSidebar
            frame={frame}
            selectedElements={selectedElements}
            onSelectElement={handleInspectElement}
            onClose={handleCloseLayers}
            refreshKey={`${viewMode}:${frame.id}`}
          />
        ) : (
          <LayersRail
            onOpen={handleOpenLayers}
            label={t({ en: 'Layers', ja: 'レイヤー', vi: 'Layers' })}
          />
        )}

        <div
          className="flex-1 min-w-0 min-h-0 relative overflow-hidden"
          style={{ contain: 'strict' }}
          data-demo="canvas"
        >
          {viewMode === 'board' ? (
            <BoardCanvas
              selectedFrameId={frame.id}
              onSelectFrame={handleSelectFrame}
              artboard={boardArtboardProp}
              viewport={activeViewport}
              zoom={zoom}
              onZoomChange={handleZoomChange}
              inspectMode={inspectMode}
              commentMode={commentMode}
              profile={profile}
              comments={comments}
              activeId={activeId}
              selectedElements={selectedElements}
              onSelectElement={handleInspectElement}
              onSelectComment={setActiveId}
              onAddComment={addComment}
              onDeleteComment={removeComment}
            />
          ) : (
            <FocusCanvas
              frame={frame}
              artboard={boardArtboardProp}
              zoom={zoom}
              onZoomChange={handleZoomChange}
              previewDevice={activeViewport}
              onPresetChange={(w) => {
                if (w === 390) selectPreset('mobile-390')
                else if (w === 768) selectPreset('tablet-768')
                else selectPreset('desktop-1280')
              }}
              inspectMode={inspectMode}
              commentMode={commentMode}
              profile={profile}
              comments={comments}
              activeId={activeId}
              selectedElements={selectedElements}
              onSelectElement={handleInspectElement}
              onSelectComment={setActiveId}
              onAddComment={addComment}
              onDeleteComment={removeComment}
            />
          )}
        </div>

        {/* Either Inspector or Comments panel is visible — NEVER both! */}
        {commentMode && commentsPanelOpen ? (
          <CommentsPanel
            comments={comments}
            activeId={activeId}
            onSelect={setActiveId}
            onDelete={removeComment}
            onResolve={resolveComment}
            onClose={() => setCommentsPanelOpen(false)}
          />
        ) : inspectorOpen ? (
          <InspectorSidebar
            frame={frame}
            layout={selectedBoardLayout}
            connectors={connectors}
            selectedElements={selectedElements}
            onUpdateSelectedElement={(specs) =>
              handleInspectElement(specs, specs ? { update: true } : undefined)
            }
            onClearSelectedElement={handleClearSelectedElement}
            onClose={handleCloseInspector}
            onFocusMode={handleToggleFocusMode}
            viewport={activeViewport}
          />
        ) : null}

        {commentMode && !commentsPanelOpen ? (
          <button
            type="button"
            className="lab-chrome-panel shrink-0 w-10 flex flex-col items-center justify-center gap-1.5 self-stretch text-[10px] font-semibold hover:opacity-90 cursor-pointer"
            style={{ color: 'var(--chrome-text)', borderLeft: '1px solid var(--chrome-border-soft)' }}
            title="Open Comments sidebar"
            onClick={() => {
              setInspectorOpen(false)
              setCommentsPanelOpen(true)
            }}
          >
            <MessageSquare className="w-3.5 h-3.5" style={{ color: '#8B5CF6' }} />
            <span
              className="writing-mode-vertical"
              style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
            >
              Comments
            </span>
            {openCount > 0 ? (
              <span
                className="min-w-[16px] h-4 px-1 rounded-full text-[10px] font-semibold flex items-center justify-center text-white"
                style={{ background: '#8B5CF6' }}
              >
                {openCount}
              </span>
            ) : null}
          </button>
        ) : null}
      </div>

      <ProductDemoTour
        open={demoOpen}
        onClose={() => setDemoOpen(false)}
        actions={demoActions}
        preferredFrameId={demoPreferredFrame}
      />

      <PrototypePlayer
        open={prototypeOpen}
        initialFrameId={frame.id}
        frames={labFrames}
        onClose={() => setPrototypeOpen(false)}
      />
    </div>
  )
}

export default function DesignLab(props: Props) {
  return (
    <LabLocaleProvider>
      <DesignLabInner {...props} />
    </LabLocaleProvider>
  )
}
