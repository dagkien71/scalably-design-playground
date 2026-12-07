import React, { useEffect, useState, useRef } from 'react'
import {
  PanelRightClose,
  SlidersHorizontal,
  RotateCcw,
  Layers,
  ArrowLeft,
  Sparkles,
  Smartphone,
  Monitor,
  Tablet,
  Copy,
  Check,
  Type,
  Box,
  Palette,
  Code,
  Send,
  Loader2,
  X,
  Image as ImageIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Trash2,
  Undo2,
  Redo2,
  Save,
  Database,
  Brain,
  Zap
} from 'lucide-react'
import { ScreenApiBindingsPanel } from './ScreenApiBindingsPanel'
import type { LabFrame } from './types'
import type { BoardArtboardLayout } from './boardLayout'
import type { FlowConnector } from './connectors'
import { designHistory } from './historyManager'
import {
  getDeterministicDomPath,
  saveElementOverride,
  removeElementOverride,
  getScreenOverridesCount,
  clearScreenOverrides,
  commitScreenOverridesToSource,
  captureOverrideBase,
  captureTextOverrideBase,
  restoreTextOverrideBase,
  getEditableElementText,
  applyEditableElementText,
  detectViewportFromRoot,
  resolveOverrideRoot
} from './elementOverrides'
import {
  getFrameDimensions,
  setFrameDimensions,
  resetFrameDimensions,
  renameLabFrame,
  resolveViewportFromWidth,
  type FrameViewport
} from './frameMeta'
import { computeElementSpecs, type ElementComputedSpecs, type ElementBoxModel } from './elementSpecs'
import { primaryElement } from './elementSelection'
import { showPlaygroundToast } from '../utils/toast'
import { useLabLocale } from './labLocale'

interface Props {
  frame: LabFrame
  layout?: BoardArtboardLayout
  connectors?: FlowConnector[]
  selectedElements?: ElementComputedSpecs[]
  /** @deprecated Prefer selectedElements */
  selectedElement?: ElementComputedSpecs | null
  onUpdateSelectedElement?: (specs: ElementComputedSpecs | null) => void
  onClearSelectedElement?: () => void
  onClose: () => void
  onDuplicate?: (id: string) => void
  onFocusMode?: () => void
  /** Active Lab viewport — size edits only touch this bucket. */
  viewport?: FrameViewport
}

/** Shared prop summary when multiple elements are selected. */
function MultiSelectInspectView({
  elements,
  frame,
  onClear
}: {
  elements: ElementComputedSpecs[]
  frame: LabFrame
  onClear: () => void
}) {
  const { t } = useLabLocale()
  const shared = (() => {
    if (elements.length < 2) return null
    const pickers: { label: string; get: (el: ElementComputedSpecs) => string }[] = [
      { label: 'Tag', get: (el) => el.tag },
      { label: 'Font size', get: (el) => el.fontSize },
      { label: 'Weight', get: (el) => el.fontWeight },
      { label: 'Color', get: (el) => el.colorHex },
      { label: 'Fill', get: (el) => el.backgroundColorHex },
      { label: 'Radius', get: (el) => el.borderRadius },
      { label: 'Display', get: (el) => el.display }
    ]
    const rows: { label: string; value: string }[] = []
    for (const { label, get } of pickers) {
      const vals = elements.map(get)
      const first = vals[0] ?? ''
      if (first && vals.every((v) => v === first)) {
        rows.push({ label, value: first })
      }
    }
    return rows
  })()

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] font-medium uppercase tracking-wide text-[#777E90]">
            {t({ en: 'Multi-select', ja: '複数選択', vi: 'Chọn nhiều' })}
          </div>
          <div className="text-[15px] font-medium text-[#232323] dark:text-white mt-0.5">
            {t({
              en: `${elements.length} selected`,
              ja: `${elements.length} 件選択中`,
              vi: `Đã chọn ${elements.length}`
            })}
          </div>
          <p className="text-[11px] text-[#777E90] mt-1 leading-relaxed">
            {t({
              en: 'Same screen only · Cmd/Ctrl+click to toggle · Shift+click in Layers for range · Content text edit requires a single selection',
              ja: '同一画面のみ · Cmd/Ctrl+クリックで切替 · Layers で Shift+クリック範囲選択 · テキスト編集は単一選択時のみ',
              vi: 'Cùng màn hình · Cmd/Ctrl+click để chọn thêm · Shift+click ở Layers để chọn dải · Sửa chữ chỉ dùng khi chọn 1 phần tử'
            })}
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="shrink-0 p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          style={{ color: 'var(--chrome-text-2)' }}
          title={t({ en: 'Clear selection', ja: '選択を解除', vi: 'Bỏ chọn' })}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div
        className="rounded-lg border overflow-hidden divide-y divide-[#E6E8EC] max-h-40 overflow-y-auto"
        style={{ borderColor: 'var(--chrome-border)' }}
      >
        {elements.map((el, i) => {
          const label =
            (el.text || '').trim().slice(0, 36) ||
            el.selector ||
            `<${el.tag}>`
          const isPrimary = i === elements.length - 1
          return (
            <div
              key={`${el.path}-${i}`}
              className={`flex items-center gap-2 px-2.5 py-2 ${
                isPrimary ? 'bg-[#36499B]/08' : 'bg-transparent'
              }`}
              style={{ borderColor: 'var(--chrome-border)' }}
            >
              <span className="font-mono text-[10px] text-[#777E90] shrink-0 w-10 truncate">
                {el.tag}
              </span>
              <span className="min-w-0 flex-1 truncate text-[12px] text-[#232323] dark:text-white">
                {label}
              </span>
              {isPrimary ? (
                <span className="text-[9px] font-medium uppercase tracking-wide text-[#36499B] shrink-0">
                  {t({ en: 'Primary', ja: '主対象', vi: 'Chính' })}
                </span>
              ) : null}
            </div>
          )
        })}
      </div>

      {shared && shared.length > 0 ? (
        <div className="space-y-1.5">
          <div className="text-[11px] font-medium uppercase tracking-wide text-[#777E90]">
            {t({ en: 'Shared properties', ja: '共通プロパティ', vi: 'Thuộc tính chung' })}
          </div>
          <div
            className="rounded-lg border divide-y"
            style={{ borderColor: 'var(--chrome-border)' }}
          >
            {shared.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5"
              >
                <span className="text-[11px] text-[#777E90]">{row.label}</span>
                <span className="text-[12px] font-medium text-[#232323] dark:text-white truncate max-w-[55%]">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-[11px] text-[#777E90] leading-relaxed">
          {t({
            en: 'No fully shared style props across this set. Select a single element to edit specs.',
            ja: 'この選択セットに共通スタイルはありません。単一要素を選ぶと詳細を編集できます。'
          })}
        </p>
      )}

    </div>
  )
}

const PRESET_HEIGHTS = [
  { label: 'Compact', h: 740, desc: '390×740' },
  { label: 'Standard', h: 844, desc: '390×844' },
  { label: 'Long', h: 960, desc: '390×960' },
  { label: 'Extended', h: 1100, desc: '390×1100' }
]

const PRESET_VIEWPORTS = [
  { label: 'Mobile', w: 390, icon: Smartphone },
  { label: 'Tablet', w: 768, icon: Tablet },
  { label: 'Desktop', w: 1280, icon: Monitor }
]

/**
 * Figma-style Compact Number Input with scrubbable label
 * [ X  143 ] [ Y  356 ]
 * [ W  280 ] [ H  21  ]
 */
function FigmaNumberInput({
  label,
  value,
  onChange,
  min = 0,
  max = 9999,
  allowNegative = false
}: {
  label: string
  value: number
  onChange: (val: number) => void
  min?: number
  max?: number
  allowNegative?: boolean
}) {
  const [text, setText] = useState(`${value}`)
  const isDraggingRef = useRef(false)
  const startXRef = useRef(0)
  const startValRef = useRef(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setText(`${value}`)
  }, [value])

  const commit = (str: string) => {
    const parsed = parseFloat(str.trim())
    if (!isNaN(parsed)) {
      const actualMin = allowNegative ? Math.min(min, -9999) : min
      const clamped = Math.max(actualMin, Math.min(max, Math.round(parsed)))
      onChange(clamped)
      setText(`${clamped}`)
    } else {
      setText(`${value}`)
    }
  }

  const handlePointerDown = (e: React.PointerEvent) => {
    if (document.activeElement === inputRef.current) return
    isDraggingRef.current = false
    startXRef.current = e.clientX
    startValRef.current = value

    const onPointerMove = (moveEv: PointerEvent) => {
      const delta = moveEv.clientX - startXRef.current
      if (Math.abs(delta) >= 2) {
        isDraggingRef.current = true
        const mult = moveEv.shiftKey ? 10 : 1
        const actualMin = allowNegative ? Math.min(min, -9999) : min
        const nextVal = Math.max(actualMin, Math.min(max, Math.round(startValRef.current + delta * mult)))
        onChange(nextVal)
        setText(`${nextVal}`)
      }
    }

    const onPointerUp = () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      if (!isDraggingRef.current && inputRef.current) {
        inputRef.current.focus()
        inputRef.current.select()
      }
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      className="h-7 px-2 flex items-center gap-1.5 rounded border border-[var(--chrome-border)] bg-[var(--chrome-bg)] hover:border-slate-400 dark:hover:border-slate-500 focus-within:border-[#2772F0] focus-within:ring-1 focus-within:ring-[#2772F0] focus-within:bg-white dark:focus-within:bg-slate-900 transition-all cursor-ew-resize group select-none"
      title={`${label}: ${value}px (Drag label to scrub · Click to type)`}
    >
      <span className="text-[11px] font-sans font-medium text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 select-none shrink-0 w-3 text-center">
        {label}
      </span>
      <input
        ref={inputRef}
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => commit(text)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            commit(text)
            inputRef.current?.blur()
          } else if (e.key === 'Escape') {
            setText(`${value}`)
            inputRef.current?.blur()
          } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            const delta = e.shiftKey ? 10 : 1
            const nextVal = Math.min(max, (parseFloat(text) || 0) + delta)
            setText(`${nextVal}`)
            onChange(nextVal)
          } else if (e.key === 'ArrowDown') {
            e.preventDefault()
            const delta = e.shiftKey ? 10 : 1
            const actualMin = allowNegative ? -9999 : min
            const nextVal = Math.max(actualMin, (parseFloat(text) || 0) - delta)
            setText(`${nextVal}`)
            onChange(nextVal)
          }
        }}
        className="w-full bg-transparent font-mono text-[11px] font-medium text-slate-800 dark:text-slate-100 outline-none cursor-text select-text"
      />
    </div>
  )
}

/**
 * Figma-style Compact Color Picker with Swatch + Hex Input
 */
function FigmaColorPicker({
  value,
  onChange,
  label
}: {
  value: string
  onChange: (hex: string) => void
  label: string
}) {
  const [hexInput, setHexInput] = useState(value || '#000000')

  useEffect(() => {
    setHexInput(value || '#000000')
  }, [value])

  const isValidHex = (h: string) => /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(h)

  const commitHex = (val: string) => {
    let clean = val.trim()
    if (!clean.startsWith('#') && clean.length > 0) clean = '#' + clean
    if (isValidHex(clean)) {
      onChange(clean)
      setHexInput(clean)
    } else {
      setHexInput(value)
    }
  }

  const safeHexForInput = isValidHex(value) ? value : '#232323'

  return (
    <div className="flex items-center gap-1.5">
      <div
        className="relative w-5 h-5 rounded border border-black/20 dark:border-white/20 shadow-2xs shrink-0 overflow-hidden cursor-pointer hover:scale-105 active:scale-95 transition-transform"
        style={{ backgroundColor: value === 'transparent' ? 'transparent' : value }}
        title={`Click to pick ${label} color`}
      >
        <input
          type="color"
          value={safeHexForInput}
          onChange={(e) => {
            onChange(e.target.value)
            setHexInput(e.target.value)
          }}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer p-0 m-0 border-0"
        />
        {value === 'transparent' && (
          <span className="pointer-events-none block w-full h-full text-[10px] text-red-500 font-bold leading-tight flex items-center justify-center">
            /
          </span>
        )}
      </div>
      <input
        type="text"
        value={hexInput}
        onChange={(e) => setHexInput(e.target.value)}
        onBlur={() => commitHex(hexInput)}
        onKeyDown={(e) => e.key === 'Enter' && commitHex(hexInput)}
        className="h-6 w-16 px-1 rounded text-[10px] font-mono border border-[var(--chrome-border)] bg-[var(--chrome-bg)] text-slate-800 dark:text-slate-100 outline-none focus:border-[#2772F0] focus:ring-1 focus:ring-[#2772F0]"
        placeholder="#HEX"
        title="Type HEX and press Enter"
      />
    </div>
  )
}

/**
 * Interactive Number Cell in Figma Dev Mode Box Model Diagram
 */
function BoxModelCell({
  value,
  onChange,
  allowNegative = false,
  className = '',
  title = ''
}: {
  value: number
  onChange?: (val: number) => void
  allowNegative?: boolean
  className?: string
  title?: string
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [text, setText] = useState(value === 0 ? '' : `${value}`)
  const isDraggingRef = useRef(false)
  const startXRef = useRef(0)
  const startValRef = useRef(0)

  useEffect(() => {
    if (!isEditing) {
      setText(value === 0 ? '' : `${value}`)
    }
  }, [value, isEditing])

  const commit = (str: string) => {
    setIsEditing(false)
    const cleaned = str.trim()
    if (!cleaned || cleaned === '-') {
      onChange?.(0)
      return
    }
    const parsed = parseFloat(cleaned)
    if (!isNaN(parsed)) {
      const actualMin = allowNegative ? -999 : 0
      const clamped = Math.max(actualMin, Math.min(9999, Math.round(parsed)))
      onChange?.(clamped)
    }
  }

  const handlePointerDown = (e: React.PointerEvent) => {
    if (isEditing) return
    isDraggingRef.current = false
    startXRef.current = e.clientX
    startValRef.current = value

    const onPointerMove = (moveEv: PointerEvent) => {
      const delta = moveEv.clientX - startXRef.current
      if (Math.abs(delta) >= 2) {
        isDraggingRef.current = true
        const mult = moveEv.shiftKey ? 10 : 1
        const actualMin = allowNegative ? -999 : 0
        const nextVal = Math.max(actualMin, Math.min(9999, Math.round(startValRef.current + delta * mult)))
        onChange?.(nextVal)
      }
    }

    const onPointerUp = () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      if (!isDraggingRef.current) {
        setIsEditing(true)
      }
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
  }

  if (isEditing) {
    return (
      <input
        type="text"
        autoFocus
        value={text}
        placeholder="0"
        onChange={(e) => setText(e.target.value)}
        onBlur={() => commit(text)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            commit(text)
          } else if (e.key === 'Escape') {
            setIsEditing(false)
            setText(value === 0 ? '' : `${value}`)
          } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            const delta = e.shiftKey ? 10 : 1
            const nextVal = Math.min(9999, (parseFloat(text) || 0) + delta)
            setText(`${nextVal}`)
            onChange?.(nextVal)
          } else if (e.key === 'ArrowDown') {
            e.preventDefault()
            const delta = e.shiftKey ? 10 : 1
            const actualMin = allowNegative ? -999 : 0
            const nextVal = Math.max(actualMin, (parseFloat(text) || 0) - delta)
            setText(`${nextVal}`)
            onChange?.(nextVal)
          }
        }}
        className="w-7 h-4 text-center font-mono text-[9px] bg-white dark:bg-slate-900 border border-blue-500 rounded outline-none text-slate-800 dark:text-slate-100 shadow-xs"
      />
    )
  }

  return (
    <span
      onPointerDown={handlePointerDown}
      className={`cursor-ew-resize select-none px-1 rounded transition-colors hover:bg-black/10 dark:hover:bg-white/15 ${className}`}
      title={title || 'Click to edit · Drag to scrub'}
    >
      {value === 0 ? '-' : `${value}`}
    </span>
  )
}

/**
 * Broadcast box model hover state to canvas overlay
 */
function triggerBoxModelHover(layer: 'margin' | 'border' | 'padding' | 'content' | 'all' | null) {
  window.dispatchEvent(
    new CustomEvent('scalably-box-model-hover', {
      detail: { layer }
    })
  )
}

/**
 * Visual Box Model Diagram (Figma Dev Mode style with Interactive Cells)
 */
function BoxModelDiagram({
  margin,
  border,
  padding,
  contentW,
  contentH,
  onChangeMargin,
  onChangeBorder,
  onChangePadding
}: {
  margin: ElementBoxModel
  border: ElementBoxModel
  padding: ElementBoxModel
  contentW: number
  contentH: number
  onChangeMargin?: (side: keyof ElementBoxModel, val: number) => void
  onChangeBorder?: (side: keyof ElementBoxModel, val: number) => void
  onChangePadding?: (side: keyof ElementBoxModel, val: number) => void
}) {
  return (
    <div
      className="space-y-1.5 select-none"
      onMouseEnter={() => triggerBoxModelHover('all')}
      onMouseLeave={() => triggerBoxModelHover(null)}
    >
      <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
        <span>BOX MODEL</span>
        <span>px</span>
      </div>

      {/* MARGIN LAYER (Outer - Amber) */}
      <div
        onMouseEnter={(e) => {
          e.stopPropagation()
          triggerBoxModelHover('margin')
        }}
        onMouseLeave={() => triggerBoxModelHover('all')}
        className="relative p-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 font-mono text-[10px] transition-colors hover:border-amber-500/80 hover:bg-amber-500/15"
      >
        <span className="absolute top-1 left-2 text-[8px] font-sans font-bold tracking-wider opacity-60 text-amber-900 dark:text-amber-200 pointer-events-none">
          MARGIN
        </span>
        <div className="text-center font-medium">
          <BoxModelCell
            value={margin.top}
            onChange={(val) => onChangeMargin?.('top', val)}
            allowNegative
            title="Margin Top"
          />
        </div>

        <div className="flex items-center justify-between gap-1 my-1">
          <div className="w-6 text-center font-medium shrink-0">
            <BoxModelCell
              value={margin.left}
              onChange={(val) => onChangeMargin?.('left', val)}
              allowNegative
              title="Margin Left"
            />
          </div>

          {/* BORDER LAYER (Middle - Slate) */}
          <div
            onMouseEnter={(e) => {
              e.stopPropagation()
              triggerBoxModelHover('border')
            }}
            onMouseLeave={() => triggerBoxModelHover('margin')}
            className="flex-1 relative p-2 rounded-md border border-slate-400/40 bg-slate-200/50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 transition-colors hover:border-slate-500 hover:bg-slate-300/60"
          >
            <span className="absolute top-0.5 left-1.5 text-[8px] font-sans font-bold tracking-wider opacity-50 pointer-events-none">
              BORDER
            </span>
            <div className="text-center text-[9px] font-medium">
              <BoxModelCell
                value={border.top}
                onChange={(val) => onChangeBorder?.('top', val)}
                title="Border Top Width"
              />
            </div>

            <div className="flex items-center justify-between gap-1 my-0.5">
              <div className="w-5 text-center text-[9px] font-medium shrink-0">
                <BoxModelCell
                  value={border.left}
                  onChange={(val) => onChangeBorder?.('left', val)}
                  title="Border Left Width"
                />
              </div>

              {/* PADDING LAYER (Inner - Emerald) */}
              <div
                onMouseEnter={(e) => {
                  e.stopPropagation()
                  triggerBoxModelHover('padding')
                }}
                onMouseLeave={() => triggerBoxModelHover('border')}
                className="flex-1 relative p-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 transition-colors hover:border-emerald-500/80 hover:bg-emerald-500/20"
              >
                <span className="absolute top-0.5 left-1.5 text-[8px] font-sans font-bold tracking-wider opacity-60 text-emerald-900 dark:text-emerald-200 pointer-events-none">
                  PADDING
                </span>
                <div className="text-center text-[9px] font-medium">
                  <BoxModelCell
                    value={padding.top}
                    onChange={(val) => onChangePadding?.('top', val)}
                    title="Padding Top"
                  />
                </div>

                <div className="flex items-center justify-between gap-1 my-1">
                  <div className="w-5 text-center text-[9px] font-medium shrink-0">
                    <BoxModelCell
                      value={padding.left}
                      onChange={(val) => onChangePadding?.('left', val)}
                      title="Padding Left"
                    />
                  </div>

                  {/* CONTENT LAYER (Core - Blue) */}
                  <div
                    onMouseEnter={(e) => {
                      e.stopPropagation()
                      triggerBoxModelHover('content')
                    }}
                    onMouseLeave={() => triggerBoxModelHover('padding')}
                    className="flex-1 py-1.5 px-2 rounded border border-blue-500/40 bg-blue-500/15 text-blue-700 dark:text-blue-300 font-semibold text-[10px] text-center shadow-2xs whitespace-nowrap transition-colors hover:border-blue-500 hover:bg-blue-500/30"
                  >
                    {contentW} × {contentH}
                  </div>

                  <div className="w-5 text-center text-[9px] font-medium shrink-0">
                    <BoxModelCell
                      value={padding.right}
                      onChange={(val) => onChangePadding?.('right', val)}
                      title="Padding Right"
                    />
                  </div>
                </div>

                <div className="text-center text-[9px] font-medium">
                  <BoxModelCell
                    value={padding.bottom}
                    onChange={(val) => onChangePadding?.('bottom', val)}
                    title="Padding Bottom"
                  />
                </div>
              </div>

              <div className="w-5 text-center text-[9px] font-medium shrink-0">
                <BoxModelCell
                  value={border.right}
                  onChange={(val) => onChangeBorder?.('right', val)}
                  title="Border Right Width"
                />
              </div>
            </div>

            <div className="text-center text-[9px] font-medium">
              <BoxModelCell
                value={border.bottom}
                onChange={(val) => onChangeBorder?.('bottom', val)}
                title="Border Bottom Width"
              />
            </div>
          </div>

          <div className="w-6 text-center font-medium shrink-0">
            <BoxModelCell
              value={margin.right}
              onChange={(val) => onChangeMargin?.('right', val)}
              allowNegative
              title="Margin Right"
            />
          </div>
        </div>

        <div className="text-center font-medium">
          <BoxModelCell
            value={margin.bottom}
            onChange={(val) => onChangeMargin?.('bottom', val)}
            allowNegative
            title="Margin Bottom"
          />
        </div>
      </div>
    </div>
  )
}

interface AttachedImage {
  id: string
  name: string
  dataUrl: string
  size: number
}

/**
 * Shared AI Prompt & Reference Chat Box (Supports Image Upload, Paste & Drag-and-drop).
 * Single-element and multi-select (N targets) share the same family UX.
 */
function AiPromptSection({
  scope,
  frame,
  element,
  elements,
  title,
  placeholder
}: {
  scope: 'element' | 'screen'
  frame: LabFrame
  element?: ElementComputedSpecs
  /** When length > 1, serialize all selectors and show multi-target chips. */
  elements?: ElementComputedSpecs[]
  title?: string
  placeholder?: string
}) {
  const { t } = useLabLocale()
  const [prompt, setPrompt] = useState('')
  const [images, setImages] = useState<AttachedImage[]>([])
  const [isSending, setIsSending] = useState(false)
  const [success, setSuccess] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  // Default: element edits use rapid no-thinking mode; full-screen redesigns use deep thinking mode
  const [thinkingMode, setThinkingMode] = useState<'fast' | 'thinking'>(() =>
    scope === 'element' ? 'fast' : 'thinking'
  )
  const fileInputRef = useRef<HTMLInputElement>(null)

  const targets =
    elements && elements.length > 0 ? elements : element ? [element] : ([] as ElementComputedSpecs[])
  const isMulti = scope === 'element' && targets.length > 1
  const primary = primaryElement(targets) ?? element

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items
    if (!items) return
    let hasImage = false
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      if (item.type.startsWith('image/')) {
        hasImage = true
        const file = item.getAsFile()
        if (file) {
          const reader = new FileReader()
          reader.onload = () => {
            const dataUrl = reader.result as string
            if (dataUrl) {
              setImages((prev) => [
                ...prev,
                {
                  id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  name: file.name || `pasted-image-${Date.now()}.png`,
                  dataUrl,
                  size: file.size
                }
              ])
            }
          }
          reader.readAsDataURL(file)
        }
      }
    }
    if (hasImage && !e.clipboardData.getData('text/plain')) {
      e.preventDefault()
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      if (file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = () => {
          const dataUrl = reader.result as string
          if (dataUrl) {
            setImages((prev) => [
              ...prev,
              {
                id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                name: file.name,
                dataUrl,
                size: file.size
              }
            ])
          }
        }
        reader.readAsDataURL(file)
      }
    }
    e.target.value = ''
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const files = e.dataTransfer.files
    if (!files || files.length === 0) return
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      if (file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = () => {
          const dataUrl = reader.result as string
          if (dataUrl) {
            setImages((prev) => [
              ...prev,
              {
                id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                name: file.name,
                dataUrl,
                size: file.size
              }
            ])
          }
        }
        reader.readAsDataURL(file)
      }
    }
  }

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id))
  }

  const targetChipLabel = (el: ElementComputedSpecs) => {
    const text = (el.text || '').trim().slice(0, 28)
    if (text) return text
    const sel = (el.selector || '').trim()
    if (sel.length > 32) return `${sel.slice(0, 30)}…`
    return sel || `<${el.tag}>`
  }

  const handleSend = async () => {
    const userText = prompt.trim()
    if ((!userText && images.length === 0) || isSending) return
    setIsSending(true)

    try {
      const promptId = `prompt-${Date.now()}`
      let fullPrompt = ''
      let intent = ''
      const imageBlock =
        images.length > 0
          ? `- **Attached Reference Images**: ${images.length} image(s) attached (saved to \`brief-active/images/\`):\n` +
            images.map((img) => `  - \`${img.name}\``).join('\n')
          : ''

      if (scope === 'element' && targets.length > 0) {
        if (isMulti) {
          intent = `Inspect: ${targets.length} elements — ${
            userText ? userText.slice(0, 40) : 'Refine selection'
          }`
          const bulletList = targets
            .map((el, i) => {
              const textBit = el.text ? ` — "${el.text.slice(0, 60)}"` : ''
              const classBit = el.className ? ` · classes: \`${el.className}\`` : ''
              return `  ${i + 1}. \`<${el.tag}>\` — \`${el.selector}\`${textBit}${classBit}`
            })
            .join('\n')
          fullPrompt = [
            '# Multi-Element Redesign Request (Direct from Inspector)',
            `- **Screen**: ${frame.shortLabel} (\`${frame.id}\`)`,
            `- **Target Count**: ${targets.length}`,
            `- **Scope**: element (apply the same instruction to **all** listed targets)`,
            `- **Target Elements**:`,
            bulletList,
            imageBlock,
            '',
            '## Designer Instruction:',
            userText ||
              'Please refine and restyle all selected elements following the attached image reference and Scalably tokens.',
            '',
            thinkingMode === 'fast'
              ? '[AI_MODE: FAST / NO_THINKING]\nRapid surgical edit: skip reading UI Root screenshots and skip headless Puppeteer QA. Update target cleanly with @scalably/ui tokens (#36499B, #E6E8EC) & run tsc only.'
              : '[AI_MODE: THINKING / DEEP_ARCHITECT]\nDeep mode: inspect Live UI Root (`src/cloned-pages/*.png`), follow `SCALABLY_REUSE_RULES.md` + `SCALABLY_UI_CATALOG.md`, verify Mobile 390px & Visual QA.',
            'Apply this instruction to **every** target element above. Update each in `src/design-lab/frames/` or `@scalably/ui` following Scalably design habits and tokens. Keep product UI parity — do not drop unrelated siblings. Mobile (~390px) rule: ZERO horizontal scroll (no overflow-x-auto) and ZERO content outbox/clipping (fit 100% inside 390px).'
          ]
            .filter(Boolean)
            .join('\n')

          if (typeof window !== 'undefined') {
            window.dispatchEvent(
              new CustomEvent('scalably-element-run-ai', {
                detail: {
                  id: promptId,
                  selector: primary?.selector,
                  selectors: targets.map((el) => el.selector),
                  prompt: fullPrompt,
                  screen: frame.id
                }
              })
            )
          }
        } else if (primary) {
          intent = `Inspect: <${primary.tag}> ${userText ? userText.slice(0, 40) : 'Refine element'}`
          fullPrompt = [
            '# Element Redesign Request (Direct from Inspector)',
            `- **Screen**: ${frame.shortLabel} (\`${frame.id}\`)`,
            `- **Target Element**: \`${primary.selector}\``,
            `- **HTML Tag**: \`<${primary.tag}>\``,
            primary.className ? `- **CSS Classes**: \`${primary.className}\`` : '',
            primary.text ? `- **Current Text**: "${primary.text.slice(0, 100)}"` : '',
            imageBlock,
            '',
            '## Designer Instruction:',
            userText ||
              'Please refine and restyle this element following the attached image reference and Scalably tokens.',
            '',
            thinkingMode === 'fast'
              ? '[AI_MODE: FAST / NO_THINKING]\nRapid surgical edit: skip reading UI Root screenshots and skip headless Puppeteer QA. Update target cleanly with @scalably/ui tokens & run tsc only.'
              : '[AI_MODE: THINKING / DEEP_ARCHITECT]\nDeep mode: inspect Live UI Root (`src/cloned-pages/*.png`), follow `SCALABLY_REUSE_RULES.md`, verify Mobile 390px & Visual QA.',
            'Please update this element/component directly in `src/design-lab/frames/` or `@scalably/ui` following Scalably design habits and tokens. Mobile (~390px) rule: ZERO horizontal scroll (no overflow-x-auto) and ZERO content outbox/clipping (fit 100% inside 390px).'
          ]
            .filter(Boolean)
            .join('\n')

          if (typeof window !== 'undefined') {
            window.dispatchEvent(
              new CustomEvent('scalably-element-run-ai', {
                detail: {
                  id: promptId,
                  selector: primary.selector,
                  selectors: [primary.selector],
                  prompt: fullPrompt,
                  screen: frame.id
                }
              })
            )
          }
        }
      } else {
        // Screen / Page Scope
        intent = `Screen: ${frame.shortLabel} - ${userText ? userText.slice(0, 40) : 'Redesign page'}`
        fullPrompt = [
          '# Screen Redesign / Update Request (Direct from Inspector)',
          `- **Target Screen**: ${frame.shortLabel} (\`${frame.id}\`)`,
          `- **Screen Group**: \`${frame.group || 'default'}\``,
          imageBlock,
          '',
          '## Designer Instruction:',
          userText ||
            'Please redesign/update this screen following the attached reference image(s) and Scalably tokens.',
          '',
          thinkingMode === 'fast'
            ? '[AI_MODE: FAST / NO_THINKING]\nRapid edit: skip multi-image UI Root audit and skip headless Puppeteer QA; apply requested screen tweak directly with @scalably/ui & tsc.'
            : '[AI_MODE: THINKING / DEEP_ARCHITECT]\nDeep mode: inspect matching UI Root screenshots (`src/cloned-pages/*.png`), follow `SCALABLY_REUSE_RULES.md`, check Mobile 390px + Visual QA.',
          'Please update this screen component directly in `src/design-lab/frames/` following Scalably design habits, mobile-first responsiveness, and tokens.'
        ]
          .filter(Boolean)
          .join('\n')
      }

      // Copy prompt to clipboard
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(fullPrompt).catch(() => null)
      }

      // Keep scope: 'element' for multi — /__run-ai treats it as scoped edit (no phantom skeleton)
      await fetch('/__run-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: promptId,
          prompt: fullPrompt,
          intent,
          scope,
          thinkingMode,
          generatingFrameId: frame.id,
          images: images.map((img) => ({ name: img.name, dataUrl: img.dataUrl }))
        })
      })
      window.dispatchEvent(new Event('scalably-prompt-history-changed'))

      setSuccess(true)
      setPrompt('')
      setImages([])
      window.setTimeout(() => setSuccess(false), 3000)
    } catch {
      /* ignore */
    } finally {
      setIsSending(false)
    }
  }

  const defaultTitle = isMulti
    ? t({
        en: `Apply to ${targets.length} selected`,
        ja: `選択中の ${targets.length} 件に適用`
      })
    : scope === 'element' && primary
      ? t({
          en: `Edit <${primary.tag}> with AI`,
          ja: `<${primary.tag}> を AI で編集`,
          vi: `Sửa <${primary.tag}> với AI`
        })
      : t({ en: 'Edit Screen with AI', ja: '画面を AI で編集', vi: 'Sửa màn hình với AI' })

  const defaultPlaceholder = isMulti
    ? t({
        en: 'Ask AI to edit selected…',
        ja: '選択中を AI で編集…',
        vi: 'Yêu cầu AI sửa các phần đã chọn…'
      })
    : t({
        en: 'Ask AI to edit…',
        ja: 'AI で編集…',
        vi: 'Yêu cầu AI chỉnh sửa…'
      })

  const scopeBadge = isMulti
    ? t({ en: `${targets.length} Elements`, ja: `${targets.length} 要素`, vi: `${targets.length} phần tử` })
    : scope === 'element'
      ? t({ en: 'Element', ja: '要素', vi: 'Phần tử' })
      : t({ en: 'Page', ja: '画面', vi: 'Trang' })

  return (
    <div
      data-demo="inspector-ai-box"
      className={`w-full transition-colors ${
        isDragging ? 'bg-[#E1EAF8]/50' : ''
      }`}
      onDragOver={(e) => {
        e.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      {/* Header — flush sticky strip, minimal pad */}
      <div className="flex items-center justify-between gap-2 px-2 pt-1.5 pb-1">
        <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-[#36499B] min-w-0">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{title || defaultTitle}</span>
        </div>
        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded border border-[#E6E8EC] text-[#777E90] shrink-0">
          {scopeBadge}
        </span>
      </div>

      {/* Multi-select target chips (scrollable) */}
      {isMulti ? (
        <div className="flex flex-wrap gap-1 max-h-16 overflow-y-auto px-2 pb-1">
          {targets.map((el, i) => (
            <span
              key={`${el.path}-chip-${i}`}
              className="inline-flex items-center gap-1 max-w-full px-1.5 py-0.5 rounded border border-[#E6E8EC] text-[10px] text-[#232323]"
              title={el.selector}
            >
              <span className="font-mono text-[9px] text-[#777E90] shrink-0">{el.tag}</span>
              <span className="truncate min-w-0">{targetChipLabel(el)}</span>
            </span>
          ))}
        </div>
      ) : null}

      {/* Attached Images Chips Preview */}
      {images.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto px-2 pb-1">
          {images.map((img, idx) => (
            <div
              key={img.id}
              className="relative group shrink-0 w-11 h-11 rounded-md border border-[#E6E8EC] overflow-hidden bg-white"
            >
              <img src={img.dataUrl} alt={img.name} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(img.id)}
                className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-black/75 hover:bg-[#EA3540] text-white flex items-center justify-center transition cursor-pointer"
                title={`Remove ${img.name}`}
              >
                <X className="w-2.5 h-2.5" />
              </button>
              <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[7px] font-mono px-0.5 truncate text-center">
                #{idx + 1}
              </span>
            </div>
          ))}
          <span className="text-[10px] text-[#777E90] font-mono shrink-0 pl-1">
            {images.length} {images.length === 1 ? 'img' : 'imgs'}
          </span>
        </div>
      )}

      {/* Borderless textarea — flush on sticky strip */}
      <textarea
        data-demo="inspector-ai-prompt"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        onPaste={handlePaste}
        placeholder={placeholder || defaultPlaceholder}
        rows={images.length > 0 || isMulti ? 2 : 3}
        className="w-full px-2 py-1 text-xs bg-transparent border-0 text-[#232323] dark:text-slate-100 outline-none resize-none placeholder:text-[#777E90] focus:ring-0"
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            e.preventDefault()
            void handleSend()
          }
        }}
      />

      {/* Compact action dock — hairline only */}
      <div className="flex items-center justify-between gap-1.5 px-2 py-1.5 border-t border-[#E6E8EC]">
        <div className="flex items-center gap-1">
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-7 px-2 rounded-md border border-[#E6E8EC] hover:bg-[#E1EAF8]/60 text-[#777E90] text-[10px] font-medium flex items-center gap-1 transition cursor-pointer"
            title={t({
              en: 'Upload reference images or paste with Cmd+V',
              ja: '参照画像をアップロード、または Cmd+V で貼付'
            })}
          >
            <ImageIcon className="w-3 h-3 text-[#36499B]" />
            <span>{t({ en: 'Image', ja: '画像', vi: 'Ảnh' })}</span>
          </button>
          <div
            className="inline-flex items-center p-0.5 rounded-md border border-[#E6E8EC] bg-[#F8FAFF]"
            role="group"
            aria-label="AI Mode"
          >
            <button
              type="button"
              onClick={() => setThinkingMode('fast')}
              className={`h-6 px-1.5 rounded text-[10px] font-medium inline-flex items-center gap-1 transition cursor-pointer ${
                thinkingMode === 'fast'
                  ? 'bg-[#36499B] text-white'
                  : 'text-[#777E90] hover:text-[#232323]'
              }`}
              title={t({
                en: 'Fast: Quick UI tweaks, skip deep planning & Visual QA',
                ja: 'Fast：小さな修正を素早く実行',
                vi: 'Fast: Sửa nhanh UI nhỏ, bỏ qua suy nghĩ sâu & QA'
              })}
            >
              <Zap className="w-2.5 h-2.5" />
              <span>Fast</span>
            </button>
            <button
              type="button"
              onClick={() => setThinkingMode('thinking')}
              className={`h-6 px-1.5 rounded text-[10px] font-medium inline-flex items-center gap-1 transition cursor-pointer ${
                thinkingMode === 'thinking'
                  ? 'bg-[#36499B] text-white'
                  : 'text-[#777E90] hover:text-[#232323]'
              }`}
              title={t({
                en: 'Thinking Mode: Full UI Root & rules verification for complex changes',
                ja: '思考モード：ルール・UIルートを徹底確認',
                vi: 'Thinking: Đọc kỹ UI Root & quy tắc cho luồng phức tạp'
              })}
            >
              <Brain className="w-2.5 h-2.5" />
              <span>Think</span>
            </button>
          </div>
          <span className="text-[9px] text-[#777E90] font-mono ml-0.5">⌘↵</span>
        </div>

        <button
          type="button"
          data-demo="inspector-run-ai"
          disabled={(!prompt.trim() && images.length === 0) || isSending}
          onClick={() => void handleSend()}
          className={`h-7 px-3 rounded-md text-[11px] font-medium flex items-center justify-center gap-1.5 transition cursor-pointer ${
            success
              ? 'bg-[#22BC4D] text-white'
              : 'bg-[#36499B] hover:bg-[#2E3E84] text-white disabled:opacity-50 disabled:cursor-not-allowed'
          }`}
        >
          {isSending ? (
            <>
              <Loader2 className="w-3 h-3 animate-spin" />
              <span>{t({ en: 'Running…', ja: '実行中…', vi: 'Đang chạy…' })}</span>
            </>
          ) : success ? (
            <>
              <Check className="w-3 h-3" />
              <span>{t({ en: 'Sent', ja: '送信済み', vi: 'Đã gửi' })}</span>
            </>
          ) : (
            <>
              <Send className="w-3 h-3" />
              <span>{t({ en: 'Run AI', ja: 'AI 実行', vi: 'Chạy AI' })}</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}

/**
 * Slim, elegant hairline notification bar for unsaved local overrides
 */
function SlimUnsavedBar({ frame }: { frame: LabFrame }) {
  const [count, setCount] = useState(() => getScreenOverridesCount(frame.id))
  const [isSaving, setIsSaving] = useState(false)
  const [savedSuccess, setSavedSuccess] = useState(false)

  useEffect(() => {
    const updateCount = () => setCount(getScreenOverridesCount(frame.id))
    updateCount()
    window.addEventListener('scalably-overrides-changed', updateCount)
    window.addEventListener('scalably-history-undo', updateCount)
    window.addEventListener('scalably-history-redo', updateCount)
    window.addEventListener('storage', updateCount)
    const interval = setInterval(updateCount, 1500)
    return () => {
      window.removeEventListener('scalably-overrides-changed', updateCount)
      window.removeEventListener('scalably-history-undo', updateCount)
      window.removeEventListener('scalably-history-redo', updateCount)
      window.removeEventListener('storage', updateCount)
      clearInterval(interval)
    }
  }, [frame.id])

  if (count <= 0) return null

  const handleDiscard = () => {
    if (window.confirm(`Discard ${count} unsaved edit(s) on "${frame.shortLabel}" and revert to original source?`)) {
      clearScreenOverrides(frame.id)
      setCount(0)
      window.location.reload()
    }
  }

  const handleSaveToSource = async () => {
    setIsSaving(true)
    try {
      const result = await commitScreenOverridesToSource(frame.id)
      setIsSaving(false)
      if (!result.ok) {
        showPlaygroundToast(`Save failed: ${result.error || 'could not write source'}`, 'warning')
        return
      }
      setCount(0)
      setSavedSuccess(true)
      showPlaygroundToast(
        `Saved ${result.count} edit(s) · ${result.viewport || 'viewport'}`,
        'success'
      )
      setTimeout(() => setSavedSuccess(false), 2000)
    } catch {
      setIsSaving(false)
      showPlaygroundToast('Save failed — is the Studio server running?', 'warning')
    }
  }

  return (
    <div className="h-8 px-3.5 bg-amber-500/10 dark:bg-amber-500/15 border-b border-amber-500/25 flex items-center justify-between shrink-0 text-amber-800 dark:text-amber-300">
      <div className="flex items-center gap-1.5 font-medium text-[11px] truncate mr-2">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
        <span className="truncate" title="Already visible on canvas — Save writes them into source">
          {count} live edit{count > 1 ? 's' : ''} on canvas
        </span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={handleDiscard}
          className="text-[10px] text-slate-400 hover:text-red-500 transition cursor-pointer"
          title="Discard local changes and revert to original code"
        >
          Discard
        </button>
        <button
          type="button"
          data-demo="save-to-source"
          onClick={handleSaveToSource}
          disabled={isSaving}
          className={`h-5.5 px-2 rounded-md text-[10px] font-semibold flex items-center gap-1 shadow-2xs transition active:scale-95 cursor-pointer ${
            savedSuccess
              ? 'bg-emerald-600 text-white'
              : 'bg-[#36499B] hover:bg-[#2E3E84] text-white'
          }`}
          title="Save edits into source (frameOverrides.json — Git-tracked)"
        >
          {isSaving ? (
            <Loader2 className="w-2.5 h-2.5 animate-spin" />
          ) : savedSuccess ? (
            <Check className="w-2.5 h-2.5" />
          ) : (
            <Save className="w-2.5 h-2.5" />
          )}
          <span>{isSaving ? 'Saving...' : savedSuccess ? 'Saved!' : 'Save'}</span>
        </button>
      </div>
    </div>
  )
}

/**
 * Figma Dev Mode Inspector for a single Selected Element
 */
function ElementInspectView({
  element: initialElement,
  frame,
  onUpdateElement,
  onClear
}: {
  element: ElementComputedSpecs
  frame: LabFrame
  onUpdateElement?: (specs: ElementComputedSpecs) => void
  onClear: () => void
}) {
  const { t } = useLabLocale()
  const [element, setElement] = useState<ElementComputedSpecs>(initialElement)
  const [hasCustomOverrides, setHasCustomOverrides] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'css' | 'tailwind'>('css')
  /** Full live text for Content editor (element.text is truncated to 120 chars). */
  const [contentDraft, setContentDraft] = useState(() => {
    const node = initialElement.domNode
    return node && document.body.contains(node)
      ? getEditableElementText(node)
      : initialElement.text || ''
  })
  /** Keep Content field visible after clearing text until selection changes. */
  const [contentEditorOpen, setContentEditorOpen] = useState(
    () => Boolean(initialElement.hasText || initialElement.text)
  )

  useEffect(() => {
    setElement(initialElement)
    const node = initialElement.domNode
    const live =
      node && document.body.contains(node)
        ? getEditableElementText(node)
        : initialElement.text || ''
    setContentDraft(live)
    setContentEditorOpen(Boolean(initialElement.hasText || initialElement.text || live))
  }, [initialElement])

  const copyVal = (key: string, val: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(val).catch(() => null)
    }
    setCopiedKey(key)
    window.setTimeout(() => setCopiedKey(null), 1400)
  }

  const getTargetNode = (): HTMLElement | null => {
    if (element.domNode && document.body.contains(element.domNode)) {
      return element.domNode
    }
    if (element.id) {
      const el = document.getElementById(element.id)
      if (el) return el
    }
    if (element.selector) {
      try {
        const el = document.querySelector(element.selector) as HTMLElement
        if (el) return el
      } catch {}
    }
    return null
  }

  const resolveRoots = (node: HTMLElement) => {
    const overrideRoot =
      resolveOverrideRoot(node, frame.id) ||
      element.rootNode ||
      (node.closest('.inspect-root') as HTMLElement) ||
      (node.closest('.design-lab-root') as HTMLElement) ||
      document.body
    const vpRoot =
      (node.closest('.design-lab-root') as HTMLElement) || overrideRoot
    return { overrideRoot, vpRoot }
  }

  const applyAndRecompute = (updater: (node: HTMLElement) => void) => {
    const node = getTargetNode()
    if (!node) return
    captureOverrideBase(node)
    const prevCss = node.style.cssText
    updater(node)
    if (node.style.cssText !== prevCss) {
      designHistory.record(node, prevCss, node.style.cssText, 'Style change')
      if (frame.id) {
        const { overrideRoot, vpRoot } = resolveRoots(node)
        const key = getDeterministicDomPath(node, overrideRoot)
        const vp = detectViewportFromRoot(vpRoot)
        saveElementOverride(frame.id, key, node.style.cssText, vp, node)
      }
    }
    setHasCustomOverrides(true)
    const { overrideRoot } = resolveRoots(node)
    const updated = computeElementSpecs(node, overrideRoot, element.screen)
    setElement(updated)
    onUpdateElement?.(updated)
  }

  const handleUpdateDimension = (dim: 'width' | 'height', val: number) => {
    applyAndRecompute((node) => {
      if (dim === 'width') {
        node.style.width = val > 0 ? `${val}px` : 'auto'
      } else {
        node.style.height = val > 0 ? `${val}px` : 'auto'
      }
    })
  }

  const handleUpdatePosition = (axis: 'x' | 'y', val: number) => {
    applyAndRecompute((node) => {
      const cs = window.getComputedStyle(node)
      if (cs.position === 'static') {
        node.style.position = 'relative'
      }
      if (axis === 'x') {
        const delta = val - element.rect.x
        const cur = parseFloat(node.style.left) || 0
        node.style.left = `${Math.round(cur + delta)}px`
      } else {
        const delta = val - element.rect.y
        const cur = parseFloat(node.style.top) || 0
        node.style.top = `${Math.round(cur + delta)}px`
      }
    })
  }

  const handleChangeMargin = (side: keyof ElementBoxModel, val: number) => {
    applyAndRecompute((node) => {
      const prop =
        side === 'top'
          ? 'margin-top'
          : side === 'right'
            ? 'margin-right'
            : side === 'bottom'
              ? 'margin-bottom'
              : 'margin-left'
      node.style.setProperty(prop, `${val}px`, 'important')
    })
  }

  const handleChangeBorder = (side: keyof ElementBoxModel, val: number) => {
    applyAndRecompute((node) => {
      const prop =
        side === 'top'
          ? 'border-top-width'
          : side === 'right'
            ? 'border-right-width'
            : side === 'bottom'
              ? 'border-bottom-width'
              : 'border-left-width'
      node.style.setProperty(prop, `${val}px`, 'important')
      if (val > 0) {
        if (!node.style.borderStyle || node.style.borderStyle === 'none') {
          node.style.setProperty('border-style', 'solid', 'important')
        }
        if (!node.style.borderColor) {
          node.style.setProperty('border-color', '#E4E6EB', 'important')
        }
      }
    })
  }

  const handleChangePadding = (side: keyof ElementBoxModel, val: number) => {
    applyAndRecompute((node) => {
      const prop =
        side === 'top'
          ? 'padding-top'
          : side === 'right'
            ? 'padding-right'
            : side === 'bottom'
              ? 'padding-bottom'
              : 'padding-left'
      node.style.setProperty(prop, `${val}px`, 'important')
    })
  }

  const handleUpdateFontSize = (sizePx: number) => {
    applyAndRecompute((node) => {
      if (sizePx > 0) {
        node.style.setProperty('font-size', `${sizePx}px`, 'important')
      } else {
        node.style.removeProperty('font-size')
      }
    })
  }

  const handleUpdateFontWeight = (weight: string | number) => {
    applyAndRecompute((node) => {
      node.style.setProperty('font-weight', String(weight), 'important')
    })
  }

  const handleUpdateTextAlign = (align: 'left' | 'center' | 'right' | 'justify') => {
    applyAndRecompute((node) => {
      node.style.setProperty('text-align', align, 'important')
    })
  }

  const handleUpdateTextColor = (color: string) => {
    applyAndRecompute((node) => {
      node.style.setProperty('color', color, 'important')
    })
  }

  /**
   * Live Content text edit — updates DOM immediately and persists via elementOverrides.textContent.
   * Single-select only (multi-select uses MultiSelectInspectView without this field).
   */
  const handleUpdateContentText = (next: string) => {
    setContentDraft(next)
    setContentEditorOpen(true)
    const node = getTargetNode()
    if (!node) return
    captureOverrideBase(node)
    captureTextOverrideBase(node)
    const prevText = getEditableElementText(node)
    applyEditableElementText(node, next)
    designHistory.recordText(node, prevText, next, 'Edit text')
    setHasCustomOverrides(true)
    if (frame.id) {
      const { overrideRoot, vpRoot } = resolveRoots(node)
      const key = getDeterministicDomPath(node, overrideRoot)
      const vp = detectViewportFromRoot(vpRoot)
      saveElementOverride(frame.id, key, node.style.cssText, vp, node, {
        textContent: next
      })
    }
    const { overrideRoot } = resolveRoots(node)
    const updated = computeElementSpecs(node, overrideRoot, element.screen)
    setElement(updated)
    onUpdateElement?.(updated)
  }

  const handleUpdateBackgroundColor = (color: string) => {
    applyAndRecompute((node) => {
      node.style.setProperty('background-color', color, 'important')
    })
  }

  const handleUpdateFlexDirection = (dir: 'row' | 'column') => {
    applyAndRecompute((node) => {
      const cs = window.getComputedStyle(node)
      if (!cs.display.includes('flex')) {
        node.style.setProperty('display', 'flex', 'important')
      }
      node.style.setProperty('flex-direction', dir, 'important')
    })
  }

  const handleUpdateAlignItems = (align: string) => {
    applyAndRecompute((node) => {
      const cs = window.getComputedStyle(node)
      if (!cs.display.includes('flex')) {
        node.style.setProperty('display', 'flex', 'important')
      }
      node.style.setProperty('align-items', align, 'important')
    })
  }

  const handleUpdateJustifyContent = (justify: string) => {
    applyAndRecompute((node) => {
      const cs = window.getComputedStyle(node)
      if (!cs.display.includes('flex')) {
        node.style.setProperty('display', 'flex', 'important')
      }
      node.style.setProperty('justify-content', justify, 'important')
    })
  }

  const handleUpdateGap = (gapPx: number) => {
    applyAndRecompute((node) => {
      if (gapPx >= 0) {
        node.style.setProperty('gap', `${gapPx}px`, 'important')
      } else {
        node.style.removeProperty('gap')
      }
    })
  }

  const handleUpdateBorderRadius = (radiusPx: number) => {
    applyAndRecompute((node) => {
      if (radiusPx >= 0) {
        node.style.setProperty('border-radius', `${radiusPx}px`, 'important')
      } else {
        node.style.removeProperty('border-radius')
      }
    })
  }

  const handleResetOverrides = () => {
    const node = getTargetNode()
    if (!node) return
    const prevCss = node.style.cssText
    const props = [
      'width', 'height', 'position', 'left', 'top',
      'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
      'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
      'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width',
      'border-style', 'border-color',
      'font-size', 'font-weight', 'text-align', 'color', 'background-color',
      'border-radius', 'flex-direction', 'align-items', 'justify-content', 'gap', 'display'
    ]
    props.forEach((p) => node.style.removeProperty(p))
    restoreTextOverrideBase(node)
    if (node.style.cssText !== prevCss) {
      designHistory.record(node, prevCss, node.style.cssText, 'Reset overrides')
    }
    if (frame.id) {
      const { overrideRoot } = resolveRoots(node)
      const key = getDeterministicDomPath(node, overrideRoot)
      removeElementOverride(frame.id, key)
    }
    setHasCustomOverrides(false)
    const { overrideRoot } = resolveRoots(node)
    const updated = computeElementSpecs(node, overrideRoot, element.screen)
    setElement(updated)
    setContentDraft(getEditableElementText(node))
    onUpdateElement?.(updated)
  }

  const handleDeleteElement = () => {
    const node = getTargetNode()
    if (!node) return
    captureOverrideBase(node)
    const prevCss = node.style.cssText
    node.style.setProperty('display', 'none', 'important')
    designHistory.record(node, prevCss, node.style.cssText, `Delete <${element.tag}>`)
    if (frame.id) {
      const { overrideRoot, vpRoot } = resolveRoots(node)
      const key = getDeterministicDomPath(node, overrideRoot)
      const vp = detectViewportFromRoot(vpRoot)
      saveElementOverride(frame.id, key, node.style.cssText, vp, node)
    }
    onClear()
  }

  const [canUndo, setCanUndo] = useState(() => designHistory.canUndo())
  const [canRedo, setCanRedo] = useState(() => designHistory.canRedo())

  useEffect(() => {
    const unsub = designHistory.subscribe(() => {
      setCanUndo(designHistory.canUndo())
      setCanRedo(designHistory.canRedo())
    })
    return unsub
  }, [])

  useEffect(() => {
    const handleSync = (e: Event) => {
      const detail = (e as CustomEvent).detail
      if (frame.id && detail?.node) {
        const { overrideRoot, vpRoot } = resolveRoots(detail.node as HTMLElement)
        const key = getDeterministicDomPath(detail.node, overrideRoot)
        const vp = detectViewportFromRoot(vpRoot)
        saveElementOverride(frame.id, key, detail.node.style.cssText, vp, detail.node)
      }
      const node = getTargetNode()
      if (!node) return
      const { overrideRoot } = resolveRoots(node)
      const updated = computeElementSpecs(node, overrideRoot, element.screen)
      setElement(updated)
      setContentDraft(getEditableElementText(node))
      onUpdateElement?.(updated)
    }
    window.addEventListener('scalably-history-undo', handleSync)
    window.addEventListener('scalably-history-redo', handleSync)
    return () => {
      window.removeEventListener('scalably-history-undo', handleSync)
      window.removeEventListener('scalably-history-redo', handleSync)
    }
  }, [element])

  return (
    <div className="space-y-4">
      {/* Navigation Breadcrumb & Undo/Redo Controls */}
      <div className="flex items-center justify-between pb-2 border-b border-[var(--chrome-border)]">
        <button
          type="button"
          onClick={onClear}
          className="flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-[#36499B] dark:hover:text-blue-400 transition-colors cursor-pointer"
          title="Back to Screen Settings (Esc)"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="truncate max-w-[150px]">{frame.shortLabel}</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => designHistory.undo()}
            disabled={!canUndo}
            className={`p-1 rounded transition-colors ${
              canUndo
                ? 'text-slate-600 dark:text-slate-200 hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer'
                : 'text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-40'
            }`}
            title="Undo (Ctrl + Z)"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => designHistory.redo()}
            disabled={!canRedo}
            className={`p-1 rounded transition-colors ${
              canRedo
                ? 'text-slate-600 dark:text-slate-200 hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer'
                : 'text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-40'
            }`}
            title="Redo (Ctrl + Y / Ctrl + Shift + Z)"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClear}
            className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-[var(--chrome-border)] text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer ml-1"
            title="Deselect element (Esc)"
          >
            Esc
          </button>
        </div>
      </div>

      {/* Geometry Dimensions & Position Grid */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Position & Dimensions
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDeleteElement}
              className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-red-500 transition cursor-pointer"
              title="Hide / Delete element (Del / Backspace)"
            >
              <Trash2 className="w-2.5 h-2.5" />
              <span>Delete</span>
            </button>
            {hasCustomOverrides && (
              <button
                type="button"
                onClick={handleResetOverrides}
                className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 transition cursor-pointer"
                title="Reset inline style overrides on this element"
              >
                <RotateCcw className="w-2.5 h-2.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <FigmaNumberInput
            label="X"
            value={element.rect.x}
            onChange={(val) => handleUpdatePosition('x', val)}
            allowNegative
          />
          <FigmaNumberInput
            label="Y"
            value={element.rect.y}
            onChange={(val) => handleUpdatePosition('y', val)}
            allowNegative
          />
          <FigmaNumberInput
            label="W"
            value={Math.round(element.rect.width)}
            onChange={(val) => handleUpdateDimension('width', val)}
            min={1}
          />
          <FigmaNumberInput
            label="H"
            value={Math.round(element.rect.height)}
            onChange={(val) => handleUpdateDimension('height', val)}
            min={1}
          />
        </div>
      </div>

      {/* Visual Box Model Diagram */}
      <BoxModelDiagram
        margin={element.margin}
        border={element.borderWidth}
        padding={element.padding}
        contentW={element.contentWidth}
        contentH={element.contentHeight}
        onChangeMargin={handleChangeMargin}
        onChangeBorder={handleChangeBorder}
        onChangePadding={handleChangePadding}
      />

      {/* Typography Section (Interactive Manual Edits) */}
      <div className="space-y-2 pt-1 border-t border-[var(--chrome-border)]">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          <div className="flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5 text-[#36499B]" />
            <span>{t({ en: 'Typography', ja: 'タイポグラフィ', vi: 'Kiểu chữ' })}</span>
          </div>
          <span className="text-[10px] font-mono text-slate-400 font-normal truncate max-w-[120px]">
            {element.fontFamily}
          </span>
        </div>

        <div className="space-y-2 text-[11px]">
          {/* Size & Weight */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="block text-[10px] text-slate-500 mb-1">Font Size</span>
              <FigmaNumberInput
                label="T"
                value={Math.round(parseFloat(element.fontSize) || 14)}
                min={8}
                max={120}
                onChange={handleUpdateFontSize}
              />
            </div>

            <div>
              <span className="block text-[10px] text-slate-500 mb-1">Weight</span>
              <select
                value={element.fontWeight}
                onChange={(e) => handleUpdateFontWeight(e.target.value)}
                className="w-full h-7 px-2 py-0 rounded border border-[var(--chrome-border)] bg-[var(--chrome-bg)] text-[11px] font-medium leading-7 text-slate-800 dark:text-slate-100 outline-none focus:border-[#2772F0] cursor-pointer truncate"
              >
                <option value="400">Regular (400)</option>
                <option value="500">Medium (500)</option>
                <option value="600">SemiBold (600)</option>
                <option value="700">Bold (700)</option>
                <option value="300">Light (300)</option>
              </select>
            </div>
          </div>

          {/* Text Alignment & Text Color */}
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center p-0.5 rounded border border-[var(--chrome-border)] bg-[var(--chrome-bg)]">
              {(
                [
                  { id: 'left', icon: AlignLeft, title: 'Align Left' },
                  { id: 'center', icon: AlignCenter, title: 'Align Center' },
                  { id: 'right', icon: AlignRight, title: 'Align Right' },
                  { id: 'justify', icon: AlignJustify, title: 'Justify' }
                ] as const
              ).map((btn) => {
                const Icon = btn.icon
                const isActive = element.textAlign === btn.id
                return (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => handleUpdateTextAlign(btn.id)}
                    className={`p-1 rounded cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[#36499B] text-white shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                    title={btn.title}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-slate-500">Color:</span>
              <FigmaColorPicker
                value={element.colorHex}
                onChange={handleUpdateTextColor}
                label="Text"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-slate-500 text-[10px]">
            <span>Line Height: <strong className="font-mono text-slate-700 dark:text-slate-300">{element.lineHeight}</strong></span>
            <button
              type="button"
              onClick={() => copyVal('color', element.colorHex)}
              className="text-[#2772F0] hover:underline flex items-center gap-1 cursor-pointer"
            >
              {copiedKey === 'color' ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
              <span>Copy HEX</span>
            </button>
          </div>

          {contentEditorOpen && (
            <div>
              <span className="block text-[10px] text-slate-500 mb-1">
                {t({ en: 'Content', ja: 'コンテンツ', vi: 'Nội dung' })}
              </span>
              <textarea
                value={contentDraft}
                onChange={(e) => handleUpdateContentText(e.target.value)}
                onFocus={() => setContentEditorOpen(true)}
                onKeyDown={(e) => e.stopPropagation()}
                rows={Math.min(4, Math.max(2, contentDraft.split('\n').length))}
                spellCheck={false}
                className="w-full min-h-[40px] max-h-28 px-1.5 py-1 rounded border border-[var(--chrome-border)] bg-[var(--chrome-bg)] text-[11px] text-slate-700 dark:text-slate-200 leading-snug outline-none focus:border-[#2772F0] resize-y font-[inherit] select-text"
                placeholder="Element text…"
                title="Edit text content — updates the canvas live (single selection)"
              />
            </div>
          )}
        </div>
      </div>

      {/* Layout & Alignment (Interactive Manual Controls) */}
      <div className="space-y-2 pt-1 border-t border-[var(--chrome-border)]">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          <div className="flex items-center gap-1.5 min-w-0">
            <Box className="w-3.5 h-3.5 text-[#36499B] shrink-0" />
            <span className="truncate">{t({ en: 'Layout & Flexbox', ja: 'レイアウト・Flexbox', vi: 'Bố cục & Flexbox' })}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              applyAndRecompute((node) => {
                const cs = window.getComputedStyle(node)
                node.style.setProperty('display', cs.display.includes('flex') ? 'block' : 'flex', 'important')
              })
            }}
            className="shrink-0 font-mono text-[10px] font-medium px-2 py-0.5 rounded border border-[var(--chrome-border)] bg-[var(--chrome-bg)] hover:border-[#36499B] text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            title="Click to toggle Flex / Block"
          >
            {element.display}
          </button>
        </div>

        <div className="space-y-2 text-[11px]">
          {/* Flex Direction Toggle */}
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Direction</span>
            <div className="flex items-center p-0.5 rounded border border-[var(--chrome-border)] bg-[var(--chrome-bg)] text-[10px]">
              <button
                type="button"
                onClick={() => handleUpdateFlexDirection('row')}
                className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                  element.flexDirection.includes('row')
                    ? 'bg-[#36499B] text-white shadow-2xs font-semibold'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Horizontal (Row)
              </button>
              <button
                type="button"
                onClick={() => handleUpdateFlexDirection('column')}
                className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                  element.flexDirection.includes('column')
                    ? 'bg-[#36499B] text-white shadow-2xs font-semibold'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Vertical (Col)
              </button>
            </div>
          </div>

          {/* Align Items */}
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Align</span>
            <div className="flex items-center p-0.5 rounded border border-[var(--chrome-border)] bg-[var(--chrome-bg)] text-[10px]">
              {[
                { id: 'flex-start', label: 'Start' },
                { id: 'center', label: 'Center' },
                { id: 'flex-end', label: 'End' },
                { id: 'stretch', label: 'Stretch' }
              ].map((opt) => {
                const isActive = element.alignItems === opt.id || (opt.id === 'center' && element.alignItems === 'center')
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleUpdateAlignItems(opt.id)}
                    className={`px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[#36499B] text-white shadow-2xs font-semibold'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Justify Content */}
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Justify</span>
            <div className="flex items-center p-0.5 rounded border border-[var(--chrome-border)] bg-[var(--chrome-bg)] text-[10px]">
              {[
                { id: 'flex-start', label: 'Start' },
                { id: 'center', label: 'Center' },
                { id: 'flex-end', label: 'End' },
                { id: 'space-between', label: 'Between' }
              ].map((opt) => {
                const isActive = element.justifyContent === opt.id || (opt.id === 'center' && element.justifyContent === 'center')
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleUpdateJustifyContent(opt.id)}
                    className={`px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[#36499B] text-white shadow-2xs font-semibold'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Gap control with scrub */}
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Gap</span>
            <div className="w-24">
              <FigmaNumberInput
                label="G"
                value={Math.round(parseFloat(element.gap) || 0)}
                min={0}
                max={120}
                onChange={handleUpdateGap}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Appearance & Styles (Interactive Background Color & Styles) */}
      <div className="space-y-2 pt-1 border-t border-[var(--chrome-border)]">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          <Palette className="w-3.5 h-3.5 text-emerald-500" />
          <span>Appearance & Styles</span>
        </div>

        <div className="space-y-2 text-[11px]">
          {/* Fill (Background Color) */}
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Fill (Background)</span>
            <div className="flex items-center gap-1.5">
              <FigmaColorPicker
                value={element.backgroundColorHex}
                onChange={handleUpdateBackgroundColor}
                label="Background"
              />
              <button
                type="button"
                onClick={() => handleUpdateBackgroundColor('transparent')}
                className="text-[10px] px-1 py-0.5 rounded border border-[var(--chrome-border)] text-slate-400 hover:text-red-500 cursor-pointer"
                title="Clear background (transparent)"
              >
                None
              </button>
            </div>
          </div>

          {/* Corner Radius with scrub */}
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Corner Radius</span>
            <div className="w-24">
              <FigmaNumberInput
                label="R"
                value={Math.round(parseFloat(element.borderRadius) || 0)}
                min={0}
                max={100}
                onChange={handleUpdateBorderRadius}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-500">{t({ en: 'Border / Stroke', ja: '枠線 / ストローク', vi: 'Viền / Stroke' })}</span>
            <span className="font-mono text-[10px] text-slate-800 dark:text-slate-200 truncate max-w-[160px]">
              {element.border}
            </span>
          </div>

          {element.boxShadow !== 'none' && (
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Shadow</span>
              <span className="font-mono text-[10px] text-slate-800 dark:text-slate-200 truncate max-w-[150px]">
                {element.boxShadow}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-slate-500">Opacity</span>
            <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
              {element.opacity}
            </span>
          </div>
        </div>
      </div>

      {/* Code Export Tabs (CSS / Tailwind) */}
      <div className="space-y-2 pt-1 border-t border-[var(--chrome-border)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 p-0.5 rounded-md bg-[var(--chrome-bg)] border border-[var(--chrome-border)] text-[10px] font-medium">
            <button
              type="button"
              onClick={() => setActiveTab('css')}
              className={`px-2 py-0.5 rounded transition ${activeTab === 'css'
                ? 'bg-white dark:bg-slate-800 text-[#36499B] dark:text-white shadow-2xs font-semibold'
                : 'text-slate-500 hover:text-slate-800'
                }`}
            >
              CSS
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tailwind')}
              className={`px-2 py-0.5 rounded transition ${activeTab === 'tailwind'
                ? 'bg-white dark:bg-slate-800 text-[#36499B] dark:text-white shadow-2xs font-semibold'
                : 'text-slate-500 hover:text-slate-800'
                }`}
            >
              Tailwind ({element.tailwindClasses.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (activeTab === 'css') {
                copyVal('code-css', element.cssSnippet)
              } else {
                copyVal('code-tw', element.className)
              }
            }}
            className="flex items-center gap-1 text-[10px] font-medium text-[#36499B] dark:text-blue-400 hover:underline cursor-pointer"
          >
            {copiedKey?.startsWith('code-') ? (
              <>
                <Check className="w-3 h-3 text-emerald-500" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy {activeTab === 'css' ? 'CSS' : 'Classes'}</span>
              </>
            )}
          </button>
        </div>

        {activeTab === 'css' ? (
          <pre className="p-2 rounded-md bg-[var(--chrome-bg)] border border-[var(--chrome-border)] font-mono text-[10px] text-slate-700 dark:text-slate-300 overflow-x-auto max-h-40 whitespace-pre leading-relaxed">
            {element.cssSnippet || '/* No custom styles */'}
          </pre>
        ) : (
          <div className="p-2 rounded-md bg-[var(--chrome-bg)] border border-[var(--chrome-border)] max-h-40 overflow-y-auto flex flex-wrap gap-1">
            {element.tailwindClasses.length > 0 ? (
              element.tailwindClasses.map((cls, i) => (
                <span
                  key={i}
                  className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-white dark:bg-slate-800 border border-[var(--chrome-border)] text-slate-700 dark:text-slate-300"
                >
                  {cls}
                </span>
              ))
            ) : (
              <span className="text-[10px] text-slate-400 italic">No classes</span>
            )}
          </div>
        )}
      </div>

    </div>
  )
}

/**
 * Screen / Frame Settings Inspector (Default view when no element is selected)
 */
function FrameInspectView({
  frame,
  layout,
  viewport = 'desktop'
}: {
  frame: LabFrame
  layout?: BoardArtboardLayout
  viewport?: FrameViewport
}) {
  const { t } = useLabLocale()
  const currentDims = getFrameDimensions(frame.id, viewport)
  const isMobile = viewport === 'mobile' || frame.group === 'flow:register'
  const isComponent = frame.group === 'components' || frame.group?.startsWith('component:')
  // Components keep a Desktop stage (~1280); Mobile/Tablet only preview the inner shell.
  const defaultFallbackW = isComponent
    ? 1280
    : viewport === 'mobile'
      ? 390
      : viewport === 'tablet'
        ? 768
        : 1280
  const defaultFallbackH = isComponent
    ? 800
    : viewport === 'mobile'
      ? 844
      : viewport === 'tablet'
        ? 1024
        : 820

  const currentW = currentDims?.width ?? layout?.width ?? defaultFallbackW
  const currentH = currentDims?.height ?? layout?.height ?? defaultFallbackH
  const currentR = currentDims?.radius ?? (currentW <= 500 ? 24 : 12)

  const [widthInput, setWidthInput] = useState<string>(String(currentW))
  const [heightInput, setHeightInput] = useState<string>(String(currentH))
  const [radiusInput, setRadiusInput] = useState<string>(String(currentR))
  const [titleDraft, setTitleDraft] = useState<string>(frame.shortLabel)

  useEffect(() => {
    setWidthInput(String(currentW))
    setHeightInput(String(currentH))
    setRadiusInput(String(currentR))
    setTitleDraft(frame.shortLabel)
  }, [frame.id, currentW, currentH, currentR, frame.shortLabel])

  const commitWidth = (val: string) => {
    const num = parseInt(val, 10)
    if (!isNaN(num) && num >= 280 && num <= 2560) {
      setFrameDimensions(frame.id, { width: num }, viewport)
      setWidthInput(String(num))
    } else {
      setWidthInput(String(currentW))
    }
  }

  const commitHeight = (val: string) => {
    const num = parseInt(val, 10)
    if (!isNaN(num) && num >= 320 && num <= 3600) {
      setFrameDimensions(frame.id, { height: num }, viewport)
      setHeightInput(String(num))
    } else {
      setHeightInput(String(currentH))
    }
  }

  const commitRadius = (val: string) => {
    const num = parseInt(val, 10)
    if (!isNaN(num) && num >= 0 && num <= 64) {
      setFrameDimensions(frame.id, { radius: num }, viewport)
      setRadiusInput(String(num))
    } else {
      setRadiusInput(String(currentR))
    }
  }

  const handleTitleCommit = () => {
    const trimmed = titleDraft.trim()
    if (trimmed && trimmed !== frame.shortLabel) {
      renameLabFrame(frame.id, trimmed)
    } else {
      setTitleDraft(frame.shortLabel)
    }
  }

  return (
    <div className="space-y-5">
      {/* Frame Identity & Name */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--chrome-text-3)' }}
          >
            {t({ en: 'Screen Title', ja: '画面タイトル', vi: 'Tên màn hình' })}
          </span>
          <span
            className="text-[10px] font-mono px-1.5 py-0.2 rounded-xs"
            style={{
              backgroundColor: 'var(--chrome-bg)',
              color: 'var(--chrome-text-2)'
            }}
          >
            ID: {frame.id}
          </span>
        </div>

        <input
          type="text"
          value={titleDraft}
          onChange={(e) => setTitleDraft(e.target.value)}
          onBlur={handleTitleCommit}
          onKeyDown={(e) => e.key === 'Enter' && handleTitleCommit()}
          className="w-full h-8 px-2.5 rounded-md text-xs font-medium outline-none border transition-colors"
          style={{
            backgroundColor: 'var(--chrome-bg)',
            borderColor: 'var(--chrome-border)',
            color: 'var(--chrome-text)'
          }}
          placeholder="Screen title..."
        />

        {frame.group && (
          <div className="flex items-center gap-1.5 pt-0.5">
            <Layers className="w-3 h-3 text-[#36499B]" />
            <span
              className="text-[10px] font-medium"
              style={{ color: 'var(--chrome-text-2)' }}
            >
              Lane: <strong className="font-semibold text-[#36499B]">{frame.group}</strong>
            </span>
          </div>
        )}
      </div>

      <div className="border-t" style={{ borderColor: 'var(--chrome-border)' }} />

      {/* Dimensions & Transform (Width, Height, Radius) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--chrome-text-3)' }}
          >
            {t({ en: 'Dimensions', ja: 'サイズ', vi: 'Kích thước' })}
            <span className="ml-1.5 normal-case tracking-normal font-medium text-[#36499B]">
              · {viewport}
            </span>
          </span>
          {currentDims && (
            <button
              type="button"
              onClick={() => resetFrameDimensions(frame.id, viewport)}
              className="text-[10px] text-[#8B5CF6] hover:underline flex items-center gap-1 cursor-pointer"
              title={`Reset ${viewport} size only (other viewports stay)`}
            >
              <RotateCcw className="w-2.5 h-2.5" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Width & Height Number Inputs */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label
              className="block text-[10px] font-semibold mb-1"
              style={{ color: 'var(--chrome-text-2)' }}
            >
              Width (W)
            </label>
            <div className="relative flex items-center">
              <input
                type="number"
                value={widthInput}
                onChange={(e) => setWidthInput(e.target.value)}
                onBlur={(e) => commitWidth(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && commitWidth(widthInput)}
                className="w-full h-8 pl-2.5 pr-6 rounded-md text-xs font-mono font-medium outline-none border"
                style={{
                  backgroundColor: 'var(--chrome-bg)',
                  borderColor: 'var(--chrome-border)',
                  color: 'var(--chrome-text)'
                }}
              />
              <span className="absolute right-2 text-[10px] text-gray-400 font-mono">px</span>
            </div>
          </div>

          <div>
            <label
              className="block text-[10px] font-semibold mb-1"
              style={{ color: 'var(--chrome-text-2)' }}
            >
              Height (H)
            </label>
            <div className="relative flex items-center">
              <input
                type="number"
                value={heightInput}
                onChange={(e) => setHeightInput(e.target.value)}
                onBlur={(e) => commitHeight(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && commitHeight(heightInput)}
                className="w-full h-8 pl-2.5 pr-6 rounded-md text-xs font-mono font-medium outline-none border focus:border-[#8B5CF6]"
                style={{
                  backgroundColor: 'var(--chrome-bg)',
                  borderColor: 'var(--chrome-border)',
                  color: 'var(--chrome-text)'
                }}
              />
              <span className="absolute right-2 text-[10px] text-gray-400 font-mono">px</span>
            </div>
          </div>
        </div>

        {/* Quick Height Preset Buttons */}
        <div>
          <span
            className="block text-[10px] font-medium mb-1.5"
            style={{ color: 'var(--chrome-text-3)' }}
          >
            Height Presets:
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {PRESET_HEIGHTS.map((p) => {
              const isActive = currentH === p.h
              return (
                <button
                  key={p.h}
                  type="button"
                  onClick={() => {
                    setFrameDimensions(frame.id, { height: p.h }, viewport)
                    setHeightInput(String(p.h))
                  }}
                  className={`h-7 px-2 rounded-md text-[11px] font-medium border flex items-center justify-between transition-colors cursor-pointer ${isActive
                    ? 'border-[#8B5CF6] bg-[#8B5CF6]/10 text-[#8B5CF6] font-semibold'
                    : 'border-[var(--chrome-border)] hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                >
                  <span>{p.label}</span>
                  <span className="text-[10px] font-mono opacity-60">{p.h}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Quick Viewport Width Presets — screens only. Components keep Desktop stage; device toolbar previews shell. */}
        {!isComponent ? (
          <div>
            <span
              className="block text-[10px] font-medium mb-1.5"
              style={{ color: 'var(--chrome-text-3)' }}
            >
              Viewport Width:
            </span>
            <div className="grid grid-cols-3 gap-1">
              {PRESET_VIEWPORTS.map((v) => {
                const Icon = v.icon
                const isActive =
                  v.w === 390
                    ? currentW <= 520
                    : v.w === 768
                      ? currentW > 520 && currentW < 1024
                      : currentW >= 1024
                return (
                  <button
                    key={v.w}
                    type="button"
                    onClick={() => {
                      // Width preset targets its own viewport bucket (Mobile→mobile, …)
                      const targetVp = resolveViewportFromWidth(v.w)
                      setFrameDimensions(frame.id, { width: v.w }, targetVp)
                      if (targetVp === viewport) setWidthInput(String(v.w))
                    }}
                    className={`h-7 px-1.5 rounded-md text-[10px] font-medium border flex items-center justify-center gap-1 transition-colors cursor-pointer ${isActive
                      ? 'border-[#8B5CF6] bg-[#8B5CF6]/10 text-[#8B5CF6] font-semibold'
                      : 'border-[var(--chrome-border)] hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{v.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        ) : (
          <p className="text-[10px] leading-relaxed" style={{ color: 'var(--chrome-text-3)' }}>
            Component stage stays Desktop (1280). Use the Mobile / Tablet / Desktop toolbar to preview the component shell width only.
          </p>
        )}

        {/* Corner Radius & Canvas Coordinates */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div>
            <label
              className="block text-[10px] font-semibold mb-1"
              style={{ color: 'var(--chrome-text-2)' }}
            >
              Corner Radius
            </label>
            <div className="relative flex items-center">
              <input
                type="number"
                value={radiusInput}
                onChange={(e) => setRadiusInput(e.target.value)}
                onBlur={(e) => commitRadius(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && commitRadius(radiusInput)}
                className="w-full h-8 pl-2.5 pr-6 rounded-md text-xs font-mono font-medium outline-none border"
                style={{
                  backgroundColor: 'var(--chrome-bg)',
                  borderColor: 'var(--chrome-border)',
                  color: 'var(--chrome-text)'
                }}
              />
              <span className="absolute right-2 text-[10px] text-gray-400 font-mono">px</span>
            </div>
          </div>

          <div>
            <label
              className="block text-[10px] font-semibold mb-1"
              style={{ color: 'var(--chrome-text-2)' }}
            >
              Canvas Position
            </label>
            <div
              className="w-full h-8 px-2 rounded-md text-[11px] font-mono flex items-center border"
              style={{
                backgroundColor: 'var(--chrome-bg)',
                borderColor: 'var(--chrome-border)',
                color: 'var(--chrome-text-2)'
              }}
            >
              X:{Math.round(layout?.x ?? 0)} Y:{Math.round(layout?.y ?? 0)}
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}

export const InspectorSidebar = React.memo(
  function InspectorSidebar({
    frame,
    layout,
    connectors: _connectors = [],
    selectedElements: selectedElementsProp,
    selectedElement: selectedElementProp,
    onUpdateSelectedElement,
    onClearSelectedElement,
    onClose,
    onDuplicate,
    onFocusMode,
    viewport = 'desktop'
  }: Props) {
    const { t } = useLabLocale()
    const [canUndo, setCanUndo] = useState(() => designHistory.canUndo())
    const [canRedo, setCanRedo] = useState(() => designHistory.canRedo())

    const selectedElements =
      selectedElementsProp && selectedElementsProp.length > 0
        ? selectedElementsProp
        : selectedElementProp
          ? [selectedElementProp]
          : []
    const selectedElement = primaryElement(selectedElements)
    const isMulti = selectedElements.length > 1
    const [screenTab, setScreenTab] = useState<'props' | 'api'>('props')

    useEffect(() => {
      const unsub = designHistory.subscribe(() => {
        setCanUndo(designHistory.canUndo())
        setCanRedo(designHistory.canRedo())
      })
      return unsub
    }, [])

    const badgeLabel = isMulti
      ? `${selectedElements.length} selected`
      : selectedElement
        ? 'Element Specs'
        : 'Figma Props'

    return (
      <aside
        className="w-[280px] sm:w-[320px] h-full border-l flex flex-col shrink-0 select-none overflow-hidden text-xs"
        style={{
          borderColor: 'var(--chrome-border)',
          backgroundColor: 'var(--chrome-panel, #ffffff)',
          color: 'var(--chrome-text)'
        }}
      >
        {/* Top Header */}
        <div
          className="h-10 px-3.5 border-b flex items-center justify-between shrink-0 font-medium"
          style={{ borderColor: 'var(--chrome-border)' }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#36499B] shrink-0" />
            <span className="font-semibold text-[12px] tracking-tight shrink-0">
              {t({ en: 'Inspector', ja: 'インスペクター', vi: 'Inspector' })}
            </span>
            <span
              className="text-[10px] px-1.5 py-0.5 rounded-sm font-mono border truncate"
              style={{
                backgroundColor: 'var(--chrome-bg)',
                borderColor: 'var(--chrome-border)',
                color: 'var(--chrome-text-2)'
              }}
            >
              {badgeLabel}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => designHistory.undo()}
              disabled={!canUndo}
              className={`p-1 rounded transition-colors ${
                canUndo
                  ? 'text-slate-600 dark:text-slate-200 hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer'
                  : 'text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-40'
              }`}
              title="Undo (Ctrl + Z)"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => designHistory.redo()}
              disabled={!canRedo}
              className={`p-1 rounded transition-colors ${
                canRedo
                  ? 'text-slate-600 dark:text-slate-200 hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer'
                  : 'text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-40'
              }`}
              title="Redo (Ctrl + Y / Ctrl + Shift + Z)"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer ml-1"
              style={{ color: 'var(--chrome-text-2)' }}
              title="Close sidebar"
            >
              <PanelRightClose className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Slim Unsaved Edits Hairline Notification Bar */}
        <SlimUnsavedBar frame={frame} />

        <div className="flex-1 min-h-0 p-3.5 overflow-y-auto">
          {isMulti ? (
            <MultiSelectInspectView
              elements={selectedElements}
              frame={frame}
              onClear={() => onClearSelectedElement?.()}
            />
          ) : selectedElement ? (
            <ElementInspectView
              element={selectedElement}
              frame={frame}
              onUpdateElement={(updated) => onUpdateSelectedElement?.(updated)}
              onClear={() => onClearSelectedElement?.()}
            />
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 p-0.5 rounded-md bg-[#F8FAFF] border border-[#E6E8EC] text-[11px]">
                <button
                  type="button"
                  onClick={() => setScreenTab('props')}
                  className={`h-7 rounded font-medium cursor-pointer transition ${
                    screenTab === 'props'
                      ? 'bg-white text-[#36499B] shadow-2xs font-semibold'
                      : 'text-[#7D848F] hover:text-[#232323]'
                  }`}
                >
                  {t({ en: 'Figma Props', ja: 'Figma プロパティ', vi: 'Thuộc tính Figma' })}
                </button>
                <button
                  type="button"
                  onClick={() => setScreenTab('api')}
                  className={`h-7 rounded font-medium inline-flex items-center justify-center gap-1 cursor-pointer transition ${
                    screenTab === 'api'
                      ? 'bg-white text-[#36499B] shadow-2xs font-semibold'
                      : 'text-[#7D848F] hover:text-[#232323]'
                  }`}
                >
                  <Database className="w-3 h-3" />
                  <span>{t({ en: 'API & Logic', ja: 'APIとロジック', vi: 'API & Logic' })}</span>
                </button>
              </div>
              {screenTab === 'api' ? (
                <ScreenApiBindingsPanel frame={frame} />
              ) : (
                <FrameInspectView frame={frame} layout={layout} viewport={viewport} />
              )}
            </div>
          )}
        </div>

        {/* Sticky AI composer — edge-to-edge flush strip (no card wrapper) */}
        <div
          className="shrink-0 border-t bg-white/95 backdrop-blur-sm"
          style={{ borderColor: 'var(--chrome-border)' }}
        >
          {isMulti ? (
            <AiPromptSection
              scope="element"
              frame={frame}
              elements={selectedElements}
              element={selectedElement ?? undefined}
            />
          ) : selectedElement ? (
            <AiPromptSection scope="element" frame={frame} element={selectedElement} />
          ) : (
            <AiPromptSection scope="screen" frame={frame} />
          )}
        </div>
      </aside>
    )
  },
  (prev, next) => {
    if (prev.frame.id !== next.frame.id) return false
    if (prev.layout !== next.layout) return false
    if (prev.connectors !== next.connectors) return false
    if (prev.selectedElement !== next.selectedElement) return false
    if (prev.selectedElements !== next.selectedElements) return false
    if (prev.viewport !== next.viewport) return false
    return true
  }
)
