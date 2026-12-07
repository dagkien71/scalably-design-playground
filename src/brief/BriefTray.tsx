import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  BookmarkPlus,
  Brain,
  Check,
  ChevronRight,
  Component,
  Copy,
  FileCode2,
  History,
  ImagePlus,
  Inbox,
  Layers,
  Link2,
  Monitor,
  MousePointerClick,
  Palette,
  Pin,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Smartphone,
  Sparkles,
  SquarePlus,
  Tablet,
  Trash2,
  X,
  Zap
} from 'lucide-react'
import { useBrief } from './BriefContext'
import { useLabLocale } from '../design-lab/labLocale'
import { BRIEF_COMPONENT_CATALOG, SCALABLY_PALETTE } from './catalog'
import { exportBriefImagesPayload } from './imageDb'
import { isWeakBriefIntent, serializeBriefPrompt } from './serialize'
import {
  BRIEF_FLOW_META,
  BRIEF_VIEWPORT_IDS,
  BRIEF_VIEWPORT_META,
  normalizeBriefThinkingMode,
  normalizeBriefViewports,
  type BriefItem
} from './types'
import {
  appendPromptHistory,
  createDesignCheckpoint,
  fetchPromptHistory,
  newPromptHistoryId,
  PROMPT_HISTORY_CHANGED,
  revertDesignCheckpoint,
  undoDesignRevert,
  type PromptHistoryEntry,
  type RevertBackupMeta
} from './promptHistory'
import {
  loadActiveWorkspaceId,
  setActiveWorkspaceId
} from '../design-lab/workspaces'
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

type RailTab = 'compose' | 'context' | 'kit' | 'collected' | 'history'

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

const QUICK_COMPONENTS = [
  'LabModal',
  'Button',
  'Card',
  'Input',
  'SearchInput',
  'StatusBadge',
  'TabItem',
  'Select',
  'Table'
]

export interface BriefTrayProps {
  studioMode?: StudioMode
  activePageId?: string
  activePageTitle?: string
  activePageRoute?: string
  activeLabFrameId?: string
  activeLabFrameLabel?: string
  /** Open Design Lab on a generating skeleton so designer watches HMR live */
  onPrepareLab?: (frameId: string) => void
  onSelectLabFrame?: (frameId: string) => void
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
  onPrepareLab,
  onSelectLabFrame
}: BriefTrayProps) {
  const { t } = useLabLocale()
  const {
    brief,
    open,
    setOpen,
    setIntent,
    setFlow,
    setInteractive,
    setThinkingMode,
    toggleViewport,
    addScreen,
    removeScreen,
    addItem,
    removeItem,
    clearItems,
    clearAll,
    togglePin,
    restoreBriefSnapshot,
    copyAiPrompt,
    syncNow,
    itemCount,
    savedAt
  } = useBrief()

  const [railTab, setRailTab] = useState<RailTab>('compose')
  const [historyEntries, setHistoryEntries] = useState<PromptHistoryEntry[]>([])
  const [lastRevertBackup, setLastRevertBackup] = useState<RevertBackupMeta | null>(null)
  const [revertingId, setRevertingId] = useState<string | null>(null)
  const [savingCheckpoint, setSavingCheckpoint] = useState(false)
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null)
  const [revertNotice, setRevertNotice] = useState<{ ok: boolean; text: string } | null>(null)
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

  const reloadHistory = async () => {
    const data = await fetchPromptHistory()
    if (!data) return
    setHistoryEntries(data.entries || [])
    setLastRevertBackup(data.lastRevertBackup ?? null)
  }

  useEffect(() => {
    if (!open) return
    void reloadHistory()
    const onChanged = () => void reloadHistory()
    window.addEventListener(PROMPT_HISTORY_CHANGED, onChanged)
    return () => window.removeEventListener(PROMPT_HISTORY_CHANGED, onChanged)
  }, [open])

  const [confirmClear, setConfirmClear] = useState(false)
  const weakIntent = isWeakBriefIntent(brief.intent)
  const [customHex, setCustomHex] = useState('#36499B')
  const [customHexError, setCustomHexError] = useState(false)
  const [screenDraft, setScreenDraft] = useState('')
  const [compQuery, setCompQuery] = useState('')
  const [pasteFlash, setPasteFlash] = useState(false)
  const [intentDragOver, setIntentDragOver] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const focusIntent = () => {
      setRailTab('compose')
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

  const selectedComponents = useMemo(
    () => new Set(brief.items.filter((i) => i.kind === 'component').map((i) => i.componentName)),
    [brief.items]
  )

  const selectedColors = useMemo(
    () => new Set(brief.items.filter((i) => i.kind === 'color').map((i) => i.hex.toUpperCase())),
    [brief.items]
  )

  const intentImages = useMemo(
    () => brief.items.filter((i) => i.kind === 'image'),
    [brief.items]
  )
  const baseItems = useMemo(
    () => brief.items.filter((i) => i.kind === 'page' || i.kind === 'frame'),
    [brief.items]
  )
  const hasSpecLink = useMemo(
    () =>
      /https?:\/\/[^\s)>"'\]]+/i.test(brief.intent) ||
      brief.items.some((i) => i.kind === 'link'),
    [brief.intent, brief.items]
  )

  const filteredComponents = useMemo(() => {
    const q = compQuery.trim().toLowerCase()
    if (!q) return BRIEF_COMPONENT_CATALOG
    return BRIEF_COMPONENT_CATALOG.filter(
      (c) => c.name.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)
    )
  }, [compQuery])

  const handleRunAI = async () => {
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

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(prompt).catch(() => null)
    }

    onPrepareLab?.(reservedGenId)
    setIsAiGenerating(true)

    const currentBriefSnap = {
      flow: brief.flow,
      intent: brief.intent,
      screens: brief.screens || [],
      interactive: Boolean(brief.interactive),
      viewports: normalizeBriefViewports(brief.viewports),
      thinkingMode: normalizeBriefThinkingMode(brief.thinkingMode)
    }
    const activeWsId = loadActiveWorkspaceId()

    try {
      const res = await fetch('/__run-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          id: promptHistoryId,
          generatingFrameId: reservedGenId,
          intent: brief.intent,
          thinkingMode: normalizeBriefThinkingMode(brief.thinkingMode),
          activeWorkspaceId: activeWsId,
          briefSnapshot: currentBriefSnap,
          images
        })
      })
      const data = (await res.json()) as { ok?: boolean; parallel?: boolean; dispatchMode?: string }
      if (data.ok) {
        setAiStarted(true)
        window.setTimeout(() => setAiStarted(false), 2200)
      }
    } catch (err) {
      console.error('Run AI failed:', err)
      if (!parallel) setIsAiGenerating(false)
    } finally {
      setRunningAI(false)
    }
  }

  const handleCopy = async () => {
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
      status: 'queued',
      activeWorkspaceId: loadActiveWorkspaceId(),
      briefSnapshot: {
        flow: brief.flow,
        intent: brief.intent,
        screens: brief.screens || [],
        interactive: Boolean(brief.interactive),
        viewports: normalizeBriefViewports(brief.viewports),
        thinkingMode: normalizeBriefThinkingMode(brief.thinkingMode)
      }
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

  const ingestClipboardOrFiles = async (
    files: FileList | File[] | null,
    clipboardItems?: DataTransferItemList
  ) => {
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
      window.setTimeout(() => setPasteFlash(false), 1100)
    }
  }

  useEffect(() => {
    if (!open) return
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && target.closest('#brief-intent')) return
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
      if (e.clipboardData?.files?.length || e.clipboardData?.items) {
        e.preventDefault()
        void ingestClipboardOrFiles(e.clipboardData.files, e.clipboardData.items)
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, brief.items])

  if (!open) return null

  const activeScreenToggleButton = () => {
    if (studioMode === 'reference' && activePageId) {
      const isAttached = brief.items.some((i) => i.kind === 'page' && i.pageId === activePageId)
      return (
        <button
          type="button"
          className={`w-full text-left px-2.5 py-2 rounded-lg border transition flex items-center justify-between gap-2 cursor-pointer ${
            isAttached
              ? 'border-[#36499B] bg-[#EEF2FF] text-[#36499B]'
              : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#CBD5E1] text-[#1E293B]'
          }`}
          onClick={() => {
            const existing = brief.items.find((i) => i.kind === 'page' && i.pageId === activePageId)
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
          <div className="flex items-center gap-2 min-w-0">
            <Layers className="w-3.5 h-3.5 shrink-0 text-[#36499B]" />
            <div className="min-w-0">
              <div className="text-[11.5px] font-semibold truncate">{activePageTitle || activePageId}</div>
              <div className="text-[10px] text-[#64748B]">Reference · {isAttached ? 'Attached' : 'Click to attach'}</div>
            </div>
          </div>
          {isAttached ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Plus className="w-3.5 h-3.5 shrink-0 text-[#64748B]" />}
        </button>
      )
    }

    if (studioMode === 'lab' && activeLabFrameId) {
      const isAttached = brief.items.some((i) => i.kind === 'frame' && i.frameId === activeLabFrameId)
      return (
        <button
          type="button"
          className={`w-full text-left px-2.5 py-2 rounded-lg border transition flex items-center justify-between gap-2 cursor-pointer ${
            isAttached
              ? 'border-[#36499B] bg-[#EEF2FF] text-[#36499B]'
              : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#CBD5E1] text-[#1E293B]'
          }`}
          onClick={() => {
            const existing = brief.items.find((i) => i.kind === 'frame' && i.frameId === activeLabFrameId)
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
          <div className="flex items-center gap-2 min-w-0">
            <Layers className="w-3.5 h-3.5 shrink-0 text-[#36499B]" />
            <div className="min-w-0">
              <div className="text-[11.5px] font-semibold truncate">{activeLabFrameLabel || activeLabFrameId}</div>
              <div className="text-[10px] text-[#64748B]">Lab Frame · {isAttached ? 'Attached' : 'Click to attach'}</div>
            </div>
          </div>
          {isAttached ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Plus className="w-3.5 h-3.5 shrink-0 text-[#64748B]" />}
        </button>
      )
    }

    return null
  }

  const flowContractText =
    brief.flow === 'redesign-page'
      ? t({
          en: 'Redesign needs: (1) Base screen to edit · (2) Change notes · (3) Style tweaks',
          ja: 'Redesign: (1) 元の画面 · (2) 修正内容 · (3) スタイル指定',
          vi: 'Redesign cần: (1) Màn hình gốc · (2) Điểm cần chỉnh sửa · (3) Màu / UI (tuỳ chọn)'
        })
      : brief.flow === 'ui-component'
        ? t({
            en: 'Component needs: (1) Widget brief & states · (2) @scalably/ui blocks · (3) Viewport widths',
            ja: 'Component: (1) コンポーネント説明 · (2) @scalably/ui部品 · (3) サイズ設定',
            vi: 'Component cần: (1) Mô tả Widget & State · (2) Thành phần @scalably/ui · (3) Kích thước Stage'
          })
        : t({
            en: 'New Flow needs: (1) Intent or Spec URL · (2) Screen names (or auto from Spec) · (3) Optional Pattern',
            ja: 'New Flow: (1) 仕様・リンク · (2) 画面名（または仕様から自動抽出）· (3) パターン参照',
            vi: 'New Flow cần: (1) Mô tả / Link Spec · (2) Danh sách Screens · (3) UI Root neo pattern'
          })

  const intentPlaceholder =
    brief.flow === 'redesign-page'
      ? t({
          en: 'What should change on the base screen? Keep existing controls/fields…',
          ja: 'ベース画面の変更点・維持したい要素を記入…',
          vi: 'Cần sửa bố cục/phần nào trên màn gốc? Giữ nguyên nút/dữ liệu nào…'
        })
      : brief.flow === 'ui-component'
        ? t({
            en: 'Describe the modal, card, or popup + states (default, loading, success)…',
            ja: 'モーダル・カード・ポップアップの仕様と状態（通常/読込/完了）を記入…',
            vi: 'VD: Popup nhận thẻ Member Pass gồm trạng thái Default, Loading, Success…'
          })
        : t({
            en: 'Paste task/spec link (Figma, Jira, MD) or describe the new flow…',
            ja: '仕様リンクまたは新規フローの要件を記入…',
            vi: 'Dán link spec / Figma / Jira hoặc mô tả luồng màn hình mới cần tạo…'
          })

  const activeThinkingMode = normalizeBriefThinkingMode(brief.thinkingMode)
  const screensCount = (brief.screens || []).length
  const contextBadge = baseItems.length + screensCount
  const kitBadge = selectedColors.size + selectedComponents.size

  return (
    <aside className="brief-tray" data-demo="brief-tray" aria-label="Design Brief">
      {/* Option 04 Left Studio Quick Rail */}
      <nav className="brief-rail" aria-label="Brief sections">
        <div className="brief-rail-brand" title="Scalably Design Brief">
          <Sparkles className="w-4 h-4" />
        </div>
        <div className="brief-rail-sep" />

        <button
          type="button"
          className={`brief-rail-btn ${railTab === 'compose' ? 'is-active' : ''}`}
          onClick={() => setRailTab('compose')}
          title={t({ en: 'Brief Composer', ja: 'ブリーフ作成', vi: 'Soạn Brief chính' })}
        >
          <SquarePlus className="w-4 h-4" />
        </button>

        <button
          type="button"
          className={`brief-rail-btn ${railTab === 'context' ? 'is-active' : ''}`}
          onClick={() => setRailTab('context')}
          title={t({ en: 'Base & Screens', ja: 'ベース・画面', vi: 'Màn hình gốc & Screens' })}
        >
          <Layers className="w-4 h-4" />
          {contextBadge > 0 ? <span className="brief-rail-dot">{contextBadge}</span> : null}
        </button>

        <button
          type="button"
          className={`brief-rail-btn ${railTab === 'kit' ? 'is-active' : ''}`}
          onClick={() => setRailTab('kit')}
          title={t({ en: 'Scalably Colors & UI', ja: 'カラー・UI部品', vi: 'Bảng màu & @scalably/ui' })}
        >
          <Palette className="w-4 h-4" />
          {kitBadge > 0 ? <span className="brief-rail-dot">{kitBadge}</span> : null}
        </button>

        <button
          type="button"
          className={`brief-rail-btn ${railTab === 'collected' ? 'is-active' : ''}`}
          onClick={() => setRailTab('collected')}
          title={t({ en: 'Collected Items', ja: '収集済みアイテム', vi: 'Danh sách đã gắn' })}
        >
          <Inbox className="w-4 h-4" />
          {itemCount > 0 ? <span className="brief-rail-dot">{itemCount}</span> : null}
        </button>

        <button
          type="button"
          data-demo="brief-rail-history"
          className={`brief-rail-btn ${railTab === 'history' ? 'is-active' : ''}`}
          onClick={() => {
            setRailTab('history')
            void reloadHistory()
          }}
          title={t({ en: 'Prompt History & Revert', ja: '履歴・復元', vi: 'Lịch sử Prompt & Revert' })}
        >
          <History className="w-4 h-4" />
          {historyEntries.length > 0 ? <span className="brief-rail-dot">{historyEntries.length}</span> : null}
        </button>

        <div style={{ marginTop: 'auto' }}>
          <button
            type="button"
            className="brief-rail-btn is-danger"
            onClick={requestClearAll}
            disabled={!brief.intent.trim() && itemCount === 0 && !brief.interactive}
            title={t({ en: 'Clear Brief', ja: 'ブリーフをクリア', vi: 'Xoá toàn bộ Brief' })}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </nav>

      {/* Main Workspace Pane */}
      <div className="brief-main">
        <header className="brief-tray-header">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-[13.5px] font-semibold text-[#0F172A] m-0">
              {t({ en: 'Design Brief', ja: 'Design Brief', vi: 'Design Brief' })}
            </h2>
            <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded bg-[#EEF2FF] text-[#36499B] shrink-0">
              {BRIEF_FLOW_META[brief.flow].label}
            </span>
            {savedAt ? (
              <span className="text-[10px] text-[#94A3B8] truncate hidden sm:inline">
                · {new Date(savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            ) : null}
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
          <div className="mx-3.5 mt-2.5 px-2.5 py-1.5 rounded-lg bg-[#EEF2FF] border border-[#36499B]/25 flex items-center justify-between text-[11.5px] text-[#36499B]">
            <div className="flex items-center gap-1.5 min-w-0">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                Slot: <strong>{activeTargetSlot.title}</strong> ({activeTargetSlot.width}×{activeTargetSlot.height})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTargetSlotId(null)}
              className="p-0.5 rounded hover:bg-black/5 text-[#36499B] cursor-pointer"
              title="Detach target slot"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Compose Tab */}
        {railTab === 'compose' && (
          <>
            {/* Segmented Flow Switcher + Option 02 Adaptive Contract Banner */}
            <div className="px-3.5 pt-2.5 pb-2 border-b border-[#E6E8EC] space-y-2">
              <div className="brief-flow-bar justify-between" data-demo="brief-flow">
                <div className="brief-flow-seg flex-1" role="group" aria-label="Flow" data-demo="brief-flow-types">
                  <button
                    type="button"
                    data-demo="brief-flow-redesign"
                    className={`brief-flow-seg-btn flex-1 justify-center ${brief.flow === 'redesign-page' ? 'is-active' : ''}`}
                    onClick={() => setFlow('redesign-page')}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{t({ en: 'Redesign', ja: 'Redesign', vi: 'Redesign' })}</span>
                  </button>
                  <button
                    type="button"
                    data-demo="brief-flow-new"
                    className={`brief-flow-seg-btn flex-1 justify-center ${brief.flow === 'new-screen' ? 'is-active' : ''}`}
                    onClick={() => setFlow('new-screen')}
                  >
                    <SquarePlus className="w-3.5 h-3.5" />
                    <span>{t({ en: 'New Flow', ja: 'New Flow', vi: 'New Flow' })}</span>
                  </button>
                  <button
                    type="button"
                    data-demo="brief-flow-component"
                    className={`brief-flow-seg-btn flex-1 justify-center ${brief.flow === 'ui-component' ? 'is-active' : ''}`}
                    onClick={() => setFlow('ui-component')}
                  >
                    <Component className="w-3.5 h-3.5" />
                    <span>{t({ en: 'Component', ja: 'Component', vi: 'Component' })}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="brief-contract-bar">{flowContractText}</div>

            <div className="brief-tray-scroll space-y-3">
              {/* REDESIGN PRIORITY: Base Screen Required at Top */}
              {brief.flow === 'redesign-page' && (studioMode === 'reference' || studioMode === 'lab') && (
                <div className="space-y-1.5" data-demo="brief-base">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[#111827]">
                      {t({ en: 'Target Base Screen *', ja: '対象ベース画面 *', vi: 'Màn hình gốc cần sửa *' })}
                    </span>
                    <button
                      type="button"
                      className="text-[10.5px] font-semibold text-[#36499B] cursor-pointer hover:underline border-0 bg-transparent p-0"
                      onClick={() => setRailTab('context')}
                    >
                      {baseItems.length > 0 ? `${baseItems.length} attached` : t({ en: 'Manage', ja: '管理', vi: 'Quản lý' })}
                    </button>
                  </div>
                  {activeScreenToggleButton()}
                </div>
              )}

              {/* Intent / Prompt Composer + Spec Link Badge + Image Attach */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-semibold text-[#111827] m-0" htmlFor="brief-intent">
                    {brief.flow === 'ui-component'
                      ? t({ en: 'Component Brief & States', ja: 'コンポーネント仕様', vi: 'Mô tả Component & States' })
                      : brief.flow === 'redesign-page'
                        ? t({ en: 'What should change', ja: '変更内容', vi: 'Yêu cầu chỉnh sửa' })
                        : t({ en: 'Intent / Spec Link', ja: '要件・仕様リンク', vi: 'Yêu cầu / Link Spec' })}
                  </label>
                  <div className="flex items-center gap-1.5">
                    {hasSpecLink ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#16A34A] bg-[#ECFDF5] px-1.5 py-0.5 rounded">
                        <Link2 className="w-3 h-3" />
                        {t({ en: 'Link Spec', ja: '仕様リンク検出', vi: 'Link Spec' })}
                      </span>
                    ) : weakIntent ? (
                      <span className="text-[10px] font-semibold text-[#D97706] bg-[#FFFBEB] px-1.5 py-0.5 rounded">
                        {t({ en: 'Add detail', ja: '詳細を追加', vi: 'Hơi ngắn' })}
                      </span>
                    ) : null}
                  </div>
                </div>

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
                    placeholder={intentPlaceholder}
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
                      {t({ en: 'Attach Image', ja: '画像添付', vi: 'Đính kèm ảnh' })}
                    </button>
                    <span className="brief-intent-toolbar-hint">
                      {intentImages.length ? `${intentImages.length} image(s)` : 'Paste ⌘V'}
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
              </div>

              {/* NEW FLOW ONLY: Screens Input + Viewports */}
              {brief.flow === 'new-screen' && (
                <div className="border border-[#E6E8EC] rounded-lg p-2.5 space-y-2 bg-white" data-demo="brief-screens">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#334155]">
                      {t({ en: 'Screens & Devices', ja: '画面リストと端末', vi: 'Screens & Thiết bị' })}
                    </span>
                    <div className="brief-flow-tools" data-demo="brief-flow-tools">
                      <button
                        type="button"
                        data-demo="brief-interactive"
                        className={`brief-flow-icon-btn ${brief.interactive ? 'is-on' : ''}`}
                        aria-pressed={Boolean(brief.interactive)}
                        title="Interactive controls"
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

                  {(brief.screens || []).length > 0 && (
                    <div className="brief-screens-list">
                      {(brief.screens || []).map((title, index) => (
                        <span key={title} className="brief-screen-chip">
                          <em>{index + 1}</em>
                          <span>{title}</span>
                          <button
                            type="button"
                            className="brief-chip-btn"
                            title={`Remove ${title}`}
                            onClick={() => removeScreen(title)}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="brief-quick-row">
                    <input
                      className="brief-input"
                      value={screenDraft}
                      onChange={(e) => setScreenDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && screenDraft.trim()) {
                          e.preventDefault()
                          addScreen(screenDraft)
                          setScreenDraft('')
                        }
                      }}
                      placeholder={t({
                        en: 'Add screen name (or leave blank to auto-assess from Spec)…',
                        ja: '画面名を追加（仕様リンクがある場合は空欄でOK）…',
                        vi: 'Nhập tên màn hình (nếu có Link Spec có thể để trống)…'
                      })}
                      aria-label="Screen name"
                    />
                    <button
                      type="button"
                      className="brief-mini-btn"
                      title="Add screen"
                      onClick={() => {
                        if (!screenDraft.trim()) return
                        addScreen(screenDraft)
                        setScreenDraft('')
                      }}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* COMPONENT FLOW ONLY: Quick @scalably/ui Building Blocks + Stage Size Presets */}
              {brief.flow === 'ui-component' && (
                <div className="border border-[#E6E8EC] rounded-lg p-2.5 space-y-2.5 bg-white">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[#334155]">
                      {t({ en: '@scalably/ui Building Blocks', ja: '@scalably/ui 部品', vi: 'Thành phần @scalably/ui lắp ghép' })}
                    </span>
                    <button
                      type="button"
                      className="text-[10.5px] font-semibold text-[#36499B] border-0 bg-transparent p-0 cursor-pointer hover:underline"
                      onClick={() => setRailTab('kit')}
                    >
                      {t({ en: 'Search all ›', ja: 'すべて検索 ›', vi: 'Tìm tất cả ›' })}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5" data-demo="brief-ui">
                    {QUICK_COMPONENTS.map((name) => {
                      const on = selectedComponents.has(name)
                      return (
                        <button
                          key={name}
                          type="button"
                          onClick={() => toggleComponent(name)}
                          className={`px-2 py-1 rounded-md text-[11px] font-medium border transition inline-flex items-center gap-1 cursor-pointer ${
                            on
                              ? 'bg-[#EEF2FF] text-[#36499B] border-[#36499B]/40 font-semibold'
                              : 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] hover:border-[#CBD5E1]'
                          }`}
                        >
                          {on ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          {name}
                        </button>
                      )
                    })}
                  </div>
                  <div className="pt-1.5 border-t border-[#F1F5F9] flex items-center justify-between">
                    <span className="text-[10.5px] text-[#64748B]">
                      {t({ en: 'Stage Width Presets (Desktop canvas)', ja: 'Stage幅プレビュー', vi: 'Khung Stage Component' })}
                    </span>
                    <div className="brief-flow-tools" data-demo="brief-flow-tools">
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
                </div>
              )}

              {/* REDESIGN FLOW COMPACT DEVICES ROW */}
              {brief.flow === 'redesign-page' && (
                <div className="border border-[#E6E8EC] rounded-lg px-2.5 py-2 bg-white flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#334155]">
                    {t({ en: 'Interactive & Devices', ja: '操作・端末サイズ', vi: 'Tương tác & Thiết bị' })}
                  </span>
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
              )}

              {/* Compact Summary Strip linking to Context / Kit / Auto-Rules */}
              <div className="border border-[#E6E8EC] rounded-lg px-3 py-2 bg-[#FAFBFD] space-y-1.5">
                {brief.flow === 'new-screen' && (studioMode === 'reference' || studioMode === 'lab') && (
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-[#64748B]">Pattern UI Root</span>
                    <button
                      type="button"
                      className="font-medium text-[#111827] hover:text-[#36499B] border-0 bg-transparent p-0 cursor-pointer inline-flex items-center gap-1 truncate"
                      onClick={() => setRailTab('context')}
                    >
                      {baseItems[0] ? itemChipLabel(baseItems[0]) : activeLabFrameLabel || activePageTitle || 'Auto UI Root'}
                      <ChevronRight className="w-3 h-3 text-[#94A3B8]" />
                    </button>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-[#64748B]">
                    {t({ en: 'System Kit & Tokens', ja: 'デザイン基準', vi: 'Chuẩn hệ thống & Kit' })}
                  </span>
                  <button
                    type="button"
                    className="font-semibold text-[#36499B] border-0 bg-transparent p-0 cursor-pointer inline-flex items-center gap-1"
                    onClick={() => setRailTab('kit')}
                  >
                    <span>
                      {selectedColors.size || selectedComponents.size
                        ? `${selectedColors.size} colors · ${selectedComponents.size} UI`
                        : t({ en: 'Auto (@scalably/ui)', ja: '自動適用 (@scalably/ui)', vi: 'Tự động (@scalably/ui)' })}
                    </span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Rail Tab 2: Context (Base & Screens Management) */}
        {railTab === 'context' && (
          <div className="brief-tray-scroll space-y-3" data-demo="brief-base">
            <div className="flex items-center justify-between">
              <div className="text-[12px] font-semibold text-[#111827]">
                {t({ en: 'Base Screens & Flow Screens', ja: 'ベース・フロー画面', vi: 'Màn hình gốc & Danh sách Screens' })}
              </div>
            </div>

            {activeScreenToggleButton()}

            {baseItems.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-[#64748B]">Attached Screens</div>
                <div className="brief-chip-grid">
                  {baseItems.map((item) => (
                    <ItemChip
                      key={item.id}
                      item={item}
                      onRemove={() => removeItem(item.id)}
                      onTogglePin={() => togglePin(item.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-[#E6E8EC] pt-3 space-y-2">
              <div className="text-[11.5px] font-semibold text-[#334155]">
                {t({ en: 'Named Screens (New Flow)', ja: '作成する画面一覧', vi: 'Danh sách màn hình (New Flow)' })}
              </div>
              {(brief.screens || []).length > 0 && (
                <div className="brief-screens-list">
                  {(brief.screens || []).map((title, index) => (
                    <span key={title} className="brief-screen-chip">
                      <em>{index + 1}</em>
                      <span>{title}</span>
                      <button
                        type="button"
                        className="brief-chip-btn"
                        title={`Remove ${title}`}
                        onClick={() => removeScreen(title)}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <div className="brief-quick-row">
                <input
                  className="brief-input"
                  value={screenDraft}
                  onChange={(e) => setScreenDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && screenDraft.trim()) {
                      e.preventDefault()
                      addScreen(screenDraft)
                      setScreenDraft('')
                    }
                  }}
                  placeholder="Screen name + Enter…"
                />
                <button
                  type="button"
                  className="brief-mini-btn"
                  onClick={() => {
                    if (!screenDraft.trim()) return
                    addScreen(screenDraft)
                    setScreenDraft('')
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Rail Tab 3: Brand Kit (Colors + Full @scalably/ui Component Search) */}
        {railTab === 'kit' && (
          <div className="brief-tray-scroll space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-[12px] font-semibold text-[#111827]">
                {t({ en: 'Scalably Colors & @scalably/ui', ja: 'カラー・コンポーネント', vi: 'Bảng màu & @scalably/ui' })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-[#475569]">Brand Palette</div>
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
                />
                <button
                  type="button"
                  className="brief-mini-btn"
                  onClick={addCustomHexColor}
                  title="Add hex color"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="border-t border-[#E6E8EC] pt-3 space-y-2">
              <div className="text-[11px] font-semibold text-[#475569]">@scalably/ui Components</div>
              <div className="brief-comp-search">
                <Search className="w-3.5 h-3.5 opacity-50" />
                <input
                  className="brief-input"
                  value={compQuery}
                  onChange={(e) => setCompQuery(e.target.value)}
                  placeholder="Search Button, Table, Modal…"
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
              </div>
            </div>
          </div>
        )}

        {/* Rail Tab 4: Collected Items */}
        {railTab === 'collected' && (
          <div className="brief-tray-scroll space-y-2.5" data-demo="brief-collected">
            <div className="flex items-center justify-between">
              <div className="text-[12px] font-semibold text-[#111827]">
                {t({ en: 'Collected Context', ja: '収集済み', vi: 'Danh sách đã gắn' })} ({itemCount})
              </div>
              {itemCount > 0 && (
                <button
                  type="button"
                  className="brief-text-btn text-[#DC2626]"
                  onClick={clearItems}
                >
                  Clear items
                </button>
              )}
            </div>

            {ordered.length === 0 ? (
              <div className="border border-dashed border-[#CBD5E1] rounded-lg p-5 text-center text-[12px] text-[#64748B] bg-[#F8FAFF]">
                {t({
                  en: 'No colors, screens, or components collected yet.',
                  ja: 'まだアイテムが追加されていません。',
                  vi: 'Chưa gắn thêm màn hình, màu sắc hay component nào.'
                })}
              </div>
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
        )}

        {/* Rail Tab 5: Prompt Chat History & Design Revert */}
        {railTab === 'history' && (
          <div className="brief-tray-scroll space-y-2.5" data-demo="brief-history">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[12px] font-semibold text-[#111827]">
                  {t({ en: 'Prompt Checkpoints & Revert', ja: 'プロンプト履歴と復元', vi: 'Lịch sử Prompt & Revert' })}
                </div>
                <div className="text-[10.5px] text-[#64748B]">
                  {t({
                    en: 'Restore Design Lab files & Brief state per prompt turn',
                    ja: 'プロンプト単位でUIとBriefを安全に復元',
                    vi: 'Khôi phục code Design Lab & Brief theo từng lượt prompt'
                  })}
                </div>
              </div>
              <button
                type="button"
                disabled={savingCheckpoint}
                onClick={async () => {
                  setSavingCheckpoint(true)
                  setRevertNotice(null)
                  const res = await createDesignCheckpoint({
                    intent: brief.intent.trim()
                      ? `Checkpoint: ${brief.intent.trim().slice(0, 60)}`
                      : undefined,
                    labFrameId: activeLabFrameId,
                    activeWorkspaceId: loadActiveWorkspaceId(),
                    briefSnapshot: {
                      flow: brief.flow,
                      intent: brief.intent,
                      screens: brief.screens || [],
                      interactive: Boolean(brief.interactive),
                      viewports: normalizeBriefViewports(brief.viewports),
                      thinkingMode: normalizeBriefThinkingMode(brief.thinkingMode)
                    }
                  })
                  setSavingCheckpoint(false)
                  if (res.ok) {
                    setRevertNotice({
                      ok: true,
                      text: t({
                        en: 'Saved snapshot checkpoint of current Design Lab.',
                        ja: '現在のDesign Labを保存しました。',
                        vi: 'Đã chụp mốc Design Lab hiện tại.'
                      })
                    })
                  } else {
                    setRevertNotice({ ok: false, text: res.error || 'Snapshot failed' })
                  }
                }}
                className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[#DCE4F9] bg-[#EEF2FF] text-[#36499B] text-[10.5px] font-semibold hover:bg-[#E0E7FF] cursor-pointer disabled:opacity-50"
              >
                <BookmarkPlus className="w-3 h-3" />
                <span>{savingCheckpoint ? 'Saving…' : t({ en: 'Checkpoint', ja: '保存', vi: 'Chụp mốc' })}</span>
              </button>
            </div>

            {lastRevertBackup && (
              <div className="px-2.5 py-2 rounded-lg border border-[#FCD34D] bg-[#FFFBEB] flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-[#92400E] truncate">
                    {t({ en: 'Auto-backup ready', ja: '復元前のバックアップあり', vi: 'Có bản dự phòng trước Revert' })}
                  </div>
                  <div className="text-[10px] text-[#B45309] truncate">
                    {lastRevertBackup.targetLabel || lastRevertBackup.targetPromptId}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={revertingId !== null}
                  onClick={async () => {
                    setRevertingId('undo-revert')
                    setRevertNotice(null)
                    const res = await undoDesignRevert()
                    setRevertingId(null)
                    if (res.ok) {
                      window.dispatchEvent(new Event('scalably-lab-frames-changed'))
                      setRevertNotice({
                        ok: true,
                        text: `Đã hoàn tác Revert (${res.restoredCount ?? 0} files khôi phục).`
                      })
                    } else {
                      setRevertNotice({ ok: false, text: res.error || 'Undo revert thất bại' })
                    }
                  }}
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#92400E] text-white text-[10.5px] font-semibold hover:bg-[#78350F] cursor-pointer border-0"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{revertingId === 'undo-revert' ? 'Restoring…' : 'Undo Revert'}</span>
                </button>
              </div>
            )}

            {revertNotice && (
              <div
                className={`px-2.5 py-1.5 rounded-lg border text-[11px] flex items-center justify-between gap-2 ${
                  revertNotice.ok
                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                    : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                }`}
              >
                <span className="min-w-0 break-words">{revertNotice.text}</span>
                <button
                  type="button"
                  className="shrink-0 border-0 bg-transparent text-current opacity-60 hover:opacity-100 cursor-pointer p-0"
                  onClick={() => setRevertNotice(null)}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            {historyEntries.length === 0 ? (
              <div className="border border-dashed border-[#CBD5E1] rounded-lg p-5 text-center text-[12px] text-[#64748B] bg-[#F8FAFF]">
                {t({
                  en: 'No prompts recorded yet. Click Run AI or Checkpoint to start saving Design snapshots.',
                  ja: '履歴はまだありません。Run AIまたは保存でスナップショットを作成します。',
                  vi: 'Chưa có lịch sử prompt. Bấm Run AI hoặc Chụp mốc để bắt đầu lưu snapshot.'
                })}
              </div>
            ) : (
              <div className="space-y-2">
                {historyEntries.map((entry) => {
                  const hasPost = Boolean(entry.postTreeHash)
                  const hasPre = Boolean(entry.preTreeHash)
                  const hasAnySnap = hasPost || hasPre
                  const touched = entry.touchedFiles || []
                  const isExpanded = expandedHistoryId === entry.id
                  const isBusy = revertingId === entry.id
                  const timeStr = (() => {
                    try {
                      return new Date(entry.at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })
                    } catch {
                      return ''
                    }
                  })()
                  const statusBadge =
                    entry.status === 'done'
                      ? { label: 'Done', cls: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]' }
                      : entry.status === 'active'
                        ? { label: 'Running', cls: 'bg-[#EEF2FF] text-[#36499B] border-[#C7D2FE]' }
                        : { label: entry.status || 'Queued', cls: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]' }

                  const handleRevert = async (mode: 'full' | 'scoped') => {
                    setRevertingId(entry.id)
                    setRevertNotice(null)
                    const res = await revertDesignCheckpoint({
                      id: entry.id,
                      mode,
                      target: mode === 'scoped' ? 'pre' : hasPost ? 'post' : 'pre'
                    })
                    setRevertingId(null)
                    if (!res.ok) {
                      setRevertNotice({ ok: false, text: res.error || 'Revert failed' })
                      return
                    }
                    if (entry.activeWorkspaceId) {
                      setActiveWorkspaceId(entry.activeWorkspaceId)
                    }
                    window.dispatchEvent(new Event('scalably-lab-frames-changed'))
                    const targetFrame = res.labFrameId || entry.labFrameId
                    if (targetFrame && onSelectLabFrame) {
                      window.setTimeout(() => onSelectLabFrame(targetFrame), 220)
                    }
                    if (entry.briefSnapshot) {
                      restoreBriefSnapshot(entry.briefSnapshot)
                    }
                    setRevertNotice({
                      ok: true,
                      text:
                        mode === 'scoped'
                          ? `Đã hoàn tác riêng lượt này (${res.restoredCount ?? 0} sửa, ${res.removedCount ?? 0} xoá).`
                          : `Đã revert Design Lab về mốc này (${res.restoredCount ?? 0} files, ${res.removedCount ?? 0} files mới đã dọn).`
                    })
                  }

                  return (
                    <div
                      key={entry.id}
                      className="border border-[#E6E8EC] rounded-xl p-2.5 bg-white space-y-2 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${statusBadge.cls}`}>
                            {statusBadge.label}
                          </span>
                          {entry.source === 'manual-checkpoint' ? (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#F5F3FF] text-[#6D28D9]">
                              Checkpoint
                            </span>
                          ) : entry.thinkingMode === 'fast' ? (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#F1F5F9] text-[#475569]">
                              <Zap className="w-2.5 h-2.5" /> Fast
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#EEF2FF] text-[#36499B]">
                              <Brain className="w-2.5 h-2.5" /> Thinking
                            </span>
                          )}
                          {timeStr && <span className="text-[10px] text-[#94A3B8]">{timeStr}</span>}
                        </div>

                        {entry.labFrameId && onSelectLabFrame && (
                          <button
                            type="button"
                            onClick={() => {
                              if (entry.activeWorkspaceId) setActiveWorkspaceId(entry.activeWorkspaceId)
                              onSelectLabFrame(entry.labFrameId!)
                            }}
                            className="text-[10px] font-semibold text-[#36499B] bg-[#F8FAFF] border border-[#DCE4F9] rounded px-1.5 py-0.5 cursor-pointer hover:bg-[#EEF2FF] truncate max-w-[140px]"
                            title={`Mở màn ${entry.labFrameId}`}
                          >
                            {entry.labFrameId}
                          </button>
                        )}
                      </div>

                      <div className="text-[11.5px] text-[#1E293B] leading-snug break-words">
                        {isExpanded
                          ? entry.intent || entry.prompt
                          : entry.intent || entry.promptPreview}
                      </div>

                      {(entry.prompt?.length || 0) > (entry.intent?.length || 0) && (
                        <button
                          type="button"
                          onClick={() => setExpandedHistoryId(isExpanded ? null : entry.id)}
                          className="text-[10px] font-medium text-[#64748B] hover:text-[#36499B] border-0 bg-transparent p-0 cursor-pointer"
                        >
                          {isExpanded ? 'Thu gọn prompt' : 'Xem toàn bộ prompt'}
                        </button>
                      )}

                      {touched.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {touched.slice(0, 4).map((f) => {
                            const shortName = f.path.split('/').pop() || f.path
                            const tagCls =
                              f.status === 'A'
                                ? 'bg-[#ECFDF5] text-[#047857]'
                                : f.status === 'D'
                                  ? 'bg-[#FEF2F2] text-[#B91C1C]'
                                  : 'bg-[#F8FAFC] text-[#475569]'
                            const prefix = f.status === 'A' ? '+' : f.status === 'D' ? '-' : '~'
                            return (
                              <span
                                key={f.path}
                                title={f.path}
                                className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded border border-[#E2E8F0] ${tagCls}`}
                              >
                                <FileCode2 className="w-2.5 h-2.5 shrink-0" />
                                <span className="truncate max-w-[140px]">
                                  {prefix} {shortName}
                                </span>
                              </span>
                            )
                          })}
                          {touched.length > 4 && (
                            <span className="text-[10px] text-[#64748B] px-1 py-0.5">
                              +{touched.length - 4} files
                            </span>
                          )}
                        </div>
                      )}

                      <div className="pt-1.5 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (entry.briefSnapshot) {
                              restoreBriefSnapshot(entry.briefSnapshot)
                            } else if (entry.intent) {
                              setIntent(entry.intent)
                            }
                            setRailTab('compose')
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#334155] text-[10.5px] font-medium cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Nạp Brief</span>
                        </button>

                        <div className="flex items-center gap-1.5">
                          {hasPre && hasPost && touched.length > 0 && entry.source !== 'manual-checkpoint' && (
                            <button
                              type="button"
                              disabled={isBusy || isAiGenerating}
                              onClick={() => void handleRevert('scoped')}
                              title="Chỉ hoàn tác các file lượt này đã sửa về trạng thái trước khi AI chạy (giữ nguyên các màn khác)"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[#FED7AA] bg-[#FFF7ED] hover:bg-[#FFEDD5] text-[#C2410C] text-[10.5px] font-semibold cursor-pointer disabled:opacity-50"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Hoàn tác lượt này</span>
                            </button>
                          )}

                          {hasAnySnap ? (
                            <button
                              type="button"
                              disabled={isBusy || isAiGenerating}
                              onClick={() => void handleRevert('full')}
                              title={
                                hasPost
                                  ? 'Khôi phục toàn bộ Design Lab về đúng trạng thái sau khi prompt này xong'
                                  : 'Khôi phục toàn bộ Design Lab về thời điểm bắt đầu prompt này'
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border-0 bg-[#36499B] hover:bg-[#273880] text-white text-[10.5px] font-semibold cursor-pointer disabled:opacity-50"
                            >
                              <History className="w-3 h-3" />
                              <span>
                                {isBusy
                                  ? 'Reverting…'
                                  : hasPost
                                    ? 'Revert về mốc này'
                                    : 'Revert trước lượt này'}
                              </span>
                            </button>
                          ) : (
                            <span className="text-[10px] text-[#94A3B8]">
                              Prompt cũ (chưa có snapshot)
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* Option 04 Floating Dark HUD Command Footer */}
        <footer className="brief-hud-footer" data-demo="brief-footer">
          <div className="brief-hud-capsule">
            <div className="brief-hud-seg" role="group" aria-label="AI Mode" data-demo="brief-thinking-mode">
              <button
                type="button"
                className={`brief-hud-seg-btn ${activeThinkingMode === 'fast' ? 'is-active' : ''}`}
                onClick={() => setThinkingMode('fast')}
                title={t({
                  en: 'Fast: Rapid small UI fixes without heavy planning',
                  ja: 'Fast：素早く小さな修正を実行',
                  vi: 'Fast: Sửa nhanh UI nhỏ/gấp'
                })}
              >
                <Zap className="w-3 h-3" />
                <span>Fast</span>
              </button>
              <button
                type="button"
                className={`brief-hud-seg-btn ${activeThinkingMode === 'thinking' ? 'is-active' : ''}`}
                onClick={() => setThinkingMode('thinking')}
                title={t({
                  en: 'Thinking: Deep architectural pass reading UI Root, Reuse Rules & Visual QA',
                  ja: 'Thinking：UIルート・規約・Visual QAを徹底検証',
                  vi: 'Thinking: Đọc kỹ UI Root, quy tắc, link spec & Visual QA'
                })}
              >
                <Brain className="w-3 h-3" />
                <span>Thinking</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                className="brief-hud-copy"
                onClick={handleCopy}
                title={t({
                  en: 'Copy AI Prompt',
                  ja: 'プロンプトをコピー',
                  vi: 'Sao chép AI Prompt'
                })}
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#22BC4D]" /> : <Copy className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                data-demo="brief-run-ai"
                className="brief-hud-run"
                onClick={handleRunAI}
                disabled={runningAI}
                title={
                  isAiGenerating
                    ? 'AI is busy — click to launch a PARALLEL AI session'
                    : 'Run AI with current Design Brief'
                }
              >
                {aiStarted ? (
                  <Check className="w-3.5 h-3.5" />
                ) : runningAI ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>
                  {aiStarted
                    ? isAiGenerating
                      ? t({ en: 'Parallel!', ja: '並列開始', vi: 'Song song!' })
                      : t({ en: 'Started!', ja: '開始！', vi: 'Đã chạy!' })
                    : runningAI
                      ? t({ en: 'Starting…', ja: '起動中…', vi: 'Đang bật…' })
                      : isAiGenerating
                        ? t({ en: 'Run Parallel', ja: '並列実行', vi: 'Chạy song song' })
                        : t({ en: 'Run AI', ja: 'AI 実行', vi: 'Run AI' })}
                </span>
              </button>
            </div>
          </div>
        </footer>
      </div>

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
