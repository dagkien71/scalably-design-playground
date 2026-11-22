import React, { useEffect, useState, useRef } from 'react'
import {
  PanelRightClose,
  SlidersHorizontal,
  RotateCcw,
  Layers,
  ArrowRight,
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
  Image as ImageIcon
} from 'lucide-react'
import type { LabFrame } from './types'
import type { BoardArtboardLayout } from './boardLayout'
import type { FlowConnector } from './connectors'
import { clearFlowConnectorsForFrame } from './connectors'
import {
  getFrameDimensions,
  setFrameDimensions,
  resetFrameDimensions,
  renameLabFrame
} from './frameMeta'
import type { ElementComputedSpecs, ElementBoxModel } from './elementSpecs'

interface Props {
  frame: LabFrame
  layout?: BoardArtboardLayout
  connectors?: FlowConnector[]
  selectedElement?: ElementComputedSpecs | null
  onClearSelectedElement?: () => void
  onClose: () => void
  onDuplicate?: (id: string) => void
  onFocusMode?: () => void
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
 * Visual Box Model Diagram (Figma Dev Mode style)
 */
function BoxModelDiagram({
  margin,
  border,
  padding,
  contentW,
  contentH
}: {
  margin: ElementBoxModel
  border: ElementBoxModel
  padding: ElementBoxModel
  contentW: number
  contentH: number
}) {
  const fmt = (v: number) => (v === 0 ? '-' : `${v}`)

  return (
    <div className="space-y-1.5 select-none">
      <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
        <span>BOX MODEL</span>
        <span>px</span>
      </div>

      {/* MARGIN LAYER (Outer - Amber) */}
      <div className="relative p-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 font-mono text-[10px]">
        <span className="absolute top-1 left-2 text-[8px] font-sans font-bold tracking-wider opacity-60 text-amber-900 dark:text-amber-200">
          MARGIN
        </span>
        <div className="text-center font-medium">{fmt(margin.top)}</div>

        <div className="flex items-center justify-between gap-1 my-1">
          <span className="w-6 text-center font-medium shrink-0">{fmt(margin.left)}</span>

          {/* BORDER LAYER (Middle - Slate) */}
          <div className="flex-1 relative p-2 rounded-md border border-slate-400/40 bg-slate-200/50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300">
            <span className="absolute top-0.5 left-1.5 text-[8px] font-sans font-bold tracking-wider opacity-50">
              BORDER
            </span>
            <div className="text-center text-[9px] font-medium">{fmt(border.top)}</div>

            <div className="flex items-center justify-between gap-1 my-0.5">
              <span className="w-5 text-center text-[9px] font-medium shrink-0">
                {fmt(border.left)}
              </span>

              {/* PADDING LAYER (Inner - Emerald) */}
              <div className="flex-1 relative p-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300">
                <span className="absolute top-0.5 left-1.5 text-[8px] font-sans font-bold tracking-wider opacity-60 text-emerald-900 dark:text-emerald-200">
                  PADDING
                </span>
                <div className="text-center text-[9px] font-medium">{fmt(padding.top)}</div>

                <div className="flex items-center justify-between gap-1 my-1">
                  <span className="w-5 text-center text-[9px] font-medium shrink-0">
                    {fmt(padding.left)}
                  </span>

                  {/* CONTENT LAYER (Core - Blue) */}
                  <div className="flex-1 py-1.5 px-2 rounded border border-blue-500/40 bg-blue-500/15 text-blue-700 dark:text-blue-300 font-semibold text-[10px] text-center shadow-2xs whitespace-nowrap">
                    {contentW} × {contentH}
                  </div>

                  <span className="w-5 text-center text-[9px] font-medium shrink-0">
                    {fmt(padding.right)}
                  </span>
                </div>

                <div className="text-center text-[9px] font-medium">{fmt(padding.bottom)}</div>
              </div>

              <span className="w-5 text-center text-[9px] font-medium shrink-0">
                {fmt(border.right)}
              </span>
            </div>

            <div className="text-center text-[9px] font-medium">{fmt(border.bottom)}</div>
          </div>

          <span className="w-6 text-center font-medium shrink-0">{fmt(margin.right)}</span>
        </div>

        <div className="text-center font-medium">{fmt(margin.bottom)}</div>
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
 * Shared AI Prompt & Reference Chat Box (Supports Image Upload, Paste & Drag-and-drop)
 */
function AiPromptSection({
  scope,
  frame,
  element,
  title,
  placeholder
}: {
  scope: 'element' | 'screen'
  frame: LabFrame
  element?: ElementComputedSpecs
  title?: string
  placeholder?: string
}) {
  const [prompt, setPrompt] = useState('')
  const [images, setImages] = useState<AttachedImage[]>([])
  const [isSending, setIsSending] = useState(false)
  const [success, setSuccess] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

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

  const handleSend = async () => {
    const userText = prompt.trim()
    if ((!userText && images.length === 0) || isSending) return
    setIsSending(true)

    try {
      const promptId = `prompt-${Date.now()}`
      let fullPrompt = ''
      let intent = ''

      if (scope === 'element' && element) {
        intent = `Inspect: <${element.tag}> ${userText ? userText.slice(0, 40) : 'Refine element'}`
        fullPrompt = [
          '# Element Redesign Request (Direct from Inspector)',
          `- **Screen**: ${frame.shortLabel} (\`${frame.id}\`)`,
          `- **Target Element**: \`${element.selector}\``,
          `- **HTML Tag**: \`<${element.tag}>\``,
          element.className ? `- **CSS Classes**: \`${element.className}\`` : '',
          element.text ? `- **Current Text**: "${element.text.slice(0, 100)}"` : '',
          images.length > 0
            ? `- **Attached Reference Images**: ${images.length} image(s) attached (saved to \`brief-active/images/\`):\n` +
              images.map((img) => `  - \`${img.name}\``).join('\n')
            : '',
          '',
          '## Designer Instruction:',
          userText || 'Please refine and restyle this element following the attached image reference and Scalably tokens.',
          '',
          'Please update this element/component directly in `src/design-lab/frames/` or `@scalably/ui` following Scalably design habits and tokens.'
        ]
          .filter(Boolean)
          .join('\n')

        // Dispatch shimmer event on canvas element
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('scalably-element-run-ai', {
              detail: {
                id: promptId,
                selector: element.selector,
                prompt: fullPrompt,
                screen: frame.id
              }
            })
          )
        }
      } else {
        // Screen / Page Scope
        intent = `Screen: ${frame.shortLabel} - ${userText ? userText.slice(0, 40) : 'Redesign page'}`
        fullPrompt = [
          '# Screen Redesign / Update Request (Direct from Inspector)',
          `- **Target Screen**: ${frame.shortLabel} (\`${frame.id}\`)`,
          `- **Screen Group**: \`${frame.group || 'default'}\``,
          images.length > 0
            ? `- **Attached Reference Images**: ${images.length} image(s) attached (saved to \`brief-active/images/\`):\n` +
              images.map((img) => `  - \`${img.name}\``).join('\n')
            : '',
          '',
          '## Designer Instruction:',
          userText || 'Please redesign/update this screen following the attached reference image(s) and Scalably tokens.',
          '',
          'Please update this screen component directly in `src/design-lab/frames/` following Scalably design habits, mobile-first responsiveness, and tokens.'
        ]
          .filter(Boolean)
          .join('\n')
      }

      // Copy prompt to clipboard
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(fullPrompt).catch(() => null)
      }

      await fetch('/__run-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: promptId,
          prompt: fullPrompt,
          intent,
          scope,
          generatingFrameId: frame.id,
          images: images.map((img) => ({ name: img.name, dataUrl: img.dataUrl }))
        })
      })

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

  const defaultTitle = scope === 'element' && element ? `Edit <${element.tag}> with AI` : `Edit Screen with AI`
  const defaultPlaceholder =
    scope === 'element'
      ? 'e.g. Change color to primary #36499B, full width on mobile, rounded-lg, paste screenshot...'
      : 'e.g. Redesign layout, improve mobile responsive, restyle cards, paste mockup...'

  return (
    <div
      className={`space-y-2 pt-2.5 border-t border-[var(--chrome-border)] rounded-md transition-colors ${
        isDragging ? 'bg-purple-500/10 ring-2 ring-purple-500/50' : ''
      }`}
      onDragOver={(e) => {
        e.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#8B5CF6]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{title || defaultTitle}</span>
        </div>
        <span
          className="text-[9px] font-mono px-1.5 py-0.5 rounded border"
          style={{
            backgroundColor: 'var(--chrome-bg)',
            borderColor: 'var(--chrome-border)',
            color: 'var(--chrome-text-2)'
          }}
        >
          {scope === 'element' ? 'Element' : 'Page'}
        </span>
      </div>

      {/* Attached Images Chips Preview */}
      {images.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto py-1">
          {images.map((img, idx) => (
            <div
              key={img.id}
              className="relative group shrink-0 w-11 h-11 rounded-md border border-[var(--chrome-border)] overflow-hidden bg-black/5 dark:bg-white/5 shadow-2xs"
            >
              <img src={img.dataUrl} alt={img.name} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(img.id)}
                className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-black/75 hover:bg-red-600 text-white flex items-center justify-center transition cursor-pointer shadow-xs"
                title={`Remove ${img.name}`}
              >
                <X className="w-2.5 h-2.5" />
              </button>
              <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[7px] font-mono px-0.5 truncate text-center">
                #{idx + 1}
              </span>
            </div>
          ))}
          <span className="text-[10px] text-slate-400 font-mono shrink-0 pl-1">
            {images.length} {images.length === 1 ? 'img' : 'imgs'}
          </span>
        </div>
      )}

      {/* Textarea */}
      <div className="relative">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onPaste={handlePaste}
          placeholder={placeholder || defaultPlaceholder}
          rows={images.length > 0 ? 2 : 3}
          className="w-full p-2 text-xs rounded-md border border-[var(--chrome-border)] bg-[var(--chrome-bg)] text-slate-800 dark:text-slate-100 outline-none focus:border-[#8B5CF6] resize-none"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault()
              void handleSend()
            }
          }}
        />

        {/* Toolbar below textarea: Upload Image button + Send Button */}
        <div className="mt-1 flex items-center justify-between gap-1.5">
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
              className="h-6 px-2 rounded-md border border-[var(--chrome-border)] bg-[var(--chrome-bg)] hover:bg-black/5 dark:hover:bg-white/5 text-slate-600 dark:text-slate-300 text-[10px] font-medium flex items-center gap-1 transition cursor-pointer"
              title="Upload reference images or paste with Cmd+V"
            >
              <ImageIcon className="w-3 h-3 text-[#8B5CF6]" />
              <span>Image</span>
            </button>
            <span className="text-[9px] text-slate-400 font-mono ml-0.5">
              Paste / ⌘↵
            </span>
          </div>

          <button
            type="button"
            disabled={(!prompt.trim() && images.length === 0) || isSending}
            onClick={() => void handleSend()}
            className={`h-7 px-3 rounded-md text-[11px] font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              success
                ? 'bg-emerald-600 text-white'
                : 'bg-[#36499B] hover:bg-[#2E3E84] text-white disabled:opacity-50 disabled:cursor-not-allowed'
            }`}
          >
            {isSending ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>Running…</span>
              </>
            ) : success ? (
              <>
                <Check className="w-3 h-3" />
                <span>Dispatched!</span>
              </>
            ) : (
              <>
                <Send className="w-3 h-3" />
                <span>Run AI Update</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

/**
 * Figma Dev Mode Inspector for a single Selected Element
 */
function ElementInspectView({
  element,
  frame,
  onClear
}: {
  element: ElementComputedSpecs
  frame: LabFrame
  onClear: () => void
}) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'css' | 'tailwind'>('css')

  const copyVal = (key: string, val: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(val).catch(() => null)
    }
    setCopiedKey(key)
    window.setTimeout(() => setCopiedKey(null), 1400)
  }

  return (
    <div className="space-y-4">
      {/* Navigation Breadcrumb & Deselect */}
      <div className="flex items-center justify-between pb-2 border-b border-[var(--chrome-border)]">
        <button
          type="button"
          onClick={onClear}
          className="flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-[#36499B] dark:hover:text-blue-400 transition-colors cursor-pointer"
          title="Back to Screen Settings (Esc)"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="truncate max-w-[170px]">{frame.shortLabel}</span>
        </button>

        <button
          type="button"
          onClick={onClear}
          className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-[var(--chrome-border)] text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
          title="Deselect element"
        >
          Esc
        </button>
      </div>

      {/* Target Tag Header & Selector */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-mono font-semibold text-xs">
              &lt;{element.tag}&gt;
            </span>
            {element.id && (
              <span className="px-1.5 py-0.5 rounded bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-300 font-mono text-[10px] truncate max-w-[120px]">
                #{element.id}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => copyVal('selector', element.selector)}
            className="flex items-center gap-1 text-[10px] font-mono text-slate-400 hover:text-slate-700 dark:hover:text-white transition cursor-pointer"
            title="Copy selector"
          >
            {copiedKey === 'selector' ? (
              <Check className="w-3 h-3 text-emerald-500" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
            <span>Copy</span>
          </button>
        </div>

        <div
          className="text-[10px] font-mono p-1.5 rounded bg-[var(--chrome-bg)] border border-[var(--chrome-border)] text-slate-600 dark:text-slate-300 truncate"
          title={element.copyText}
        >
          {element.selector}
        </div>
      </div>

      {/* Geometry Dimensions & Position Grid */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Position & Dimensions
        </span>
        <div className="grid grid-cols-4 gap-1.5">
          <div className="p-1.5 rounded border border-[var(--chrome-border)] bg-[var(--chrome-bg)] text-center">
            <span className="block text-[9px] font-semibold text-slate-400">W</span>
            <span className="text-[11px] font-mono font-medium text-slate-800 dark:text-slate-100">
              {Math.round(element.rect.width)}
            </span>
          </div>
          <div className="p-1.5 rounded border border-[var(--chrome-border)] bg-[var(--chrome-bg)] text-center">
            <span className="block text-[9px] font-semibold text-slate-400">H</span>
            <span className="text-[11px] font-mono font-medium text-slate-800 dark:text-slate-100">
              {Math.round(element.rect.height)}
            </span>
          </div>
          <div className="p-1.5 rounded border border-[var(--chrome-border)] bg-[var(--chrome-bg)] text-center">
            <span className="block text-[9px] font-semibold text-slate-400">X</span>
            <span className="text-[11px] font-mono font-medium text-slate-800 dark:text-slate-100">
              {element.rect.x}
            </span>
          </div>
          <div className="p-1.5 rounded border border-[var(--chrome-border)] bg-[var(--chrome-bg)] text-center">
            <span className="block text-[9px] font-semibold text-slate-400">Y</span>
            <span className="text-[11px] font-mono font-medium text-slate-800 dark:text-slate-100">
              {element.rect.y}
            </span>
          </div>
        </div>
      </div>

      {/* Visual Box Model Diagram */}
      <BoxModelDiagram
        margin={element.margin}
        border={element.borderWidth}
        padding={element.padding}
        contentW={element.contentWidth}
        contentH={element.contentHeight}
      />

      {/* Typography Section */}
      <div className="space-y-2 pt-1 border-t border-[var(--chrome-border)]">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          <Type className="w-3.5 h-3.5 text-[#36499B]" />
          <span>Typography</span>
        </div>

        <div className="space-y-1.5 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Font Family</span>
            <span className="font-mono font-medium truncate max-w-[150px] text-slate-800 dark:text-slate-200">
              {element.fontFamily}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-500">Size & Weight</span>
            <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
              {element.fontSize} · {element.fontWeightLabel} ({element.fontWeight})
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-500">Line Height</span>
            <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
              {element.lineHeight}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-500">Text Color</span>
            <button
              type="button"
              onClick={() => copyVal('color', element.colorHex)}
              className="flex items-center gap-1.5 font-mono text-[10px] px-1.5 py-0.5 rounded border border-[var(--chrome-border)] hover:bg-black/5 dark:hover:bg-white/5 transition"
              title="Click to copy HEX color"
            >
              <span
                className="w-3 h-3 rounded-xs border border-black/20 shadow-2xs shrink-0"
                style={{ backgroundColor: element.colorHex }}
              />
              <span>{element.colorHex}</span>
              {copiedKey === 'color' ? (
                <Check className="w-2.5 h-2.5 text-emerald-500" />
              ) : (
                <Copy className="w-2.5 h-2.5 text-slate-400" />
              )}
            </button>
          </div>

          {element.text && (
            <div className="p-1.5 rounded bg-[var(--chrome-bg)] border border-[var(--chrome-border)] text-[10px] text-slate-600 dark:text-slate-400 italic line-clamp-2">
              &ldquo;{element.text}&rdquo;
            </div>
          )}
        </div>
      </div>

      {/* Layout & Alignment */}
      <div className="space-y-2 pt-1 border-t border-[var(--chrome-border)]">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          <Box className="w-3.5 h-3.5 text-[#8B5CF6]" />
          <span>Layout & Flexbox</span>
        </div>

        <div className="space-y-1.5 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Display</span>
            <span className="font-mono font-medium px-1.5 py-0.5 rounded bg-[var(--chrome-bg)] border border-[var(--chrome-border)]">
              {element.display}
            </span>
          </div>

          {element.display.includes('flex') && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Direction</span>
                <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
                  {element.flexDirection}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Align Items</span>
                <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
                  {element.alignItems}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Justify Content</span>
                <span className="font-mono font-medium text-slate-800 dark:text-slate-200 truncate max-w-[140px]">
                  {element.justifyContent}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Gap</span>
                <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
                  {element.gap}
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Appearance & Styles */}
      <div className="space-y-2 pt-1 border-t border-[var(--chrome-border)]">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          <Palette className="w-3.5 h-3.5 text-emerald-500" />
          <span>Appearance & Styles</span>
        </div>

        <div className="space-y-1.5 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Fill (Background)</span>
            <button
              type="button"
              onClick={() => copyVal('bg', element.backgroundColorHex)}
              className="flex items-center gap-1.5 font-mono text-[10px] px-1.5 py-0.5 rounded border border-[var(--chrome-border)] hover:bg-black/5 dark:hover:bg-white/5 transition"
              title="Click to copy HEX"
            >
              <span
                className="w-3 h-3 rounded-xs border border-black/20 shadow-2xs shrink-0"
                style={{ backgroundColor: element.backgroundColorHex }}
              />
              <span>{element.backgroundColorHex}</span>
              {copiedKey === 'bg' ? (
                <Check className="w-2.5 h-2.5 text-emerald-500" />
              ) : (
                <Copy className="w-2.5 h-2.5 text-slate-400" />
              )}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-500">Border / Stroke</span>
            <span className="font-mono text-[10px] text-slate-800 dark:text-slate-200 truncate max-w-[160px]">
              {element.border}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-500">Border Radius</span>
            <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
              {element.borderRadius}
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

      {/* Edit with AI Prompt Box */}
      <AiPromptSection scope="element" frame={frame} element={element} />
    </div>
  )
}

/**
 * Screen / Frame Settings Inspector (Default view when no element is selected)
 */
function FrameInspectView({
  frame,
  layout,
  connectors = []
}: {
  frame: LabFrame
  layout?: BoardArtboardLayout
  connectors: FlowConnector[]
}) {
  const currentDims = getFrameDimensions(frame.id)
  const isMobile = frame.group === 'flow:register'
  const isComponent = frame.group === 'components' || frame.group?.startsWith('component:')
  const defaultFallbackW = isMobile ? 390 : isComponent ? 520 : 1280
  const defaultFallbackH = isMobile ? 844 : 820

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
      setFrameDimensions(frame.id, { width: num })
      setWidthInput(String(num))
    } else {
      setWidthInput(String(currentW))
    }
  }

  const commitHeight = (val: string) => {
    const num = parseInt(val, 10)
    if (!isNaN(num) && num >= 320 && num <= 3600) {
      setFrameDimensions(frame.id, { height: num })
      setHeightInput(String(num))
    } else {
      setHeightInput(String(currentH))
    }
  }

  const commitRadius = (val: string) => {
    const num = parseInt(val, 10)
    if (!isNaN(num) && num >= 0 && num <= 64) {
      setFrameDimensions(frame.id, { radius: num })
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

  const outgoing = connectors.filter((c) => c.from.frameId === frame.id)
  const incoming = connectors.filter((c) => c.to.frameId === frame.id)

  return (
    <div className="space-y-5">
      {/* Frame Identity & Name */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--chrome-text-3)' }}
          >
            Screen Title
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
            Dimensions
          </span>
          {currentDims && (
            <button
              type="button"
              onClick={() => resetFrameDimensions(frame.id)}
              className="text-[10px] text-[#8B5CF6] hover:underline flex items-center gap-1 cursor-pointer"
              title="Reset to default dimensions"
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
                    setFrameDimensions(frame.id, { height: p.h })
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

        {/* Quick Viewport Width Presets */}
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
                    setFrameDimensions(frame.id, { width: v.w })
                    setWidthInput(String(v.w))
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

      <div className="border-t" style={{ borderColor: 'var(--chrome-border)' }} />

      {/* Flow Connectors Information */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--chrome-text-3)' }}
          >
            Flow Connectors ({outgoing.length + incoming.length})
          </span>
          {(outgoing.length > 0 || incoming.length > 0) && (
            <button
              type="button"
              onClick={() => clearFlowConnectorsForFrame(frame.id)}
              className="text-[10px] text-red-500 hover:underline cursor-pointer"
              title="Remove arrows connected to this screen"
            >
              Clear Arrows
            </button>
          )}
        </div>

        {outgoing.length === 0 && incoming.length === 0 ? (
          <p className="text-[11px]" style={{ color: 'var(--chrome-text-3)' }}>
            No flow arrows connected to this screen. Use the <strong>Connect</strong> tool in the bottom toolbar to link screens.
          </p>
        ) : (
          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
            {outgoing.map((c) => (
              <div
                key={c.id}
                className="p-1.5 rounded-md border text-[11px] flex items-center justify-between"
                style={{
                  backgroundColor: 'var(--chrome-bg)',
                  borderColor: 'var(--chrome-border)'
                }}
              >
                <div className="flex items-center gap-1.5 truncate">
                  <ArrowRight className="w-3 h-3 text-[#36499B]" shrink-0 />
                  <span className="truncate">{c.label || 'Next Step'}</span>
                </div>
                <span className="text-[9px] font-mono text-gray-400 shrink-0">
                  → {c.to.frameId}
                </span>
              </div>
            ))}
            {incoming.map((c) => (
              <div
                key={c.id}
                className="p-1.5 rounded-md border text-[11px] flex items-center justify-between opacity-80"
                style={{
                  backgroundColor: 'var(--chrome-bg)',
                  borderColor: 'var(--chrome-border)'
                }}
              >
                <div className="flex items-center gap-1.5 truncate">
                  <span className="text-[9px] font-mono text-gray-400 shrink-0">
                    from {c.from.frameId}
                  </span>
                </div>
                <span className="text-[10px] text-[#36499B] font-medium truncate">
                  {c.label || 'Link'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Screen with AI Prompt Box */}
      <AiPromptSection scope="screen" frame={frame} />
    </div>
  )
}

export const InspectorSidebar = React.memo(
  function InspectorSidebar({
    frame,
    layout,
    connectors = [],
    selectedElement,
    onClearSelectedElement,
    onClose,
    onDuplicate,
    onFocusMode
  }: Props) {
    return (
      <aside
        className="w-[280px] sm:w-[320px] h-full border-l flex flex-col shrink-0 select-none overflow-y-auto text-xs"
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
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#8B5CF6]" />
            <span className="font-semibold text-[12px] tracking-tight">Inspector</span>
            <span
              className="text-[10px] px-1.5 py-0.5 rounded-sm font-mono border"
              style={{
                backgroundColor: 'var(--chrome-bg)',
                borderColor: 'var(--chrome-border)',
                color: 'var(--chrome-text-2)'
              }}
            >
              {selectedElement ? 'Element Specs' : 'Figma Props'}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
            style={{ color: 'var(--chrome-text-2)' }}
            title="Close sidebar"
          >
            <PanelRightClose className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 p-3.5 overflow-y-auto">
          {selectedElement ? (
            <ElementInspectView
              element={selectedElement}
              frame={frame}
              onClear={() => onClearSelectedElement?.()}
            />
          ) : (
            <FrameInspectView
              frame={frame}
              layout={layout}
              connectors={connectors}
            />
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
    return true
  }
)
