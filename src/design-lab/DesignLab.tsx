import React, { useEffect, useMemo, useState, useRef, useCallback } from 'react'
import { Crosshair, Database, Focus, Frame, Globe, Layers, LayoutGrid, MessageSquare, Moon, PanelLeft, Play, SlidersHorizontal, Sparkles, Sun } from 'lucide-react'
import { BoardCanvas } from './BoardCanvas'
import { isComponentLabFrame, layoutBoardArtboards } from './boardLayout'
import { CommentOverlay } from './CommentLayer'
import { CommentsPanel } from './CommentsPanel'
import { InspectOverlay } from './ElementInspector'
import { InspectorSidebar } from './InspectorSidebar'
import { LayersRail, LayersSidebar, LAYERS_OPEN_KEY } from './LayersSidebar'
import { LabUserMenu } from './LabUserMenu'
import { loadFlowConnectors, LAB_CONNECTORS_CHANGED } from './connectors'
import { ProfileSettings } from './ProfileSettings'
import { getLabPreset, LAB_PRESETS, type LabPresetId } from './presets'
import { loadLabTheme, saveLabTheme, type LabChromeTheme } from './labTheme'
import { loadProfile, saveProfile, type LabProfile } from './profile'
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
import { useScreenDataMode } from './ScreenDataModeContext'
import { useBrief } from '../brief'
import FocusCanvas from './FocusCanvas'
import { ScreenSearchPicker } from './ScreenSearchPicker'
import { FigmaExportMenu } from './FigmaExportMenu'
import { ProductDemoTour, type DemoTourActions } from './ProductDemoTour'
import { useLabBridge } from './LabBridgeContext'
import { WorkspaceSwitcher } from './WorkspaceSwitcher'
import { LAB_FLOW_NAV, type LabFlowNavDetail } from './labFlowNav'
import { filterFramesByWorkspace, pickFrameInWorkspace } from './workspaces'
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
  viewport?: 'desktop' | 'mobile'
  studioMode?: 'reference' | 'lab' | 'ui' | 'api'
  onStudioModeChange?: (mode: 'reference' | 'lab' | 'ui' | 'api') => void
}

function FocusDataModeToggle({ frameId }: { frameId: string }) {
  const { isRealData, toggleFrameRealData, setRealDataFrame } = useScreenDataMode(frameId)
  useEffect(() => {
    return () => setRealDataFrame(null)
  }, [setRealDataFrame])

  return (
    <div
      className="shrink-0 h-8 flex items-center gap-0.5 p-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 text-[11px]"
      title="Chỉ gọi Real API khi đang ở chế độ Focus"
    >
      <button
        type="button"
        onClick={() => isRealData && toggleFrameRealData(frameId)}
        className={`h-full px-2 rounded font-medium cursor-pointer transition ${
          !isRealData
            ? 'bg-white dark:bg-[#1E2330] text-[#36499B] dark:text-white shadow-xs font-semibold'
            : 'text-slate-500 hover:text-[#232323]'
        }`}
      >
        Mock
      </button>
      <button
        type="button"
        onClick={() => !isRealData && toggleFrameRealData(frameId)}
        className={`h-full px-2 rounded font-medium inline-flex items-center gap-1.5 cursor-pointer transition ${
          isRealData
            ? 'bg-[#ECFDF5] text-[#059669] shadow-xs font-semibold'
            : 'text-slate-500 hover:text-[#232323]'
        }`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${isRealData ? 'bg-[#10B981]' : 'bg-slate-400'}`} />
        Real Data
      </button>
    </div>
  )
}

function DesignLabInner({
  frameId,
  onSelectFrame,
  viewport = 'desktop',
  studioMode = 'lab',
  onStudioModeChange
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
    return viewport === 'mobile' ? 'mobile-390' : 'desktop-1280'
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
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedElements([])
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [])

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

  const [profile, setProfile] = useState<LabProfile>(() => loadProfile())
  const [profileOpen, setProfileOpen] = useState(false)
  const [chromeTheme, setChromeTheme] = useState<LabChromeTheme>(() => loadLabTheme())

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

  const toggleChromeTheme = () => {
    const next: LabChromeTheme = chromeTheme === 'light' ? 'dark' : 'light'
    setChromeTheme(next)
    saveLabTheme(next)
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

  return (
    <div
      className="design-lab-shell h-screen max-h-screen overflow-hidden flex flex-col"
      data-theme={chromeTheme}
      data-lang={locale}
    >
      <header className="lab-chrome-header relative z-40 shrink-0 flex flex-col gap-1.5 px-4 py-2 border-b border-[var(--chrome-border)] bg-[var(--chrome-panel)]/95 backdrop-blur-md">
        {/* Row 1: Brand, Mode, ScreenSearchPicker, Tools — unified control height h-8 */}
        <div className="flex items-center justify-between gap-3 min-w-0 h-8">
          <div className="flex items-center gap-2 min-w-0 flex-1 h-8">
            <div className="lab-chrome-brand flex items-center gap-1.5 shrink-0 h-8 px-1.5 rounded-md">
              <Frame className="w-3.5 h-3.5 text-[#36499B]" />
              <span className="text-[11px] font-semibold tracking-wider uppercase text-[#232323] dark:text-white leading-none">
                Studio
              </span>
            </div>

            <WorkspaceSwitcher
              onChange={(wsId) => {
                const pool = filterFramesByWorkspace(getAllLabFrames(), wsId)
                const next = pickFrameInWorkspace(pool, frameId)
                if (next && next !== frameId) onSelectFrame(next)
              }}
            />

            {/* 3 Main Mode Tabs: Web UI | Design | Component */}
            {onStudioModeChange && (
              <div
                className="shrink-0 h-8 flex items-center p-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 text-xs shadow-2xs"
                role="tablist"
                aria-label="Studio mode"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={studioMode === 'reference'}
                  onClick={() => onStudioModeChange('reference')}
                  className={`flex items-center gap-1.5 h-full px-2.5 rounded-md text-[11px] font-medium transition cursor-pointer select-none ${
                    studioMode === 'reference'
                      ? 'bg-white dark:bg-[#1E2330] shadow-xs text-[#36499B] dark:text-white font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#232323] dark:hover:text-white'
                  }`}
                  title="View original Web UI Reference cloned screens"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Web UI</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={studioMode === 'lab'}
                  onClick={() => onStudioModeChange('lab')}
                  className={`flex items-center gap-1.5 h-full px-2.5 rounded-md text-[11px] font-medium transition cursor-pointer select-none ${
                    studioMode === 'lab'
                      ? 'bg-white dark:bg-[#1E2330] shadow-xs text-[#36499B] dark:text-white font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#232323] dark:hover:text-white'
                  }`}
                  title="Design Lab canvas & artboards"
                >
                  <Frame className="w-3.5 h-3.5 text-[#36499B]" />
                  <span>Design</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={studioMode === 'ui'}
                  onClick={() => onStudioModeChange('ui')}
                  className={`flex items-center gap-1.5 h-full px-2.5 rounded-md text-[11px] font-medium transition cursor-pointer select-none ${
                    studioMode === 'ui'
                      ? 'bg-white dark:bg-[#1E2330] shadow-xs text-[#36499B] dark:text-white font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#232323] dark:hover:text-white'
                  }`}
                  title="Scalably UI component catalog showcase"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Component</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={studioMode === 'api'}
                  onClick={() => onStudioModeChange('api')}
                  className={`flex items-center gap-1.5 h-full px-2.5 rounded-md text-[11px] font-medium transition cursor-pointer select-none ${
                    studioMode === 'api'
                      ? 'bg-white dark:bg-[#1E2330] shadow-xs text-[#36499B] dark:text-white font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#232323] dark:hover:text-white'
                  }`}
                  title="Swagger / OpenAPI Explorer & Live API Proxy"
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>API</span>
                </button>
              </div>
            )}

            <span className="text-slate-300 dark:text-slate-700 text-xs shrink-0">|</span>

            {/* View Mode Toggle: Board vs Focus */}
            <div
              className="shrink-0 h-8 flex items-center p-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 text-xs shadow-2xs"
              role="tablist"
              aria-label="Lab view mode"
            >
              <button
                type="button"
                role="tab"
                data-demo="view-board"
                aria-selected={viewMode === 'board'}
                onClick={() => {
                  handleViewModeChange('board')
                  handleZoomChange((z) => (z > 75 ? 50 : z))
                }}
                className={`flex items-center gap-1.5 h-full px-2.5 rounded-md text-[11px] font-medium transition cursor-pointer select-none ${
                  viewMode === 'board'
                    ? 'bg-white dark:bg-[#1E2330] shadow-xs text-[#36499B] dark:text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-[#232323] dark:hover:text-white'
                }`}
                title="All frames on one canvas (Board view)"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Board</span>
              </button>
              <button
                type="button"
                role="tab"
                data-demo="view-focus"
                aria-selected={viewMode === 'focus'}
                onClick={() => handleViewModeChange('focus')}
                className={`flex items-center gap-1.5 h-full px-2.5 rounded-md text-[11px] font-medium transition cursor-pointer select-none ${
                  viewMode === 'focus'
                    ? 'bg-white dark:bg-[#1E2330] shadow-xs text-[#36499B] dark:text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-[#232323] dark:hover:text-white'
                }`}
                title="Single frame · auto Fit"
              >
                <Focus className="w-3.5 h-3.5" />
                <span>Focus</span>
              </button>
            </div>

            {viewMode === 'focus' && (
              <FocusDataModeToggle frameId={frame.id} />
            )}

            {/* Screen Search Picker */}
            <ScreenSearchPicker
              frames={labFrames}
              currentFrameId={frame.id}
              onSelectFrame={handleSelectFrame}
            />
          </div>

          <div className="flex items-center gap-2 shrink-0 h-8">
            {/* Comment Tool */}
            <button
              type="button"
              onClick={() => {
                setCommentModeOn(!commentMode)
                if (!commentMode) setInspectMode(false)
              }}
              className={`flex items-center gap-1.5 h-8 px-2.5 rounded-md text-[11px] font-medium transition cursor-pointer select-none border box-border ${
                commentMode
                  ? 'bg-[#8B5CF6]/10 border-[#8B5CF6] text-[#8B5CF6] font-semibold shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
              title="Comment mode"
            >
              <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${commentMode ? 'text-[#8b5cf6]' : 'text-slate-400'}`} />
              <span>Comment</span>
              {openCount > 0 && (
                <span className="min-w-[16px] h-4 px-1 rounded text-[10px] font-semibold bg-[#7C3AED] text-white flex items-center justify-center">
                  {openCount}
                </span>
              )}
            </button>

            <span className="text-slate-300 dark:text-slate-700 text-xs shrink-0 self-center">|</span>

            {/* Product Demo Tour — New flow (default) */}
            <button
              type="button"
              data-demo="tour-btn"
              onClick={() => setDemoOpen(true)}
              className={`flex items-center gap-1.5 h-8 px-2.5 rounded-md text-[11px] font-semibold transition cursor-pointer select-none border shadow-xs box-border shrink-0 ${
                demoOpen
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-emerald-500/10 hover:bg-emerald-500/15 border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
              }`}
              title="Demo · New flow Check-in (Brief → Run AI)"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Demo</span>
            </button>

            {/* Export to Figma Menu */}
            <div data-demo="export" className="inline-flex h-8 items-center">
              <FigmaExportMenu
                targetName={`${frame.shortLabel}${frame.version ? ` ${frame.version}` : ''}`}
                frameId={frame.id}
                getTargetElement={() => findLabFrameRootElement(frame.id)}
              />
            </div>

            {/* Brief Tray Button */}
            <button
              type="button"
              data-demo="brief"
              onClick={toggleBriefOpen}
              className={`flex items-center gap-1.5 h-8 px-2.5 rounded-md text-[11px] font-semibold transition cursor-pointer select-none border shadow-xs box-border ${
                isBriefOpen
                  ? 'bg-[#36499B] text-white border-[#36499B]'
                  : 'bg-[#36499B]/10 hover:bg-[#36499B]/15 border-[#36499B]/30 text-[#36499B] dark:bg-[#8B5CF6]/15 dark:border-[#8B5CF6]/40 dark:text-[#a78bfa]'
              }`}
              title="Open Design Brief tray"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-300" />
              <span>Brief</span>
              {brief.items.length > 0 && (
                <span
                  className={`min-w-[16px] h-4 px-1 rounded-full text-[10px] font-semibold flex items-center justify-center ${
                    isBriefOpen ? 'bg-white text-[#36499B]' : 'bg-[#36499B] text-white dark:bg-[#8B5CF6]'
                  }`}
                >
                  {brief.items.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Row 2: Size Presets, Custom Width, Zoom, Inspector & Profile */}
        <div className="flex items-center justify-between gap-2 min-w-0 pt-1 border-t border-[var(--chrome-border-soft)]">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="lab-chrome-label text-[10px] uppercase tracking-wider shrink-0 font-semibold text-slate-400 dark:text-slate-500">Size</span>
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
                    className={`lab-chrome-chip shrink-0 px-2 py-0.5 rounded-md text-[11px] font-medium border transition cursor-pointer ${
                      active
                        ? 'is-active border-[#36499B] bg-[#36499B]/10 text-[#36499B] font-semibold dark:border-[#8B5CF6] dark:bg-[#8B5CF6]/15 dark:text-[#a78bfa]'
                        : 'border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                    title={p.label}
                  >
                    {p.shortLabel}
                  </button>
                )
              })}
            </div>
            <label className="lab-chrome-field shrink-0 flex items-center gap-1 text-[11px] text-slate-500">
              <span>W</span>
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
              <span>Zoom</span>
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

          <div className="flex items-center gap-2 shrink-0">
            {/* Layers Sidebar Toggle (Figma-like structure tree) */}
            <button
              type="button"
              data-demo="layers"
              onClick={toggleLayers}
              className={`flex items-center gap-1.5 h-6 px-2.5 rounded-md text-[11px] font-semibold transition cursor-pointer border ${
                layersOpen
                  ? 'border-[#36499B]/45 bg-[#36499B]/10 text-[#36499B]'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
              title={t({ en: 'Toggle Layers sidebar', ja: 'レイヤーパネルを開閉' })}
            >
              <PanelLeft className="w-3.5 h-3.5" />
              <span>{t({ en: 'Layers', ja: 'レイヤー' })}</span>
            </button>

            {/* Inspector Sidebar Toggle */}
            <button
              type="button"
              data-demo="inspector"
              onClick={toggleInspector}
              className={`flex items-center gap-1.5 h-6 px-2.5 rounded-md text-[11px] font-semibold transition cursor-pointer border ${
                inspectorOpen
                  ? 'border-[#8B5CF6]/50 bg-[#8B5CF6]/15 text-[#8B5CF6]'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
              title="Toggle Figma Inspector sidebar"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Inspector</span>
            </button>

            {/* Global Lab Multilingual Switcher (JA & EN), Theme & User Profile */}
            <LabUserMenu
              profile={profile}
              locale={locale}
              setLocale={setLocale}
              chromeTheme={chromeTheme}
              toggleChromeTheme={toggleChromeTheme}
              onOpenProfile={() => setProfileOpen(true)}
            />
          </div>
        </div>
      </header>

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
            label={t({ en: 'Layers', ja: 'レイヤー' })}
          />
        )}

        <div className="flex-1 min-w-0 min-h-0 relative" data-demo="canvas">
          {viewMode === 'board' ? (
            <BoardCanvas
              selectedFrameId={frame.id}
              onSelectFrame={handleSelectFrame}
              artboard={{
                width: artboard.width ?? 1280,
                minHeight: artboard.minHeight,
                maxHeight: artboard.maxHeight,
                radius: artboard.radius,
                label: artboard.label
              }}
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
              artboard={{
                width: artboard.width ?? 1280,
                minHeight: artboard.minHeight,
                maxHeight: artboard.maxHeight,
                radius: artboard.radius,
                label: artboard.label
              }}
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

      <ProfileSettings
        open={profileOpen}
        profile={profile}
        onClose={() => setProfileOpen(false)}
        onSave={(next) => {
          saveProfile(next)
          setProfile(next)
        }}
      />

      <ProductDemoTour
        open={demoOpen}
        onClose={() => setDemoOpen(false)}
        actions={demoActions}
        preferredFrameId={demoPreferredFrame}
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
