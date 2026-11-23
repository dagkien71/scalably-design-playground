import React, { useEffect, useMemo, useState, useRef, useCallback } from 'react'
import { Crosshair, Focus, Frame, Globe, Layers, LayoutGrid, MessageSquare, Moon, SlidersHorizontal, Sparkles, Sun } from 'lucide-react'
import { BoardCanvas } from './BoardCanvas'
import { layoutBoardArtboards } from './boardLayout'
import { CommentOverlay } from './CommentLayer'
import { CommentsPanel } from './CommentsPanel'
import { InspectOverlay } from './ElementInspector'
import { InspectorSidebar } from './InspectorSidebar'
import { LabUserMenu } from './LabUserMenu'
import { loadFlowConnectors, LAB_CONNECTORS_CHANGED } from './connectors'
import { ProfileSettings } from './ProfileSettings'
import { getLabPreset, LAB_PRESETS, type LabPresetId } from './presets'
import { loadLabTheme, saveLabTheme, type LabChromeTheme } from './labTheme'
import { loadProfile, saveProfile, type LabProfile } from './profile'
import { useLabComments } from './useLabComments'
import { LabPortalProvider } from './labPortal'
import { useLabFrames } from './useLabFrames'
import { getFrameDimensions, setFrameDimensions } from './frameMeta'
import { loadGeneratingSessions } from './generating'
import { LAB_FRAMES } from './registry'
import { LabLocaleProvider, useLabLocale } from './labLocale'
import { useBrief } from '../brief'
import FocusCanvas from './FocusCanvas'
import { ScreenSearchPicker } from './ScreenSearchPicker'
import { FigmaExportMenu } from './FigmaExportMenu'
import { findLabFrameRootElement } from './exportToFigma'
import type { LabFrameId } from './types'
import type { ElementComputedSpecs } from './elementSpecs'
import './tokens.css'

type LabViewMode = 'board' | 'focus'

const PRESET_KEY = 'scalably-lab-selected-preset'
const CUSTOM_WIDTH_KEY = 'scalably-lab-custom-width'
const ZOOM_KEY = 'scalably-lab-zoom'
const VIEW_MODE_KEY = 'scalably-lab-view-mode'

interface Props {
  frameId: LabFrameId
  onSelectFrame: (id: LabFrameId) => void
  viewport?: 'desktop' | 'mobile'
  studioMode?: 'reference' | 'lab' | 'ui'
  onStudioModeChange?: (mode: 'reference' | 'lab' | 'ui') => void
}

function DesignLabInner({
  frameId,
  onSelectFrame,
  viewport = 'desktop',
  studioMode = 'lab',
  onStudioModeChange
}: Props) {
  const { brief, open: isBriefOpen, toggleOpen: toggleBriefOpen } = useBrief()
  const { locale, setLocale } = useLabLocale()
  const { frames: labFrames, frame } = useLabFrames(frameId)
  const FrameComponent = frame.Component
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
      // 1. If the current frame has explicit dimensions saved, check for matching preset
      const frameDim = getFrameDimensions(frameId)
      if (frameDim?.width) {
        const match = LAB_PRESETS.find((p) => p.width === frameDim.width)
        if (match) return match.id
      }
      // 2. Check globally saved preset preference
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
      // 1. If current frame has custom non-preset width, use that
      const frameDim = getFrameDimensions(frameId)
      if (frameDim?.width) {
        const match = LAB_PRESETS.find((p) => p.width === frameDim.width)
        if (!match) return String(frameDim.width)
      }
      // 2. Check globally saved custom width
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

  const selectPreset = (id: LabPresetId) => {
    setPresetId(id)
    setCustomWidth('')
    try {
      localStorage.setItem(PRESET_KEY, id)
      localStorage.removeItem(CUSTOM_WIDTH_KEY)
    } catch {
      /* ignore */
    }
    const p = getLabPreset(id)
    if (frame.id && p.width) {
      setFrameDimensions(frame.id, { width: p.width, ...(p.minHeight ? { height: p.minHeight } : {}) })
    }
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
      setFrameDimensions(frame.id, { width: num })
    }
  }

  const zoomSaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleZoomChange = useCallback((z: number | ((prev: number) => number)) => {
    setZoom((prev) => {
      const next = typeof z === 'function' ? z(prev) : z
      if (zoomSaveTimeoutRef.current) clearTimeout(zoomSaveTimeoutRef.current)
      zoomSaveTimeoutRef.current = setTimeout(() => {
        try {
          localStorage.setItem(ZOOM_KEY, String(next))
        } catch {
          /* ignore */
        }
      }, 150)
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
  }

  // Keep preset / custom width in sync when switching between frames
  useEffect(() => {
    if (!frame.id) return
    const frameDim = getFrameDimensions(frame.id)
    if (frameDim?.width) {
      const match = LAB_PRESETS.find((p) => p.width === frameDim.width)
      if (match) {
        setPresetId(match.id)
        setCustomWidth('')
        try {
          localStorage.setItem(PRESET_KEY, match.id)
          localStorage.removeItem(CUSTOM_WIDTH_KEY)
        } catch {
          /* ignore */
        }
      } else {
        setPresetId('fluid')
        setCustomWidth(String(frameDim.width))
        try {
          localStorage.setItem(PRESET_KEY, 'fluid')
          localStorage.setItem(CUSTOM_WIDTH_KEY, String(frameDim.width))
        } catch {
          /* ignore */
        }
      }
    }
  }, [frame.id])

  // Forks stay on Board; bump preset to desktop width so full-page clones fit
  useEffect(() => {
    if (!String(frameId).startsWith('fork-')) return
    setPresetId((p) => (p === 'fluid' || String(p).startsWith('mobile') ? 'desktop-1280' : p))
  }, [frameId])

  // Only redirect when the current frame is truly gone (hidden/deleted).
  // Skip while the list is empty (HMR / brief reload) so we don't yank to frame[0].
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

    const timer = setTimeout(() => {
      const currentSessions = loadGeneratingSessions()
      const currentGen = currentSessions.find((s) => s.id === frameId)
      if (currentGen?.revealFrameId) {
        onSelectFrame(currentGen.revealFrameId)
        return
      }
      if (!labFrames.some((f) => f.id === frameId) && !LAB_FRAMES.some((f) => f.id === frameId)) {
        onSelectFrame(labFrames[0].id)
      }
    }, 450)
    return () => clearTimeout(timer)
  }, [labFrames, frameId, onSelectFrame])
  const [inspectMode, setInspectMode] = useState(false)
  const [inspectedElement, setInspectedElement] = useState<ElementComputedSpecs | null>(null)
  const [commentMode, setCommentMode] = useState(false)
  const [commentsPanelOpen, setCommentsPanelOpen] = useState(false)
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem('scalably-lab-inspector-open') !== '0'
    } catch {
      return true
    }
  })
  const [connectors, setConnectors] = useState(() => loadFlowConnectors())

  useEffect(() => {
    const sync = () => setConnectors(loadFlowConnectors())
    window.addEventListener(LAB_CONNECTORS_CHANGED, sync)
    return () => window.removeEventListener(LAB_CONNECTORS_CHANGED, sync)
  }, [])

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInspectedElement(null)
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [])

  const toggleInspector = () => {
    setInspectorOpen((cur) => {
      const next = !cur
      try {
        localStorage.setItem('scalably-lab-inspector-open', next ? '1' : '0')
      } catch {
        /* ignore */
      }
      return next
    })
  }

  const handleClearSelectedElement = useCallback(() => {
    setInspectedElement(null)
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
    setViewMode((v) => (v === 'board' ? 'focus' : 'board'))
  }, [])

  const handleInspectElement = (specs: ElementComputedSpecs | null) => {
    setInspectedElement(specs)
    if (specs && !inspectorOpen) {
      setInspectorOpen(true)
      try {
        localStorage.setItem('scalably-lab-inspector-open', '1')
      } catch {
        /* ignore */
      }
    }
  }

  const handleSelectFrame = (id: LabFrameId) => {
    if (id !== frameId) {
      setInspectedElement(null)
    }
    onSelectFrame(id)
    if (!inspectorOpen) {
      setInspectorOpen(true)
      try {
        localStorage.setItem('scalably-lab-inspector-open', '1')
      } catch {
        /* ignore */
      }
    }
  }

  const [copiedHint, setCopiedHint] = useState<string | null>(null)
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

  const artboard = useMemo(() => {
    const width = useCustom ? parsedCustom : preset.width
    return {
      width,
      minHeight: preset.minHeight,
      maxHeight: preset.device ? preset.minHeight + 40 : preset.maxHeight,
      radius: useCustom ? (parsedCustom <= 500 ? 24 : 12) : preset.radius,
      label: useCustom ? `Custom ${parsedCustom}` : preset.label
    }
  }, [preset, useCustom, parsedCustom])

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
      artboard.maxHeight ?? 820
    )
    return all.find((l) => l.id === frame.id)
  }, [labFrames, frame.id, artboard.width, artboard.maxHeight])

  return (
    <div
      className="design-lab-shell h-screen max-h-screen overflow-hidden flex flex-col"
      data-theme={chromeTheme}
      data-lang={locale}
    >
      <header className="lab-chrome-header relative z-40 shrink-0 flex flex-col gap-1.5 px-4 py-2 border-b border-[var(--chrome-border)] bg-[var(--chrome-panel)]/95 backdrop-blur-md">
        {/* Row 1: Brand, Mode, ScreenSearchPicker, Tools */}
        <div className="flex items-center justify-between gap-3 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="lab-chrome-brand flex items-center gap-1.5 shrink-0">
              <Frame className="w-3.5 h-3.5 text-[#36499B]" />
              <span className="text-[11px] font-bold tracking-wider uppercase text-[#232323] dark:text-white">Studio</span>
            </div>

            {/* 3 Main Mode Tabs: Web UI | Design | Component */}
            {onStudioModeChange && (
              <div
                className="shrink-0 h-[34px] flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 text-xs shadow-2xs"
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
              </div>
            )}

            <span className="text-slate-300 dark:text-slate-700 text-xs shrink-0">|</span>

            {/* View Mode Toggle: Board vs Focus */}
            <div
              className="shrink-0 h-[34px] flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 text-xs shadow-2xs"
              role="tablist"
              aria-label="Lab view mode"
            >
              <button
                type="button"
                role="tab"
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
                aria-selected={viewMode === 'focus'}
                onClick={() => {
                  handleViewModeChange('focus')
                  handleZoomChange((z) => (z < 75 ? 100 : z))
                }}
                className={`flex items-center gap-1.5 h-full px-2.5 rounded-md text-[11px] font-medium transition cursor-pointer select-none ${
                  viewMode === 'focus'
                    ? 'bg-white dark:bg-[#1E2330] shadow-xs text-[#36499B] dark:text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-[#232323] dark:hover:text-white'
                }`}
                title="Single frame with zoom/pan"
              >
                <Focus className="w-3.5 h-3.5" />
                <span>Focus</span>
              </button>
            </div>

            {/* Screen Search Picker */}
            <ScreenSearchPicker
              frames={labFrames}
              currentFrameId={frame.id}
              onSelectFrame={handleSelectFrame}
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Inspect Tool */}
            <button
              type="button"
              onClick={() => {
                setInspectMode((v) => !v)
                setCommentModeOn(false)
              }}
              className={`flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-medium transition cursor-pointer select-none border ${
                inspectMode
                  ? 'bg-[#22BC4D]/10 border-[#22BC4D] text-[#22BC4D] font-semibold shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
              title="Inspect element to prompt AI or inspect properties"
            >
              <Crosshair className={`w-3.5 h-3.5 shrink-0 ${inspectMode ? 'text-[#22bc4d]' : 'text-slate-400'}`} />
              <span>Inspect</span>
              {inspectMode && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#22bc4d] animate-pulse shrink-0" />
              )}
            </button>

            {/* Comment Tool */}
            <button
              type="button"
              onClick={() => {
                setCommentModeOn(!commentMode)
                if (!commentMode) setInspectMode(false)
              }}
              className={`flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-medium transition cursor-pointer select-none border ${
                commentMode
                  ? 'bg-[#8B5CF6]/10 border-[#8B5CF6] text-[#8B5CF6] font-semibold shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
              title="Comment mode"
            >
              <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${commentMode ? 'text-[#8b5cf6]' : 'text-slate-400'}`} />
              <span>Comment</span>
              {openCount > 0 && (
                <span className="min-w-[16px] h-4 px-1 rounded-full text-[10px] font-semibold bg-[#7C3AED] text-white flex items-center justify-center">
                  {openCount}
                </span>
              )}
            </button>

            <span className="text-slate-300 dark:text-slate-700 text-xs shrink-0">|</span>

            {/* Export to Figma Menu */}
            <FigmaExportMenu
              targetName={`${frame.shortLabel}${frame.version ? ` ${frame.version}` : ''}`}
              getTargetElement={() => findLabFrameRootElement(frame.id)}
            />

            {/* Brief Tray Button */}
            <button
              type="button"
              onClick={toggleBriefOpen}
              className={`flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-semibold transition cursor-pointer select-none border shadow-xs ${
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
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar min-w-0">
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
            {/* Inspector Sidebar Toggle */}
            <button
              type="button"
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
        <div className="flex-1 min-w-0 min-h-0 relative">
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
              zoom={zoom}
              onZoomChange={handleZoomChange}
              inspectMode={inspectMode}
              commentMode={commentMode}
              profile={profile}
              comments={comments}
              activeId={activeId}
              selectedElement={inspectedElement}
              onSelectElement={handleInspectElement}
              onSelectComment={setActiveId}
              onAddComment={addComment}
              onDeleteComment={removeComment}
              onCopied={(payload) => {
                setCopiedHint(payload)
                window.setTimeout(() => setCopiedHint(null), 1600)
              }}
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
              selectedElement={inspectedElement}
              onSelectElement={handleInspectElement}
              onSelectComment={setActiveId}
              onAddComment={addComment}
              onDeleteComment={removeComment}
              onCopied={(payload) => {
                setCopiedHint(payload)
                window.setTimeout(() => setCopiedHint(null), 1600)
              }}
            />
          )}

          {copiedHint && (
            <div className="pointer-events-none fixed bottom-24 left-1/2 -translate-x-1/2 z-[10001] px-3 py-1.5 rounded-full bg-emerald-500 text-black text-[12px] font-medium shadow-lg max-w-[90vw] truncate">
              Copied {copiedHint}
            </div>
          )}
        </div>

        {inspectorOpen && (
          <InspectorSidebar
            frame={frame}
            layout={selectedBoardLayout}
            connectors={connectors}
            selectedElement={inspectedElement}
            onUpdateSelectedElement={handleInspectElement}
            onClearSelectedElement={handleClearSelectedElement}
            onClose={handleCloseInspector}
            onFocusMode={handleToggleFocusMode}
          />
        )}

        {commentMode && commentsPanelOpen ? (
          <CommentsPanel
            comments={comments}
            activeId={activeId}
            onSelect={setActiveId}
            onDelete={removeComment}
            onResolve={resolveComment}
            onClose={() => setCommentsPanelOpen(false)}
          />
        ) : null}

        {commentMode && !commentsPanelOpen ? (
          <button
            type="button"
            className="lab-chrome-panel shrink-0 w-10 flex flex-col items-center justify-center gap-1.5 self-stretch text-[10px] font-semibold hover:opacity-90"
            style={{ color: 'var(--chrome-text)', borderLeft: '1px solid var(--chrome-border-soft)' }}
            title="Open Comments sidebar"
            onClick={() => setCommentsPanelOpen(true)}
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
