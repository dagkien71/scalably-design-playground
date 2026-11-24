import React, { useEffect, useRef, useState } from 'react'
import { Check, Copy, Download, GripVertical, Loader2, Save, Sparkles, Trash2 } from 'lucide-react'
import type { LabFrame } from './types'
import { commitScreenOverridesToSource, getScreenOverridesCount } from './elementOverrides'
import { prepareForkRedesignFromId } from './prepareRedesignWithAi'
import { useLabLocale } from './labLocale'
import { showPlaygroundToast } from '../utils/toast'

interface Props {
  frame: LabFrame
  selected: boolean
  sizeLabel: string
  onSelect?: (id: string) => void
  onRename: (id: string, name: string) => void
  onDuplicate: (id: string) => void
  onExportSvg?: (id: string) => Promise<void> | void
  onRequestDelete: (id: string) => void
  /** Board: press + drag label to free-place the artboard */
  onMovePointerDown?: (e: React.PointerEvent) => void
}

export function ArtboardLabelBar({
  frame,
  selected,
  sizeLabel,
  onSelect,
  onRename,
  onDuplicate,
  onExportSvg,
  onRequestDelete,
  onMovePointerDown
}: Props) {
  const { t } = useLabLocale()
  const [editing, setEditing] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [draft, setDraft] = useState(frame.shortLabel)
  const [overridesCount, setOverridesCount] = useState(() => getScreenOverridesCount(frame.id))
  const [savingSource, setSavingSource] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const isFork = String(frame.id).startsWith('fork-')
  const redesignLabel = t({ en: 'Redesign with AI', ja: 'AIで再デザイン' })
  const redesignTitle = t({
    en: 'Fill Brief as redesign-page from this fork · open tray for Run AI',
    ja: 'このフォークを Base にして redesign-page Brief を準備し、トレイを開きます'
  })

  useEffect(() => {
    const syncCount = () => setOverridesCount(getScreenOverridesCount(frame.id))
    syncCount()
    window.addEventListener('scalably-overrides-changed', syncCount)
    window.addEventListener('scalably-history-undo', syncCount)
    window.addEventListener('scalably-history-redo', syncCount)
    window.addEventListener('storage', syncCount)
    const timer = setInterval(syncCount, 1500)
    return () => {
      window.removeEventListener('scalably-overrides-changed', syncCount)
      window.removeEventListener('scalably-history-undo', syncCount)
      window.removeEventListener('scalably-history-redo', syncCount)
      window.removeEventListener('storage', syncCount)
      clearInterval(timer)
    }
  }, [frame.id])

  const handleSaveOverrides = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (savingSource || overridesCount <= 0) return
    setSavingSource(true)
    try {
      const result = await commitScreenOverridesToSource(frame.id)
      setSavingSource(false)
      if (!result.ok) {
        showPlaygroundToast(`Save failed: ${result.error || 'could not write source'}`, 'warning')
        return
      }
      setOverridesCount(0)
      setSaveSuccess(true)
      showPlaygroundToast(
        `Saved ${result.count} edit(s) · ${result.viewport || 'viewport'}`,
        'success'
      )
      setTimeout(() => setSaveSuccess(false), 2000)
    } catch {
      setSavingSource(false)
      showPlaygroundToast('Save failed — is the Studio server running?', 'warning')
    }
  }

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
    <div
      data-artboard-drag="1"
      data-frame-id={frame.id}
      className="flex items-center justify-between gap-2 mb-2 px-0.5 group/artlabel cursor-grab active:cursor-grabbing select-none"
      title="Drag to reposition artboard on Board"
      onPointerDown={(e) => {
        if (e.button !== 0) return
        const t = e.target as HTMLElement | null
        // Don't steal rename field / duplicate / delete
        if (t?.closest?.('[data-no-artboard-drag="1"]')) return
        onSelect?.(frame.id)
        onMovePointerDown?.(e)
      }}
    >
      <div className="flex items-center gap-1 min-w-0 flex-1">
        <GripVertical
          className="w-3.5 h-3.5 shrink-0 opacity-70"
          style={{ color: selected ? 'var(--chrome-brand)' : 'var(--chrome-text-3)' }}
          aria-hidden
        />
        {editing ? (
          <input
            ref={inputRef}
            data-no-artboard-drag="1"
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
          <span
            className="min-w-0 text-left text-[11px] truncate rounded px-0.5 -mx-0.5 transition-colors"
            style={{
              color: selected ? 'var(--chrome-text)' : 'var(--chrome-text-2)',
              fontWeight: selected ? 600 : 500
            }}
            title="Drag to reposition · Double-click to rename"
            onDoubleClick={(e) => {
              e.stopPropagation()
              e.preventDefault()
              setEditing(true)
            }}
          >
            {frame.shortLabel}
            {frame.version ? (
              <span className="opacity-50 font-normal"> {frame.version}</span>
            ) : null}
          </span>
        )}

        {overridesCount > 0 && (
          <span
            data-no-artboard-drag="1"
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-medium bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-400 shrink-0"
            title={`${overridesCount} unsaved visual edit(s) stored locally on this screen`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            <span>Edited ({overridesCount})</span>
          </span>
        )}

        {isFork && (
          <button
            type="button"
            data-no-artboard-drag="1"
            data-demo="fork-redesign-ai"
            className={`h-6 px-2 rounded-md text-[10px] font-medium inline-flex items-center gap-1 shrink-0 border transition cursor-pointer active:scale-95 ${
              selected
                ? 'bg-[#36499B] hover:bg-[#2E3E84] text-white border-[#36499B]'
                : 'bg-[#36499B]/10 hover:bg-[#36499B]/15 text-[#36499B] border-[#36499B]/30'
            }`}
            title={redesignTitle}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation()
              onSelect?.(frame.id)
              if (!prepareForkRedesignFromId(frame.id)) {
                showPlaygroundToast(
                  t({ en: 'Fork not found in this browser', ja: 'このブラウザにフォークが見つかりません' }),
                  'warning'
                )
              }
            }}
          >
            <Sparkles className="w-3 h-3" />
            <span>{redesignLabel}</span>
          </button>
        )}

        <div
          data-no-artboard-drag="1"
          className={`flex items-center gap-0.5 shrink-0 transition ${
            selected || overridesCount > 0 || isFork
              ? 'opacity-100'
              : 'opacity-0 group-hover/artlabel:opacity-100'
          }`}
        >
          {overridesCount > 0 && (
            <button
              type="button"
              disabled={savingSource}
              className={`h-5.5 px-2 rounded-md text-[10px] font-semibold inline-flex items-center gap-1 shadow-2xs transition cursor-pointer active:scale-95 ${
                saveSuccess
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#36499B] hover:bg-[#2E3E84] text-white'
              }`}
              title="Save edits into source (frameOverrides.json — Git-tracked)"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={handleSaveOverrides}
            >
              {savingSource ? (
                <Loader2 className="w-2.5 h-2.5 animate-spin" />
              ) : saveSuccess ? (
                <Check className="w-2.5 h-2.5" />
              ) : (
                <Save className="w-2.5 h-2.5" />
              )}
              <span>{savingSource ? 'Saving...' : saveSuccess ? 'Saved' : 'Save'}</span>
            </button>
          )}
          {onExportSvg && (
            <button
              type="button"
              disabled={exporting}
              className="w-6 h-6 rounded-md inline-flex items-center justify-center hover:bg-[#36499B]/15 hover:text-[#36499B] disabled:opacity-50"
              style={{ color: 'var(--chrome-text-2)' }}
              title="Export frame to Figma (.svg)"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={async (e) => {
                e.stopPropagation()
                if (exporting) return
                setExporting(true)
                try {
                  await onExportSvg(frame.id)
                } finally {
                  setExporting(false)
                }
              }}
            >
              {exporting ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Download className="w-3 h-3" />
              )}
            </button>
          )}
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
