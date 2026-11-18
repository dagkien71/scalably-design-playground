import React, { useRef, useState } from 'react'
import {
  orthogonalPath,
  updateFlowConnectorElbow,
  type FlowConnector,
  type FlowElementAnchor,
  type OrthoHandle,
  type Pt,
  type Rect
} from './connectors'

export type ResolvedAnchor = Rect

interface Props {
  connectors: FlowConnector[]
  resolveAnchor: (anchor: FlowElementAnchor) => ResolvedAnchor | null
  clientToWorld: (clientX: number, clientY: number) => Pt
  selectedId: string | null
  draftFrom: ResolvedAnchor | null
  draftCursor: Pt | null
  onSelect: (id: string | null) => void
  onDelete: (id: string) => void
}

function ElbowHandle({
  handle,
  selected,
  active,
  onSelect,
  onDragStart,
  onDragMove,
  onDragEnd
}: {
  handle: OrthoHandle
  selected: boolean
  active: boolean
  onSelect: () => void
  onDragStart: (e: React.PointerEvent) => void
  onDragMove: (e: React.PointerEvent) => void
  onDragEnd: (e: React.PointerEvent) => void
}) {
  return (
    <circle
      cx={handle.x}
      cy={handle.y}
      r={selected || active ? 7 : 5}
      fill={selected || active ? '#8B5CF6' : '#fff'}
      stroke={selected || active ? '#8B5CF6' : 'var(--chrome-brand, #36499B)'}
      strokeWidth={2}
      style={{
        cursor: handle.axis === 'x' ? 'ew-resize' : 'ns-resize',
        pointerEvents: 'auto'
      }}
      onPointerDown={(e) => {
        e.stopPropagation()
        e.preventDefault()
        onSelect()
        onDragStart(e)
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={onDragMove}
      onPointerUp={onDragEnd}
      onPointerCancel={onDragEnd}
    />
  )
}

export function FlowConnectors({
  connectors,
  resolveAnchor,
  clientToWorld,
  selectedId,
  draftFrom,
  draftCursor,
  onSelect,
  onDelete
}: Props) {
  const dragRef = useRef<{ id: string; axis: 'x' | 'y' } | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)

  return (
    <svg
      className="absolute inset-0 overflow-visible pointer-events-none"
      width="100%"
      height="100%"
      style={{ zIndex: 8 }}
    >
      <defs>
        <marker
          id="lab-flow-arrow"
          markerWidth="8"
          markerHeight="8"
          refX="6"
          refY="3"
          orient="auto"
          markerUnits="strokeWidth"
        >
          <path d="M0,0 L6,3 L0,6 Z" fill="var(--chrome-brand, #36499B)" />
        </marker>
        <marker
          id="lab-flow-arrow-selected"
          markerWidth="8"
          markerHeight="8"
          refX="6"
          refY="3"
          orient="auto"
          markerUnits="strokeWidth"
        >
          <path d="M0,0 L6,3 L0,6 Z" fill="#8B5CF6" />
        </marker>
      </defs>

      {connectors.map((c) => {
        const from = resolveAnchor(c.from)
        const to = resolveAnchor(c.to)
        if (!from || !to) return null
        const path = orthogonalPath(from, to, {
          elbowX: c.elbowX ?? c.elbowPos,
          elbowY: c.elbowY
        })
        const selected = selectedId === c.id || draggingId === c.id

        const beginDrag = (axis: 'x' | 'y') => (e: React.PointerEvent) => {
          dragRef.current = { id: c.id, axis }
          setDraggingId(c.id)
          void e
        }
        const moveDrag = (e: React.PointerEvent) => {
          const drag = dragRef.current
          if (!drag || drag.id !== c.id) return
          const w = clientToWorld(e.clientX, e.clientY)
          if (drag.axis === 'x') updateFlowConnectorElbow(drag.id, { elbowX: w.x })
          else updateFlowConnectorElbow(drag.id, { elbowY: w.y })
        }
        const endDrag = (e: React.PointerEvent) => {
          if (!dragRef.current) return
          try {
            e.currentTarget.releasePointerCapture(e.pointerId)
          } catch {
            /* ignore */
          }
          dragRef.current = null
          setDraggingId(null)
        }

        return (
          <g key={c.id} className="pointer-events-auto">
            <path
              d={path.d}
              fill="none"
              stroke="transparent"
              strokeWidth={16}
              style={{ cursor: 'pointer' }}
              onClick={(e) => {
                e.stopPropagation()
                onSelect(c.id)
              }}
              onDoubleClick={(e) => {
                e.stopPropagation()
                onDelete(c.id)
              }}
            />
            <path
              d={path.d}
              fill="none"
              stroke={selected ? '#8B5CF6' : 'var(--chrome-brand, #36499B)'}
              strokeWidth={selected ? 2.5 : 2}
              strokeLinejoin="miter"
              strokeLinecap="square"
              markerEnd={
                selected ? 'url(#lab-flow-arrow-selected)' : 'url(#lab-flow-arrow)'
              }
              style={{ pointerEvents: 'none' }}
            />
            <circle
              cx={path.points[0]?.x}
              cy={path.points[0]?.y}
              r={3.5}
              fill={selected ? '#8B5CF6' : 'var(--chrome-brand, #36499B)'}
              style={{ pointerEvents: 'none' }}
            />
            {c.label ? (
              <g
                transform={`translate(${path.mid.x}, ${path.mid.y})`}
                style={{ cursor: 'pointer' }}
                onClick={(e) => {
                  e.stopPropagation()
                  onSelect(c.id)
                }}
              >
                <rect
                  x={-Math.max(18, c.label.length * 3.2)}
                  y={-9}
                  width={Math.max(36, c.label.length * 6.4)}
                  height={18}
                  rx={4}
                  fill={selected ? '#8B5CF6' : 'var(--chrome-surface, #fff)'}
                  stroke={selected ? '#8B5CF6' : 'var(--chrome-brand, #36499B)'}
                  strokeWidth={1}
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={selected ? '#fff' : 'var(--chrome-text, #232323)'}
                  style={{ fontSize: 10, fontWeight: 600, pointerEvents: 'none' }}
                >
                  {c.label}
                </text>
              </g>
            ) : null}
            {path.handleX ? (
              <ElbowHandle
                handle={path.handleX}
                selected={selected}
                active={draggingId === c.id && dragRef.current?.axis === 'x'}
                onSelect={() => onSelect(c.id)}
                onDragStart={beginDrag('x')}
                onDragMove={moveDrag}
                onDragEnd={endDrag}
              />
            ) : null}
            {path.handleY ? (
              <ElbowHandle
                handle={path.handleY}
                selected={selected}
                active={draggingId === c.id && dragRef.current?.axis === 'y'}
                onSelect={() => onSelect(c.id)}
                onDragStart={beginDrag('y')}
                onDragMove={moveDrag}
                onDragEnd={endDrag}
              />
            ) : null}
          </g>
        )
      })}

      {draftFrom && draftCursor ? (
        <path
          d={
            orthogonalPath(draftFrom, {
              x: draftCursor.x - 4,
              y: draftCursor.y - 4,
              width: 8,
              height: 8
            }).d
          }
          fill="none"
          stroke="var(--chrome-brand, #36499B)"
          strokeWidth={2}
          strokeDasharray="6 4"
          strokeOpacity={0.75}
          strokeLinejoin="miter"
          markerEnd="url(#lab-flow-arrow)"
        />
      ) : null}
    </svg>
  )
}
