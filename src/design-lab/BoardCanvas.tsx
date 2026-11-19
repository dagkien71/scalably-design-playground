import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent
} from 'react'
import { createPortal } from 'react-dom'
import { Eye, EyeOff, Hand, LayoutGrid, MousePointer2, Spline, Trash2, ZoomIn } from 'lucide-react'
import { usePresenceOptional } from '../presence/PresenceContext'
import { ArtboardLabelBar } from './ArtboardLabelBar'
import { CommentOverlay } from './CommentLayer'
import { ConnectPickLayer } from './ConnectPickLayer'
import {
  addFlowConnector,
  clearAllFlowConnectors,
  LAB_CONNECTORS_CHANGED,
  loadFlowConnectors,
  removeFlowConnector,
  type FlowConnector,
  type FlowElementAnchor,
  type Rect
} from './connectors'
import { FlowConnectors } from './FlowConnectors'
import { InspectOverlay } from './ElementInspector'
import {
  boardContentSize,
  clearAllArtboardPins,
  getBoardSections,
  getCustomSectionNames,
  saveCustomSectionName,
  layoutBoardArtboards,
  pinArtboardPosition,
  type BoardArtboardLayout,
  type BoardSection
} from './boardLayout'
import {
  duplicateLabFrame,
  hideLabFrame,
  notifyLabFramesChanged,
  renameLabFrame,
  setFrameDimensions
} from './frameMeta'
import { deleteFork, duplicateFork, renameFork } from './forks'
import { LAB_ARTBOARD_SWAP } from './generating'
import { LabPortalProvider } from './labPortal'
import { useLabLocale } from './labLocale'
import { useLabFrames } from './useLabFrames'
import type { CommentAnchor, CommentAuthor, LabComment } from './comments'
import type { LabProfile } from './profile'
import type { LabFrame, LabFrameId } from './types'

type BoardTool = 'select' | 'pan' | 'zoom' | 'connect'

/** Zoom out to ~5% so many artboards fit; up to 200% for detail. */
export const BOARD_ZOOM_MIN = 5
export const BOARD_ZOOM_MAX = 200

interface ArtboardMetrics {
  width: number
  minHeight: number
  maxHeight?: number
  radius: number
  label: string
}

/** Survive Fast Refresh remounts so HMR while coding does not yank the camera. */
const boardCameraMemory: {
  pan: { x: number; y: number }
  lastPannedTo: string | null
} = {
  pan: { x: 40, y: 40 },
  lastPannedTo: null
}

type FrameMoveDrag = {
  id: string
  originX: number
  originY: number
  startClientX: number
  startClientY: number
  dx: number
  dy: number
  moved: boolean
}

interface Props {
  selectedFrameId: LabFrameId
  onSelectFrame: (id: LabFrameId) => void
  artboard: ArtboardMetrics
  zoom: number
  onZoomChange: (zoom: number) => void
  inspectMode: boolean
  commentMode: boolean
  profile: LabProfile
  comments: LabComment[]
  activeId: string | null
  onSelectComment: (id: string | null) => void
  onAddComment: (text: string, anchor: CommentAnchor, author: CommentAuthor) => void
  onDeleteComment: (id: string) => void
  onCopied: (payload: string) => void
}

export function BoardCanvas({
  selectedFrameId,
  onSelectFrame,
  artboard,
  zoom,
  onZoomChange,
  inspectMode,
  commentMode,
  profile,
  comments,
  activeId,
  onSelectComment,
  onAddComment,
  onDeleteComment,
  onCopied
}: Props) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const presence = usePresenceOptional()
  const [pan, setPan] = useState(() => boardCameraMemory.pan)
  const panRef = useRef(pan)
  const zoomRef = useRef(zoom)
  panRef.current = pan
  zoomRef.current = zoom
  boardCameraMemory.pan = pan

  const dragRef = useRef<{
    active: boolean
    startX: number
    startY: number
    originX: number
    originY: number
    space: boolean
  }>({ active: false, startX: 0, startY: 0, originX: 0, originY: 0, space: false })
  const [spaceHeld, setSpaceHeld] = useState(false)
  const [panning, setPanning] = useState(false)
  const [tool, setTool] = useState<BoardTool>('select')
  const toolRef = useRef<BoardTool>(tool)
  toolRef.current = tool

  const width = artboard.width || 1280
  const height = artboard.maxHeight ?? artboard.minHeight
  const { frames: labFrames } = useLabFrames(selectedFrameId)
  const [pinRev, setPinRev] = useState(0)
  const layouts = useMemo(
    () => layoutBoardArtboards(labFrames, width, height),
    [labFrames, width, height, pinRev]
  )
  const [frameMove, setFrameMove] = useState<FrameMoveDrag | null>(null)
  const frameMoveRef = useRef<FrameMoveDrag | null>(null)
  const [frameResize, setFrameResize] = useState<{ id: string; currentHeight: number; originHeight: number; startClientY: number } | null>(null)
  const frameResizeRef = useRef<{ id: string; currentHeight: number; originHeight: number; startClientY: number } | null>(null)
  frameResizeRef.current = frameResize
  const [connectors, setConnectors] = useState<FlowConnector[]>(() => loadFlowConnectors())
  const [connectorsVisible, setConnectorsVisible] = useState(() => {
    try {
      return localStorage.getItem('scalably-lab-connectors-visible') !== '0'
    } catch {
      return true
    }
  })
  const [selectedConnectorId, setSelectedConnectorId] = useState<string | null>(null)
  const [connectFrom, setConnectFrom] = useState<FlowElementAnchor | null>(null)
  const [connectCursor, setConnectCursor] = useState<{ x: number; y: number } | null>(null)
  const [anchorTick, setAnchorTick] = useState(0)
  const [dockEl, setDockEl] = useState<HTMLElement | null>(() =>
    typeof document !== 'undefined' ? document.getElementById('lab-bottom-right-dock') : null
  )

  useEffect(() => {
    if (!dockEl && typeof document !== 'undefined') {
      const el = document.getElementById('lab-bottom-right-dock')
      if (el) setDockEl(el)
    }
  }, [dockEl])

  const toggleConnectorsVisible = useCallback(() => {
    setConnectorsVisible((v) => {
      const next = !v
      try {
        localStorage.setItem('scalably-lab-connectors-visible', next ? '1' : '0')
      } catch {
        /* ignore */
      }
      if (!next) {
        setTool((t) => (t === 'connect' ? 'select' : t))
        setConnectFrom(null)
        setConnectCursor(null)
        setSelectedConnectorId(null)
      }
      return next
    })
  }, [])

  const displayLayouts = useMemo(() => {
    return layouts.map((l) => {
      let next = l
      if (frameMove && l.id === frameMove.id) {
        next = { ...next, x: frameMove.originX + frameMove.dx, y: frameMove.originY + frameMove.dy }
      }
      if (frameResize && l.id === frameResize.id) {
        next = { ...next, height: frameResize.currentHeight }
      }
      return next
    })
  }, [layouts, frameMove, frameResize])

  const layoutsById = useMemo(() => {
    const map = new Map<string, BoardArtboardLayout>()
    for (const l of displayLayouts) map.set(l.id, l)
    return map
  }, [displayLayouts])

  const content = useMemo(() => boardContentSize(displayLayouts), [displayLayouts])

  const [customSectionNames, setCustomSectionNames] = useState<Record<string, string>>(() =>
    getCustomSectionNames()
  )
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null)
  const [editingSectionTitle, setEditingSectionTitle] = useState('')
  const sectionEditInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editingSectionId && sectionEditInputRef.current) {
      sectionEditInputRef.current.focus()
      sectionEditInputRef.current.select()
    }
  }, [editingSectionId])

  const commitSectionRename = useCallback((sectionId: string, newTitle: string) => {
    const trimmed = newTitle.trim()
    saveCustomSectionName(sectionId, trimmed)
    setCustomSectionNames((prev) => {
      const next = { ...prev }
      if (trimmed) {
        next[sectionId] = trimmed
      } else {
        delete next[sectionId]
      }
      return next
    })
    setEditingSectionId(null)
  }, [])

  const sections = useMemo(
    () => getBoardSections(labFrames, displayLayouts, customSectionNames),
    [labFrames, displayLayouts, customSectionNames]
  )

  useEffect(() => {
    const sync = () => setConnectors(loadFlowConnectors())
    window.addEventListener(LAB_CONNECTORS_CHANGED, sync)
    return () => window.removeEventListener(LAB_CONNECTORS_CHANGED, sync)
  }, [])

  useEffect(() => {
    if (tool !== 'connect') {
      setConnectFrom(null)
      setConnectCursor(null)
    }
  }, [tool])

  const scale = zoom / 100
  const [panSmooth, setPanSmooth] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; label: string } | null>(null)
  /** Only auto-pan when selection changes — not on HMR / layout refresh. */
  const lastPannedToRef = useRef<string | null>(boardCameraMemory.lastPannedTo)

  // Gen artboard → ready frame: keep the same screen position (no jump)
  useEffect(() => {
    const onSwap = (e: Event) => {
      const detail = (e as CustomEvent<{ fromX?: number; toX?: number }>).detail
      if (detail?.fromX == null || detail?.toX == null) return
      const delta = (detail.fromX - detail.toX) * zoomRef.current / 100
      if (Math.abs(delta) < 1) return
      setPanSmooth(true)
      setPan((p) => {
        const next = { x: p.x + delta, y: p.y }
        panRef.current = next
        return next
      })
      window.setTimeout(() => setPanSmooth(false), 320)
    }
    window.addEventListener(LAB_ARTBOARD_SWAP, onSwap)
    return () => window.removeEventListener(LAB_ARTBOARD_SWAP, onSwap)
  }, [])

  const handleRename = useCallback((id: string, name: string) => {
    if (id.startsWith('fork-')) renameFork(id, name)
    else renameLabFrame(id, name)
  }, [])

  const handleDuplicate = useCallback(
    (id: string) => {
      if (id.startsWith('fork-')) {
        const fork = duplicateFork(id)
        if (fork) onSelectFrame(fork.id)
        return
      }
      const source = labFrames.find((f) => f.id === id)
      if (!source) return
      const dup = duplicateLabFrame({
        sourceFrameId: id,
        title: source.title,
        shortLabel: source.shortLabel,
        version: source.version
      })
      onSelectFrame(dup.id)
    },
    [labFrames, onSelectFrame]
  )

  const confirmDelete = useCallback(() => {
    if (!deleteTarget) return
    if (labFrames.length <= 1) {
      setDeleteTarget(null)
      return
    }
    const { id } = deleteTarget
    const remaining = labFrames.filter((f) => f.id !== id)
    if (id.startsWith('fork-')) deleteFork(id)
    else hideLabFrame(id)
    setDeleteTarget(null)
    if (id === selectedFrameId) {
      onSelectFrame(remaining[0]?.id || 'welcome')
    }
  }, [deleteTarget, labFrames, onSelectFrame, selectedFrameId])

  /**
   * Keep board camera 100% stationary when selecting an artboard —
   * do NOT pan, recenter or pull camera up on select.
   */
  useEffect(() => {
    lastPannedToRef.current = selectedFrameId
    boardCameraMemory.lastPannedTo = selectedFrameId
  }, [selectedFrameId])

  const onKeyDown = useCallback((e: ReactKeyboardEvent) => {
    if (e.code === 'Space' && !e.repeat) {
      e.preventDefault()
      setSpaceHeld(true)
    }
    if (
      (e.key === 'Delete' || e.key === 'Backspace') &&
      selectedConnectorId &&
      !(e.target as HTMLElement | null)?.closest?.('input,textarea,[contenteditable]')
    ) {
      e.preventDefault()
      removeFlowConnector(selectedConnectorId)
      setSelectedConnectorId(null)
    }
    if (e.key === 'Escape') {
      setConnectFrom(null)
      setConnectCursor(null)
      setSelectedConnectorId(null)
    }
  }, [selectedConnectorId])

  const onKeyUp = useCallback((e: ReactKeyboardEvent) => {
    if (e.code === 'Space') setSpaceHeld(false)
  }, [])

  const clientToWorld = useCallback((clientX: number, clientY: number) => {
    const el = viewportRef.current
    if (!el) return { x: 0, y: 0 }
    const rect = el.getBoundingClientRect()
    const s = zoomRef.current / 100
    return {
      x: (clientX - rect.left - panRef.current.x) / s,
      y: (clientY - rect.top - panRef.current.y) / s
    }
  }, [])

  /**
   * Anchor → board-world rect. Must NOT use pan in the formula: connectors live
   * inside `.board-world` (already transformed). Use layout + offset relative to
   * the artboard node (same CSS transform cancels out) / zoom scale.
   */
  const resolveAnchor = useCallback(
    (anchor: FlowElementAnchor): Rect | null => {
      void anchorTick
      const layout = layoutsById.get(anchor.frameId)
      const viewport = viewportRef.current
      if (!layout || !viewport) return null
      const s = Math.max(zoomRef.current / 100, 0.001)
      const artboard = viewport.querySelector(
        `[data-board-artboard="1"][data-frame-id="${CSS.escape(anchor.frameId)}"]`
      ) as HTMLElement | null
      const root = artboard?.querySelector('.design-lab-root') as HTMLElement | null

      if (!artboard || !root) {
        return {
          x: layout.x + (layout.width * anchor.xPct) / 100 - 14,
          y: layout.y + 28 + (height * anchor.yPct) / 100 - 10,
          width: 28,
          height: 20
        }
      }

      let el: Element | null = null
      try {
        el =
          !anchor.selector || anchor.selector === ':scope'
            ? root
            : root.querySelector(anchor.selector)
      } catch {
        el = null
      }

      const boardRect = artboard.getBoundingClientRect()
      if (!el) {
        const w = root.clientWidth || layout.width
        const h = root.clientHeight || height
        const rootRect = root.getBoundingClientRect()
        const rootLocalX = (rootRect.left - boardRect.left) / s
        const rootLocalY = (rootRect.top - boardRect.top) / s
        return {
          x: layout.x + rootLocalX + (w * anchor.xPct) / 100 - 12,
          y: layout.y + rootLocalY + (h * anchor.yPct) / 100 - 10,
          width: 24,
          height: 20
        }
      }

      const r = el.getBoundingClientRect()
      return {
        x: layout.x + (r.left - boardRect.left) / s,
        y: layout.y + (r.top - boardRect.top) / s,
        width: Math.max(r.width / s, 6),
        height: Math.max(r.height / s, 6)
      }
    },
    [layoutsById, height, anchorTick]
  )

  const handleConnectPick = useCallback(
    (anchor: FlowElementAnchor) => {
      lastPannedToRef.current = anchor.frameId
      boardCameraMemory.lastPannedTo = anchor.frameId
      onSelectFrame(anchor.frameId)
      if (!connectFrom) {
        setConnectFrom(anchor)
        return
      }
      if (
        connectFrom.frameId === anchor.frameId &&
        connectFrom.selector === anchor.selector
      ) {
        setConnectFrom(null)
        setConnectCursor(null)
        return
      }
      if (connectFrom.frameId === anchor.frameId) {
        // Same page — replace source (element→element must span pages)
        setConnectFrom(anchor)
        return
      }
      addFlowConnector({ from: connectFrom, to: anchor })
      setConnectFrom(null)
      setConnectCursor(null)
      setAnchorTick((n) => n + 1)
    },
    [connectFrom, onSelectFrame]
  )

  const zoomAt = useCallback(
    (clientX: number, clientY: number, nextZoom: number) => {
      const el = viewportRef.current
      if (!el) return
      const oldZoom = zoomRef.current
      const clamped = Math.min(BOARD_ZOOM_MAX, Math.max(BOARD_ZOOM_MIN, nextZoom))
      if (Math.abs(clamped - oldZoom) < 0.01) return

      const rect = el.getBoundingClientRect()
      const cursorX = clientX - rect.left
      const cursorY = clientY - rect.top
      const oldScale = oldZoom / 100
      const newScale = clamped / 100
      const { x: panX, y: panY } = panRef.current
      const nextPan = {
        x: cursorX - ((cursorX - panX) / oldScale) * newScale,
        y: cursorY - ((cursorY - panY) / oldScale) * newScale
      }
      panRef.current = nextPan
      zoomRef.current = clamped
      setPan(nextPan)
      onZoomChange(Math.round(clamped))
    },
    [onZoomChange]
  )

  const finishFrameMove = useCallback(() => {
    const move = frameMoveRef.current
    if (!move) return
    frameMoveRef.current = null
    setFrameMove(null)
    if (move.moved) {
      pinArtboardPosition(
        move.id,
        Math.round(move.originX + move.dx),
        Math.round(move.originY + move.dy)
      )
      setPinRev((n) => n + 1)
      notifyLabFramesChanged()
    }
  }, [])

  const beginFrameMove = useCallback(
    (id: string, clientX: number, clientY: number) => {
      if (frameMoveRef.current) return
      const layout = layouts.find((l) => l.id === id)
      if (!layout) return
      lastPannedToRef.current = id
      boardCameraMemory.lastPannedTo = id
      onSelectFrame(id)
      const next: FrameMoveDrag = {
        id,
        originX: layout.x,
        originY: layout.y,
        startClientX: clientX,
        startClientY: clientY,
        dx: 0,
        dy: 0,
        moved: false
      }
      frameMoveRef.current = next
      setFrameMove(next)

      const onWinMove = (ev: PointerEvent) => {
        const cur = frameMoveRef.current
        if (!cur) return
        const s = zoomRef.current / 100
        const dx = (ev.clientX - cur.startClientX) / s
        const dy = (ev.clientY - cur.startClientY) / s
        const moved = cur.moved || Math.abs(dx) > 3 || Math.abs(dy) > 3
        const updated = { ...cur, dx, dy, moved }
        frameMoveRef.current = updated
        setFrameMove(updated)
      }
      const onWinUp = () => {
        window.removeEventListener('pointermove', onWinMove)
        window.removeEventListener('pointerup', onWinUp)
        window.removeEventListener('pointercancel', onWinUp)
        finishFrameMove()
      }
      window.addEventListener('pointermove', onWinMove)
      window.addEventListener('pointerup', onWinUp)
      window.addEventListener('pointercancel', onWinUp)
    },
    [layouts, onSelectFrame, finishFrameMove]
  )

  const beginFrameResize = useCallback(
    (id: string, startClientY: number, originHeight: number) => {
      const s = zoomRef.current / 100
      const drag = { id, startClientY, originHeight, currentHeight: originHeight }
      frameResizeRef.current = drag
      setFrameResize(drag)

      const onWinMove = (ev: PointerEvent) => {
        if (!frameResizeRef.current) return
        const dy = (ev.clientY - frameResizeRef.current.startClientY) / s
        const nextH = Math.max(320, Math.min(3600, Math.round(frameResizeRef.current.originHeight + dy)))
        setFrameResize((cur) => (cur ? { ...cur, currentHeight: nextH } : null))
      }

      const onWinUp = (ev: PointerEvent) => {
        window.removeEventListener('pointermove', onWinMove)
        window.removeEventListener('pointerup', onWinUp)
        window.removeEventListener('pointercancel', onWinUp)
        if (frameResizeRef.current) {
          const dy = (ev.clientY - frameResizeRef.current.startClientY) / s
          const finalH = Math.max(320, Math.min(3600, Math.round(frameResizeRef.current.originHeight + dy)))
          setFrameDimensions(frameResizeRef.current.id, { height: finalH })
          setFrameResize(null)
          frameResizeRef.current = null
        }
      }

      window.addEventListener('pointermove', onWinMove)
      window.addEventListener('pointerup', onWinUp)
      window.addEventListener('pointercancel', onWinUp)
    },
    []
  )

  const onPointerDown = (e: ReactPointerEvent) => {
    const t = e.target as HTMLElement | null
    if (t?.closest?.('[data-board-ui="1"]')) return
    // Artboard drag starts from label via beginFrameMove — ignore here

    const middle = e.button === 1
    const onFrame = !!t?.closest?.('.design-lab-root') || !!t?.closest?.('[data-board-artboard="1"]')
    const toolNow = toolRef.current

    if (toolNow === 'connect' && e.button === 0 && !spaceHeld && !e.altKey) {
      if (!onFrame) {
        setConnectFrom(null)
        setConnectCursor(null)
        setSelectedConnectorId(null)
      }
      return
    }

    // Pan tool: drag anywhere. Select: only empty canvas (Space/Alt still pan).
    const leftPan =
      e.button === 0 &&
      (spaceHeld ||
        e.altKey ||
        toolNow === 'pan' ||
        (toolNow === 'select' && !onFrame))

    if (!middle && !leftPan) return
    e.preventDefault()
    window.getSelection()?.removeAllRanges()
    setSelectedConnectorId(null)
    viewportRef.current?.setPointerCapture(e.pointerId)
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: panRef.current.x,
      originY: panRef.current.y,
      space: true
    }
    setPanning(true)
  }

  const onPointerMove = (e: ReactPointerEvent) => {
    if (presence?.connected) {
      const world = clientToWorld(e.clientX, e.clientY)
      const x = e.clientX / Math.max(window.innerWidth, 1)
      const y = e.clientY / Math.max(window.innerHeight, 1)
      presence.sendPointer({ x, y, worldX: world.x, worldY: world.y })
    }
    if (toolRef.current === 'connect' && connectFrom && !dragRef.current.active) {
      setConnectCursor(clientToWorld(e.clientX, e.clientY))
    }
    if (frameMoveRef.current) return
    if (!dragRef.current.active) return
    setPan({
      x: dragRef.current.originX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.originY + (e.clientY - dragRef.current.startY)
    })
  }

  const endPan = (e: ReactPointerEvent) => {
    if (frameMoveRef.current) return
    if (!dragRef.current.active) return
    dragRef.current.active = false
    setPanning(false)
    try {
      viewportRef.current?.releasePointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const step =
        e.deltaMode === 1 ? e.deltaY * 4 : e.deltaMode === 2 ? e.deltaY * 20 : e.deltaY

      // Tool mode, or Ctrl/Cmd always forces zoom (Figma shortcut still works)
      const wantZoom =
        toolRef.current === 'zoom' || e.ctrlKey || e.metaKey

      if (wantZoom) {
        zoomAt(e.clientX, e.clientY, zoomRef.current - step * 0.12)
        return
      }

      const nextPan = {
        x: panRef.current.x - e.deltaX,
        y: panRef.current.y - e.deltaY
      }
      panRef.current = nextPan
      setPan(nextPan)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [zoomAt])

  return (
    <div
      ref={viewportRef}
      tabIndex={0}
      className={`board-viewport relative w-full h-full min-h-0 overflow-hidden outline-none ${
        frameMove
          ? 'cursor-grabbing'
          : tool === 'zoom'
            ? 'cursor-zoom-in'
            : tool === 'connect'
              ? 'cursor-crosshair'
              : spaceHeld || tool === 'pan' || panning
                ? 'cursor-grab'
                : 'cursor-default'
      } ${panning || frameMove?.moved ? 'cursor-grabbing' : ''}`}
      style={{
        backgroundColor: 'var(--chrome-bg)',
        backgroundImage:
          'radial-gradient(circle at 1px 1px, var(--chrome-canvas-dot) 1px, transparent 0)',
        backgroundSize: '18px 18px',
        backgroundPosition: `${pan.x}px ${pan.y}px`,
        // Pan / Space / active drag — block browser text selection sticking
        userSelect:
          tool === 'pan' || tool === 'connect' || spaceHeld || panning || frameMove
            ? 'none'
            : undefined,
        WebkitUserSelect:
          tool === 'pan' || tool === 'connect' || spaceHeld || panning || frameMove
            ? 'none'
            : undefined
      }}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endPan}
      onPointerCancel={endPan}
      onClick={() => viewportRef.current?.focus({ preventScroll: true })}
    >
      <div
        className="board-world absolute top-0 left-0 origin-top-left will-change-transform"
        style={{
          width: content.width,
          height: content.height,
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
          transition: panSmooth ? 'transform 280ms ease-out' : undefined
        }}
      >
        {/* Board Section Bounding Boxes and Header Labels */}
        {sections.map((sec) => (
          <div key={sec.id} className="pointer-events-none select-none">
            {/* Visual dashed boundary for multi-screen Flows & UI Components */}
            {(sec.isFlow || sec.isComponent) && (
              <div
                className={`absolute rounded-3xl border-2 border-dashed transition-all ${
                  sec.isComponent
                    ? 'border-indigo-500/25 bg-indigo-500/[0.015]'
                    : 'border-[#36499B]/25 bg-[#36499B]/[0.015]'
                }`}
                style={{
                  left: sec.x - 24,
                  top: sec.y - 32,
                  width: sec.width + 48,
                  height: sec.height + 64
                }}
              />
            )}

            {/* Section Header Label Pill (Zoom-independent constant screen size, double-click to rename) */}
            {(() => {
              const isGrouped = sec.isFlow || sec.isComponent
              const anchorX = isGrouped ? sec.x - 24 : sec.x
              const anchorY = isGrouped ? sec.y - 32 : sec.y
              const labelCounterScale = 1 / Math.max(scale, 0.05)

              return (
                <div
                  className="absolute z-20 pointer-events-auto"
                  style={{
                    left: anchorX,
                    top: anchorY,
                    width: 0,
                    height: 0,
                    transform: `scale(${labelCounterScale})`,
                    transformOrigin: '0 0'
                  }}
                >
                  <div
                    className="absolute bottom-0 left-0 mb-3 flex items-center select-none"
                    onMouseDown={(e) => e.stopPropagation()}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                    onDoubleClick={(e) => {
                      e.stopPropagation()
                      e.preventDefault()
                      setEditingSectionId(sec.id)
                      setEditingSectionTitle(sec.title)
                    }}
                  >
                    <div
                      className={`group inline-flex items-center gap-3 px-4 py-2 rounded-2xl border text-sm font-semibold tracking-tight shadow-sm backdrop-blur-md transition-all cursor-pointer select-none hover:shadow-md ${
                        sec.isComponent
                          ? 'bg-indigo-50/95 dark:bg-indigo-950/90 border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-200 shadow-indigo-500/10 hover:border-indigo-400'
                          : sec.isFlow
                            ? 'bg-[#36499B]/10 dark:bg-[#36499B]/30 border-[#36499B]/35 dark:border-[#36499B]/60 text-[#36499B] dark:text-blue-200 shadow-[#36499B]/10 hover:border-[#36499B]'
                            : 'bg-white/95 dark:bg-slate-900/95 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 shadow-slate-900/5 hover:border-slate-400'
                      }`}
                      title="Nhấp đúp để đổi tên nhóm (Double-click to rename section)"
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                          sec.isComponent
                            ? 'bg-indigo-600 animate-pulse ring-2 ring-indigo-200 dark:ring-indigo-800'
                            : sec.isFlow
                              ? 'bg-[#36499B] animate-pulse ring-2 ring-blue-200 dark:ring-blue-800'
                              : 'bg-slate-400 ring-2 ring-slate-200 dark:ring-slate-700'
                        }`}
                      />

                      {editingSectionId === sec.id ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault()
                            commitSectionRename(sec.id, editingSectionTitle)
                          }}
                          className="inline-flex items-center"
                          onClick={(e) => e.stopPropagation()}
                          onDoubleClick={(e) => e.stopPropagation()}
                          onMouseDown={(e) => e.stopPropagation()}
                          onPointerDown={(e) => e.stopPropagation()}
                        >
                          <input
                            ref={sectionEditInputRef}
                            type="text"
                            value={editingSectionTitle}
                            onChange={(e) => setEditingSectionTitle(e.target.value)}
                            onKeyDown={(e) => {
                              e.stopPropagation()
                              if (e.key === 'Escape') {
                                setEditingSectionId(null)
                              }
                            }}
                            onBlur={() => commitSectionRename(sec.id, editingSectionTitle)}
                            placeholder="Tên nhóm / Section name..."
                            className="px-2.5 py-0.5 text-[14px] font-semibold rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white border-2 border-indigo-500 shadow-sm outline-none ring-2 ring-indigo-500/20 min-w-[200px]"
                            autoFocus
                          />
                        </form>
                      ) : (
                        <span className="text-[14px] font-semibold tracking-tight whitespace-nowrap">
                          {sec.title}
                        </span>
                      )}

                      <span
                        className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
                          sec.isComponent
                            ? 'bg-indigo-600 text-white'
                            : sec.isFlow
                              ? 'bg-[#36499B] text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {sec.badge}
                      </span>

                      {editingSectionId !== sec.id && (
                        <span
                          className="opacity-0 group-hover:opacity-70 transition-opacity text-slate-400 -ml-1"
                          title="Nhấp đúp để đổi tên"
                        >
                          <svg
                            className="w-3.5 h-3.5 inline"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                            />
                          </svg>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })()}
          </div>
        ))}

        {connectorsVisible ? (
          <FlowConnectors
            connectors={connectors}
            resolveAnchor={resolveAnchor}
            clientToWorld={clientToWorld}
            selectedId={selectedConnectorId}
            draftFrom={connectFrom ? resolveAnchor(connectFrom) : null}
            draftCursor={connectCursor}
            onSelect={setSelectedConnectorId}
            onDelete={(id) => {
              removeFlowConnector(id)
              if (selectedConnectorId === id) setSelectedConnectorId(null)
            }}
          />
        ) : null}

        {labFrames.map((frame) => {
          const layout = displayLayouts.find((l) => l.id === frame.id)!
          const selected = frame.id === selectedFrameId
          const FrameComponent = frame.Component
          const showTools = selected && (inspectMode || commentMode)
          const moving = frameMove?.id === frame.id && frameMove.moved
          const connectSource = connectFrom?.frameId === frame.id

          return (
            <BoardArtboard
              key={frame.id}
              frame={frame}
              FrameComponent={FrameComponent}
              layout={layout}
              selected={selected}
              showTools={!!showTools}
              moving={!!moving}
              connectMode={tool === 'connect'}
              connectSource={connectSource}
              artboard={artboard}
              width={width}
              height={height}
              boardZoom={zoom}
              spaceHeld={spaceHeld}
              inspectMode={inspectMode}
              commentMode={commentMode}
              profile={profile}
              comments={comments}
              activeId={activeId}
              onSelectFrame={onSelectFrame}
              onConnectPick={handleConnectPick}
              onRename={handleRename}
              onDuplicate={handleDuplicate}
              onRequestDelete={(id) =>
                setDeleteTarget({
                  id,
                  label: `${frame.shortLabel}${frame.version ? ` ${frame.version}` : ''}`
                })
              }
              onMovePointerDown={(e) => {
                if (tool === 'connect' || spaceHeld || e.altKey) return
                e.preventDefault()
                e.stopPropagation()
                beginFrameMove(frame.id, e.clientX, e.clientY)
              }}
              onResizePointerDown={(e) => {
                if (tool === 'connect' || spaceHeld || e.altKey) return
                beginFrameResize(frame.id, e.clientY, layout.height)
              }}
              onSelectComment={onSelectComment}
              onAddComment={onAddComment}
              onDeleteComment={onDeleteComment}
              onCopied={onCopied}
            />
          )
        })}

        {/* Remote collaborative cursors on canvas */}
        {presence?.peers.map((peer) => {
          if (peer.worldX == null || peer.worldY == null) return null
          const color = `hsl(${peer.hue} 62% 48%)`
          return (
            <div
              key={`peer-cursor-${peer.id}`}
              className="absolute pointer-events-none transition-transform duration-75 ease-out z-[9999]"
              style={{
                left: peer.worldX,
                top: peer.worldY,
                transform: 'translate(-2px, -2px)'
              }}
            >
              <svg width="20" height="24" viewBox="0 0 18 22" fill="none">
                <path
                  d="M1 1L1 18L6.2 13.5L10.5 21L13 19.5L8.5 12.2L15 12.2L1 1Z"
                  fill={color}
                  stroke="white"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
              <span
                className="absolute left-4 top-4 whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-bold text-white shadow-md pointer-events-none"
                style={{ background: color }}
              >
                {peer.name}
              </span>
            </div>
          )
        })}
      </div>

      <div
        data-board-ui="1"
        className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div
          className="lab-chrome-seg lab-chrome-float flex p-0.5 rounded-lg"
          role="tablist"
          aria-label="Canvas tool"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tool === 'select'}
            onClick={() => setTool('select')}
            className={`lab-chrome-seg-btn flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-semibold transition ${
              tool === 'select' ? 'is-active' : ''
            }`}
            title="Con trỏ mặc định — click / tương tác trong frame"
          >
            <MousePointer2 className="w-3.5 h-3.5" />
            Cursor
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tool === 'pan'}
            onClick={() => setTool('pan')}
            className={`lab-chrome-seg-btn flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-semibold transition ${
              tool === 'pan' ? 'is-active' : ''
            }`}
            title="Kéo board (không select text). Space = tạm pan"
          >
            <Hand className="w-3.5 h-3.5" />
            Pan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tool === 'connect'}
            onClick={() => {
              if (!connectorsVisible) {
                setConnectorsVisible(true)
                try {
                  localStorage.setItem('scalably-lab-connectors-visible', '1')
                } catch {
                  /* ignore */
                }
              }
              setTool('connect')
            }}
            className={`lab-chrome-seg-btn flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-semibold transition ${
              tool === 'connect' ? 'is-active' : ''
            }`}
            title="Nối element: click UI page 1 → UI page 2. Kéo chấm trên thanh dọc/ngang để tránh đè UI"
          >
            <Spline className="w-3.5 h-3.5" />
            Connect
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tool === 'zoom'}
            onClick={() => setTool('zoom')}
            className={`lab-chrome-seg-btn flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-semibold transition ${
              tool === 'zoom' ? 'is-active' : ''
            }`}
            title="Scroll để zoom vào con trỏ"
          >
            <ZoomIn className="w-3.5 h-3.5" />
            Zoom
          </button>

          <div className="w-px h-4 bg-slate-300 dark:bg-slate-600 mx-0.5" />

          <button
            type="button"
            onClick={() => {
              clearAllArtboardPins()
              setPinRev((n) => n + 1)
              notifyLabFramesChanged()
            }}
            className="lab-chrome-seg-btn flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-semibold transition hover:bg-slate-100"
            title="Sắp xếp lại các màn hình theo từng khu vực ngay ngắn, dọn sạch mọi chồng đè"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Sắp xếp
          </button>
        </div>
        {tool === 'connect' ? (
          <span
            className="lab-chrome-float h-8 px-2.5 rounded-lg text-[11px] inline-flex items-center max-w-[220px] truncate"
            style={{ color: 'var(--chrome-text-2)' }}
            title={connectFrom?.hint || connectFrom?.selector}
          >
            {connectFrom
              ? `Đích: click element page khác${connectFrom.hint ? ` ← ${connectFrom.hint}` : ''}`
              : 'Nguồn: click element trong page'}
          </span>
        ) : null}
        <div className="lab-chrome-float flex items-center gap-0.5 p-0.5 rounded-lg">
          <button
            type="button"
            className="h-7 w-7 rounded-md text-[14px] font-medium hover:opacity-80"
            style={{ color: 'var(--chrome-text-2)' }}
            title="Zoom out"
            onClick={() => {
              const el = viewportRef.current
              if (!el) return
              const r = el.getBoundingClientRect()
              zoomAt(r.left + r.width / 2, r.top + r.height / 2, zoom - 10)
            }}
          >
            −
          </button>
          <span
            className="min-w-[44px] text-center text-[11px] font-medium tabular-nums"
            style={{ color: 'var(--chrome-text)' }}
          >
            {zoom}%
          </span>
          <button
            type="button"
            className="h-7 w-7 rounded-md text-[14px] font-medium hover:opacity-80"
            style={{ color: 'var(--chrome-text-2)' }}
            title="Zoom in"
            onClick={() => {
              const el = viewportRef.current
              if (!el) return
              const r = el.getBoundingClientRect()
              zoomAt(r.left + r.width / 2, r.top + r.height / 2, zoom + 10)
            }}
          >
            +
          </button>
        </div>
      </div>

      {(() => {
        const flowDockNode = (
          <div
            data-board-ui="1"
            className="flex items-center gap-1.5 pointer-events-auto"
            onPointerDown={(e) => e.stopPropagation()}
          >
            {selectedConnectorId && connectorsVisible ? (
              <button
                type="button"
                className="lab-chrome-float h-8 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5"
                style={{ color: 'var(--chrome-text)' }}
                title="Xóa mũi tên (Delete)"
                onClick={() => {
                  removeFlowConnector(selectedConnectorId)
                  setSelectedConnectorId(null)
                }}
              >
                <Trash2 className="w-3.5 h-3.5 text-red-500" />
                Xóa mũi tên
              </button>
            ) : null}
            {connectors.length > 0 && connectorsVisible && !selectedConnectorId && (
              <button
                type="button"
                className="lab-chrome-float h-8 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                style={{ color: '#EF4444' }}
                title="Xóa tất cả các đường mũi tên hiện có trên Board"
                onClick={() => {
                  clearAllFlowConnectors()
                  setSelectedConnectorId(null)
                }}
              >
                <Trash2 className="w-3.5 h-3.5 text-red-500" />
                Xóa tất cả mũi tên
              </button>
            )}
            <button
              type="button"
              className={`lab-chrome-float h-8 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 ${
                connectorsVisible ? '' : 'opacity-70'
              }`}
              style={{ color: 'var(--chrome-text)' }}
              title={connectorsVisible ? 'Ẩn mũi tên Connect' : 'Hiện mũi tên Connect'}
              aria-pressed={connectorsVisible}
              onClick={toggleConnectorsVisible}
            >
              {connectorsVisible ? (
                <Eye className="w-3.5 h-3.5" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" />
              )}
              {connectorsVisible ? 'Ẩn flow' : 'Hiện flow'}
              {connectors.length > 0 ? (
                <span className="tabular-nums text-[10px] opacity-70">{connectors.length}</span>
              ) : null}
            </button>
          </div>
        )
        return dockEl ? (
          createPortal(flowDockNode, dockEl)
        ) : (
          <div
            data-board-ui="1"
            className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5 pointer-events-auto"
            onPointerDown={(e) => e.stopPropagation()}
          >
            {flowDockNode}
          </div>
        )
      })()}

      {deleteTarget ? (
        <div
          data-board-ui="1"
          className="absolute inset-0 z-20 flex items-center justify-center p-4"
          style={{ background: 'rgba(15, 23, 42, 0.45)' }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-[320px] rounded-2xl border p-4 shadow-2xl"
            style={{
              background: 'var(--chrome-panel)',
              borderColor: 'var(--chrome-border)',
              color: 'var(--chrome-text)'
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="lab-delete-title"
            onClick={(e) => e.stopPropagation()}
          >
            <p id="lab-delete-title" className="text-[14px] font-semibold mb-1">
              Delete frame?
            </p>
            <p className="text-[12px] mb-4" style={{ color: 'var(--chrome-text-2)' }}>
              Xóa <strong style={{ color: 'var(--chrome-text)' }}>{deleteTarget.label}</strong> khỏi
              Lab board. Có thể tạo lại frame tĩnh bằng code; fork/copy sẽ mất trên máy này.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="h-9 px-3 rounded-lg text-[12px] font-semibold border"
                style={{
                  borderColor: 'var(--chrome-border)',
                  color: 'var(--chrome-text-2)',
                  background: 'transparent'
                }}
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="h-9 px-3 rounded-lg text-[12px] font-semibold text-white bg-red-600 hover:bg-red-700"
                onClick={confirmDelete}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

/** One board artboard — owns portal root so Modal stays inside this screen. */
function BoardArtboard({
  frame,
  FrameComponent,
  layout,
  selected,
  showTools,
  moving,
  connectMode,
  connectSource,
  artboard,
  width,
  height,
  boardZoom,
  spaceHeld,
  inspectMode,
  commentMode,
  profile,
  comments,
  activeId,
  onSelectFrame,
  onConnectPick,
  onRename,
  onDuplicate,
  onRequestDelete,
  onMovePointerDown,
  onResizePointerDown,
  onSelectComment,
  onAddComment,
  onDeleteComment,
  onCopied
}: {
  frame: LabFrame
  FrameComponent: ComponentType
  layout: BoardArtboardLayout
  selected: boolean
  showTools: boolean
  moving: boolean
  connectMode: boolean
  connectSource: boolean
  artboard: ArtboardMetrics
  width: number
  height: number
  boardZoom: number
  spaceHeld: boolean
  inspectMode: boolean
  commentMode: boolean
  profile: LabProfile
  comments: LabComment[]
  activeId: string | null
  onSelectFrame: (id: LabFrameId) => void
  onConnectPick: (anchor: FlowElementAnchor) => void
  onRename: (id: string, name: string) => void
  onDuplicate: (id: string) => void
  onRequestDelete: (id: string) => void
  onMovePointerDown: (e: ReactPointerEvent) => void
  onResizePointerDown: (e: ReactPointerEvent) => void
  onSelectComment: (id: string | null) => void
  onAddComment: (text: string, anchor: CommentAnchor, author: CommentAuthor) => void
  onDeleteComment: (id: string) => void
  onCopied: (payload: string) => void
}) {
  const { locale } = useLabLocale()
  const [portalEl, setPortalEl] = useState<HTMLElement | null>(null)

  return (
    <div
      data-board-artboard="1"
      data-frame-id={frame.id}
      className="absolute"
      style={{
        left: layout.x,
        top: layout.y,
        width: layout.width,
        zIndex: moving ? 20 : selected || connectSource ? 5 : 1,
        opacity: moving ? 0.92 : 1
      }}
      onPointerDown={(e) => {
        if (spaceHeld || e.button === 1 || e.altKey) return
        if ((e.target as HTMLElement | null)?.closest?.('[data-artboard-drag="1"]')) return
        if (connectMode) return
        onSelectFrame(frame.id)
      }}
    >
      <ArtboardLabelBar
        frame={frame}
        selected={selected}
        sizeLabel={`${width}×${height}`}
        onSelect={onSelectFrame}
        onRename={onRename}
        onDuplicate={onDuplicate}
        onRequestDelete={onRequestDelete}
        onMovePointerDown={onMovePointerDown}
      />

      <div
        ref={setPortalEl}
        data-lang={locale}
        className={`design-lab-root relative overflow-auto shadow-2xl bg-[var(--lab-bg-page)] transition-[box-shadow,outline] ${
          connectSource
            ? 'outline outline-2 outline-[var(--chrome-brand,#36499B)] outline-offset-2 border border-[var(--chrome-brand,#36499B)]/50'
            : selected
              ? 'outline outline-2 outline-[#8B5CF6] outline-offset-2 border border-[#8B5CF6]/40'
              : 'border border-white/10 hover:border-white/25'
        }`}
        style={{
          width: layout.width,
          height: layout.height,
          maxHeight: layout.height,
          borderRadius: artboard.radius
        }}
      >
        <ConnectPickLayer
          enabled={connectMode}
          frameId={frame.id}
          isSource={connectSource}
          onPick={onConnectPick}
        >
          <LabPortalProvider container={portalEl}>
            {showTools ? (
              <InspectOverlay
                enabled={inspectMode && selected}
                screen={{
                  id: frame.id,
                  label: `${frame.shortLabel}${frame.version ? ` ${frame.version}` : ''}`
                }}
                onCopied={onCopied}
              >
                <CommentOverlay
                  frameId={frame.id}
                  enabled={commentMode && selected}
                  profile={profile}
                  comments={comments}
                  activeId={activeId}
                  onSelect={onSelectComment}
                  onAdd={onAddComment}
                  onDelete={onDeleteComment}
                  boardZoom={boardZoom}
                >
                  <FrameComponent />
                </CommentOverlay>
              </InspectOverlay>
            ) : (
              <div>
                <FrameComponent />
              </div>
            )}
          </LabPortalProvider>
        </ConnectPickLayer>

        {/* When NOT selected and not in connect mode: click anywhere on the artboard selects it! */}
        {!selected && !connectMode && (
          <div
            className="absolute inset-0 z-30 cursor-pointer bg-transparent"
            title="Click to select this screen"
            onPointerDown={(e) => {
              if (spaceHeld || e.button !== 0 || e.altKey) return
              e.preventDefault()
              e.stopPropagation()
              onSelectFrame(frame.id)
            }}
          />
        )}

        {/* Figma-style Bottom Resize Handle (Chỉnh chiều dài/cao màn hình) */}
        {selected && !connectMode && (
          <div
            className="absolute -bottom-3 left-0 right-0 h-6 flex items-center justify-center cursor-ns-resize group/resizer z-30 select-none"
            title="Kéo thanh này để chỉnh chiều dài màn hình (Drag to resize height)"
            onPointerDown={(e) => {
              if (e.button !== 0) return
              e.preventDefault()
              e.stopPropagation()
              onResizePointerDown(e)
            }}
          >
            <div className="w-20 h-1.5 rounded-full bg-[#8B5CF6] group-hover/resizer:h-2 group-hover/resizer:w-28 transition-all shadow-md flex items-center justify-center border border-white">
              <div className="w-8 h-0.5 bg-white rounded-full opacity-90" />
            </div>
            {/* Tooltip showing current height while hovering or resizing */}
            <div className="absolute -bottom-5 px-1.5 py-0.5 rounded-xs bg-[#1E1B4B] text-white text-[9px] font-mono opacity-0 group-hover/resizer:opacity-100 transition-opacity pointer-events-none shadow-xs">
              H: {Math.round(layout.height)}px
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
