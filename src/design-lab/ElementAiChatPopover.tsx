import React, { useEffect, useRef, useState } from 'react'
import {
  Check,
  Copy,
  CornerDownLeft,
  Loader2,
  Send,
  Sparkles,
  X
} from 'lucide-react'
import type { InspectedElement, InspectScreen } from './ElementInspector'

interface Props {
  target: InspectedElement
  screen?: InspectScreen
  onClose: () => void
  onPromptSent?: (prompt: string) => void
}

const QUICK_SUGGESTIONS = [
  '🎨 Restyle with Scalably tokens (#36499B)',
  '📱 Optimize for mobile responsive view',
  '✨ Clean up spacing, borders & corner radius',
  '⚡ Add interactive hover & active states',
  '🏷️ Update label & typography hierarchy'
]

export function ElementAiChatPopover({
  target,
  screen,
  onClose,
  onPromptSent
}: Props) {
  const [prompt, setPrompt] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [copiedSelector, setCopiedSelector] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  // Auto-focus input on mount
  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  // Close on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const handleCopySelector = () => {
    void navigator.clipboard.writeText(target.copyText).then(() => {
      setCopiedSelector(true)
      window.setTimeout(() => setCopiedSelector(false), 1200)
    })
  }

  const handleSend = async () => {
    const text = prompt.trim()
    if (!text || status === 'sending') return

    setStatus('sending')
    setErrorMessage(null)

    const fullPrompt = [
      '# Element Redesign Request (Direct from Inspector)',
      `- **Screen**: ${screen?.label || 'Current Screen'} (\`${screen?.id || 'unknown'}\`)`,
      `- **Target Element**: \`${target.selector}\``,
      `- **HTML Tag**: \`<${target.tag}>\``,
      target.className ? `- **CSS Classes**: \`${target.className}\`` : '',
      target.text ? `- **Current Text**: "${target.text.slice(0, 100)}"` : '',
      '',
      '## Designer Instruction:',
      text,
      '',
      'Please update this element/component directly in `src/design-lab/frames/` or `@scalably/ui` following Scalably design habits and tokens.'
    ]
      .filter(Boolean)
      .join('\n')

    try {
      // 1. Post directly to Vite /__run-ai endpoint to trigger Antigravity IDE CLI
      const res = await fetch('/__run-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: fullPrompt,
          intent: `Inspect Prompt: ${text.slice(0, 60)}`
        })
      })

      const data = (await res.json()) as { ok: boolean; message?: string }

      // 2. Also copy to clipboard so designer has it ready in chat as well
      await navigator.clipboard.writeText(fullPrompt).catch(() => null)

      if (data.ok) {
        setStatus('success')
        onPromptSent?.(fullPrompt)
        window.setTimeout(() => {
          onClose()
        }, 1200)
      } else {
        setStatus('error')
        setErrorMessage(data.message || 'Failed to dispatch to Antigravity CLI')
      }
    } catch (err) {
      // Even if CLI process failed, fallback clipboard copy succeeded
      await navigator.clipboard.writeText(fullPrompt).catch(() => null)
      setStatus('success')
      onPromptSent?.(fullPrompt)
      window.setTimeout(() => {
        onClose()
      }, 1200)
    }
  }

  // Calculate smart anchor coordinates relative to element bounding box
  const popoverWidth = 340
  const elementRight = target.rect.left + target.rect.width
  const spaceOnRight = typeof window !== 'undefined' ? window.innerWidth - elementRight : 500

  // If there's enough space on the right (>360px), place on the right; otherwise place below or to the left
  let leftPos = elementRight + 12
  let topPos = target.rect.top

  if (spaceOnRight < popoverWidth + 20) {
    if (target.rect.left > popoverWidth + 20) {
      leftPos = Math.max(10, target.rect.left - popoverWidth - 12)
    } else {
      leftPos = Math.max(10, target.rect.left)
      topPos = target.rect.top + target.rect.height + 12
    }
  }

  return (
    <div
      ref={popoverRef}
      data-inspect-ui="1"
      className="absolute z-[9999] w-[340px] rounded-2xl border shadow-2xl overflow-hidden pointer-events-auto select-none transition-all animate-in fade-in zoom-in-95 duration-150"
      style={{
        left: leftPos,
        top: Math.max(10, topPos),
        backgroundColor: 'var(--chrome-panel, #ffffff)',
        borderColor: 'var(--chrome-border)',
        color: 'var(--chrome-text)'
      }}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* Popover Header */}
      <div
        className="px-3.5 py-2.5 border-b flex items-center justify-between"
        style={{
          borderColor: 'var(--chrome-border)',
          backgroundColor: 'var(--chrome-bg)'
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-lg bg-[#36499B]/15 dark:bg-[#36499B]/30 flex items-center justify-center shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-[#36499B] dark:text-blue-300" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[12px] font-semibold tracking-tight truncate flex items-center gap-1.5">
              <span>Prompt Element to AI</span>
              <span className="text-[10px] font-normal px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                CLI Live
              </span>
            </h3>
            <p className="text-[10px] text-[var(--chrome-text-3)] truncate">
              {screen?.label || 'Screen'} › {target.selector}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleCopySelector}
            className="p-1 rounded-md text-[var(--chrome-text-2)] hover:text-[var(--chrome-text)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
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
            className="p-1 rounded-md text-[var(--chrome-text-2)] hover:text-[var(--chrome-text)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
            title="Close (Esc)"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Target Element Specs Badge */}
      <div className="px-3.5 pt-2.5 pb-1.5">
        <div
          className="p-2 rounded-lg border text-[11px] font-mono flex items-center justify-between gap-2 overflow-hidden"
          style={{
            backgroundColor: 'var(--chrome-bg)',
            borderColor: 'var(--chrome-border)'
          }}
        >
          <div className="flex items-center gap-1.5 min-w-0 truncate">
            <span className="text-[#36499B] dark:text-blue-400 font-semibold shrink-0">
              &lt;{target.tag}&gt;
            </span>
            <span className="text-[var(--chrome-text-2)] truncate">
              {target.text ? `"${target.text}"` : target.selector}
            </span>
          </div>
          <span className="text-[9px] text-[var(--chrome-text-3)] shrink-0 tabular-nums">
            {Math.round(target.rect.width)}×{Math.round(target.rect.height)}px
          </span>
        </div>
      </div>

      {/* Quick Suggestions Chips */}
      <div className="px-3.5 py-1.5 flex flex-wrap gap-1">
        {QUICK_SUGGESTIONS.map((s, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setPrompt((prev) => (prev ? `${prev}. ${s.replace(/^[^\s]+\s/, '')}` : s.replace(/^[^\s]+\s/, '')))}
            className="text-[10px] px-2 py-0.5 rounded-full border border-black/10 dark:border-white/10 hover:border-[#36499B] dark:hover:border-blue-400 hover:bg-[#36499B]/5 text-[var(--chrome-text-2)] hover:text-[var(--chrome-text)] transition-all cursor-pointer whitespace-nowrap"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Textarea Input */}
      <div className="p-3.5 pt-1 space-y-2">
        <textarea
          ref={textareaRef}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey || !e.shiftKey)) {
              e.preventDefault()
              void handleSend()
            }
          }}
          placeholder="What should change on this element? (e.g. Change to secondary outline button, add cart icon, increase padding...)"
          rows={3}
          className="w-full p-2.5 rounded-xl border text-[12px] leading-relaxed resize-none outline-none transition-all placeholder-[var(--chrome-text-3)] focus:ring-2 focus:ring-[#36499B]/30 focus:border-[#36499B]"
          style={{
            backgroundColor: 'var(--chrome-bg)',
            borderColor: 'var(--chrome-border)',
            color: 'var(--chrome-text)'
          }}
        />

        {errorMessage && (
          <p className="text-[10px] text-red-500 leading-tight">
            {errorMessage}
          </p>
        )}

        {/* Action Button & Shortcuts */}
        <div className="flex items-center justify-between pt-0.5">
          <span className="text-[10px] text-[var(--chrome-text-3)] flex items-center gap-1">
            <CornerDownLeft className="w-2.5 h-2.5 inline" />
            <span>Enter to send</span>
          </span>

          <button
            type="button"
            onClick={handleSend}
            disabled={!prompt.trim() || status === 'sending'}
            className={`h-8 px-3 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
              status === 'success'
                ? 'bg-emerald-600 text-white'
                : !prompt.trim() || status === 'sending'
                  ? 'bg-black/10 dark:bg-white/10 text-[var(--chrome-text-3)] cursor-not-allowed'
                  : 'bg-[#36499B] hover:bg-[#2E3E84] text-white'
            }`}
          >
            {status === 'sending' ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Sending CLI…</span>
              </>
            ) : status === 'success' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Prompt Sent!</span>
              </>
            ) : (
              <>
                <Send className="w-3 h-3" />
                <span>Send to AI</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
