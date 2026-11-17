import React, { useEffect, useRef, useState } from 'react'
import { Copy, Trash2 } from 'lucide-react'
import type { LabFrame } from './types'

interface Props {
  frame: LabFrame
  selected: boolean
  sizeLabel: string
  onRename: (id: string, name: string) => void
  onDuplicate: (id: string) => void
  onRequestDelete: (id: string) => void
}

export function ArtboardLabelBar({
  frame,
  selected,
  sizeLabel,
  onRename,
  onDuplicate,
  onRequestDelete
}: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(frame.shortLabel)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!editing) setDraft(frame.shortLabel)
  }, [frame.shortLabel, editing])

  useEffect(() => {
    if (!editing) return
    const el = inputRef.current
    if (!el) return
    el.focus()
    el.select()
  }, [editing])

  const commit = () => {
    const next = draft.trim()
    setEditing(false)
    if (!next || next === frame.shortLabel) {
      setDraft(frame.shortLabel)
      return
    }
    onRename(frame.id, next)
  }

  return (
    <div className="flex items-center justify-between gap-2 mb-2 px-0.5 group/artlabel">
      <div className="flex items-center gap-1.5 min-w-0 flex-1">
        {editing ? (
          <input
            ref={inputRef}
            className="min-w-0 flex-1 h-6 px-1.5 rounded-md text-[11px] font-semibold outline-none border"
            style={{
              background: 'var(--chrome-input-bg)',
              borderColor: 'var(--chrome-brand)',
              color: 'var(--chrome-input-text)'
            }}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                commit()
              }
              if (e.key === 'Escape') {
                e.preventDefault()
                setDraft(frame.shortLabel)
                setEditing(false)
              }
            }}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <button
            type="button"
            className="min-w-0 text-left text-[11px] truncate rounded px-0.5 -mx-0.5 hover:underline decoration-dotted underline-offset-2"
            style={{
              color: selected ? 'var(--chrome-text)' : 'var(--chrome-text-3)',
              fontWeight: selected ? 600 : 400
            }}
            title="Click to rename"
            onClick={(e) => {
              e.stopPropagation()
              setEditing(true)
            }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            {frame.shortLabel}
            {frame.version ? (
              <span className="opacity-50 font-normal"> {frame.version}</span>
            ) : null}
          </button>
        )}

        <div
          className={`flex items-center gap-0.5 shrink-0 transition ${
            selected ? 'opacity-100' : 'opacity-0 group-hover/artlabel:opacity-100'
          }`}
        >
          <button
            type="button"
            className="w-6 h-6 rounded-md inline-flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10"
            style={{ color: 'var(--chrome-text-2)' }}
            title="Duplicate frame"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation()
              onDuplicate(frame.id)
            }}
          >
            <Copy className="w-3 h-3" />
          </button>
          <button
            type="button"
            className="w-6 h-6 rounded-md inline-flex items-center justify-center hover:bg-red-500/15 hover:text-red-500"
            style={{ color: 'var(--chrome-text-2)' }}
            title="Delete frame"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation()
              onRequestDelete(frame.id)
            }}
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      <span
        className="text-[10px] shrink-0 tabular-nums"
        style={{ color: 'var(--chrome-muted)' }}
      >
        {sizeLabel}
      </span>
    </div>
  )
}
