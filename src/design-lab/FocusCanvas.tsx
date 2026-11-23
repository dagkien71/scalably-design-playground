import React, { useState, useRef, useEffect, useCallback, type PointerEvent as ReactPointerEvent } from 'react'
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
  Play
} from 'lucide-react'
import type { LabFrame } from './types'
import { LabPortalProvider } from './labPortal'
import { InspectOverlay } from './ElementInspector'
import { CommentOverlay } from './CommentLayer'
import type { ElementComputedSpecs } from './elementSpecs'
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
  inspectMode: boolean
  commentMode: boolean
  profile: LabProfile
  comments: LabComment[]
  activeId: string | null
  selectedElement?: ElementComputedSpecs | null
  onSelectElement?: (specs: ElementComputedSpecs | null) => void
  onSelectComment: (id: string | null) => void
  onAddComment: (text: string, anchor: CommentAnchor, author: CommentAuthor) => void
  onDeleteComment: (id: string) => void
  onCopied: (payload: string) => void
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
  inspectMode,
  commentMode,
  profile,
  comments,
  activeId,
  selectedElement,
  onSelectElement,
  onSelectComment,
  onAddComment,
  onDeleteComment,
  onCopied
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [portalEl, setPortalEl] = useState<HTMLElement | null>(null)
  const FrameComponent = frame.Component

  const [initialPanState] = useState(() => loadSavedFocusPan())
  const [pan, setPan] = useState(() => initialPanState.pan)
  const panRef = useRef(pan)
  const [localZoom, setLocalZoom] = useState(zoom)
  const zoomRef = useRef(zoom)
  panRef.current = pan
  zoomRef.current = localZoom

  useEffect(() => {
    setLocalZoom(zoom)
    zoomRef.current = zoom
  }, [zoom])

  const zoomSyncTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const panSaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (zoomSyncTimeoutRef.current) clearTimeout(zoomSyncTimeoutRef.current)
      if (panSaveTimeoutRef.current) clearTimeout(panSaveTimeoutRef.current)
    }
  }, [])

  const [panning, setPanning] = useState(false)
  const [spaceHeld, setSpaceHeld] = useState(false)
  const [panToolActive, setPanToolActive] = useState(false)
  const [interactMode, setInteractMode] = useState(false)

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

  // Clamp zoom safely between 20% and 250%
  const clampZoom = (z: number) => Math.max(20, Math.min(250, Math.round(z)))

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
      setPan(nextPan)
      zoomRef.current = clamped
      setLocalZoom(clamped)

      if (panSaveTimeoutRef.current) clearTimeout(panSaveTimeoutRef.current)
      panSaveTimeoutRef.current = setTimeout(() => {
        saveFocusPan(nextPan)
      }, 150)

      if (zoomSyncTimeoutRef.current) clearTimeout(zoomSyncTimeoutRef.current)
      zoomSyncTimeoutRef.current = setTimeout(() => {
        onZoomChange(clamped)
      }, 120)
    },
    [onZoomChange]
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

    setPan({ x: centeredX, y: centeredY })
    panRef.current = { x: centeredX, y: centeredY }
    saveFocusPan({ x: centeredX, y: centeredY })
    setLocalZoom(bestZoom)
    zoomRef.current = bestZoom
    onZoomChange(bestZoom)
  }, [artboardWidth, artboardMinHeight, onZoomChange])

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

  // Enter Focus / đổi frame / đổi Size → luôn Fit (căn giữa + scale vừa viewport)
  useEffect(() => {
    let cancelled = false
    const run = () => {
      if (cancelled) return
      fitToScreen()
    }
    // Content height often settles after first paint — Fit twice
    const t0 = window.setTimeout(run, 40)
    const t1 = window.setTimeout(run, 220)
    const t2 = window.setTimeout(run, 480)
    return () => {
      cancelled = true
      window.clearTimeout(t0)
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [frame.id, artboardWidth, fitToScreen])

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

  // Wheel zoom (Ctrl / Cmd + wheel, or Trackpad pinch) & natural pan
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

      // Natural Pan
      const nextPan = {
        x: panRef.current.x - e.deltaX,
        y: panRef.current.y - e.deltaY
      }
      panRef.current = nextPan
      setPan(nextPan)

      if (wheelSaveTimeout) clearTimeout(wheelSaveTimeout)
      wheelSaveTimeout = setTimeout(() => {
        saveFocusPan(panRef.current)
      }, 150)
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      if (wheelSaveTimeout) clearTimeout(wheelSaveTimeout)
      el.removeEventListener('wheel', onWheel)
    }
  }, [zoomAt, panToolActive])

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
        onZoomChange(100)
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
  }, [spaceHeld, zoomAt, onZoomChange, fitToScreen])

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
    setPan(nextPan)
  }

  const onPointerUp = (e: ReactPointerEvent) => {
    if (!dragRef.current.active) return
    dragRef.current.active = false
    setPanning(false)
    saveFocusPan(panRef.current)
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
        backgroundSize: `${Math.max(16, 24 * (localZoom / 100))}px ${Math.max(16, 24 * (localZoom / 100))}px`,
        backgroundPosition: `${pan.x}px ${pan.y}px`
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      tabIndex={0}
    >
      {/* World Canvas Transformed Area */}
      <div
        className="absolute transition-transform duration-75 will-change-transform"
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${localZoom / 100})`,
          transformOrigin: '0 0'
        }}
      >
        {/* Artboard Frame Header Badge */}
        <div
          className="flex items-center justify-between px-1 mb-2 pointer-events-auto"
          style={{ width: artboardWidth }}
        >
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#36499B]" />
            <span className="text-xs font-semibold text-white/90 truncate tracking-tight">
              {frame.title}
            </span>
            {frame.notes && (
              <span className="text-[11px] text-white/50 truncate max-w-sm">
                · {frame.notes}
              </span>
            )}
          </div>
          <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-white/10 text-white/70 border border-white/10">
            {artboard.label} · {artboardWidth}×{contentHeight}
          </span>
        </div>

        {/* Real Artboard Container — height fits content (no maxHeight clip in Focus) */}
        <div
          ref={setPortalEl}
          data-export-frame-id={frame.id}
          className="design-lab-root shadow-2xl rounded-xl border border-white/15 bg-white overflow-hidden pointer-events-auto transition-shadow"
          style={{
            width: artboardWidth,
            minHeight: artboardMinHeight,
            height: 'fit-content',
            maxHeight: 'none',
            boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255,255,255,0.08)'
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
              selectedElement={selectedElement}
              onSelectElement={onSelectElement}
              onCopied={onCopied}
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
                boardZoom={zoom}
              >
                <FrameComponent />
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
              if (r) zoomAt(r.left + r.width / 2, r.top + r.height / 2, localZoom - 10)
            }}
            className="p-1.5 rounded-lg hover:bg-white/15 text-slate-300 hover:text-white transition-colors"
            title="Zoom Out (Ctrl -)"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setLocalZoom(100)
              zoomRef.current = 100
              onZoomChange(100)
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
              if (r) zoomAt(r.left + r.width / 2, r.top + r.height / 2, localZoom + 10)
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
              setLocalZoom(100)
              zoomRef.current = 100
              onZoomChange(100)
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
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors ${artboardWidth === 390 ? 'bg-white/20 text-white' : 'text-slate-400 hover:text-white'
                }`}
              title="Mobile ~390px"
            >
              <Smartphone className="w-3 h-3" />
              <span>390</span>
            </button>
            <button
              type="button"
              onClick={() => onPresetChange(768, 'Tablet')}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors ${artboardWidth === 768 ? 'bg-white/20 text-white' : 'text-slate-400 hover:text-white'
                }`}
              title="Tablet ~768px"
            >
              <Tablet className="w-3 h-3" />
              <span>768</span>
            </button>
            <button
              type="button"
              onClick={() => onPresetChange(1280, 'Desktop')}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors ${artboardWidth === 1280 ? 'bg-white/20 text-white' : 'text-slate-400 hover:text-white'
                }`}
              title="Desktop ~1280px"
            >
              <Monitor className="w-3 h-3" />
              <span>1280</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
