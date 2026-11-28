import React, {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useCallback,
  type PointerEvent as ReactPointerEvent
} from 'react'
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  Smartphone,
  Tablet,
  Monitor,
  Hand,
  MousePointer,
  Play,
  Sparkles
} from 'lucide-react'
import type { LabFrame } from './types'
import { LabPortalProvider } from './labPortal'
import { InspectOverlay } from './ElementInspector'
import { CommentOverlay } from './CommentLayer'
import { prepareForkRedesignFromId } from './prepareRedesignWithAi'
import { useLabLocale } from './labLocale'
import { useScreenDataMode } from './ScreenDataModeContext'
import { showPlaygroundToast } from '../utils/toast'
import type { ElementComputedSpecs } from './elementSpecs'
import type { ElementSelectHandler } from './elementSelection'
import type { LabComment, CommentAnchor, CommentAuthor } from './comments'
import type { LabProfile } from './profile'

export interface ArtboardMetrics {
  width: number
  minHeight: number
  maxHeight?: number
  radius: number
  label: string
}

interface Props {
  frame: LabFrame
  artboard: ArtboardMetrics
  zoom: number
  onZoomChange: (zoom: number) => void
  onPresetChange?: (width: number, label: string) => void
  /** Studio device toolbar — components keep Desktop stage; this previews the shell only. */
  previewDevice?: 'mobile' | 'tablet' | 'desktop'
  inspectMode: boolean
  commentMode: boolean
  profile: LabProfile
  comments: LabComment[]
  activeId: string | null
  selectedElements?: ElementComputedSpecs[]
  /** @deprecated Prefer selectedElements */
  selectedElement?: ElementComputedSpecs | null
  onSelectElement?: ElementSelectHandler
  onSelectComment: (id: string | null) => void
  onAddComment: (text: string, anchor: CommentAnchor, author: CommentAuthor) => void
  onDeleteComment: (id: string) => void
}

const FOCUS_PAN_KEY = 'scalably-lab-focus-pan'

function loadSavedFocusPan(): { pan: { x: number; y: number }; hasSaved: boolean } {
  try {
    const raw = localStorage.getItem(FOCUS_PAN_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (
        typeof parsed?.x === 'number' &&
        typeof parsed?.y === 'number' &&
        Number.isFinite(parsed.x) &&
        Number.isFinite(parsed.y)
      ) {
        return { pan: { x: parsed.x, y: parsed.y }, hasSaved: true }
      }
    }
  } catch {
    /* ignore */
  }
  return { pan: { x: 0, y: 40 }, hasSaved: false }
}

function saveFocusPan(p: { x: number; y: number }) {
  try {
    localStorage.setItem(FOCUS_PAN_KEY, JSON.stringify(p))
  } catch {
    /* ignore */
  }
}

export default function FocusCanvas({
  frame,
  artboard,
  zoom,
  onZoomChange,
  onPresetChange,
  previewDevice = 'desktop',
  inspectMode,
  commentMode,
  profile,
  comments,
  activeId,
  selectedElements,
  selectedElement,
  onSelectElement,
  onSelectComment,
  onAddComment,
  onDeleteComment
}: Props) {
  const { t } = useLabLocale()
  const containerRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const [portalEl, setPortalEl] = useState<HTMLElement | null>(null)
  const FrameComponent = frame.Component
  const isFork = String(frame.id).startsWith('fork-')
  const redesignLabel = t({ en: 'Redesign with AI', ja: 'AIで再デザイン' })
  const redesignTitle = t({
    en: 'Fill Brief as redesign-page from this fork · open tray for Run AI',
    ja: 'このフォークを Base にして redesign-page Brief を準備し、トレイを開きます'
  })

  const [initialPanState] = useState(() => loadSavedFocusPan())
  const [pan, setPan] = useState(() => initialPanState.pan)
  const panRef = useRef(pan)
  const [localZoom, setLocalZoom] = useState(zoom)
  const zoomRef = useRef(zoom)
  const zoomLabelRef = useRef<HTMLButtonElement>(null)
  /** True while pan/zoom is DOM-driven — avoid React re-renders of the frame. */
  const cameraGestureRef = useRef(false)
  if (!cameraGestureRef.current) {
    panRef.current = pan
    zoomRef.current = localZoom
  }

  useEffect(() => {
    if (cameraGestureRef.current) return
    setLocalZoom(zoom)
    zoomRef.current = zoom
  }, [zoom])

  const zoomSyncTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const panSaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const rafPanRef = useRef(0)

  const applyCameraDom = useCallback(() => {
    const world = worldRef.current
    const vp = containerRef.current
    const { x, y } = panRef.current
    const z = zoomRef.current
    const scale = z / 100
    if (world) {
      world.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`
      world.style.setProperty('--lab-board-zoom', String(z))
    }
    if (vp) {
      vp.style.backgroundPosition = `${x}px ${y}px`
      const dot = Math.max(16, 24 * scale)
      vp.style.backgroundSize = `${dot}px ${dot}px`
    }
    if (zoomLabelRef.current) {
      zoomLabelRef.current.textContent = `${Math.round(z)}%`
    }
  }, [])

  /** End of zoom gesture only — avoid FrameComponent re-render on every wheel tick. */
  const flushZoomToParent = useCallback(() => {
    const rounded = Math.round(zoomRef.current)
    if (Math.abs(zoomRef.current - rounded) >= 0.01) {
      zoomRef.current = rounded
    }
    // Commit live pan into React before clearing gesture flag — otherwise
    // setLocalZoom re-render clobbers panRef with stale `pan` (zoom-out snap).
    const nextPan = { x: panRef.current.x, y: panRef.current.y }
    panRef.current = nextPan
    applyCameraDom()
    setPan(nextPan)
    saveFocusPan(nextPan)
    setLocalZoom((prev) => (Math.abs(prev - rounded) < 0.01 ? prev : rounded))
    onZoomChange(rounded)
    cameraGestureRef.current = false
  }, [onZoomChange, applyCameraDom])

  useLayoutEffect(() => {
    if (cameraGestureRef.current) return
    applyCameraDom()
  }, [pan, localZoom, applyCameraDom])

  useEffect(() => {
    return () => {
      if (zoomSyncTimeoutRef.current) clearTimeout(zoomSyncTimeoutRef.current)
      if (panSaveTimeoutRef.current) clearTimeout(panSaveTimeoutRef.current)
      if (rafPanRef.current) cancelAnimationFrame(rafPanRef.current)
    }
  }, [])

  const [panning, setPanning] = useState(false)
  const [spaceHeld, setSpaceHeld] = useState(false)
  const [panToolActive, setPanToolActive] = useState(() => {
    try {
      return localStorage.getItem('scalably-lab-shared-tool') === 'pan'
    } catch {
      return false
    }
  })
  const [interactMode, setInteractMode] = useState(() => {
    try {
      return localStorage.getItem('scalably-lab-shared-tool') === 'interact'
    } catch {
      return false
    }
  })
  useEffect(() => {
    try {
      const next = panToolActive ? 'pan' : interactMode ? 'interact' : 'select'
      localStorage.setItem('scalably-lab-shared-tool', next)
    } catch {
      /* ignore */
    }
  }, [panToolActive, interactMode])

  const dragRef = useRef<{
    active: boolean
    startX: number
    startY: number
    originX: number
    originY: number
  }>({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 })

  const artboardWidth = artboard.width ?? 1280
  const artboardMinHeight = artboard.minHeight ?? 820
  /** Measured content height — Focus artboard grows with UI (no fixed maxHeight clip). */
  const [contentHeight, setContentHeight] = useState(artboardMinHeight)
  const contentHeightRef = useRef(artboardMinHeight)
  contentHeightRef.current = contentHeight

  // Clamp zoom safely between 20% and 250% (keep fractional during gesture; round only when flushing)
  const clampZoom = (z: number) => Math.max(20, Math.min(250, z))

  // Zoom centered at a point
  const zoomAt = useCallback(
    (clientX: number, clientY: number, targetZoom: number) => {
      const container = containerRef.current
      if (!container) return
      const clamped = clampZoom(targetZoom)
      if (Math.abs(clamped - zoomRef.current) < 0.01) return

      const rect = container.getBoundingClientRect()
      const cursorX = clientX - rect.left
      const cursorY = clientY - rect.top

      const oldScale = zoomRef.current / 100
      const newScale = clamped / 100

      const nextPan = {
        x: cursorX - ((cursorX - panRef.current.x) / oldScale) * newScale,
        y: cursorY - ((cursorY - panRef.current.y) / oldScale) * newScale
      }

      panRef.current = nextPan
      zoomRef.current = clamped
      cameraGestureRef.current = true
      applyCameraDom()

      if (panSaveTimeoutRef.current) clearTimeout(panSaveTimeoutRef.current)
      panSaveTimeoutRef.current = setTimeout(() => {
        saveFocusPan(panRef.current)
      }, 150)

      if (zoomSyncTimeoutRef.current) clearTimeout(zoomSyncTimeoutRef.current)
      zoomSyncTimeoutRef.current = setTimeout(() => {
        flushZoomToParent()
      }, 220)
    },
    [applyCameraDom, flushZoomToParent]
  )

  // Measure frame content so the Focus artboard height always fits the UI
  useEffect(() => {
    const el = portalEl
    if (!el) return

    const measure = () => {
      const h = Math.max(
        Math.ceil(el.scrollHeight),
        Math.ceil(el.offsetHeight),
        artboardMinHeight
      )
      if (Math.abs(h - contentHeightRef.current) > 1) {
        setContentHeight(h)
      }
    }

    measure()
    const ro = new ResizeObserver(() => measure())
    ro.observe(el)
    // Also watch first child (frame root) — scrollHeight can change without shell resize
    const child = el.firstElementChild
    if (child) ro.observe(child)

    const id = window.setInterval(measure, 800)
    return () => {
      ro.disconnect()
      window.clearInterval(id)
    }
  }, [portalEl, frame.id, artboardMinHeight, artboardWidth])

  // Auto-fit to screen (uses live content height)
  const fitToScreen = useCallback(() => {
    const container = containerRef.current
    if (!container) return
    const rect = container.getBoundingClientRect()
    const availableW = Math.max(rect.width - 80, 320)
    const availableH = Math.max(rect.height - 120, 320)
    const fitH = Math.max(contentHeightRef.current, artboardMinHeight)

    const scaleW = availableW / artboardWidth
    const scaleH = availableH / fitH
    const bestScale = Math.min(scaleW, scaleH, 1)
    const bestZoom = clampZoom(bestScale * 100)

    const targetW = (artboardWidth * bestZoom) / 100
    const targetH = (fitH * bestZoom) / 100

    const centeredX = Math.round((rect.width - targetW) / 2)
    const centeredY = Math.max(30, Math.round((rect.height - targetH) / 2))

    cameraGestureRef.current = false
    const roundedZoom = Math.round(bestZoom)
    panRef.current = { x: centeredX, y: centeredY }
    zoomRef.current = roundedZoom
    setPan({ x: centeredX, y: centeredY })
    setLocalZoom(roundedZoom)
    saveFocusPan({ x: centeredX, y: centeredY })
    onZoomChange(roundedZoom)
    applyCameraDom()
  }, [artboardWidth, artboardMinHeight, onZoomChange, applyCameraDom])

  // Product demo / external callers: force center+fit the current artboard
  useEffect(() => {
    const onFit = () => {
      // Wait a frame so width/content height from preset change have applied
      requestAnimationFrame(() => {
        requestAnimationFrame(() => fitToScreen())
      })
    }
    window.addEventListener('scalably-lab-focus-fit', onFit)
    return () => window.removeEventListener('scalably-lab-focus-fit', onFit)
  }, [fitToScreen])

  // Center artboard at the current zoom (preserves zoom carried over from Board)
  const centerAtCurrentZoom = useCallback(() => {
    const vp = containerRef.current
    if (!vp) return
    const rect = vp.getBoundingClientRect()
    if (rect.width < 100 || rect.height < 100) return
    const scale = zoomRef.current / 100
    const scaledW = artboardWidth * scale
    const centerX = Math.round((rect.width - scaledW) / 2)
    const nextPan = { x: centerX, y: 24 }
    panRef.current = nextPan
    applyCameraDom()
    setPan(nextPan)
    saveFocusPan(nextPan)
  }, [artboardWidth, applyCameraDom])

  // Enter Focus / đổi frame / đổi Size → căn giữa nhưng giữ nguyên Zoom hiện tại
  useEffect(() => {
    let cancelled = false
    const run = () => {
      if (cancelled) return
      centerAtCurrentZoom()
    }
    const t0 = window.setTimeout(run, 40)
    const t1 = window.setTimeout(run, 220)
    return () => {
      cancelled = true
      window.clearTimeout(t0)
      window.clearTimeout(t1)
    }
  }, [frame.id, artboardWidth, centerAtCurrentZoom])

  // Persist focus pan on unload / unmount
  useEffect(() => {
    const handleBeforeUnload = () => {
      saveFocusPan(panRef.current)
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      saveFocusPan(panRef.current)
    }
  }, [])

  // Wheel zoom (Ctrl / Cmd + wheel, or Trackpad pinch) & natural pan — DOM only
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    let wheelSaveTimeout: ReturnType<typeof setTimeout> | null = null

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const wantZoom = e.ctrlKey || e.metaKey || panToolActive

      if (wantZoom) {
        const factor = e.deltaY < 0 ? 1.08 : 0.92
        const targetZoom = zoomRef.current * factor
        zoomAt(e.clientX, e.clientY, targetZoom)
        return
      }

      // Natural Pan — transform only, no React setState
      const nextPan = {
        x: panRef.current.x - e.deltaX,
        y: panRef.current.y - e.deltaY
      }
      panRef.current = nextPan
      cameraGestureRef.current = true
      if (!rafPanRef.current) {
        rafPanRef.current = requestAnimationFrame(() => {
          rafPanRef.current = 0
          applyCameraDom()
        })
      }

      if (wheelSaveTimeout) clearTimeout(wheelSaveTimeout)
      wheelSaveTimeout = setTimeout(() => {
        const committed = { x: panRef.current.x, y: panRef.current.y }
        setPan(committed)
        saveFocusPan(committed)
        cameraGestureRef.current = false
      }, 150)
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      if (wheelSaveTimeout) clearTimeout(wheelSaveTimeout)
      el.removeEventListener('wheel', onWheel)
    }
  }, [zoomAt, panToolActive, applyCameraDom])

  // Spacebar pan listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.code === 'Space' && !spaceHeld) {
        setSpaceHeld(true)
      }
      // Shortcuts: Ctrl + / - / 0
      if ((e.ctrlKey || e.metaKey) && (e.key === '=' || e.key === '+')) {
        e.preventDefault()
        const r = containerRef.current?.getBoundingClientRect()
        if (r) zoomAt(r.left + r.width / 2, r.top + r.height / 2, zoomRef.current + 10)
      } else if ((e.ctrlKey || e.metaKey) && e.key === '-') {
        e.preventDefault()
        const r = containerRef.current?.getBoundingClientRect()
        if (r) zoomAt(r.left + r.width / 2, r.top + r.height / 2, zoomRef.current - 10)
      } else if ((e.ctrlKey || e.metaKey) && e.key === '0') {
        e.preventDefault()
        const r = containerRef.current?.getBoundingClientRect()
        if (r) {
          zoomAt(r.left + r.width / 2, r.top + r.height / 2, 100)
          if (zoomSyncTimeoutRef.current) clearTimeout(zoomSyncTimeoutRef.current)
          flushZoomToParent()
        } else {
          zoomRef.current = 100
          applyCameraDom()
          flushZoomToParent()
        }
      } else if (e.shiftKey && e.key === '!') {
        // Shift + 1 -> Fit
        e.preventDefault()
        fitToScreen()
      }
    }

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setSpaceHeld(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [spaceHeld, zoomAt, flushZoomToParent, applyCameraDom, fitToScreen])

  // Pointer down (Pan canvas)
  const onPointerDown = (e: ReactPointerEvent) => {
    const t = e.target as HTMLElement | null
    const onFrame = !!t?.closest?.('.design-lab-root')
    if (!onFrame && e.button === 0) {
      onSelectElement?.(null)
    }
    const shouldPan =
      e.button === 1 ||
      (e.button === 0 && (spaceHeld || panToolActive || !onFrame))

    if (!shouldPan) return
    e.preventDefault()
    containerRef.current?.setPointerCapture(e.pointerId)
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: panRef.current.x,
      originY: panRef.current.y
    }
    setPanning(true)
  }

  const onPointerMove = (e: ReactPointerEvent) => {
    if (!dragRef.current.active) return
    const nextPan = {
      x: dragRef.current.originX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.originY + (e.clientY - dragRef.current.startY)
    }
    panRef.current = nextPan
    cameraGestureRef.current = true
    if (!rafPanRef.current) {
      rafPanRef.current = requestAnimationFrame(() => {
        rafPanRef.current = 0
        applyCameraDom()
      })
    }
  }

  const onPointerUp = (e: ReactPointerEvent) => {
    if (!dragRef.current.active) return
    dragRef.current.active = false
    setPanning(false)
    if (rafPanRef.current) {
      cancelAnimationFrame(rafPanRef.current)
      rafPanRef.current = 0
    }
    applyCameraDom()
    const nextPan = { x: panRef.current.x, y: panRef.current.y }
    setPan(nextPan)
    saveFocusPan(nextPan)
    cameraGestureRef.current = false
    try {
      containerRef.current?.releasePointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
  }

  const isInteractivePanning = spaceHeld || panToolActive || panning

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden select-none outline-none ${isInteractivePanning ? 'cursor-grab' : 'cursor-default'
        } ${panning ? 'cursor-grabbing' : ''}`}
      style={{
        backgroundColor: 'var(--chrome-bg, #0B0F19)',
        backgroundImage:
          'radial-gradient(circle, rgba(148, 163, 184, 0.15) 1px, transparent 1px)',
        // Dot grid size/position + world transform owned by applyCameraDom
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      tabIndex={0}
    >
      {/* World Canvas — transform applied via applyCameraDom (gesture) / useLayoutEffect */}
      <div
        ref={worldRef}
        className="absolute origin-top-left will-change-transform"
        style={{
          transformOrigin: '0 0'
          // --lab-board-zoom owned by applyCameraDom only (avoid stale React resets)
        }}
      >
        {/* Artboard Frame Header Badge — light Scalably chrome */}
        <div
          className="flex items-center justify-between gap-2 mb-2 px-2.5 py-1.5 rounded-lg border pointer-events-auto"
          style={{
            width: artboardWidth,
            background: '#F8FAFF',
            borderColor: '#E6E8EC',
            boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)'
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-[#36499B] shrink-0" />
            <span
              className="text-xs font-medium truncate tracking-tight"
              style={{ color: '#232323' }}
            >
              {frame.title}
            </span>
            {frame.notes && (
              <span
                className="text-[11px] truncate max-w-sm"
                style={{ color: '#777E90' }}
              >
                · {frame.notes}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {isFork && (
              <button
                type="button"
                data-demo="fork-redesign-ai"
                onClick={(e) => {
                  e.stopPropagation()
                  if (!prepareForkRedesignFromId(frame.id)) {
                    showPlaygroundToast(
                      t({
                        en: 'Fork not found in this browser',
                        ja: 'このブラウザにフォークが見つかりません'
                      }),
                      'warning'
                    )
                  }
                }}
                className="h-7 px-2.5 rounded-md text-[11px] font-medium inline-flex items-center gap-1.5 bg-[#36499B] hover:bg-[#2E3E84] text-white border border-[#36499B] cursor-pointer active:scale-[0.98] transition"
                title={redesignTitle}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{redesignLabel}</span>
              </button>
            )}
            <span
              className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-md shrink-0 border"
              style={{
                background: '#FFFFFF',
                color: '#777E90',
                borderColor: '#E6E8EC'
              }}
            >
              {artboard.label} · {artboardWidth}×{contentHeight}
            </span>
          </div>
        </div>

        {/* Real Artboard Container — height fits content (no maxHeight clip in Focus) */}
        <div
          ref={setPortalEl}
          data-export-frame-id={frame.id}
          data-lab-preview-device={previewDevice}
          className="design-lab-root shadow-2xl rounded-xl border bg-white overflow-hidden pointer-events-auto transition-shadow"
          style={{
            width: artboardWidth,
            minHeight: artboardMinHeight,
            height: 'fit-content',
            maxHeight: 'none',
            borderColor: '#E6E8EC',
            boxShadow: '0 12px 32px -12px rgba(15, 23, 42, 0.18), 0 0 0 1px rgba(230, 232, 236, 0.9)'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <LabPortalProvider container={portalEl}>
            <InspectOverlay
              enabled={!commentMode && !interactMode && (inspectMode || !panToolActive)}
              mode={inspectMode ? 'inspect' : 'select'}
              screen={{
                id: frame.id,
                label: `${frame.shortLabel}${frame.version ? ` ${frame.version}` : ''}`
              }}
              selectedElements={selectedElements}
              selectedElement={selectedElement}
              onSelectElement={onSelectElement}
            >
              <CommentOverlay
                frameId={frame.id}
                enabled={commentMode}
                profile={profile}
                comments={comments}
                activeId={activeId}
                onSelect={onSelectComment}
                onAdd={onAddComment}
                onDelete={onDeleteComment}
                boardZoom={localZoom}
              >
                <React.Suspense
                  fallback={
                    <div className="w-full p-8 text-center text-xs text-[#777E90]">
                      Loading screen…
                    </div>
                  }
                >
                  <FrameComponent />
                </React.Suspense>
              </CommentOverlay>
            </InspectOverlay>
          </LabPortalProvider>
        </div>
      </div>

      {/* Floating Bottom Focus Controls Dock (Figma-grade UX) */}
      <div
        className="absolute bottom-5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 pointer-events-auto select-none"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
      >
        {/* Pan / Pointer / Interact Tool Toggle */}
        <div className="flex items-center p-1 rounded-xl bg-slate-900/90 text-white backdrop-blur-md border border-white/15 shadow-xl">
          <button
            type="button"
            data-demo="tool-inspect"
            onClick={() => {
              setInteractMode(false)
              setPanToolActive(false)
            }}
            className={`p-1.5 rounded-lg transition-colors ${!panToolActive && !interactMode ? 'bg-white/20 text-white font-medium' : 'text-slate-400 hover:text-white'
              }`}
            title="Inspect / Edit element (V)"
          >
            <MousePointer className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            data-demo="tool-interact"
            onClick={() => {
              setInteractMode(true)
              setPanToolActive(false)
              onSelectElement?.(null)
            }}
            className={`p-1.5 rounded-lg transition-colors ${interactMode ? 'bg-emerald-600 text-white font-medium shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            title="Interact Mode — click buttons & test page normally (I)"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
          </button>
          <button
            type="button"
            onClick={() => setPanToolActive(true)}
            className={`p-1.5 rounded-lg transition-colors ${panToolActive ? 'bg-white/20 text-white font-medium' : 'text-slate-400 hover:text-white'
              }`}
            title="Pan Canvas Mode (Hold Space to pan anytime)"
          >
            <Hand className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Zoom Controls Pill */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900/90 text-white backdrop-blur-md border border-white/15 shadow-xl">
          <button
            type="button"
            onClick={() => {
              const r = containerRef.current?.getBoundingClientRect()
              if (r) zoomAt(r.left + r.width / 2, r.top + r.height / 2, zoomRef.current - 10)
            }}
            className="p-1.5 rounded-lg hover:bg-white/15 text-slate-300 hover:text-white transition-colors"
            title="Zoom Out (Ctrl -)"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <button
            ref={zoomLabelRef}
            type="button"
            onClick={() => {
              const r = containerRef.current?.getBoundingClientRect()
              if (!r) return
              // Reset to 100% centered — single React sync
              zoomAt(r.left + r.width / 2, r.top + r.height / 2, 100)
              if (zoomSyncTimeoutRef.current) clearTimeout(zoomSyncTimeoutRef.current)
              flushZoomToParent()
              applyCameraDom()
            }}
            className="px-2 py-1 rounded-md text-xs font-mono font-medium hover:bg-white/15 transition-colors min-w-[50px] text-center"
            title="Click to reset to 100%"
          >
            {Math.round(localZoom)}%
          </button>

          <button
            type="button"
            onClick={() => {
              const r = containerRef.current?.getBoundingClientRect()
              if (r) zoomAt(r.left + r.width / 2, r.top + r.height / 2, zoomRef.current + 10)
            }}
            className="p-1.5 rounded-lg hover:bg-white/15 text-slate-300 hover:text-white transition-colors"
            title="Zoom In (Ctrl +)"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <div className="w-[1px] h-4 bg-white/20 mx-0.5" />

          {/* Fit to Screen Button */}
          <button
            type="button"
            data-demo="focus-fit"
            onClick={fitToScreen}
            className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-white/15 text-slate-300 hover:text-white text-xs font-medium transition-colors"
            title="Fit to Screen (Shift + 1)"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Fit</span>
          </button>

          {/* 100% Reset Button */}
          <button
            type="button"
            onClick={() => {
              const r = containerRef.current?.getBoundingClientRect()
              if (!r) {
                zoomRef.current = 100
                applyCameraDom()
                flushZoomToParent()
                return
              }
              zoomAt(r.left + r.width / 2, r.top + r.height / 2, 100)
              if (zoomSyncTimeoutRef.current) clearTimeout(zoomSyncTimeoutRef.current)
              flushZoomToParent()
            }}
            className="p-1.5 rounded-lg hover:bg-white/15 text-slate-300 hover:text-white transition-colors"
            title="Actual Size 100% (Ctrl 0)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Viewport Presets Quick Bar (Mobile / Tablet / Desktop) */}
        {onPresetChange && (
          <div className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-slate-900/90 text-white backdrop-blur-md border border-white/15 shadow-xl">
            <button
              type="button"
              onClick={() => onPresetChange(390, 'Mobile')}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors ${
                previewDevice === 'mobile' ? 'bg-white/20 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Mobile ~390px (component: shell only)"
            >
              <Smartphone className="w-3 h-3" />
              <span>390</span>
            </button>
            <button
              type="button"
              onClick={() => onPresetChange(768, 'Tablet')}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors ${
                previewDevice === 'tablet' ? 'bg-white/20 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Tablet ~768px (component: shell only)"
            >
              <Tablet className="w-3 h-3" />
              <span>768</span>
            </button>
            <button
              type="button"
              onClick={() => onPresetChange(1280, 'Desktop')}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors ${
                previewDevice === 'desktop' ? 'bg-white/20 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Desktop ~1280px"
            >
              <Monitor className="w-3 h-3" />
              <span>1280</span>
            </button>
          </div>
        )}

        {/* Data Mode Toggle: Mock vs Real Data (Focus-only) */}
        <FocusBottomDataToggle frameId={frame.id} />
      </div>
    </div>
  )
}

function FocusBottomDataToggle({ frameId }: { frameId: string }) {
  const { isRealData, toggleFrameRealData, setRealDataFrame } = useScreenDataMode(frameId)
  useEffect(() => {
    return () => setRealDataFrame(null)
  }, [setRealDataFrame])

  return (
    <div
      className="flex items-center gap-1 p-1 rounded-xl bg-slate-900/90 text-white backdrop-blur-md border border-white/15 shadow-xl"
      title="Chỉ gọi Real API khi đang ở chế độ Focus"
    >
      <button
        type="button"
        onClick={() => isRealData && toggleFrameRealData(frameId)}
        className={`px-2 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
          !isRealData ? 'bg-white/20 text-white' : 'text-slate-400 hover:text-white'
        }`}
      >
        Mock
      </button>
      <button
        type="button"
        onClick={() => !isRealData && toggleFrameRealData(frameId)}
        className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
          isRealData ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40' : 'text-slate-400 hover:text-white'
        }`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${isRealData ? 'bg-emerald-400' : 'bg-slate-500'}`} />
        <span>Real Data</span>
      </button>
    </div>
  )
}
