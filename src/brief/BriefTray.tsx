import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  ClipboardCopy,
  ImagePlus,
  Link2,
  Pin,
  Plus,
  Search,
  StickyNote,
  Trash2,
  X,
  Package
} from 'lucide-react'
import { useBrief } from './BriefContext'
import { BRIEF_COMPONENT_CATALOG, SCALABLY_PALETTE } from './catalog'
import { isWeakBriefIntent } from './serialize'
import {
  loadBriefSectionPrefs,
  saveBriefSectionPrefs,
  type BriefSectionId,
  type BriefSectionOpenMap
} from './sectionPrefs'
import { BRIEF_FLOW_META, type BriefFlowId, type BriefItem } from './types'
import { appendPromptHistory, newPromptHistoryId } from './promptHistory'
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
    case 'link':
      return item.url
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
  'link',
  'note',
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
      detail: 'Ảnh lớn (blob session). Nên dùng URL công khai nếu AI cần xem lâu dài.'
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
  const {
    brief,
    open,
    setOpen,
    setIntent,
    setFlow,
    setInteractive,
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

  const [copied, setCopied] = useState(false)
  const [copiedWeak, setCopiedWeak] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  const weakIntent = isWeakBriefIntent(brief.intent)
  const [noteText, setNoteText] = useState('')
  const [linkUrl, setLinkUrl] = useState('')
  const [compQuery, setCompQuery] = useState('')
  const [pasteFlash, setPasteFlash] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [sectionOpen, setSectionOpen] = useState<BriefSectionOpenMap>(() => loadBriefSectionPrefs())
  const fileRef = useRef<HTMLInputElement>(null)
  const pasteRef = useRef<HTMLDivElement>(null)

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
    return KIND_ORDER.filter((k) => map.has(k)).map((kind) => ({
      kind,
      label: KIND_LABEL[kind],
      items: map.get(kind)!
    }))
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

  const imageCount = useMemo(
    () => brief.items.filter((i) => i.kind === 'image').length,
    [brief.items]
  )
  const noteLinkCount = useMemo(
    () => brief.items.filter((i) => i.kind === 'note' || i.kind === 'link').length,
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
      setCopiedWeak(weakIntent)
      window.setTimeout(() => {
        setCopied(false)
        setCopiedWeak(false)
      }, weakIntent ? 2800 : 2200)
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

  const addNote = () => {
    const t = noteText.trim()
    if (!t) return
    addItem({ kind: 'note', title: t })
    setNoteText('')
  }

  const addLink = () => {
    const u = linkUrl.trim()
    if (!u) return
    addItem({ kind: 'link', title: 'Reference link', url: u })
    setLinkUrl('')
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

  if (!open) {
    return (
      <button
        type="button"
        className="brief-fab"
        onClick={() => setOpen(true)}
        title="Open Design Brief"
      >
        <Package className="w-4 h-4" />
        <span>Brief</span>
        {itemCount > 0 ? <span className="brief-fab-count">{itemCount}</span> : null}
      </button>
    )
  }

  return (
    <aside className="brief-tray" aria-label="Design Brief">
      <header className="brief-tray-header">
        <div>
          <p className="brief-eyebrow">Design Brief</p>
          <h2>Intent pack for AI</h2>
        </div>
        <button type="button" className="brief-icon-btn" onClick={() => setOpen(false)} title="Close">
          <X className="w-4 h-4" />
        </button>
      </header>

      <div className="brief-tray-scroll">
        <BriefSection
          id="intent"
          title="Intent"
          badge={weakIntent ? 'thin' : brief.intent.trim() ? 'ok' : undefined}
          open={sectionOpen.intent}
          onToggle={toggleSection}
        >
          <label className="brief-label brief-label-inline" htmlFor="brief-intent">
            Outcome cụ thể (1–3 câu)
          </label>
          <textarea
            id="brief-intent"
            className={`brief-intent${weakIntent ? ' is-weak' : ''}`}
            rows={3}
            placeholder="VD: Làm lại Projects tab — table list + Create Project wizard 3 bước; giữ passes/gifts/products; dùng primary Brand."
            value={brief.intent}
            onChange={(e) => setIntent(e.target.value)}
          />
          {weakIntent ? (
            <p className="brief-hint brief-hint-warn">
              Intent còn mỏng — AI sẽ đoán layout. Thêm giữ/bỏ gì từ màn gốc + kết quả mong muốn.
            </p>
          ) : null}
        </BriefSection>

        <BriefSection
          id="flow"
          title="Flow"
          badge={BRIEF_FLOW_META[brief.flow].label}
          open={sectionOpen.flow}
          onToggle={toggleSection}
        >
          <div className="brief-flow-grid">
            {(Object.keys(BRIEF_FLOW_META) as BriefFlowId[]).map((id) => {
              const meta = BRIEF_FLOW_META[id]
              return (
                <button
                  key={id}
                  type="button"
                  className={`brief-flow ${brief.flow === id ? 'is-active' : ''}`}
                  onClick={() => setFlow(id)}
                  title={meta.hint}
                >
                  {meta.label}
                </button>
              )
            })}
          </div>
          <p className="brief-hint">{BRIEF_FLOW_META[brief.flow].hint}</p>
        </BriefSection>

        {(studioMode === 'reference' || studioMode === 'lab') && (
          <BriefSection
            id="base"
            title="Base screen"
            badge={baseCount || undefined}
            open={sectionOpen.base}
            onToggle={toggleSection}
          >
            <p className="brief-hint brief-hint-tight">
              Attach the screen you are viewing so AI redesigns from it.
            </p>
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
          </BriefSection>
        )}

        <BriefSection
          id="colors"
          title="Scalably colors"
          badge={selectedColors.size || undefined}
          open={sectionOpen.colors}
          onToggle={toggleSection}
        >
          <p className="brief-hint brief-hint-tight">Tap a swatch to add — tap again to remove.</p>
          <div className="brief-palette">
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
        </BriefSection>

        <BriefSection
          id="components"
          title="Components"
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
              placeholder="Search Button, Table, Modal…"
            />
          </div>
          <div className="brief-comp-grid">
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
              <p className="brief-hint">No matching components.</p>
            ) : null}
          </div>
        </BriefSection>

        <BriefSection
          id="images"
          title="Reference images"
          badge={imageCount || undefined}
          open={sectionOpen.images}
          onToggle={toggleSection}
        >
          <div
            ref={pasteRef}
            className={`brief-paste ${dragOver ? 'is-drag' : ''} ${pasteFlash ? 'is-flash' : ''}`}
            tabIndex={0}
            onClick={() => pasteRef.current?.focus()}
            onDragEnter={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragOver={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragOver(false)
              void ingestClipboardOrFiles(e.dataTransfer.files)
            }}
            onPaste={(e) => {
              e.preventDefault()
              void ingestClipboardOrFiles(e.clipboardData.files, e.clipboardData.items)
            }}
          >
            <ImagePlus className="w-5 h-5 opacity-50" />
            <p className="brief-paste-title">Paste image here</p>
            <p className="brief-paste-hint">Ctrl / ⌘ + V · drag & drop · or browse</p>
            <button
              type="button"
              className="brief-mini-btn brief-mini-wide"
              onClick={(e) => {
                e.stopPropagation()
                fileRef.current?.click()
              }}
            >
              Choose file
            </button>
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
        </BriefSection>

        <BriefSection
          id="notes"
          title="Notes & links"
          badge={noteLinkCount || undefined}
          open={sectionOpen.notes}
          onToggle={toggleSection}
        >
          <div className="brief-quick">
            <div className="brief-quick-row">
              <StickyNote className="w-3.5 h-3.5 opacity-60" />
              <input
                className="brief-input"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addNote()}
                placeholder="Constraint / note…"
              />
              <button type="button" className="brief-mini-btn" onClick={addNote}>
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="brief-quick-row">
              <Link2 className="w-3.5 h-3.5 opacity-60" />
              <input
                className="brief-input"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addLink()}
                placeholder="https://…"
              />
              <button type="button" className="brief-mini-btn" onClick={addLink}>
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </BriefSection>

        <BriefSection
          id="options"
          title="Options"
          badge={brief.interactive ? 'interactive' : undefined}
          open={sectionOpen.options}
          onToggle={toggleSection}
        >
          <label className="brief-check">
            <input
              type="checkbox"
              checked={Boolean(brief.interactive)}
              onChange={(e) => setInteractive(e.target.checked)}
            />
            <span>
              <strong>Interactive UI</strong>
              <span className="brief-check-sub">
                {brief.interactive
                  ? 'AI sẽ wire state thật (modal, form, pagination…).'
                  : 'Mock visual là đủ — control có thể không bấm được.'}
              </span>
            </span>
          </label>
        </BriefSection>

        <BriefSection
          id="collected"
          title="Collected"
          badge={itemCount || undefined}
          open={sectionOpen.collected}
          onToggle={toggleSection}
        >
          <div className="brief-items-head">
            <span className="brief-hint" style={{ margin: 0 }}>
              Items in this Brief
            </span>
            {itemCount > 0 ? (
              <button type="button" className="brief-text-btn" onClick={clearItems}>
                Clear
              </button>
            ) : null}
          </div>
          {ordered.length === 0 ? (
            <p className="brief-empty">
              Empty. Add a base screen, Scalably colors, components, or paste images — then Copy AI
              prompt.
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
        </BriefSection>
      </div>

      <footer className="brief-tray-footer">
        <div className="brief-footer-actions">
          <button
            type="button"
            className="brief-primary"
            onClick={handleCopy}
            title="Chỉ copy prompt + ghi history (queued). Skeleton chỉ chạy khi AI bắt đầu làm."
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <ClipboardCopy className="w-3.5 h-3.5" />}
            {copied
              ? copiedWeak
                ? 'Copied · paste vào Cursor'
                : 'Copied'
              : 'Copy AI prompt'}
          </button>
          <button
            type="button"
            className="brief-secondary"
            onClick={requestClearAll}
            disabled={!brief.intent.trim() && itemCount === 0 && !brief.interactive}
            title="Xóa toàn bộ Intent + items trong Brief"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear all
          </button>
        </div>
        <p className="brief-saved">
          {savedAt
            ? `Saved on this browser · ${new Date(savedAt).toLocaleString()}`
            : 'Saves automatically on this browser'}
        </p>
      </footer>

      {confirmClear ? (
        <div className="brief-confirm" role="dialog" aria-modal="true" aria-labelledby="brief-clear-title">
          <div className="brief-confirm-card">
            <p id="brief-clear-title" className="brief-confirm-title">
              Clear all Brief?
            </p>
            <p className="brief-confirm-body">
              Xóa Intent, toàn bộ items đã chọn, và tắt Interactive. Không hoàn tác được.
            </p>
            <div className="brief-confirm-actions">
              <button type="button" className="brief-secondary" onClick={() => setConfirmClear(false)}>
                Cancel
              </button>
              <button type="button" className="brief-danger" onClick={confirmClearAll}>
                Clear all
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </aside>
  )
}
