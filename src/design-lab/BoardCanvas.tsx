import {
  Component,
  memo,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ErrorInfo,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode
} from 'react'
import { Eye, EyeOff, Hand, LayoutGrid, MousePointer2, Pencil, Play, Spline, SquareDashed, Trash2, ZoomIn } from 'lucide-react'
import { usePresenceOptional, usePresencePeers } from '../presence/PresenceContext'
import { ArtboardLabelBar } from './ArtboardLabelBar'
import { ArtboardSlotCard } from './ArtboardSlotCard'
import {
  addArtboardSlot,
  findClearRowOrigin,
  getActiveTargetSlotId,
  slotCoversArtboard,
  loadArtboardSlots,
  removeArtboardSlot,
  setActiveTargetSlotId,
  updateArtboardSlot,
  LAB_SLOTS_CHANGED,
  type ArtboardSlot
} from './slots'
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
import type { ElementComputedSpecs } from './elementSpecs'
import type { ElementSelectHandler } from './elementSelection'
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
  setFrameDimensions,
  type FrameViewport
} from './frameMeta'
import { deleteFork, duplicateFork, renameFork } from './forks'
import { LAB_ARTBOARD_SWAP, removeGeneratingSessionsByIds } from './generating'
import {
  isBuiltInWorkspace,
  loadActiveWorkspaceId,
  removeCustomWorkspaceFrameIds
} from './workspaces'
import { LabPortalProvider } from './labPortal'
import { useLabLocale } from './labLocale'
import { useLabFrames } from './useLabFrames'
import type { CommentAnchor, CommentAuthor, LabComment } from './comments'
import type { LabProfile } from './profile'
import type { LabFrame, LabFrameId } from './types'
import { downloadFigmaSvg, findLabFrameRootElement } from './exportToFigma'
import { showPlaygroundToast } from '../utils/toast'
import { clearPendingBoardPanId, getPendingBoardPanId } from './boardPanIntent'

type BoardTool = 'select' | 'interact' | 'pan' | 'zoom' | 'connect' | 'slot'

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

/** Survive Fast Refresh remounts & page reloads so canvas view position is preserved. */
const CAMERA_PAN_KEY = 'scalably-lab-board-pan'

function loadSavedBoardCamera(): { pan: { x: number; y: number }; hasSaved: boolean } {
  try {
    const raw = localStorage.getItem(CAMERA_PAN_KEY)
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
  return { pan: { x: 40, y: 40 }, hasSaved: false }
}

const savedInitialCamera = loadSavedBoardCamera()

const boardCameraMemory: {
  pan: { x: number; y: number }
  lastPannedTo: string | null
  hasSavedPan: boolean
} = {
  pan: savedInitialCamera.pan,
  lastPannedTo: null,
  hasSavedPan: savedInitialCamera.hasSaved
}

function saveBoardCameraPan(pan: { x: number; y: number }) {
  boardCameraMemory.pan = pan
  try {
    localStorage.setItem(CAMERA_PAN_KEY, JSON.stringify(pan))
  } catch {
    /* ignore */
  }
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
  /** Active Lab viewport — resize/save only touches this size bucket. */
  viewport?: FrameViewport
  zoom: number
  onZoomChange: (zoom: number) => void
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

export function BoardCanvas({
  selectedFrameId,
  onSelectFrame,
  artboard,
  viewport = 'desktop',
  zoom,
  onZoomChange,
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
  const viewportRef = useRef<HTMLDivElement>(null)
  const boardWorldRef = useRef<HTMLDivElement>(null)
  const presence = usePresenceOptional()
  const { t } = useLabLocale()
  const [pan, setPan] = useState(() => boardCameraMemory.pan)
  const panRef = useRef(pan)
  const [localZoom, setLocalZoom] = useState(zoom)
  const zoomRef = useRef(zoom)
  const zoomLabelRef = useRef<HTMLSpanElement>(null)
  /** Latch mounted frames so zooming in/out never unmounts & reloads already-mounted frames. */
  const everMountedIdsRef = useRef<Set<string>>(new Set())
  /** True while pan/zoom is driven via DOM only — skip React sync that would thrash artboards. */
  const cameraGestureRef = useRef(false)
  if (!cameraGestureRef.current) {
    panRef.current = pan
    zoomRef.current = localZoom
  }
  boardCameraMemory.pan = panRef.current

  useEffect(() => {
    if (cameraGestureRef.current) return
    setLocalZoom(zoom)
    zoomRef.current = zoom
  }, [zoom])

  const zoomSyncTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const cameraSaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const cameraReactSyncTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const applyCameraDom = useCallback(() => {
    const world = boardWorldRef.current
    const vp = viewportRef.current
    const { x, y } = panRef.current
    const z = zoomRef.current
    const scale = z / 100
    if (world) {
      world.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`
      // Comment pins read this for inverse screen-scale without React re-renders.
      world.style.setProperty('--lab-board-zoom', String(z))
      // Shed heavy backdrop-blur / nested overflow-auto / shadow-2xl GPU layers below 35% zoom
      // so Chrome's compositor tile cache does not overflow and blank out sidebars/frames.
      world.dataset.lowZoom = z < 35 ? '1' : '0'
    }
    if (vp) {
      vp.style.backgroundPosition = `${x}px ${y}px`
    }
    if (zoomLabelRef.current) {
      zoomLabelRef.current.textContent = `${Math.round(z)}%`
    }
  }, [])

  /** End of zoom gesture: one parent sync for header select / localStorage — never every wheel tick. */
  const flushZoomToParent = useCallback(() => {
    const rounded = Math.round(zoomRef.current)
    if (Math.abs(zoomRef.current - rounded) >= 0.01) {
      zoomRef.current = rounded
    }
    // Commit live pan into React BEFORE clearing the gesture flag.
    // Otherwise setLocalZoom re-renders with cameraGestureRef=false and the
    // render-phase sync overwrites panRef with stale `pan`, snapping the camera.
    // Zoom-out diverges pan farther from the stale origin → much larger flicker.
    const nextPan = { x: panRef.current.x, y: panRef.current.y }
    panRef.current = nextPan
    applyCameraDom()
    setPan(nextPan)
    saveBoardCameraPan(nextPan)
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
      if (cameraSaveTimeoutRef.current) clearTimeout(cameraSaveTimeoutRef.current)
      if (cameraReactSyncTimeoutRef.current) clearTimeout(cameraReactSyncTimeoutRef.current)
    }
  }, [])

  const dragRef = useRef<{
    active: boolean
    startX: number
    startY: number
    originX: number
    originY: number
    space: boolean
  }>({ active: false, startX: 0, startY: 0, originX: 0, originY: 0, space: false })
  const rafPanRef = useRef<number>(0)
  const rafMoveRef = useRef<number>(0)

  useEffect(() => {
    return () => {
      if (rafPanRef.current) cancelAnimationFrame(rafPanRef.current)
      if (rafMoveRef.current) cancelAnimationFrame(rafMoveRef.current)
    }
  }, [])
  const [spaceHeld, setSpaceHeld] = useState(false)
  const [panning, setPanning] = useState(false)
  const [tool, setTool] = useState<BoardTool>(() => {
    try {
      const saved = localStorage.getItem('scalably-lab-shared-tool')
      if (saved === 'select' || saved === 'interact' || saved === 'pan') return saved
    } catch {
      /* ignore */
    }
    return 'select'
  })
  useEffect(() => {
    if (tool === 'select' || tool === 'interact' || tool === 'pan') {
      try {
        localStorage.setItem('scalably-lab-shared-tool', tool)
      } catch {
        /* ignore */
      }
    }
  }, [tool])
  const toolRef = useRef<BoardTool>(tool)
  toolRef.current = tool

  const width = artboard.width || 1280
  const height = artboard.maxHeight ?? artboard.minHeight
  const { frames: labFrames, rev: labRev } = useLabFrames(selectedFrameId)
  const [pinRev, setPinRev] = useState(0)
  const layouts = useMemo(
    () => layoutBoardArtboards(labFrames, width, height, viewport),
    [labFrames, width, height, pinRev, labRev, viewport]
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
  const [exportForceMountAll, setExportForceMountAll] = useState(false)

  useEffect(() => {
    const onForceMount = (e: Event) => {
      setExportForceMountAll(!!(e as CustomEvent).detail)
    }
    window.addEventListener('scalably-lab-export-mount-all', onForceMount)
    return () => window.removeEventListener('scalably-lab-export-mount-all', onForceMount)
  }, [])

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

  const [slots, setSlots] = useState<ArtboardSlot[]>(() => loadArtboardSlots())
  const [activeTargetSlotId, setActiveTargetSlotIdState] = useState<string | null>(() => getActiveTargetSlotId())
  const [slotMove, setSlotMove] = useState<{
    id: string
    originX: number
    originY: number
    startClientX: number
    startClientY: number
    dx: number
    dy: number
  } | null>(null)
  const slotMoveRef = useRef(slotMove)
  slotMoveRef.current = slotMove

  useEffect(() => {
    const sync = () => {
      setSlots(loadArtboardSlots())
      setActiveTargetSlotIdState(getActiveTargetSlotId())
    }
    window.addEventListener(LAB_SLOTS_CHANGED, sync)
    return () => window.removeEventListener(LAB_SLOTS_CHANGED, sync)
  }, [])

  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      const isTyping = !!(e.target as HTMLElement | null)?.closest?.('input,textarea,[contenteditable]')
      if (isTyping) return
      if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        setTool((t) => (t === 'slot' ? 'select' : 'slot'))
      }
      if (e.key === 'v' || e.key === 'V') {
        setTool('select')
      }
      if (e.key === 'Escape') {
        setTool('select')
      }
    }
    window.addEventListener('keydown', handleGlobalKey)
    return () => window.removeEventListener('keydown', handleGlobalKey)
  }, [])

  const beginSlotMove = useCallback((e: ReactPointerEvent, slotId: string) => {
    const s = slots.find((sl) => sl.id === slotId)
    if (!s) return
    e.preventDefault()
    e.stopPropagation()
    const nextMove = {
      id: slotId,
      originX: s.x,
      originY: s.y,
      startClientX: e.clientX,
      startClientY: e.clientY,
      dx: 0,
      dy: 0
    }
    slotMoveRef.current = nextMove
    setSlotMove(nextMove)

    const onWinMove = (ev: PointerEvent) => {
      if (!slotMoveRef.current) return
      const sScale = zoomRef.current / 100
      const dx = (ev.clientX - slotMoveRef.current.startClientX) / sScale
      const dy = (ev.clientY - slotMoveRef.current.startClientY) / sScale
      const updated = { ...slotMoveRef.current, dx, dy }
      slotMoveRef.current = updated
      setSlotMove(updated)
    }

    const onWinUp = () => {
      window.removeEventListener('pointermove', onWinMove)
      window.removeEventListener('pointerup', onWinUp)
      window.removeEventListener('pointercancel', onWinUp)
      const cur = slotMoveRef.current
      if (cur && (Math.abs(cur.dx) > 2 || Math.abs(cur.dy) > 2)) {
        updateArtboardSlot(cur.id, {
          x: Math.round(cur.originX + cur.dx),
          y: Math.round(cur.originY + cur.dy)
        })
      }
      slotMoveRef.current = null
      setSlotMove(null)
    }

    window.addEventListener('pointermove', onWinMove)
    window.addEventListener('pointerup', onWinUp)
    window.addEventListener('pointercancel', onWinUp)
  }, [slots])

  const handleOpenBriefForSlot = useCallback((slot: ArtboardSlot) => {
    setActiveTargetSlotId(slot.id)
    window.dispatchEvent(new CustomEvent('scalably-open-brief', { detail: { slotId: slot.id } }))
  }, [])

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

  const [panSmooth, setPanSmooth] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; label: string } | null>(null)
  const [deleteFlowTarget, setDeleteFlowTarget] = useState<BoardSection | null>(null)
  /** Only auto-pan when selection changes — not on HMR or initial page reload when canvas position was saved. */
  const lastPannedToRef = useRef<string | null>(
    boardCameraMemory.lastPannedTo || (boardCameraMemory.hasSavedPan ? selectedFrameId : null)
  )

  // Gen artboard → ready frame: keep the same screen position (no jump).
  // Also pin lastPannedTo to the ready id so selection change does NOT auto-pan to board[0].
  useEffect(() => {
    const onSwap = (e: Event) => {
      const detail = (
        e as CustomEvent<{
          fromX?: number
          toX?: number
          fromY?: number
          toY?: number
          toId?: string
          forcePan?: boolean
        }>
      ).detail
      if (detail?.toId) {
        if (detail.forcePan) {
          lastPannedToRef.current = null
          boardCameraMemory.lastPannedTo = null
          window.dispatchEvent(
            new CustomEvent('scalably-lab-pan-to-frame', { detail: { frameId: detail.toId } })
          )
          return
        }
        lastPannedToRef.current = detail.toId
        boardCameraMemory.lastPannedTo = detail.toId
      }
      if (detail?.fromX == null || detail?.toX == null) return
      const zoomScale = zoomRef.current / 100
      const deltaX = (detail.fromX - detail.toX) * zoomScale
      const deltaY =
        detail.fromY != null && detail.toY != null ? (detail.fromY - detail.toY) * zoomScale : 0
      if (Math.abs(deltaX) < 1 && Math.abs(deltaY) < 1) return
      setPanSmooth(true)
      const next = { x: panRef.current.x + deltaX, y: panRef.current.y + deltaY }
      panRef.current = next
      saveBoardCameraPan(next)
      setPan(next)
      applyCameraDom()
      window.setTimeout(() => setPanSmooth(false), 320)
    }
    window.addEventListener(LAB_ARTBOARD_SWAP, onSwap)
    return () => window.removeEventListener(LAB_ARTBOARD_SWAP, onSwap)
  }, [applyCameraDom])

  const handleRename = useCallback((id: string, name: string) => {
    if (id.startsWith('fork-')) renameFork(id, name)
    else renameLabFrame(id, name)
  }, [])

  const handleDuplicate = useCallback(
    async (id: string) => {
      if (id.startsWith('fork-')) {
        const fork = duplicateFork(id)
        if (fork) onSelectFrame(fork.id)
        return
      }
      const source = labFrames.find((f) => f.id === id)
      if (!source) return

      try {
        const res = await fetch('/__duplicate-frame', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sourceFrameId: id })
        })
        const data = await res.json()
        if (data.ok && data.newFrameId) {
          const sourceLayout = layoutsById.get(id)
          if (sourceLayout) {
            const nextX = sourceLayout.x + sourceLayout.width + 48
            const nextY = sourceLayout.y
            pinArtboardPosition(data.newFrameId, nextX, nextY)
          }
          window.dispatchEvent(new Event('scalably-lab-frames-changed'))
          onSelectFrame(data.newFrameId)
          return
        }
      } catch (err) {
        console.warn('Real file duplication failed, fallback to in-memory duplicate:', err)
      }

      const dup = duplicateLabFrame({
        sourceFrameId: id,
        title: source.title,
        shortLabel: source.shortLabel,
        version: source.version
      })
      onSelectFrame(dup.id)
    },
    [labFrames, layoutsById, onSelectFrame]
  )

  const confirmDeleteFlow = useCallback(
    (mode: 'workspace' | 'permanent') => {
      if (!deleteFlowTarget) return
      const deletableIds = deleteFlowTarget.frameIds.filter((id) => id !== 'welcome')
      if (!deletableIds.length) {
        setDeleteFlowTarget(null)
        return
      }
      const dropSet = new Set(deletableIds)
      const remaining = labFrames.filter((f) => !dropSet.has(f.id))
      const activeWsId = loadActiveWorkspaceId()

      if (mode === 'workspace' && !isBuiltInWorkspace(activeWsId)) {
        removeCustomWorkspaceFrameIds(activeWsId, deletableIds)
      } else {
        const genIds: string[] = []
        const staticIds: string[] = []
        for (const id of deletableIds) {
          if (id.startsWith('fork-')) {
            deleteFork(id)
          } else if (id.startsWith('gen-')) {
            genIds.push(id)
          } else {
            hideLabFrame(id)
            staticIds.push(id)
          }
        }
        if (genIds.length) removeGeneratingSessionsByIds(genIds)
        if (!isBuiltInWorkspace(activeWsId)) {
          removeCustomWorkspaceFrameIds(activeWsId, deletableIds)
        }
        if (staticIds.length) {
          fetch('/__delete-frame', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ frameIds: staticIds })
          }).catch((e) => console.error('[BoardCanvas] delete flow error:', e))
        }
      }

      setDeleteFlowTarget(null)
      if (dropSet.has(selectedFrameId)) {
        onSelectFrame(remaining[0]?.id || 'welcome')
      }
    },
    [deleteFlowTarget, labFrames, onSelectFrame, selectedFrameId]
  )

  const confirmDelete = useCallback(() => {
    if (!deleteTarget) return
    if (deleteTarget.id === 'welcome' || (labFrames.length <= 1 && isBuiltInWorkspace(loadActiveWorkspaceId()))) {
      setDeleteTarget(null)
      return
    }
    const { id } = deleteTarget
    const remaining = labFrames.filter((f) => f.id !== id)
    if (id.startsWith('fork-')) {
      deleteFork(id)
    } else if (id.startsWith('gen-')) {
      removeGeneratingSessionsByIds([id])
    } else {
      hideLabFrame(id)
      // Call permanent delete endpoint to remove from registry.ts and delete file from disk
      fetch('/__delete-frame', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ frameId: id })
      }).catch((e) => console.error('[BoardCanvas] delete error:', e))
    }
    setDeleteTarget(null)
    if (id === selectedFrameId) {
      onSelectFrame(remaining[0]?.id || 'welcome')
    }
  }, [deleteTarget, labFrames, onSelectFrame, selectedFrameId])

  const panToWorldRect = useCallback((target: { x: number; y: number; width: number; height: number }) => {
    if (!viewportRef.current) return
    const rect = viewportRef.current.getBoundingClientRect()
    const currentScale = zoomRef.current / 100
    const targetX = rect.width / 2 - (target.x + target.width / 2) * currentScale
    const targetY = rect.height / 2 - (target.y + Math.min(target.height, 800) / 2) * currentScale
    cameraGestureRef.current = false
    setPanSmooth(true)
    const nextPan = { x: targetX, y: targetY }
    panRef.current = nextPan
    setPan(nextPan)
    saveBoardCameraPan(nextPan)
    window.setTimeout(() => setPanSmooth(false), 380)
  }, [])

  const pendingPanFrameIdRef = useRef<string | null>(null)

  const panToFrame = useCallback(
    (frameId: string) => {
      if (!layoutsById.size) {
        pendingPanFrameIdRef.current = frameId
        return
      }
      const target = layoutsById.get(frameId)
      if (!target) {
        pendingPanFrameIdRef.current = frameId
        return
      }
      pendingPanFrameIdRef.current = null
      panToWorldRect(target)
    },
    [layoutsById, panToWorldRect]
  )

  useEffect(() => {
    const pending = pendingPanFrameIdRef.current
    if (!pending) return
    const target = layoutsById.get(pending)
    if (!target) return
    pendingPanFrameIdRef.current = null
    lastPannedToRef.current = pending
    boardCameraMemory.lastPannedTo = pending
    panToWorldRect(target)
  }, [layoutsById, panToWorldRect])

  // Listen for explicit pan-to-frame / pan-to-rect commands (demo, search, slots)
  useEffect(() => {
    const handlePanEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ frameId: string }>).detail
      if (detail?.frameId) {
        panToFrame(detail.frameId)
      }
    }
    const handlePanRect = (e: Event) => {
      const detail = (e as CustomEvent<{ x: number; y: number; width: number; height: number }>).detail
      if (detail && Number.isFinite(detail.x) && Number.isFinite(detail.y)) {
        panToWorldRect({
          x: detail.x,
          y: detail.y,
          width: detail.width || 1280,
          height: detail.height || 800
        })
      }
    }

    window.addEventListener('scalably-lab-pan-to-frame', handlePanEvent)
    window.addEventListener('scalably-lab-pan-to-rect', handlePanRect)
    return () => {
      window.removeEventListener('scalably-lab-pan-to-frame', handlePanEvent)
      window.removeEventListener('scalably-lab-pan-to-rect', handlePanRect)
    }
  }, [panToFrame, panToWorldRect])

  /** Smoothly fly camera to selected artboard when selection changes, or if selected frame is off-screen on mount */
  useEffect(() => {
    if (!selectedFrameId) return
    let rafId = 0
    let attempts = 0
    const tryPan = () => {
      const target = layoutsById.get(selectedFrameId)
      const pendingIntent = getPendingBoardPanId()
      const hasExplicitPanIntent = pendingIntent === selectedFrameId
      if (!target) return

      const vp = viewportRef.current
      if (!vp) return
      const rect = vp.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) {
        if (attempts < 30) {
          attempts += 1
          rafId = requestAnimationFrame(tryPan)
        }
        return
      }

      if (hasExplicitPanIntent || lastPannedToRef.current !== selectedFrameId) {
        lastPannedToRef.current = selectedFrameId
        boardCameraMemory.lastPannedTo = selectedFrameId
        panToWorldRect(target)
        if (hasExplicitPanIntent) {
          clearPendingBoardPanId(selectedFrameId)
        }
        return
      }

      const scale = zoomRef.current / 100
      const left = target.x * scale + panRef.current.x
      const right = left + target.width * scale
      const top = target.y * scale + panRef.current.y
      const bottom = top + Math.min(target.height, 800) * scale
      const isVisible =
        right >= 160 && left <= rect.width - 160 && bottom >= 120 && top <= rect.height - 160
      if (!isVisible) {
        panToWorldRect(target)
      }
    }
    tryPan()
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [selectedFrameId, layoutsById, panToWorldRect])

  const onKeyDown = useCallback((e: ReactKeyboardEvent) => {
    // Never intercept keyboard actions when user is typing in any input or textarea
    const isTyping = !!(e.target as HTMLElement | null)?.closest?.('input,textarea,[contenteditable]')
    if (isTyping) return

    if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault()
      setTool((t) => (t === 'slot' ? 'select' : 'slot'))
    }
    if (e.key === 'v' || e.key === 'V') {
      setTool('select')
    }
    if (e.key === 'i' || e.key === 'I') {
      setTool('interact')
      onSelectElement?.(null)
    }

    if (e.code === 'Space' && !e.repeat) {
      e.preventDefault()
      setSpaceHeld(true)
    }
    if (
      (e.key === 'Delete' || e.key === 'Backspace') &&
      selectedConnectorId
    ) {
      e.preventDefault()
      removeFlowConnector(selectedConnectorId)
      setSelectedConnectorId(null)
    }
    if (e.key === 'Escape') {
      setTool('select')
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

      // DOM-only during gesture — no setState / no artboard remount on each wheel tick
      cameraGestureRef.current = true
      applyCameraDom()

      if (cameraSaveTimeoutRef.current) clearTimeout(cameraSaveTimeoutRef.current)
      cameraSaveTimeoutRef.current = setTimeout(() => {
        saveBoardCameraPan(panRef.current)
      }, 150)

      // Sync zoom % label/select only after gesture idle (not every tick)
      if (zoomSyncTimeoutRef.current) clearTimeout(zoomSyncTimeoutRef.current)
      zoomSyncTimeoutRef.current = setTimeout(() => {
        flushZoomToParent()
      }, 220)
    },
    [applyCameraDom, flushZoomToParent]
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
      const layout = layoutsById.get(id)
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
        if (!rafMoveRef.current) {
          rafMoveRef.current = requestAnimationFrame(() => {
            rafMoveRef.current = 0
            setFrameMove(frameMoveRef.current)
          })
        }
      }
      const onWinUp = () => {
        if (rafMoveRef.current) {
          cancelAnimationFrame(rafMoveRef.current)
          rafMoveRef.current = 0
        }
        window.removeEventListener('pointermove', onWinMove)
        window.removeEventListener('pointerup', onWinUp)
        window.removeEventListener('pointercancel', onWinUp)
        finishFrameMove()
      }
      window.addEventListener('pointermove', onWinMove)
      window.addEventListener('pointerup', onWinUp)
      window.addEventListener('pointercancel', onWinUp)
    },
    [layoutsById, onSelectFrame, finishFrameMove]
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
          setFrameDimensions(frameResizeRef.current.id, { height: finalH }, viewport)
          setFrameResize(null)
          frameResizeRef.current = null
        }
      }

      window.addEventListener('pointermove', onWinMove)
      window.addEventListener('pointerup', onWinUp)
      window.addEventListener('pointercancel', onWinUp)
    },
    [viewport]
  )

  const onPointerDown = (e: ReactPointerEvent) => {
    const t = e.target as HTMLElement | null
    if (t?.closest?.('[data-board-ui="1"]')) return
    // Artboard drag starts from label via beginFrameMove — ignore here

    const middle = e.button === 1
    const onFrame = !!t?.closest?.('.design-lab-root') || !!t?.closest?.('[data-board-artboard="1"]')
    const onSlot = !!t?.closest?.('[data-artboard-slot="1"]')
    const toolNow = toolRef.current

    if (toolNow === 'slot' && e.button === 0 && !spaceHeld && !e.altKey) {
      if (!onSlot && !onFrame) {
        const world = clientToWorld(e.clientX, e.clientY)
        let x = Math.round(world.x - 640)
        let y = Math.round(world.y - 100)
        if (slotCoversArtboard(x, y, 1280, 800)) {
          const free = findClearRowOrigin(1, 1280, 800)
          x = free.x
          y = free.y
        }
        const newSlot: ArtboardSlot = {
          id: `slot-${Date.now()}`,
          title: `Slot #${slots.length + 1}`,
          x,
          y,
          width: 1280,
          height: 800,
          preset: 'desktop',
          createdAt: new Date().toISOString()
        }
        addArtboardSlot(newSlot)
        setTool('select')
      }
      return
    }

    if (toolNow === 'connect' && e.button === 0 && !spaceHeld && !e.altKey) {
      if (!onFrame) {
        setConnectFrom(null)
        setConnectCursor(null)
        setSelectedConnectorId(null)
      }
      return
    }

    if (!onFrame && !onSlot && e.button === 0) {
      onSelectElement?.(null)
    }

    // Pan tool: drag anywhere. Select: only empty canvas (Space/Alt still pan).
    const leftPan =
      e.button === 0 &&
      (spaceHeld ||
        e.altKey ||
        toolNow === 'pan' ||
        (toolNow === 'select' && !onFrame && !onSlot))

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
    // Cursor via DOM so we don't wait on React commit during the first drag frames
    viewportRef.current?.classList.add('is-panning')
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

  const endPan = (e: ReactPointerEvent) => {
    if (frameMoveRef.current) return
    if (!dragRef.current.active) return
    dragRef.current.active = false
    setPanning(false)
    viewportRef.current?.classList.remove('is-panning')
    if (rafPanRef.current) {
      cancelAnimationFrame(rafPanRef.current)
      rafPanRef.current = 0
    }
    applyCameraDom()
    // Commit pan into React so a later zoom flush / unrelated re-render cannot
    // clobber panRef with a stale `pan` and snap the camera.
    const nextPan = { x: panRef.current.x, y: panRef.current.y }
    setPan(nextPan)
    saveBoardCameraPan(nextPan)
    cameraGestureRef.current = false
    try {
      viewportRef.current?.releasePointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
  }

  // Persist camera pan on unload or component unmount
  useEffect(() => {
    const handleBeforeUnload = () => {
      saveBoardCameraPan(panRef.current)
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      saveBoardCameraPan(panRef.current)
    }
  }, [])

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    let wheelSaveTimeout: ReturnType<typeof setTimeout> | null = null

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
      cameraGestureRef.current = true
      if (wheelSaveTimeout) clearTimeout(wheelSaveTimeout)
      wheelSaveTimeout = setTimeout(() => {
        saveBoardCameraPan(panRef.current)
      }, 150)

      if (!rafPanRef.current) {
        rafPanRef.current = requestAnimationFrame(() => {
          rafPanRef.current = 0
          applyCameraDom()
        })
      }
      // Pan is DOM-only during the gesture — commit pan once on idle so a later
      // zoom flush / re-render cannot clobber panRef with stale React `pan`.
      if (cameraReactSyncTimeoutRef.current) {
        clearTimeout(cameraReactSyncTimeoutRef.current)
        cameraReactSyncTimeoutRef.current = null
      }
      cameraReactSyncTimeoutRef.current = setTimeout(() => {
        const committed = { x: panRef.current.x, y: panRef.current.y }
        setPan(committed)
        saveBoardCameraPan(committed)
        cameraGestureRef.current = false
      }, 120)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      if (wheelSaveTimeout) clearTimeout(wheelSaveTimeout)
      el.removeEventListener('wheel', onWheel)
    }
  }, [zoomAt, applyCameraDom])

  const handleRequestDeleteFrame = useCallback(
    (id: string) => {
      const f = labFrames.find((x) => x.id === id)
      setDeleteTarget({
        id,
        label: f ? `${f.shortLabel}${f.version ? ` ${f.version}` : ''}` : id
      })
    },
    [labFrames]
  )

  const handleFrameMoveStart = useCallback(
    (id: string, e: ReactPointerEvent) => {
      if (tool === 'connect' || spaceHeld || e.altKey) return
      e.preventDefault()
      e.stopPropagation()
      beginFrameMove(id, e.clientX, e.clientY)
    },
    [tool, spaceHeld, beginFrameMove]
  )

  const handleFrameResizeStart = useCallback(
    (id: string, clientY: number, currentH: number) => {
      if (tool === 'connect' || spaceHeld) return
      beginFrameResize(id, clientY, currentH)
    },
    [tool, spaceHeld, beginFrameResize]
  )

  return (
    <div
      ref={viewportRef}
      tabIndex={0}
      className={`board-viewport relative w-full h-full min-h-0 overflow-hidden outline-none ${
        frameMove || slotMove
          ? 'cursor-grabbing'
          : tool === 'zoom'
            ? 'cursor-zoom-in'
            : tool === 'connect' || tool === 'slot'
              ? 'cursor-crosshair'
              : spaceHeld || tool === 'pan' || panning
                ? 'cursor-grab'
                : 'cursor-default'
      } ${panning || frameMove?.moved || slotMove ? 'cursor-grabbing' : ''} [&.is-panning]:cursor-grabbing`}
      style={{
        backgroundColor: 'var(--chrome-bg)',
        backgroundImage:
          'radial-gradient(circle at 1px 1px, var(--chrome-canvas-dot) 1px, transparent 0)',
        backgroundSize: '18px 18px',
        // backgroundPosition is owned by applyCameraDom (gesture + layout sync)
        // Pan / Space / inspect multi-select / active drag — block browser text selection sticking
        userSelect:
          inspectMode ||
          tool === 'pan' ||
          tool === 'connect' ||
          tool === 'slot' ||
          spaceHeld ||
          panning ||
          frameMove ||
          slotMove
            ? 'none'
            : undefined,
        WebkitUserSelect:
          inspectMode ||
          tool === 'pan' ||
          tool === 'connect' ||
          tool === 'slot' ||
          spaceHeld ||
          panning ||
          frameMove ||
          slotMove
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
        ref={boardWorldRef}
        className="board-world absolute top-0 left-0 origin-top-left"
        style={{
          width: content.width,
          height: content.height,
          // Transform + --lab-board-zoom owned by applyCameraDom only.
          // Do NOT bind --lab-board-zoom to React `localZoom` here — mid-gesture
          // re-renders would reset the CSS var to a stale value and flicker pins.
          transition: panSmooth ? 'transform 280ms ease-out' : undefined
        }}
      >
        {/* Figma-Grade Canvas Sections: Clean Typography Header & Spacious Bounding Box */}
        {sections.map((sec) => {
          const isComp = sec.isComponent
          const isFlow = sec.isFlow
          const isRedesign = sec.id.includes('redesign')
          const isFork = sec.id.includes('fork')

          const containerBorderClass = isComp
            ? 'border-indigo-500/30 bg-indigo-500/[0.02]'
            : isFlow
              ? 'border-[#36499B]/30 bg-[#36499B]/[0.02]'
              : isRedesign
                ? 'border-blue-600/30 bg-blue-600/[0.02]'
                : isFork
                  ? 'border-amber-500/25 bg-amber-500/[0.015]'
                  : 'border-slate-300/40 dark:border-slate-700/40 bg-slate-500/[0.012]'

          const dotColorClass = isComp
            ? 'bg-indigo-600 dark:bg-indigo-400'
            : isFlow
              ? 'bg-[#36499B] dark:bg-blue-400'
              : isRedesign
                ? 'bg-blue-600 dark:bg-blue-400'
                : isFork
                  ? 'bg-amber-500 dark:bg-amber-400'
                  : 'bg-slate-400 dark:bg-slate-500'

          const badgeClass = isComp
            ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800'
            : isFlow
              ? 'bg-[#E1EAF8] dark:bg-blue-950/80 text-[#36499B] dark:text-blue-300 border-[#36499B]/30 dark:border-blue-800'
              : isRedesign
                ? 'bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                : isFork
                  ? 'bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'

          return (
            <div key={sec.id} className="pointer-events-none select-none">
              {/* Figma Section Container Bounding Box */}
              <div
                className={`absolute rounded-3xl border-2 border-dashed transition-all ${containerBorderClass}`}
                style={{
                  left: sec.x - 48,
                  top: sec.y - 84,
                  width: sec.width + 96,
                  height: sec.height + 124
                }}
              />

              {/* Figma Section Header (Clean Typography, 68px Vertical Clearance Above Artboards) */}
              <div
                className="absolute z-20 pointer-events-auto select-none"
                style={{
                  left: sec.x - 32,
                  top: sec.y - 68
                }}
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
                  className="group inline-flex items-center gap-2.5 px-2 py-1 rounded-lg cursor-pointer transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                  title="Double-click to rename section"
                >
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${dotColorClass}`} />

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
                        placeholder="Section name..."
                        className="px-2 py-0.5 text-base sm:text-lg font-semibold rounded-lg border-2 border-[#36499B] outline-none min-w-[220px]"
                        style={{
                          background: 'var(--chrome-surface, #ffffff)',
                          color: 'var(--chrome-text, #0f172a)'
                        }}
                        autoFocus
                      />
                    </form>
                  ) : (
                    <span
                      className="text-base sm:text-lg font-semibold tracking-tight whitespace-nowrap group-hover:text-[#36499B] dark:group-hover:text-blue-400 transition-colors"
                      style={{ color: 'var(--chrome-text, #0f172a)' }}
                    >
                      {sec.title}
                    </span>
                  )}

                  <span
                    className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full whitespace-nowrap border shrink-0 ${badgeClass}`}
                  >
                    {sec.badge}
                  </span>

                  {editingSectionId !== sec.id && (
                    <span
                      className="opacity-0 group-hover:opacity-60 transition-opacity ml-0.5"
                      style={{ color: 'var(--chrome-text-3)' }}
                      title="Double-click to rename"
                    >
                      <Pencil className="w-3.5 h-3.5 inline" />
                    </span>
                  )}

                  {editingSectionId !== sec.id &&
                  sec.frameIds.some((fid) => fid !== 'welcome') ? (
                    <button
                      type="button"
                      data-demo={`delete-flow-${sec.id}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        setDeleteFlowTarget(sec)
                      }}
                      onDoubleClick={(e) => e.stopPropagation()}
                      title={t({
                        en: `Delete entire flow (${sec.frameIds.length} screens)`,
                        ja: `フロー全体を削除 (${sec.frameIds.length}画面)`,
                        vi: `Xoá cả flow này (${sec.frameIds.length} màn hình)`
                      })}
                      className="opacity-0 group-hover:opacity-100 inline-flex items-center gap-1 h-6 px-2 rounded-md text-[11px] font-medium text-red-600 bg-red-50/90 hover:bg-red-100 border border-red-200 transition cursor-pointer ml-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>{t({ en: 'Delete flow', ja: '削除', vi: 'Xoá flow' })}</span>
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          )
        })}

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

        {(() => {
          const vpEl = viewportRef.current
          const vpW = vpEl?.clientWidth || 1600
          const vpH = vpEl?.clientHeight || 1000
          const sc = Math.max(0.05, localZoom / 100)
          const pad = 1200
          const viewLeft = -pan.x / sc - pad
          const viewTop = -pan.y / sc - pad
          const viewRight = (vpW - pan.x) / sc + pad
          const viewBottom = (vpH - pan.y) / sc + pad

          return labFrames.map((frame) => {
            const layout = layoutsById.get(frame.id) || displayLayouts[0]
            if (!layout) return null
            const selected = frame.id === selectedFrameId
            const FrameComponent = frame.Component
            // Keep InspectOverlay mounted on the selected artboard so Layers hover/select
            // highlights work even when the board tool is Pan / Interact.
            const showTools = inspectMode || commentMode || tool === 'select' || selected
            const moving = frameMove?.id === frame.id && frameMove.moved
            const connectSource = connectFrom?.frameId === frame.id
            const keepMounted =
              exportForceMountAll ||
              everMountedIdsRef.current.has(frame.id) ||
              selected ||
              moving ||
              connectSource ||
              frame.id.startsWith('gen-') ||
              frame.id === 'welcome'
            const culled =
              !keepMounted &&
              (layout.x + layout.width < viewLeft ||
                layout.x > viewRight ||
                layout.y + layout.height < viewTop ||
                layout.y > viewBottom)
            if (!culled) {
              everMountedIdsRef.current.add(frame.id)
            }

            return (
              <BoardArtboard
                key={frame.id}
                frame={frame}
                FrameComponent={FrameComponent}
                layout={layout}
                selected={selected}
                culled={culled}
                forceVisible={exportForceMountAll}
                showTools={!!showTools}
                moving={!!moving}
                tool={tool}
                connectMode={tool === 'connect'}
                connectSource={connectSource}
                artboard={artboard}
                previewDevice={viewport}
                width={width}
                height={height}
                boardZoom={localZoom}
                spaceHeld={spaceHeld}
                inspectMode={inspectMode}
                commentMode={commentMode}
                selectedElements={selected ? selectedElements : undefined}
                selectedElement={selected ? selectedElement : null}
                onSelectElement={onSelectElement}
                profile={profile}
                comments={selected ? comments : []}
                activeId={selected ? activeId : null}
                onSelectFrame={onSelectFrame}
                onConnectPick={handleConnectPick}
                onRename={handleRename}
                onDuplicate={handleDuplicate}
                onRequestDelete={handleRequestDeleteFrame}
                onMoveFramePointerDown={handleFrameMoveStart}
                onResizeFramePointerDown={handleFrameResizeStart}
                onSelectComment={onSelectComment}
                onAddComment={onAddComment}
                onDeleteComment={onDeleteComment}
              />
            )
          })
        })()}

        {/* Empty Artboard Slots placed on Canvas */}
        {slots.map((s) => {
          const displaySlot =
            slotMove && slotMove.id === s.id
              ? { ...s, x: slotMove.originX + slotMove.dx, y: slotMove.originY + slotMove.dy }
              : s
          return (
            <ArtboardSlotCard
              key={s.id}
              slot={displaySlot}
              isActiveTarget={activeTargetSlotId === s.id}
              onDelete={removeArtboardSlot}
              onMovePointerDown={beginSlotMove}
              onOpenBrief={handleOpenBriefForSlot}
            />
          )
        })}

        {/* Peer cursors subscribe separately — pointer ticks must not re-render BoardCanvas */}
        <BoardPeerCursors />
      </div>

      {labFrames.length === 0 && slots.length === 0 ? (
        <div
          data-board-ui="1"
          className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 z-[5]"
        >
          <div className="pointer-events-auto max-w-[360px] w-full rounded-lg border border-[#E6E8EC] bg-white/95 backdrop-blur px-5 py-4 text-center shadow-xs">
            <p className="m-0 text-[13px] font-medium text-[#232323]">
              {t({
                en: 'Empty Workspace',
                ja: '空のワークスペース',
                vi: 'Workspace đang trống'
              })}
            </p>
            <p className="m-0 mt-1 text-[11.5px] text-[#777E90] leading-relaxed">
              {t({
                en: 'Add a slot (+ Add Slot) or run AI from Design Brief to start designing here.',
                ja: 'スロット追加またはDesign BriefからAI実行してデザインを開始できます。',
                vi: 'Tạo Slot (+ Add Slot) hoặc mở Design Brief chạy AI để bắt đầu thiết kế tại đây.'
              })}
            </p>
            <div className="mt-3 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setTool('slot')}
                className="h-7 px-3 rounded-md bg-[#36499B] text-white text-[11px] font-medium hover:bg-[#2E3E84] transition cursor-pointer inline-flex items-center gap-1.5"
              >
                <SquareDashed className="w-3.5 h-3.5" />
                <span>+ Add Slot</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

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
            data-demo="tool-inspect"
            aria-selected={tool === 'select'}
            onClick={() => setTool('select')}
            className={`lab-chrome-seg-btn flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-semibold transition ${
              tool === 'select' ? 'is-active' : ''
            }`}
            title="Inspect / Select element — edit styles, size, colors (Shortcut: V)"
          >
            <MousePointer2 className="w-3.5 h-3.5" />
            Inspect
            <kbd className="text-[9px] px-1 py-0.2 rounded bg-black/10 dark:bg-white/10 font-mono">V</kbd>
          </button>
          <button
            type="button"
            role="tab"
            data-demo="tool-interact"
            aria-selected={tool === 'interact'}
            onClick={() => {
              setTool('interact')
              onSelectElement?.(null)
            }}
            className={`lab-chrome-seg-btn flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-semibold transition ${
              tool === 'interact' ? 'is-active bg-emerald-600 text-white shadow-xs' : ''
            }`}
            title="Interact mode — click buttons, tabs, inputs, sliders normally (Shortcut: I)"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Interact
            <kbd className="text-[9px] px-1 py-0.2 rounded bg-black/10 dark:bg-white/10 font-mono">I</kbd>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tool === 'pan'}
            onClick={() => setTool('pan')}
            className={`lab-chrome-seg-btn flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-semibold transition ${
              tool === 'pan' ? 'is-active' : ''
            }`}
            title="Pan board. Hold Space bar to pan temporarily"
          >
            <Hand className="w-3.5 h-3.5" />
            Pan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tool === 'slot'}
            onClick={() => setTool((t) => (t === 'slot' ? 'select' : 'slot'))}
            className={`lab-chrome-seg-btn flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-semibold transition ${
              tool === 'slot' ? 'is-active bg-[#36499B] text-white shadow-sm' : ''
            }`}
            data-demo="tool-slot"
            title="Add empty Slot container on canvas (Shortcut: F). Click anywhere on canvas to drop"
          >
            <SquareDashed className="w-3.5 h-3.5" />
            + Add Slot
            <kbd className="text-[9px] px-1 py-0.5 rounded bg-black/10 dark:bg-white/10 font-mono">F</kbd>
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
            title="Connect elements: click UI on screen A → screen B. Drag corridor handles to route arrows"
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
            title="Scroll to zoom into pointer"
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
            title="Re-arrange screens cleanly into organized sections"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Rearrange
          </button>
        </div>
        {tool === 'connect' ? (
          <span
            className="lab-chrome-float h-8 px-2.5 rounded-lg text-[11px] inline-flex items-center max-w-[220px] truncate"
            style={{ color: 'var(--chrome-text-2)' }}
            title={connectFrom?.hint || connectFrom?.selector}
          >
            {connectFrom
              ? `Target: click element in another screen${connectFrom.hint ? ` ← ${connectFrom.hint}` : ''}`
              : 'Source: click element inside screen'}
          </span>
        ) : null}
        {tool === 'slot' ? (
          <span
            className="lab-chrome-float h-8 px-3 rounded-lg text-[11px] font-medium inline-flex items-center gap-1.5 text-[#36499B] bg-[#E1EAF8] border border-[#36499B]/30 animate-pulse"
          >
            <SquareDashed className="w-3.5 h-3.5" />
            Click anywhere on canvas to drop Slot container (Esc to cancel)
          </span>
        ) : null}
        {/* Flow Connectors: Hide / Show flow & Actions (Left Side Dock) */}
        <div className="lab-chrome-float flex items-center gap-1 p-0.5 rounded-lg">
          <button
            type="button"
            className={`lab-chrome-seg-btn flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-semibold transition cursor-pointer ${
              connectorsVisible ? 'is-active !text-white' : 'opacity-70'
            }`}
            style={connectorsVisible ? undefined : { color: 'var(--chrome-text)' }}
            title={connectorsVisible ? 'Hide flow arrows' : 'Show flow arrows'}
            aria-pressed={connectorsVisible}
            onClick={toggleConnectorsVisible}
          >
            {connectorsVisible ? (
              <Eye className="w-3.5 h-3.5" />
            ) : (
              <EyeOff className="w-3.5 h-3.5" />
            )}
            <span>{connectorsVisible ? 'Hide flow' : 'Show flow'}</span>
            {connectors.length > 0 ? (
              <span className="tabular-nums text-[10px] opacity-70">({connectors.length})</span>
            ) : null}
          </button>

          {selectedConnectorId && connectorsVisible && (
            <button
              type="button"
              className="flex items-center gap-1 h-7 px-2 rounded-md text-[11px] font-semibold text-red-500 hover:bg-red-500/10 transition cursor-pointer"
              title="Delete selected arrow (Delete / Backspace)"
              onClick={() => {
                removeFlowConnector(selectedConnectorId)
                setSelectedConnectorId(null)
              }}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete arrow</span>
            </button>
          )}

          {connectors.length > 0 && connectorsVisible && !selectedConnectorId && (
            <button
              type="button"
              className="flex items-center gap-1 h-7 px-2 rounded-md text-[11px] font-semibold text-red-500 hover:bg-red-500/10 transition cursor-pointer"
              title="Clear all flow connector arrows"
              onClick={() => {
                clearAllFlowConnectors()
                setSelectedConnectorId(null)
              }}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>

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
              zoomAt(r.left + r.width / 2, r.top + r.height / 2, zoomRef.current - 10)
            }}
          >
            −
          </button>
          <span
            ref={zoomLabelRef}
            className="min-w-[44px] text-center text-[11px] font-medium tabular-nums"
            style={{ color: 'var(--chrome-text)' }}
          >
            {Math.round(localZoom)}%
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
              zoomAt(r.left + r.width / 2, r.top + r.height / 2, zoomRef.current + 10)
            }}
          >
            +
          </button>
        </div>
      </div>

      {deleteFlowTarget ? (
        <div
          data-board-ui="1"
          className="absolute inset-0 z-20 flex items-center justify-center p-4"
          style={{ background: 'rgba(15, 23, 42, 0.45)' }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setDeleteFlowTarget(null)}
        >
          <div
            className="w-full max-w-[360px] rounded-2xl border p-4 shadow-2xl"
            style={{
              background: 'var(--chrome-panel)',
              borderColor: 'var(--chrome-border)',
              color: 'var(--chrome-text)'
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="lab-delete-flow-title"
            onClick={(e) => e.stopPropagation()}
          >
            <p id="lab-delete-flow-title" className="text-[14px] font-semibold mb-1">
              {t({
                en: 'Delete entire flow?',
                ja: 'フロー全体を削除しますか？',
                vi: 'Xoá cả flow này?'
              })}
            </p>
            <p className="text-[12px] mb-4" style={{ color: 'var(--chrome-text-2)' }}>
              {t({
                en: `Remove "${deleteFlowTarget.title}" (${deleteFlowTarget.frameIds.filter((id) => id !== 'welcome').length} screens).`,
                ja: `「${deleteFlowTarget.title}」の全 ${deleteFlowTarget.frameIds.filter((id) => id !== 'welcome').length} 画面を削除します。`,
                vi: `Xoá "${deleteFlowTarget.title}" gồm ${deleteFlowTarget.frameIds.filter((id) => id !== 'welcome').length} màn hình.`
              })}
            </p>
            <div className="flex justify-end gap-2 flex-wrap">
              <button
                type="button"
                className="h-9 px-3 rounded-lg text-[12px] font-semibold border cursor-pointer"
                style={{
                  borderColor: 'var(--chrome-border)',
                  color: 'var(--chrome-text-2)',
                  background: 'transparent'
                }}
                onClick={() => setDeleteFlowTarget(null)}
              >
                {t({ en: 'Cancel', ja: 'キャンセル', vi: 'Huỷ' })}
              </button>
              {!isBuiltInWorkspace(loadActiveWorkspaceId()) ? (
                <button
                  type="button"
                  data-demo="confirm-remove-flow-workspace"
                  className="h-9 px-3 rounded-lg text-[12px] font-semibold border border-[#36499B]/30 text-[#36499B] bg-[#E1EAF8] hover:bg-[#36499B]/15 cursor-pointer"
                  onClick={() => confirmDeleteFlow('workspace')}
                >
                  {t({
                    en: 'Remove from workspace',
                    ja: 'ワークスペースから外す',
                    vi: 'Gỡ khỏi workspace'
                  })}
                </button>
              ) : null}
              <button
                type="button"
                data-demo="confirm-delete-flow"
                className="h-9 px-3 rounded-lg text-[12px] font-semibold text-white bg-red-600 hover:bg-red-700 cursor-pointer"
                onClick={() => confirmDeleteFlow('permanent')}
              >
                {t({
                  en: 'Delete flow',
                  ja: 'フローを削除',
                  vi: 'Xoá flow'
                })}
              </button>
            </div>
          </div>
        </div>
      ) : null}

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
              Remove <strong style={{ color: 'var(--chrome-text)' }}>{deleteTarget.label}</strong> from
              Lab board. Static frames can be reloaded; forks and copies will be removed.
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

/** Isolated so presence pointer updates (~30ms) never re-render BoardCanvas / artboards. */
function BoardPeerCursors() {
  const peers = usePresencePeers()
  return (
    <>
      {peers.map((peer) => {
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
    </>
  )
}

/** One board artboard — owns portal root so Modal stays inside this screen. */
interface BoardArtboardProps {
  frame: LabFrame
  FrameComponent: ComponentType
  layout: BoardArtboardLayout
  selected: boolean
  culled?: boolean
  forceVisible?: boolean
  showTools: boolean
  moving: boolean
  tool: BoardTool
  connectMode: boolean
  connectSource: boolean
  artboard: ArtboardMetrics
  /** Studio device toolbar — for components, artboard stays Desktop; this only previews the shell. */
  previewDevice: FrameViewport
  width: number
  height: number
  boardZoom: number
  spaceHeld: boolean
  inspectMode: boolean
  commentMode: boolean
  selectedElements?: ElementComputedSpecs[]
  selectedElement?: ElementComputedSpecs | null
  onSelectElement?: ElementSelectHandler
  profile: LabProfile
  comments: LabComment[]
  activeId: string | null
  onSelectFrame: (id: LabFrameId) => void
  onConnectPick: (anchor: FlowElementAnchor) => void
  onRename: (id: string, name: string) => void
  onDuplicate: (id: string) => void
  onRequestDelete: (id: string) => void
  onMoveFramePointerDown: (id: string, e: ReactPointerEvent) => void
  onResizeFramePointerDown: (id: string, clientY: number, currentH: number) => void
  onSelectComment: (id: string | null) => void
  onAddComment: (text: string, anchor: CommentAnchor, author: CommentAuthor) => void
  onDeleteComment: (id: string) => void
}

const BoardArtboard = memo(
  function BoardArtboard({
    frame,
    FrameComponent,
    layout,
    selected,
    culled,
    forceVisible,
    showTools,
    moving,
    tool,
    connectMode,
    connectSource,
    artboard,
    previewDevice,
    width,
    height,
    boardZoom,
    spaceHeld,
    inspectMode,
    commentMode,
    selectedElements,
    selectedElement,
    onSelectElement,
    profile,
    comments,
    activeId,
    onSelectFrame,
    onConnectPick,
    onRename,
    onDuplicate,
    onRequestDelete,
    onMoveFramePointerDown,
    onResizeFramePointerDown,
    onSelectComment,
    onAddComment,
    onDeleteComment
  }: BoardArtboardProps) {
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
          opacity: moving ? 0.92 : 1,
          contain: forceVisible ? 'none' : 'layout style'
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
        onExportSvg={async (id) => {
          const el = findLabFrameRootElement(id)
          if (!el) {
            showPlaygroundToast('Không tìm thấy frame để export.', 'warning')
            return
          }
          try {
            const label = `${frame.shortLabel}${frame.version ? `-${frame.version}` : ''}`
            const res = await downloadFigmaSvg(el, { name: label, fullHeight: true })
            showPlaygroundToast(
              `Đã xuất ${res.filename} (${res.stats.layers} layers · ${res.stats.texts} text) — kéo thả vào Figma!`,
              'success'
            )
          } catch (err) {
            console.error('[BoardArtboard] Export failed:', err)
            showPlaygroundToast('Export thất bại. Vui lòng thử lại.', 'warning')
          }
        }}
        onRequestDelete={onRequestDelete}
        onMovePointerDown={(e) => onMoveFramePointerDown(frame.id, e)}
      />

      <div
        ref={setPortalEl}
        data-lang={locale}
        data-export-frame-id={frame.id}
        data-lab-preview-device={previewDevice}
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
        {culled ? (
          <div className="w-full h-full flex items-center justify-center bg-[#F8FAFF] text-[11px] text-[#777E90]">
            {frame.shortLabel}
          </div>
        ) : (
          <ConnectPickLayer
            enabled={connectMode}
            frameId={frame.id}
            isSource={connectSource}
            onPick={onConnectPick}
          >
            <LabPortalProvider container={portalEl}>
              {/* Always mount InspectOverlay so elementOverrides re-apply on every artboard
                  (including unselected HTML forks). Remounting FrameComponent when showTools
                  flipped was wiping Inspector edits on HtmlForkFrame. */}
              <InspectOverlay
                enabled={!!showTools && !commentMode && (inspectMode || tool === 'select')}
                mode={inspectMode ? 'inspect' : 'select'}
                screen={{
                  id: frame.id,
                  label: `${frame.shortLabel}${frame.version ? ` ${frame.version}` : ''}`
                }}
                selectedElements={selected ? selectedElements : undefined}
                selectedElement={selected ? selectedElement : null}
                onSelectElement={(specs, opts) => {
                  if (specs) {
                    onSelectFrame(frame.id)
                  }
                  onSelectElement?.(specs, opts)
                }}
              >
                <CommentOverlay
                  frameId={frame.id}
                  enabled={commentMode && selected}
                  profile={profile}
                  comments={comments}
                  activeId={activeId}
                  onSelect={(id) => {
                    onSelectFrame(frame.id)
                    onSelectComment(id)
                  }}
                  onAdd={(text, anchor, author) => {
                    onSelectFrame(frame.id)
                    onAddComment(text, anchor, author)
                  }}
                  onDelete={onDeleteComment}
                  onFrameSelect={() => onSelectFrame(frame.id)}
                  boardZoom={boardZoom}
                >
                  <LabFrameSafe>
                    <Suspense
                      fallback={
                        <div className="w-full p-8 text-center text-xs text-[#777E90]">
                          Loading…
                        </div>
                      }
                    >
                      <FrameComponent />
                    </Suspense>
                  </LabFrameSafe>
                </CommentOverlay>
              </InspectOverlay>
            </LabPortalProvider>
          </ConnectPickLayer>
        )}

        {/* When NOT selected: click anywhere on the artboard selects it! */}
        {!selected && !connectMode && (tool !== 'select' || commentMode) && !inspectMode && (
          <div
            data-export-ignore="1"
            className={`absolute inset-0 z-30 ${commentMode ? 'cursor-crosshair' : 'cursor-pointer'} bg-transparent`}
            title={commentMode ? "Click to comment on this screen" : "Click to select this screen"}
            onPointerDown={(e) => {
              if (spaceHeld || e.button !== 0 || e.altKey) return
              e.preventDefault()
              e.stopPropagation()
              onSelectFrame(frame.id)
            }}
          />
        )}

        {/* Figma-style Bottom Resize Handle */}
        {selected && !connectMode && (
          <div
            data-export-ignore="1"
            className="absolute -bottom-3 left-0 right-0 h-6 flex items-center justify-center cursor-ns-resize group/resizer z-30 select-none"
            title="Drag handle to adjust screen height"
            onPointerDown={(e) => {
              if (e.button !== 0) return
              e.preventDefault()
              e.stopPropagation()
              onResizeFramePointerDown(frame.id, e.clientY, layout.height)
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
},
(prev, next) => {
  // Only re-render if visual state or selection or layout changed — IGNORE pan / canvas moves!
  if (prev.selected !== next.selected) return false
  if (prev.culled !== next.culled) return false
  if (prev.moving !== next.moving) return false
  if (prev.connectMode !== next.connectMode) return false
  if (prev.connectSource !== next.connectSource) return false
  if (prev.showTools !== next.showTools) return false
  if (prev.spaceHeld !== next.spaceHeld) return false
  // Only re-render artboards on zoom if comment overlay is actively rendered and selected
  if (prev.commentMode && prev.selected && prev.boardZoom !== next.boardZoom) return false
  if (prev.width !== next.width || prev.height !== next.height) return false
  if (prev.layout.x !== next.layout.x || prev.layout.y !== next.layout.y) return false
  if (prev.layout.width !== next.layout.width || prev.layout.height !== next.layout.height) return false
  if (prev.frame.id !== next.frame.id || prev.frame.shortLabel !== next.frame.shortLabel) return false
  if (prev.FrameComponent !== next.FrameComponent) return false
  if (prev.previewDevice !== next.previewDevice) return false
  if (prev.comments !== next.comments) return false
  if (prev.activeId !== next.activeId) return false
  if (prev.inspectMode !== next.inspectMode || prev.commentMode !== next.commentMode) return false
  if (prev.selectedElement !== next.selectedElement) return false
  if (prev.selectedElements !== next.selectedElements) return false
  if (prev.tool !== next.tool) return false
  return true
}
)

/** Catch HMR / mid-reveal crashes so the artboard stays tinted instead of a white void. */
class LabFrameSafe extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    /* swallow — next HMR tick usually recovers */
  }

  componentDidUpdate(prevProps: { children: ReactNode }) {
    if (this.state.hasError && prevProps.children !== this.props.children) {
      this.setState({ hasError: false })
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[480px] w-full flex items-center justify-center bg-[#F8FAFF] text-[#777E90] text-sm">
          Updating frame…
        </div>
      )
    }
    return this.props.children
  }
}
