import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  Check,
  Code2,
  Copy,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  X
} from 'lucide-react'
import type { InspectedElement, InspectScreen } from './ElementInspector'

interface Props {
  target: InspectedElement
  screen?: InspectScreen
  onClose: () => void
  onPromptSent?: (prompt: string, promptId?: string) => void
}

interface AttachedImage {
  id: string
  name: string
  dataUrl: string
}

const QUICK_SUGGESTIONS = [
  'Restyle with Scalably tokens',
  'Mobile responsive layout',
  'Clean spacing & radius',
  'Interactive states',
  'Typography hierarchy'
]

function getElementClientRect(target: InspectedElement) {
  if (target.domNode && typeof target.domNode.getBoundingClientRect === 'function') {
    const r = target.domNode.getBoundingClientRect()
    return {
      top: r.top,
      left: r.left,
      width: r.width,
      height: r.height,
      right: r.right,
      bottom: r.bottom
    }
  }
  return target.clientRect
}

function calculatePopoverPosition(cr?: { top: number; left: number; width: number; height: number; right: number; bottom: number }) {
  const popoverWidth = 352
  const popoverHeight = 360
  if (typeof window === 'undefined') {
    return { left: 100, top: 100 }
  }

  const viewportW = window.innerWidth
  const viewportH = window.innerHeight

  // Check if Inspector sidebar or comments panel exists on the right
  let maxRight = viewportW - 16
  if (typeof document !== 'undefined') {
    const asideEl = document.querySelector('aside')
    if (asideEl) {
      const asideRect = asideEl.getBoundingClientRect()
      if (asideRect.left > 200 && asideRect.left < viewportW) {
        maxRight = Math.min(maxRight, asideRect.left - 12)
      }
    }
  }

  if (!cr) {
    return {
      left: Math.max(16, (maxRight - popoverWidth) / 2),
      top: Math.max(70, (viewportH - popoverHeight) / 2)
    }
  }

  const spaceOnRight = maxRight - cr.right
  const spaceOnLeft = cr.left - 16

  let leftPos: number
  let topPos: number

  // 1. If enough space on right, place to the right of element with 12px gap
  if (spaceOnRight >= popoverWidth + 12) {
    leftPos = cr.right + 12
    topPos = cr.top
  }
  // 2. Otherwise if enough space on left, place to the left
  else if (spaceOnLeft >= popoverWidth + 12) {
    leftPos = cr.left - popoverWidth - 12
    topPos = cr.top
  }
  // 3. Fallback: place below or above
  else {
    leftPos = Math.max(16, Math.min(maxRight - popoverWidth, cr.left + (cr.width - popoverWidth) / 2))
    if (viewportH - cr.bottom >= 300) {
      topPos = cr.bottom + 12
    } else {
      topPos = Math.max(64, cr.top - popoverHeight - 12)
    }
  }

  // Clamping to stay strictly inside visible canvas bounds (respecting right sidebar)
  leftPos = Math.max(16, Math.min(maxRight - popoverWidth, leftPos))
  topPos = Math.max(60, Math.min(viewportH - popoverHeight - 16, topPos))

  return { left: Math.round(leftPos), top: Math.round(topPos) }
}

export function ElementAiChatPopover({
  target,
  screen,
  onClose,
  onPromptSent
}: Props) {
  const [prompt, setPrompt] = useState('')
  const [images, setImages] = useState<AttachedImage[]>([])
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [copiedSelector, setCopiedSelector] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [pos, setPos] = useState(() => calculatePopoverPosition(getElementClientRect(target)))

  const updatePosition = useCallback(() => {
    const cr = getElementClientRect(target)
    setPos(calculatePopoverPosition(cr))
  }, [target])

  // Track position on resize / pan / zoom — debounce wheel so zoom ticks don't thrash React
  useEffect(() => {
    updatePosition()

    let wheelTimer: ReturnType<typeof setTimeout> | null = null
    const onWheel = () => {
      if (wheelTimer) clearTimeout(wheelTimer)
      wheelTimer = setTimeout(() => updatePosition(), 80)
    }

    window.addEventListener('resize', updatePosition)
    window.addEventListener('wheel', onWheel, { passive: true })

    const handlePointerMove = (e: PointerEvent) => {
      // If user is dragging/panning the board canvas with mouse down
      if (e.buttons > 0) {
        updatePosition()
      }
    }
    window.addEventListener('pointermove', handlePointerMove)

    return () => {
      if (wheelTimer) clearTimeout(wheelTimer)
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('pointermove', handlePointerMove)
    }
  }, [updatePosition])

  // Auto-focus input on mount
  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  // Close on Escape or click outside
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    const onPointerDownOutside = (e: PointerEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        // If clicking another element to inspect, let InspectOverlay handle it
        const el = e.target as HTMLElement | null
        if (el?.closest('[data-inspect-ui]')) return
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointerdown', onPointerDownOutside)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointerdown', onPointerDownOutside)
    }
  }, [onClose])

  const handleCopySelector = () => {
    void navigator.clipboard.writeText(target.copyText).then(() => {
      setCopiedSelector(true)
      window.setTimeout(() => setCopiedSelector(false), 1200)
    })
  }

  // Handle image paste directly from clipboard
  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items
    if (!items) return

    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      if (item.type.startsWith('image/')) {
        e.preventDefault()
        const file = item.getAsFile()
        if (file) {
          const reader = new FileReader()
          reader.onload = () => {
            const dataUrl = reader.result as string
            setImages((prev) => [
              ...prev,
              {
                id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                name: file.name || `pasted-image-${Date.now()}.png`,
                dataUrl
              }
            ])
          }
          reader.readAsDataURL(file)
        }
      }
    }
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      if (file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = () => {
          const dataUrl = reader.result as string
          setImages((prev) => [
            ...prev,
            {
              id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              name: file.name,
              dataUrl
            }
          ])
        }
        reader.readAsDataURL(file)
      }
    }
    e.target.value = ''
  }

  const handleSend = async () => {
    if (status === 'sending') return

    const userText = prompt.trim()
    const defaultInstruction = 'Refine, restyle and optimize this element following Scalably tokens and original parity.'
    const instruction = userText || (images.length > 0 ? 'See attached reference image(s) for design instructions.' : defaultInstruction)

    setStatus('sending')
    setErrorMessage(null)

    const fullPrompt = [
      '# Element Redesign Request (Direct from Inspector)',
      `- **Screen**: ${screen?.label || 'Current Screen'} (\`${screen?.id || 'unknown'}\`)`,
      `- **Target Element**: \`${target.selector}\``,
      `- **HTML Tag**: \`<${target.tag}>\``,
      target.className ? `- **CSS Classes**: \`${target.className}\`` : '',
      target.text ? `- **Current Text**: "${target.text.slice(0, 100)}"` : '',
      images.length > 0 ? `- **Attached Images**: ${images.length} reference image(s) provided` : '',
      '',
      '## Designer Instruction:',
      instruction,
      '',
      'Please update this element/component directly in `src/design-lab/frames/` or `@scalably/ui` following Scalably design habits and tokens. Mobile (~390px) rule: ZERO horizontal scroll (no overflow-x-auto) and ZERO content outbox or hidden clipping (all children must wrap/truncate via min-w-0 inside 390px width).'
    ]
      .filter(Boolean)
      .join('\n')

    const promptId = `ph-${Date.now()}`

    // 1. Immediately copy to clipboard synchronously (while user click gesture is active)
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(fullPrompt).catch(() => null)
    }

    // 2. Dispatch custom event for immediate UI reaction / toast
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('scalably-element-run-ai', {
          detail: {
            id: promptId,
            selector: target.selector,
            prompt: fullPrompt,
            screen: screen?.id
          }
        })
      )
    }

    // 3. Immediately trigger item in-place loading state on target element (persists until agent reports done)!
    onPromptSent?.(fullPrompt, promptId)

    try {
      // 4. Post directly to Vite /__run-ai endpoint to trigger Antigravity IDE CLI
      await fetch('/__run-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: promptId,
          prompt: fullPrompt,
          intent: `Inspect Prompt: ${(userText || 'Element refinement').slice(0, 60)}`,
          images: images.map((i) => ({ name: i.name, dataUrl: i.dataUrl })),
          scope: 'element'
        })
      })
      setStatus('success')
    } catch (err) {
      console.warn('[Run AI] fetch failed:', err)
    } finally {
      // 5. Keep visual active feedback briefly then close popover cleanly
      window.setTimeout(() => {
        onClose()
      }, 500)
    }
  }

  const popoverContent = (
    <div
      ref={popoverRef}
      data-inspect-ui="1"
      className="fixed z-[99999] w-[352px] rounded-xl border overflow-hidden pointer-events-auto select-none transition-all duration-150 font-sans"
      style={{
        left: pos.left,
        top: pos.top,
        backgroundColor: 'var(--chrome-panel, #ffffff)',
        borderColor: 'var(--chrome-border)',
        color: 'var(--chrome-text)',
        boxShadow: '0 16px 40px -8px rgba(0, 0, 0, 0.22), 0 0 0 1px rgba(0, 0, 0, 0.05)'
      }}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
      onKeyUp={(e) => e.stopPropagation()}
      onPaste={handlePaste}
    >
      {/* Popover Header: Clean & Technical */}
      <div
        className="px-3 py-2 border-b flex items-center justify-between"
        style={{
          borderColor: 'var(--chrome-border)',
          backgroundColor: 'var(--chrome-bg)'
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-5 h-5 rounded-md bg-[#36499B]/10 dark:bg-blue-400/15 flex items-center justify-center shrink-0">
            <Code2 className="w-3 h-3 text-[#36499B] dark:text-blue-400" />
          </div>
          <div className="min-w-0 flex items-center gap-1.5">
            <span className="text-[11px] font-semibold tracking-tight text-[var(--chrome-text)]">
              Inspect &amp; Edit
            </span>
            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-black/5 dark:bg-white/10 text-[var(--chrome-text-3)] border border-black/5 dark:border-white/10">
              CLI
            </span>
          </div>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={handleCopySelector}
            className="p-1 rounded text-[var(--chrome-text-2)] hover:text-[var(--chrome-text)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
            title="Copy selector"
          >
            {copiedSelector ? (
              <Check className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-[var(--chrome-text-2)] hover:text-[var(--chrome-text)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
            title="Close (Esc)"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Target Element Specs Badge */}
      <div className="px-3 pt-2.5 pb-1.5">
        <div
          className="px-2.5 py-1.5 rounded-lg border text-[11px] font-mono flex items-center justify-between gap-2 overflow-hidden"
          style={{
            backgroundColor: 'var(--chrome-bg)',
            borderColor: 'var(--chrome-border)'
          }}
        >
          <div className="flex items-center gap-1.5 min-w-0 truncate">
            <span className="text-[#36499B] dark:text-blue-400 font-medium shrink-0">
              &lt;{target.tag}&gt;
            </span>
            <span className="text-[var(--chrome-text-2)] truncate">
              {target.text ? `"${target.text}"` : target.selector}
            </span>
          </div>
          <span className="text-[9px] text-[var(--chrome-text-3)] shrink-0 tabular-nums">
            {Math.round(target.rect.width)}×{Math.round(target.rect.height)}
          </span>
        </div>
      </div>

      {/* Quick Suggestions Chips: Clean & Professional */}
      <div className="px-3 py-1 flex flex-wrap gap-1">
        {QUICK_SUGGESTIONS.map((s, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setPrompt((prev) => (prev ? `${prev}. ${s}` : s))}
            className="text-[10px] px-2 py-0.5 rounded-md border border-[var(--chrome-border)] hover:border-[#36499B] hover:text-[#36499B] dark:hover:border-blue-400 dark:hover:text-blue-300 bg-[var(--chrome-bg)] text-[var(--chrome-text-2)] transition-colors cursor-pointer whitespace-nowrap font-medium"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Composer — single surface (no nested bordered textarea box) */}
      <div>
        {/* Thumbnail preview of pasted images */}
        {images.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto px-2.5 pb-1 no-scrollbar">
            {images.map((img) => (
              <div
                key={img.id}
                className="relative group shrink-0 w-11 h-11 rounded-md border border-[var(--chrome-border)] overflow-hidden bg-black/5 dark:bg-white/5"
              >
                <img
                  src={img.dataUrl}
                  alt={img.name}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((i) => i.id !== img.id))}
                  className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-black/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  title="Remove image"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        <textarea
          ref={textareaRef}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onPaste={handlePaste}
          onKeyDown={(e) => {
            e.stopPropagation()
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey || !e.shiftKey)) {
              e.preventDefault()
              void handleSend()
            }
          }}
          placeholder="Ask AI to edit…"
          rows={3}
          className="w-full px-2.5 py-1.5 text-[12px] leading-relaxed resize-none outline-none border-0 bg-transparent placeholder:text-[#777E90] focus:ring-0"
          style={{ color: 'var(--chrome-text)' }}
        />

        {errorMessage && (
          <p className="px-2.5 pb-1 text-[10px] text-red-500 leading-tight">{errorMessage}</p>
        )}

        {/* Compact action dock */}
        <div
          className="flex items-center justify-between gap-1.5 px-2 py-1.5 border-t"
          style={{ borderColor: 'var(--chrome-border)' }}
        >
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-7 px-2 rounded-md border border-[#E6E8EC] bg-white hover:bg-[#E1EAF8]/60 text-[#777E90] text-[10px] font-medium flex items-center gap-1 transition cursor-pointer"
              title="Attach or paste image (Ctrl+V)"
            >
              <ImageIcon className="w-3 h-3 text-[#36499B]" />
              <span>Image</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFileSelect}
            />
            <span className="text-[9px] text-[var(--chrome-text-3)] font-mono">↵</span>
          </div>

          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation()
              void handleSend()
            }}
            disabled={status === 'sending'}
            className={`h-7 px-3 rounded-md text-[11px] font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
              status === 'success'
                ? 'bg-[#22BC4D] text-white'
                : status === 'sending'
                ? 'bg-black/10 dark:bg-white/10 text-[var(--chrome-text-3)] cursor-not-allowed'
                : 'bg-[#36499B] hover:bg-[#2E3E84] text-white active:scale-95'
            }`}
          >
            {status === 'sending' ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>Running AI…</span>
              </>
            ) : status === 'success' ? (
              <>
                <Check className="w-3 h-3" />
                <span>Sent!</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Run AI</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )

  if (typeof document === 'undefined') return popoverContent
  return createPortal(popoverContent, document.body)
}
