import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  ClipboardCopy,
  Component,
  ImagePlus,
  Monitor,
  MousePointerClick,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Smartphone,
  Sparkles,
  SquarePlus,
  Tablet,
  Trash2,
  X
} from 'lucide-react'
import { useBrief } from './BriefContext'
import { useLabLocale } from '../design-lab/labLocale'
import { BRIEF_COMPONENT_CATALOG, SCALABLY_PALETTE } from './catalog'
import { exportBriefImagesPayload } from './imageDb'
import { isWeakBriefIntent, serializeBriefPrompt } from './serialize'
import {
  loadBriefSectionPrefs,
  saveBriefSectionPrefs,
  type BriefSectionId,
  type BriefSectionOpenMap
} from './sectionPrefs'
import {
  BRIEF_FLOW_META,
  BRIEF_VIEWPORT_IDS,
  BRIEF_VIEWPORT_META,
  normalizeBriefViewports,
  type BriefItem
} from './types'
import { appendPromptHistory, newPromptHistoryId } from './promptHistory'
import {
  loadGeneratingSessions,
  LAB_GENERATING_CHANGED,
  LAB_STATUS_CHANGED,
  fetchLabStatus
} from '../design-lab/generating'
import {
  getActiveTargetSlot,
  setActiveTargetSlotId,
  LAB_SLOTS_CHANGED,
  type ArtboardSlot
} from '../design-lab/slots'
import type { StudioMode } from '../components/FastPageNavigator'
import './brief.css'

const KIND_LABEL: Record<BriefItem['kind'], string> = {
  goal: 'Goal',
  color: 'Color',
  component: 'Component',
  page: 'Screen (Reference)',
  frame: 'Screen (Lab)',
  image: 'Image',
  token: 'Token',
  link: 'Link',
  note: 'Note'
}

export interface BriefTrayProps {
  studioMode?: StudioMode
  activePageId?: string
  activePageTitle?: string
  activePageRoute?: string
  activeLabFrameId?: string
  activeLabFrameLabel?: string
  /** Open Design Lab on a generating skeleton so designer watches HMR live */
  onPrepareLab?: (frameId: string) => void
}

function BriefSection({
  id,
  title,
  badge,
  open,
  onToggle,
  children
}: {
  id: BriefSectionId
  title: string
  badge?: string | number
  open: boolean
  onToggle: (id: BriefSectionId) => void
  children: React.ReactNode
}) {
  return (
    <section className={`brief-block brief-acc${open ? ' is-open' : ''}`}>
      <button
        type="button"
        className="brief-acc-head"
        aria-expanded={open}
        onClick={() => onToggle(id)}
      >
        <span className="brief-acc-title">
          {title}
          {badge != null && badge !== '' ? <span className="brief-acc-badge">{badge}</span> : null}
        </span>
        <ChevronDown className={`brief-acc-chevron${open ? ' is-open' : ''}`} aria-hidden />
      </button>
      {open ? <div className="brief-acc-body">{children}</div> : null}
    </section>
  )
}

function itemChipLabel(item: BriefItem): string {
  if (item.kind === 'color') return item.role || item.title || item.hex
  if (item.kind === 'component') return item.componentName
  if (item.kind === 'page') return item.title
  if (item.kind === 'frame') return item.title
  return item.title
}

function itemChipTitle(item: BriefItem): string {
  switch (item.kind) {
    case 'color':
      return `${item.title} · ${item.hex}${item.role ? ` · ${item.role}` : ''}`
    case 'component':
      return `${item.packageName} · ${item.componentName}`
    case 'page':
      return `${item.title}${item.route ? ` · ${item.route}` : ''} · ${item.pageId}`
    case 'frame':
      return `${item.title} · ${item.frameId}`
    case 'image':
      return item.alt || item.title
    default:
      return item.detail ? `${item.title} — ${item.detail}` : item.title
  }
}

function ItemChip({
  item,
  onRemove,
  onTogglePin
}: {
  item: BriefItem
  onRemove: () => void
  onTogglePin: () => void
}) {
  return (
    <div
      className={`brief-chip${item.pinned ? ' is-pinned' : ''}`}
      title={itemChipTitle(item)}
    >
      {item.kind === 'color' ? (
        <span className="brief-chip-swatch" style={{ background: item.hex }} />
      ) : null}
      {item.kind === 'image' ? (
        <img src={item.src} alt="" className="brief-chip-thumb" />
      ) : null}
      <span className="brief-chip-label">{itemChipLabel(item)}</span>
      <button type="button" className="brief-chip-btn" title="Pin" onClick={onTogglePin}>
        <Pin className="w-2.5 h-2.5" />
      </button>
      <button type="button" className="brief-chip-btn" title="Remove" onClick={onRemove}>
        <Trash2 className="w-2.5 h-2.5" />
      </button>
    </div>
  )
}

const KIND_ORDER: BriefItem['kind'][] = [
  'page',
  'frame',
  'color',
  'component',
  'image',
  'token',
  'goal'
]

function fileToBriefImage(
  file: File,
  addItem: (item: {
    kind: 'image'
    title: string
    src: string
    alt?: string
    detail?: string
  }) => void,
  title?: string
) {
  if (!file.type.startsWith('image/')) return
  const label = title || file.name || 'Pasted image'

  if (file.size > 1_200_000) {
    const url = URL.createObjectURL(file)
    addItem({
      kind: 'image',
      title: label,
      src: url,
      alt: label,
      detail: 'Large image (synced locally to brief-active/images/).'
    })
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    addItem({
      kind: 'image',
      title: label,
      src: String(reader.result || ''),
      alt: label
    })
  }
  reader.readAsDataURL(file)
}

export function BriefTray({
  studioMode,
  activePageId,
  activePageTitle,
  activePageRoute,
  activeLabFrameId,
  activeLabFrameLabel,
  onPrepareLab
}: BriefTrayProps) {
  const { t } = useLabLocale()
  const {
    brief,
    open,
    setOpen,
    setIntent,
    setFlow,
    setInteractive,
    toggleViewport,
    addScreen,
    removeScreen,
    addItem,
    removeItem,
    clearItems,
    clearAll,
    togglePin,
    copyAiPrompt,
    syncNow,
    itemCount,
    savedAt
  } = useBrief()

  const [activeTargetSlot, setActiveTargetSlot] = useState<ArtboardSlot | null>(() => getActiveTargetSlot())

  useEffect(() => {
    const sync = () => setActiveTargetSlot(getActiveTargetSlot())
    window.addEventListener(LAB_SLOTS_CHANGED, sync)
    return () => window.removeEventListener(LAB_SLOTS_CHANGED, sync)
  }, [])

  useEffect(() => {
    const handleOpen = () => setOpen(true)
    window.addEventListener('scalably-open-brief', handleOpen)
    return () => window.removeEventListener('scalably-open-brief', handleOpen)
  }, [setOpen])

  const [copied, setCopied] = useState(false)
  const [runningAI, setRunningAI] = useState(false)
  const [aiStarted, setAiStarted] = useState(false)
  const [isAiGenerating, setIsAiGenerating] = useState(() => {
    return loadGeneratingSessions().some((s) => s.phase === 'generating')
  })

  // Synchronize AI generating status so Run AI button is strictly disabled while AI is working
  useEffect(() => {
    const sync = () => {
      const sessions = loadGeneratingSessions()
      setIsAiGenerating(sessions.some((s) => s.phase === 'generating'))
    }

    window.addEventListener(LAB_GENERATING_CHANGED, sync)
    window.addEventListener(LAB_STATUS_CHANGED, sync)
    window.addEventListener('scalably-lab-frames-changed', sync)

    const timer = setInterval(async () => {
      const status = await fetchLabStatus()
      if (status?.status === 'generating') {
        setIsAiGenerating(true)
      } else if (status?.status === 'ready' || status?.status === 'idle') {
        const sessions = loadGeneratingSessions()
        setIsAiGenerating(sessions.some((s) => s.phase === 'generating'))
      }
    }, 1200)

    return () => {
      window.removeEventListener(LAB_GENERATING_CHANGED, sync)
      window.removeEventListener(LAB_STATUS_CHANGED, sync)
      window.removeEventListener('scalably-lab-frames-changed', sync)
      clearInterval(timer)
    }
  }, [])
  const [confirmClear, setConfirmClear] = useState(false)
  const weakIntent = isWeakBriefIntent(brief.intent)
  const [customHex, setCustomHex] = useState('#36499B')
  const [customHexError, setCustomHexError] = useState(false)
  const [screenDraft, setScreenDraft] = useState('')
  const [compQuery, setCompQuery] = useState('')
  const [pasteFlash, setPasteFlash] = useState(false)
  const [intentDragOver, setIntentDragOver] = useState(false)
  const [sectionOpen, setSectionOpen] = useState<BriefSectionOpenMap>(() => loadBriefSectionPrefs())
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const focusIntent = () => {
      setSectionOpen((prev) => ({ ...prev, intent: true }))
      window.setTimeout(() => {
        const field = document.querySelector(
          '[data-demo="brief-intent"]'
        ) as HTMLTextAreaElement | null
        field?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
        field?.focus()
      }, 80)
    }
    window.addEventListener('scalably-focus-brief-intent', focusIntent)
    return () => window.removeEventListener('scalably-focus-brief-intent', focusIntent)
  }, [])

  const toggleSection = useCallback((id: BriefSectionId) => {
    setSectionOpen((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      saveBriefSectionPrefs(next)
      return next
    })
  }, [])

  const ordered = useMemo(() => {
    const pinned = brief.items.filter((i) => i.pinned)
    const rest = brief.items.filter((i) => !i.pinned)
    return [...pinned, ...rest]
  }, [brief.items])

  const groupedCollected = useMemo(() => {
    const map = new Map<BriefItem['kind'], BriefItem[]>()
    for (const item of ordered) {
      const list = map.get(item.kind) || []
      list.push(item)
      map.set(item.kind, list)
    }
    const allKinds: BriefItem['kind'][] = [
      'page',
      'frame',
      'color',
      'component',
      'image',
      'token',
      'goal',
      'link',
      'note'
    ]
    const seen = new Set<BriefItem['kind']>()
    const result: { kind: BriefItem['kind']; label: string; items: BriefItem[] }[] = []
    for (const k of allKinds) {
      if (map.has(k)) {
        seen.add(k)
        result.push({ kind: k, label: KIND_LABEL[k] || k, items: map.get(k)! })
      }
    }
    for (const [k, items] of map.entries()) {
      if (!seen.has(k)) {
        result.push({ kind: k, label: KIND_LABEL[k] || k, items })
      }
    }
    return result
  }, [ordered])

  const selectedComponents = useMemo(() => {
    const set = new Set(
      brief.items.filter((i) => i.kind === 'component').map((i) => i.componentName)
    )
    return set
  }, [brief.items])

  const selectedColors = useMemo(() => {
    const set = new Set(
      brief.items
        .filter((i) => i.kind === 'color')
        .map((i) => i.hex.toUpperCase())
    )
    return set
  }, [brief.items])

  const intentImages = useMemo(
    () => brief.items.filter((i) => i.kind === 'image'),
    [brief.items]
  )
  const baseCount = useMemo(
    () => brief.items.filter((i) => i.kind === 'page' || i.kind === 'frame').length,
    [brief.items]
  )

  const filteredComponents = useMemo(() => {
    const q = compQuery.trim().toLowerCase()
    if (!q) return BRIEF_COMPONENT_CATALOG
    return BRIEF_COMPONENT_CATALOG.filter(
      (c) => c.name.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)
    )
  }, [compQuery])

  const handleRunAI = async () => {
    // Allow another Run while AI is busy → server marks dispatchMode=parallel
    if (runningAI) return
    setRunningAI(true)
    const reservedGenId = `gen-${Date.now().toString(36)}`
    const promptHistoryId = newPromptHistoryId()
    const parallel = isAiGenerating
    await syncNow()
    const images = await exportBriefImagesPayload(brief.items)

    const prompt = serializeBriefPrompt(brief, {
      generatingFrameId: reservedGenId,
      promptHistoryId
    })

    // Immediately copy prompt to clipboard so user can paste anywhere if needed
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(prompt).catch(() => null)
    }

    // Immediately trigger Lab view so user/designer sees the skeleton loading & lock button
    onPrepareLab?.(reservedGenId)
    setIsAiGenerating(true)

    try {
      const res = await fetch('/__run-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          id: promptHistoryId,
          generatingFrameId: reservedGenId,
          intent: brief.intent,
          images
        })
      })
      const data = (await res.json()) as { ok?: boolean; parallel?: boolean; dispatchMode?: string }
      if (data.ok) {
        setAiStarted(true)
        window.setTimeout(() => setAiStarted(false), 2200)
        if (data.parallel || parallel) {
          console.info('[Brief] Parallel Run AI dispatched', promptHistoryId)
        }
      }
    } catch (err) {
      console.error('Run AI failed:', err)
      if (!parallel) setIsAiGenerating(false)
    } finally {
      setRunningAI(false)
    }
  }

  const handleCopy = async () => {
    // Copy only — do NOT start Lab skeleton yet (skeleton when agent starts / LAB_STATUS generating)
    const reservedGenId = `gen-${Date.now().toString(36)}`
    const promptHistoryId = newPromptHistoryId()
    void syncNow()

    const { ok, prompt } = await copyAiPrompt({
      generatingFrameId: reservedGenId,
      promptHistoryId
    })
    void appendPromptHistory({
      id: promptHistoryId,
      generatingFrameId: reservedGenId,
      intent: brief.intent,
      prompt,
      status: 'queued'
    })
    if (ok) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    }
  }

  const requestClearAll = () => {
    if (!brief.intent.trim() && itemCount === 0 && !brief.interactive) return
    setConfirmClear(true)
  }

  const confirmClearAll = () => {
    clearAll()
    setConfirmClear(false)
  }

  const addPaletteColor = (hex: string, name: string, role: string) => {
    addItem({
      kind: 'color',
      title: name,
      hex: hex.toUpperCase(),
      role
    })
  }

  const parseHexColor = (raw: string): string | null => {
    const t = raw.trim()
    const m = t.match(/^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/)
    if (!m) return null
    let h = m[1]
    if (h.length === 3) h = h.split('').map((c) => c + c).join('')
    return `#${h.toUpperCase()}`
  }

  const addCustomHexColor = () => {
    const hex = parseHexColor(customHex)
    if (!hex) {
      setCustomHexError(true)
      return
    }
    setCustomHexError(false)
    setCustomHex(hex)
    const existing = brief.items.find(
      (i) => i.kind === 'color' && i.hex.toUpperCase() === hex
    )
    if (existing) {
      removeItem(existing.id)
      return
    }
    const known = SCALABLY_PALETTE.find((c) => c.hex.toUpperCase() === hex)
    addPaletteColor(hex, known?.name || 'Custom color', known?.role || 'custom')
  }

  const toggleComponent = (name: string) => {
    const existing = brief.items.find((i) => i.kind === 'component' && i.componentName === name)
    if (existing) {
      removeItem(existing.id)
      return
    }
    addItem({
      kind: 'component',
      packageName: '@scalably/ui',
      componentName: name,
      title: name
    })
  }

  const ingestClipboardOrFiles = async (files: FileList | File[] | null, clipboardItems?: DataTransferItemList) => {
    let added = false

    if (files && files.length) {
      Array.from(files).forEach((f) => {
        fileToBriefImage(f, addItem)
        added = true
      })
    }

    if (clipboardItems) {
      for (const item of Array.from(clipboardItems)) {
        if (item.type.startsWith('image/')) {
          const blob = item.getAsFile()
          if (blob) {
            fileToBriefImage(blob, addItem, `Paste ${new Date().toLocaleTimeString()}`)
            added = true
          }
        }
      }
    }

    if (added) {
      setPasteFlash(true)
      window.setTimeout(() => setPasteFlash(false), 1200)
    }
  }

  // Global paste while Brief is open (Ctrl/Cmd+V) — designer expectation
  useEffect(() => {
    if (!open) return
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null
      // Don't hijack paste inside text fields
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT' || target.isContentEditable)) {
        return
      }
      if (e.clipboardData?.files?.length || e.clipboardData?.items) {
        e.preventDefault()
        void ingestClipboardOrFiles(e.clipboardData.files, e.clipboardData.items)
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, brief.items])

  // Open via Studio toolbar Brief control — no floating FAB
  if (!open) return null

  return (
    <aside className="brief-tray" data-demo="brief-tray" aria-label="Design Brief">
      <header className="brief-tray-header">
        <div>
          <p className="brief-eyebrow">{t({ en: 'Design Brief', ja: 'デザインブリーフ', vi: 'Design Brief' })}</p>
          <h2>{t({ en: 'Brief', ja: 'ブリーフ', vi: 'Brief' })}</h2>
        </div>
        <button
          type="button"
          className="brief-icon-btn"
          onClick={() => setOpen(false)}
          title={t({ en: 'Close', ja: '閉じる', vi: 'Đóng' })}
        >
          <X className="w-4 h-4" />
        </button>
      </header>

      {activeTargetSlot && (
        <div className="mx-4 mt-2.5 mb-1 px-3 py-2 rounded-xl bg-[#E1EAF8] border border-[#36499B]/30 flex items-center justify-between text-[12px] text-[#36499B]">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-3.5 h-3.5 flex-shrink-0 text-[#36499B]" />
            <span className="truncate">
              Target: <strong>{activeTargetSlot.title}</strong> ({activeTargetSlot.width}×{activeTargetSlot.height})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTargetSlotId(null)}
            className="p-1 rounded hover:bg-black/5 text-[#36499B] transition flex-shrink-0"
            title="Detach target slot"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="brief-tray-scroll">
        <BriefSection
          id="intent"
          title={t({ en: 'Intent', ja: '目的・指示', vi: 'Mục tiêu' })}
          badge={
            weakIntent
              ? 'thin'
              : brief.intent.trim() || intentImages.length
                ? 'ok'
                : undefined
          }
          open={sectionOpen.intent}
          onToggle={toggleSection}
        >
          <label className="brief-label brief-label-inline" htmlFor="brief-intent">
            {t({ en: 'What should change', ja: '変更したい内容', vi: 'Nội dung cần thay đổi' })}
          </label>
          <div
            className={`brief-intent-composer${intentDragOver ? ' is-drag' : ''}${
              pasteFlash ? ' is-flash' : ''
            }`}
            onDragEnter={(e) => {
              e.preventDefault()
              setIntentDragOver(true)
            }}
            onDragOver={(e) => {
              e.preventDefault()
              setIntentDragOver(true)
            }}
            onDragLeave={() => setIntentDragOver(false)}
            onDrop={(e) => {
              e.preventDefault()
              setIntentDragOver(false)
              void ingestClipboardOrFiles(e.dataTransfer.files)
            }}
          >
            <textarea
              id="brief-intent"
              data-demo="brief-intent"
              className="brief-intent brief-intent-field"
              rows={3}
              placeholder={t({
                en: 'e.g. Projects tab → table + create wizard; keep passes/gifts',
                ja: '例: プロジェクトタブ → テーブル + 作成ウィザード',
                vi: 'VD: Tab Dự án → bảng + tạo mới; giữ nguyên thẻ/quà'
              })}
              value={brief.intent}
              onChange={(e) => setIntent(e.target.value)}
              onPaste={(e) => {
                const cd = e.clipboardData
                if (!cd) return
                const hasImage =
                  (cd.files && Array.from(cd.files).some((f) => f.type.startsWith('image/'))) ||
                  Array.from(cd.items || []).some((i) => i.type.startsWith('image/'))
                if (!hasImage) return
                void ingestClipboardOrFiles(cd.files, cd.items)
                const text = cd.getData('text/plain')
                if (!text) e.preventDefault()
              }}
            />
            {intentImages.length ? (
              <div className="brief-intent-thumbs">
                {intentImages.map((img) =>
                  img.kind === 'image' ? (
                    <div key={img.id} className="brief-intent-thumb">
                      <img src={img.src} alt={img.alt || img.title} />
                      <button
                        type="button"
                        className="brief-intent-thumb-x"
                        title="Remove image"
                        onClick={() => removeItem(img.id)}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : null
                )}
              </div>
            ) : null}
            <div className="brief-intent-toolbar">
              <button
                type="button"
                className="brief-text-btn"
                onClick={() => fileRef.current?.click()}
              >
                <ImagePlus className="w-3.5 h-3.5" />
                Image
              </button>
              <span className="brief-intent-toolbar-hint">
                {intentImages.length ? `${intentImages.length}` : 'Paste / drop'}
              </span>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                multiple
                onChange={(e) => {
                  void ingestClipboardOrFiles(e.target.files)
                  e.target.value = ''
                }}
              />
            </div>
          </div>
        </BriefSection>

        <BriefSection
          id="flow"
          title={t({ en: 'Flow', ja: 'フロー', vi: 'Luồng' })}
          badge={BRIEF_FLOW_META[brief.flow].label}
          open={sectionOpen.flow}
          onToggle={toggleSection}
        >
          <div className="brief-flow-bar" data-demo="brief-flow">
            <div className="brief-flow-seg" role="group" aria-label="Flow" data-demo="brief-flow-types">
              <button
                type="button"
                data-demo="brief-flow-redesign"
                className={`brief-flow-seg-btn ${brief.flow === 'redesign-page' ? 'is-active' : ''}`}
                onClick={() => setFlow('redesign-page')}
                title={BRIEF_FLOW_META['redesign-page'].hint}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{t({ en: 'Redesign', ja: '再デザイン', vi: 'Thiết kế lại' })}</span>
              </button>
              <button
                type="button"
                data-demo="brief-flow-new"
                className={`brief-flow-seg-btn ${brief.flow === 'new-screen' ? 'is-active' : ''}`}
                onClick={() => setFlow('new-screen')}
                title={BRIEF_FLOW_META['new-screen'].hint}
              >
                <SquarePlus className="w-3.5 h-3.5" />
                <span>{t({ en: 'New', ja: '新規', vi: 'Tạo mới' })}</span>
              </button>
              <button
                type="button"
                data-demo="brief-flow-component"
                className={`brief-flow-seg-btn ${brief.flow === 'ui-component' ? 'is-active' : ''}`}
                onClick={() => setFlow('ui-component')}
                title={BRIEF_FLOW_META['ui-component'].hint}
              >
                <Component className="w-3.5 h-3.5" />
                <span>{t({ en: 'Component', ja: 'コンポーネント', vi: 'Thành phần' })}</span>
              </button>
            </div>

            <div className="brief-flow-tools" data-demo="brief-flow-tools">
              <button
                type="button"
                data-demo="brief-interactive"
                className={`brief-flow-icon-btn ${brief.interactive ? 'is-on' : ''}`}
                aria-pressed={Boolean(brief.interactive)}
                title="Wire controls"
                onClick={() => setInteractive(!brief.interactive)}
              >
                <MousePointerClick className="w-3.5 h-3.5" />
              </button>
              <span className="brief-flow-tools-divider" aria-hidden />
              <span data-demo="brief-viewports" className="inline-flex items-center gap-0">
                {BRIEF_VIEWPORT_IDS.map((id) => {
                  const on = normalizeBriefViewports(brief.viewports).includes(id)
                  const Icon = id === 'desktop' ? Monitor : id === 'mobile' ? Smartphone : Tablet
                  return (
                    <button
                      key={id}
                      type="button"
                      data-demo={`brief-viewport-${id}`}
                      className={`brief-flow-icon-btn ${on ? 'is-on' : ''}`}
                      aria-pressed={on}
                      title={`${BRIEF_VIEWPORT_META[id].label} · ${BRIEF_VIEWPORT_META[id].labHint}`}
                      onClick={() => toggleViewport(id)}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  )
                })}
              </span>
            </div>
          </div>

          {brief.flow === 'new-screen' ? (
            <div className="brief-screens">
              <div className="brief-screens-list">
                {(brief.screens || []).map((title, index) => (
                  <span key={title} className="brief-screen-chip">
                    <em>{index + 1}</em>
                    {title}
                    <button
                      type="button"
                      className="brief-screen-chip-x"
                      title="Remove"
                      onClick={() => removeScreen(title)}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="brief-quick-row">
                <input
                  data-demo="brief-screen-input"
                  className="brief-input"
                  value={screenDraft}
                  onChange={(e) => setScreenDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter') return
                    addScreen(screenDraft)
                    setScreenDraft('')
                  }}
                  placeholder="Screen name · Enter"
                />
                <button
                  type="button"
                  data-demo="brief-screen-add"
                  className="brief-mini-btn"
                  title="Add screen"
                  onClick={() => {
                    addScreen(screenDraft)
                    setScreenDraft('')
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : null}
        </BriefSection>

        {(studioMode === 'reference' || studioMode === 'lab') && (
          <BriefSection
            id="base"
            title={t({ en: 'Base screens', ja: 'ベース画面', vi: 'Màn hình gốc' })}
            badge={baseCount || undefined}
            open={sectionOpen.base}
            onToggle={toggleSection}
          >
            <div data-demo="brief-base">
            {brief.flow === 'new-screen' ? (
              <p className="brief-hint brief-hint-tight">Optional · pattern only</p>
            ) : null}
            {studioMode === 'reference' && activePageId ? (
              <button
                type="button"
                className={`brief-screen-btn ${
                  brief.items.some((i) => i.kind === 'page' && i.pageId === activePageId)
                    ? 'is-on'
                    : ''
                }`}
                onClick={() => {
                  const existing = brief.items.find(
                    (i) => i.kind === 'page' && i.pageId === activePageId
                  )
                  if (existing) {
                    removeItem(existing.id)
                    return
                  }
                  addItem({
                    kind: 'page',
                    pageId: activePageId,
                    title: activePageTitle || activePageId,
                    route: activePageRoute,
                    detail: 'Base screen from Reference'
                  })
                }}
              >
                {brief.items.some((i) => i.kind === 'page' && i.pageId === activePageId) ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Plus className="w-3.5 h-3.5" />
                )}
                <span className="brief-screen-btn-text">
                  <strong>{activePageTitle || activePageId}</strong>
                  <em>Reference · add to Brief</em>
                </span>
              </button>
            ) : null}
            {studioMode === 'lab' && activeLabFrameId ? (
              <button
                type="button"
                className={`brief-screen-btn ${
                  brief.items.some((i) => i.kind === 'frame' && i.frameId === activeLabFrameId)
                    ? 'is-on'
                    : ''
                }`}
                onClick={() => {
                  const existing = brief.items.find(
                    (i) => i.kind === 'frame' && i.frameId === activeLabFrameId
                  )
                  if (existing) {
                    removeItem(existing.id)
                    return
                  }
                  addItem({
                    kind: 'frame',
                    frameId: activeLabFrameId,
                    title: activeLabFrameLabel || activeLabFrameId,
                    detail: 'Base screen from Lab'
                  })
                }}
              >
                {brief.items.some(
                  (i) => i.kind === 'frame' && i.frameId === activeLabFrameId
                ) ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Plus className="w-3.5 h-3.5" />
                )}
                <span className="brief-screen-btn-text">
                  <strong>{activeLabFrameLabel || activeLabFrameId}</strong>
                  <em>Lab · add to Brief</em>
                </span>
              </button>
            ) : null}
            </div>
          </BriefSection>
        )}

        <BriefSection
          id="colors"
          title={t({ en: 'Scalably colors', ja: 'Scalably カラー', vi: 'Bảng màu Scalably' })}
          badge={selectedColors.size || undefined}
          open={sectionOpen.colors}
          onToggle={toggleSection}
        >
          <div className="brief-palette" data-demo="brief-colors">
            {SCALABLY_PALETTE.map((c) => {
              const on = selectedColors.has(c.hex.toUpperCase())
              return (
                <button
                  key={c.hex + c.name}
                  type="button"
                  className={`brief-swatch-btn ${on ? 'is-on' : ''}`}
                  style={{ background: c.hex }}
                  title={`${c.name} · ${c.hex}`}
                  onClick={() => {
                    if (on) {
                      const hit = brief.items.find(
                        (i) => i.kind === 'color' && i.hex.toUpperCase() === c.hex.toUpperCase()
                      )
                      if (hit) removeItem(hit.id)
                    } else {
                      addPaletteColor(c.hex, c.name, c.role)
                    }
                  }}
                >
                  {on ? <Check className="w-3 h-3" /> : null}
                </button>
              )
            })}
          </div>
          <div className="brief-quick brief-color-custom">
            <div className="brief-quick-row">
              <input
                type="color"
                value={parseHexColor(customHex) || '#36499B'}
                aria-label="Pick color"
                onChange={(e) => {
                  setCustomHex(e.target.value.toUpperCase())
                  setCustomHexError(false)
                }}
              />
              <input
                className={`brief-input ${customHexError ? 'is-weak' : ''}`}
                value={customHex}
                onChange={(e) => {
                  setCustomHex(e.target.value)
                  setCustomHexError(false)
                }}
                onBlur={() => {
                  const hex = parseHexColor(customHex)
                  if (hex) setCustomHex(hex)
                }}
                onKeyDown={(e) => e.key === 'Enter' && addCustomHexColor()}
                placeholder="#36499B"
                spellCheck={false}
                aria-label="Hex color"
              />
              <button
                type="button"
                className="brief-mini-btn"
                onClick={addCustomHexColor}
                title="Add hex color"
                aria-label="Add hex color"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            {customHexError ? (
              <p className="brief-hint brief-hint-warn brief-hint-tight">Invalid hex</p>
            ) : null}
          </div>
        </BriefSection>

        <BriefSection
          id="components"
          title={t({ en: 'Components', ja: 'コンポーネント', vi: 'Thành phần UI' })}
          badge={selectedComponents.size || undefined}
          open={sectionOpen.components}
          onToggle={toggleSection}
        >
          <div className="brief-comp-search">
            <Search className="w-3.5 h-3.5 opacity-50" />
            <input
              className="brief-input"
              value={compQuery}
              onChange={(e) => setCompQuery(e.target.value)}
              placeholder={t({
                en: 'Search Button, Table, Modal…',
                ja: 'Button, Table, Modal などを検索…',
                vi: 'Tìm Button, Table, Modal…'
              })}
            />
          </div>
          <div className="brief-comp-grid" data-demo="brief-ui">
            {filteredComponents.map((c) => {
              const on = selectedComponents.has(c.name)
              return (
                <button
                  key={c.name}
                  type="button"
                  className={`brief-comp-chip ${on ? 'is-on' : ''}`}
                  onClick={() => toggleComponent(c.name)}
                  title={c.group}
                >
                  {on ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                  {c.name}
                </button>
              )
            })}
            {filteredComponents.length === 0 ? (
              <p className="brief-hint">
                {t({
                  en: 'No matching components.',
                  ja: '一致するコンポーネントがありません。',
                  vi: 'Không có thành phần nào khớp.'
                })}
              </p>
            ) : null}
          </div>
        </BriefSection>

        <BriefSection
          id="collected"
          title={t({ en: 'Collected', ja: '収集済み', vi: 'Đã chọn' })}
          badge={itemCount || undefined}
          open={sectionOpen.collected}
          onToggle={toggleSection}
        >
          <div data-demo="brief-collected">
          <div className="brief-items-head">
            <span className="brief-hint" style={{ margin: 0 }}>
              {t({ en: 'In Brief', ja: 'ブリーフ内', vi: 'Trong Brief' })}
            </span>
            {itemCount > 0 ? (
              <button type="button" className="brief-text-btn" onClick={clearItems}>
                {t({ en: 'Clear', ja: 'クリア', vi: 'Xoá' })}
              </button>
            ) : null}
          </div>
          {ordered.length === 0 ? (
            <p
              className="brief-empty"
              style={{
                backgroundColor: '#F8FAFF',
                color: '#485066',
                border: '1px dashed #C9D2E3',
                padding: '12px',
                borderRadius: '10px',
                fontSize: '12px',
                textAlign: 'center',
                margin: 0,
                display: 'block'
              }}
            >
              {t({
                en: 'Nothing collected yet',
                ja: 'まだ何も追加されていません',
                vi: 'Chưa có mục nào được chọn'
              })}
            </p>
          ) : (
            <div className="brief-collected">
              {groupedCollected.map((group) => (
                <div key={group.kind} className={`brief-kind-group kind-${group.kind}`}>
                  <p className="brief-kind-group-label">
                    {group.label}
                    <span>{group.items.length}</span>
                  </p>
                  <div className="brief-chip-grid">
                    {group.items.map((item) => (
                      <ItemChip
                        key={item.id}
                        item={item}
                        onRemove={() => removeItem(item.id)}
                        onTogglePin={() => togglePin(item.id)}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          </div>
        </BriefSection>
      </div>

      <footer className="brief-tray-footer" data-demo="brief-footer">
        <div className="brief-footer-actions">
          <button
            type="button"
            data-demo="brief-run-ai"
            className="brief-primary brief-run-btn"
            onClick={handleRunAI}
            disabled={runningAI}
            title={
              isAiGenerating
                ? 'AI is busy — click to start a PARALLEL Antigravity chat for this Brief'
                : 'Trigger AI CLI prompt and open Lab skeleton'
            }
          >
            {aiStarted ? (
              <Check className="w-3.5 h-3.5" />
            ) : runningAI ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            {aiStarted
              ? isAiGenerating
                ? t({ en: 'Parallel Started!', ja: '並列実行開始！', vi: 'Đã chạy song song!' })
                : t({ en: 'AI Started!', ja: 'AI 開始！', vi: 'Đã bật AI!' })
              : runningAI
                ? t({ en: 'Starting AI...', ja: 'AI 起動中...', vi: 'Đang khởi chạy AI...' })
                : isAiGenerating
                  ? t({ en: 'Run Parallel AI', ja: '並列 AI 実行', vi: 'Chạy AI song song' })
                  : t({ en: 'Run AI', ja: 'AI 実行', vi: 'Chạy AI' })}
          </button>
          <div className="brief-footer-subrow">
            <button
              type="button"
              className="brief-secondary brief-copy-btn"
              onClick={handleCopy}
              title={t({
                en: 'Copy prompt (queued until AI starts)',
                ja: 'プロンプトをコピー',
                vi: 'Sao chép prompt AI'
              })}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <ClipboardCopy className="w-3.5 h-3.5" />}
              {copied
                ? t({ en: 'Copied', ja: 'コピー済み', vi: 'Đã chép' })
                : t({ en: 'Copy AI prompt', ja: 'プロンプトをコピー', vi: 'Chép AI prompt' })}
            </button>
            <button
              type="button"
              className="brief-secondary brief-clear-btn"
              onClick={requestClearAll}
              disabled={!brief.intent.trim() && itemCount === 0 && !brief.interactive}
              title={t({ en: 'Clear Brief', ja: 'ブリーフをクリア', vi: 'Xoá Brief' })}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <p className="brief-saved">
          {savedAt
            ? t({
                en: `Saved · ${new Date(savedAt).toLocaleString()}`,
                ja: `保存済み · ${new Date(savedAt).toLocaleString()}`,
                vi: `Đã lưu · ${new Date(savedAt).toLocaleString()}`
              })
            : t({ en: 'Autosave', ja: '自動保存', vi: 'Tự động lưu' })}
        </p>
      </footer>

      {confirmClear ? (
        <div className="brief-confirm" role="dialog" aria-modal="true" aria-labelledby="brief-clear-title">
          <div className="brief-confirm-card">
            <p id="brief-clear-title" className="brief-confirm-title">
              {t({ en: 'Clear Brief?', ja: 'ブリーフをクリアしますか？', vi: 'Xoá toàn bộ Brief?' })}
            </p>
            <p className="brief-confirm-body">
              {t({ en: 'Cannot undo.', ja: '元に戻せません。', vi: 'Không thể hoàn tác.' })}
            </p>
            <div className="brief-confirm-actions">
              <button
                type="button"
                className="brief-secondary"
                style={{
                  backgroundColor: '#f4f5f6',
                  color: '#485066',
                  border: '1px solid #e6e8ec',
                  height: 36,
                  padding: '0 14px',
                  borderRadius: 10,
                  fontSize: 12,
                  fontWeight: 500,
                  cursor: 'pointer'
                }}
                onClick={() => setConfirmClear(false)}
              >
                {t({ en: 'Cancel', ja: 'キャンセル', vi: 'Huỷ' })}
              </button>
              <button
                type="button"
                className="brief-danger"
                style={{
                  backgroundColor: '#dc2626',
                  color: '#ffffff',
                  border: '1px solid #dc2626',
                  height: 36,
                  padding: '0 14px',
                  borderRadius: 10,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
                onClick={confirmClearAll}
              >
                {t({ en: 'Clear all', ja: 'すべて削除', vi: 'Xoá hết' })}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </aside>
  )
}
