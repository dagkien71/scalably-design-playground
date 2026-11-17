import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Hand, ZoomIn } from 'lucide-react'
import { ArtboardLabelBar } from './ArtboardLabelBar'
import { CommentOverlay } from './CommentLayer'
import { InspectOverlay } from './ElementInspector'
import { boardContentSize, layoutBoardArtboards } from './boardLayout'
import {
  duplicateLabFrame,
  hideLabFrame,
  renameLabFrame
} from './frameMeta'
import { deleteFork, duplicateFork, renameFork } from './forks'
import { LAB_ARTBOARD_SWAP } from './generating'
import { LabPortalProvider } from './labPortal'
import { useLabFrames } from './useLabFrames'
import type { BoardArtboardLayout } from './boardLayout'
import type { CommentAnchor, CommentAuthor, LabComment } from './comments'
import type { LabProfile } from './profile'
import type { LabFrame, LabFrameId } from './types'

type BoardTool = 'pan' | 'zoom'

interface ArtboardMetrics {
  width: number
  minHeight: number
  maxHeight?: number
  radius: number
  label: string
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
  const [pan, setPan] = useState({ x: 40, y: 40 })
  const panRef = useRef(pan)
  const zoomRef = useRef(zoom)
  panRef.current = pan
  zoomRef.current = zoom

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
  const [tool, setTool] = useState<BoardTool>('pan')
  const toolRef = useRef<BoardTool>(tool)
  toolRef.current = tool

  const width = artboard.width || 1280
  const height = artboard.maxHeight ?? artboard.minHeight
  const { frames: labFrames } = useLabFrames(selectedFrameId)
  const layouts = useMemo(
    () => layoutBoardArtboards(labFrames, width, height),
    [labFrames, width, height]
  )
  const content = useMemo(() => boardContentSize(layouts), [layouts])

  const scale = zoom / 100
  const [panSmooth, setPanSmooth] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; label: string } | null>(null)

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

  /** Board mode: selecting a frame (header chip or artboard) pans camera to it */
  useEffect(() => {
    const layout = layouts.find((l) => l.id === selectedFrameId)
    const el = viewportRef.current
    if (!layout || !el) return

    const s = zoomRef.current / 100
    const { width: vw, height: vh } = el.getBoundingClientRect()
    if (vw < 40 || vh < 40) return

    const nextPan = {
      x: vw / 2 - (layout.x + layout.width / 2) * s,
      y: Math.max(24, vh / 2 - (layout.y + layout.height / 2) * s)
    }

    // Skip tiny moves (already framed)
    const dx = Math.abs(nextPan.x - panRef.current.x)
    const dy = Math.abs(nextPan.y - panRef.current.y)
    if (dx < 8 && dy < 8) return

    setPanSmooth(true)
    panRef.current = nextPan
    setPan(nextPan)
    const t = window.setTimeout(() => setPanSmooth(false), 320)
    return () => window.clearTimeout(t)
  }, [selectedFrameId, layouts, width, height])

  const onKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.code === 'Space' && !e.repeat) {
      e.preventDefault()
      setSpaceHeld(true)
    }
  }, [])

  const onKeyUp = useCallback((e: React.KeyboardEvent) => {
    if (e.code === 'Space') setSpaceHeld(false)
  }, [])

  const zoomAt = useCallback(
    (clientX: number, clientY: number, nextZoom: number) => {
      const el = viewportRef.current
      if (!el) return
      const oldZoom = zoomRef.current
      const clamped = Math.min(150, Math.max(25, nextZoom))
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

  const onPointerDown = (e: React.PointerEvent) => {
    const t = e.target as HTMLElement | null
    if (t?.closest?.('[data-board-ui="1"]')) return

    const middle = e.button === 1
    const onFrame = !!t?.closest?.('.design-lab-root')
    // Pan tool: drag empty canvas (or Space/Alt anywhere). Middle-mouse always pans.
    // Don't steal clicks inside frames — those select / interact.
    const leftPan =
      e.button === 0 &&
      (spaceHeld || e.altKey || (toolRef.current === 'pan' && !onFrame))

    if (!middle && !leftPan) return
    e.preventDefault()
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

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.active) return
    setPan({
      x: dragRef.current.originX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.originY + (e.clientY - dragRef.current.startY)
    })
  }

  const endPan = (e: React.PointerEvent) => {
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
        tool === 'zoom'
          ? 'cursor-zoom-in'
          : spaceHeld || tool === 'pan' || panning
            ? 'cursor-grab'
            : ''
      } ${panning ? 'cursor-grabbing' : ''}`}
      style={{
        backgroundColor: 'var(--chrome-bg)',
        backgroundImage:
          'radial-gradient(circle at 1px 1px, var(--chrome-canvas-dot) 1px, transparent 0)',
        backgroundSize: '18px 18px',
        backgroundPosition: `${pan.x}px ${pan.y}px`
      }}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endPan}
      onPointerCancel={endPan}
      onClick={() => viewportRef.current?.focus()}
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
        {labFrames.map((frame) => {
          const layout = layouts.find((l) => l.id === frame.id)!
          const selected = frame.id === selectedFrameId
          const FrameComponent = frame.Component
          const showTools = selected && (inspectMode || commentMode)

          return (
            <BoardArtboard
              key={frame.id}
              frame={frame}
              FrameComponent={FrameComponent}
              layout={layout}
              selected={selected}
              showTools={!!showTools}
              artboard={artboard}
              width={width}
              height={height}
              spaceHeld={spaceHeld}
              inspectMode={inspectMode}
              commentMode={commentMode}
              profile={profile}
              comments={comments}
              activeId={activeId}
              onSelectFrame={onSelectFrame}
              onRename={handleRename}
              onDuplicate={handleDuplicate}
              onRequestDelete={(id) =>
                setDeleteTarget({
                  id,
                  label: `${frame.shortLabel}${frame.version ? ` ${frame.version}` : ''}`
                })
              }
              onSelectComment={onSelectComment}
              onAddComment={onAddComment}
              onDeleteComment={onDeleteComment}
              onCopied={onCopied}
            />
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
            aria-selected={tool === 'pan'}
            onClick={() => setTool('pan')}
            className={`lab-chrome-seg-btn flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-semibold transition ${
              tool === 'pan' ? 'is-active' : ''
            }`}
            title="Kéo / scroll để pan"
          >
            <Hand className="w-3.5 h-3.5" />
            Pan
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
  artboard,
  width,
  height,
  spaceHeld,
  inspectMode,
  commentMode,
  profile,
  comments,
  activeId,
  onSelectFrame,
  onRename,
  onDuplicate,
  onRequestDelete,
  onSelectComment,
  onAddComment,
  onDeleteComment,
  onCopied
}: {
  frame: LabFrame
  FrameComponent: React.ComponentType
  layout: BoardArtboardLayout
  selected: boolean
  showTools: boolean
  artboard: ArtboardMetrics
  width: number
  height: number
  spaceHeld: boolean
  inspectMode: boolean
  commentMode: boolean
  profile: LabProfile
  comments: LabComment[]
  activeId: string | null
  onSelectFrame: (id: LabFrameId) => void
  onRename: (id: string, name: string) => void
  onDuplicate: (id: string) => void
  onRequestDelete: (id: string) => void
  onSelectComment: (id: string | null) => void
  onAddComment: (text: string, anchor: CommentAnchor, author: CommentAuthor) => void
  onDeleteComment: (id: string) => void
  onCopied: (payload: string) => void
}) {
  const [portalEl, setPortalEl] = useState<HTMLElement | null>(null)

  return (
    <div
      className="absolute"
      style={{
        left: layout.x,
        top: layout.y,
        width: layout.width
      }}
      onPointerDown={(e) => {
        if (spaceHeld || e.button === 1 || e.altKey) return
        onSelectFrame(frame.id)
      }}
    >
      <ArtboardLabelBar
        frame={frame}
        selected={selected}
        sizeLabel={`${width}×${height}`}
        onRename={onRename}
        onDuplicate={onDuplicate}
        onRequestDelete={onRequestDelete}
      />

      <div
        ref={setPortalEl}
        className={`design-lab-root overflow-auto shadow-2xl bg-[var(--lab-bg-page)] transition-[box-shadow,outline] ${
          selected
            ? 'outline outline-2 outline-[#8B5CF6] outline-offset-2 border border-[#8B5CF6]/40'
            : 'border border-white/10 hover:border-white/25'
        }`}
        style={{
          width: layout.width,
          minHeight:
            frame.version === 'fork'
              ? Math.max(artboard.minHeight, 960)
              : artboard.minHeight,
          maxHeight: frame.version === 'fork' ? undefined : artboard.maxHeight,
          borderRadius: artboard.radius
        }}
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
              >
                <FrameComponent />
              </CommentOverlay>
            </InspectOverlay>
          ) : (
            <div
              className={selected ? undefined : 'pointer-events-none'}
              onClickCapture={
                selected
                  ? undefined
                  : (e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      onSelectFrame(frame.id)
                    }
              }
            >
              <FrameComponent />
            </div>
          )}
        </LabPortalProvider>
      </div>
    </div>
  )
}
