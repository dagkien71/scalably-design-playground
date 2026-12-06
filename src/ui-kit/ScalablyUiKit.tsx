import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, Crosshair, Loader2, Upload } from 'lucide-react'
import { FigmaComponentsTab } from './FigmaComponentsTab'
import { AddComponentToBrief } from '../brief/AddToBrief'
import { pushFigmaScreenToPlugin } from '../design-lab/exportToFigma'
import { showPlaygroundToast } from '../utils/toast'
import '../brief/brief.css'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDescription,
  AlertTitle,
  AuthPrompt,
  AutoScrollText,
  Avatar,
  AvatarFallback,
  AvatarGroup,
  BackToTop,
  Badge,
  BellIcon,
  BlockEditor,
  BottomNavigation,
  BottomNavigationItem,
  Box,
  Breadcrumb,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Carousel,
  CelebrationModal,
  CheckBox,
  CheckBoxGroup,
  CheckIcon,
  CircularProgress,
  CodeInput,
  Collapsible,
  ConfirmDialog,
  Countdown,
  DateInput,
  DatePicker,
  DialogHost,
  Divider,
  Drawer,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EmptyState,
  EmptyStateDescription,
  EmptyStateTitle,
  FileUpload,
  HomeIcon,
  IconButton,
  IconBadge,
  ImageCropPlayground,
  Input,
  List,
  ListItem,
  ListItemText,
  LoadingSpinner,
  Logo,
  Modal,
  MonthInput,
  MonthPicker,
  MultipleSelectionButton,
  Pagination,
  PasswordInput,
  Popover,
  ProgressBar,
  QuantityInput,
  Radio,
  RadioGroup,
  RangeSlider,
  Rating,
  RichTextEditor,
  RichTextViewer,
  ScalablyUIProvider,
  SearchIcon,
  SearchInput,
  Select,
  SettingsIcon,
  Skeleton,
  SkeletonText,
  Stack,
  StatusBadge,
  Step,
  StepDescription,
  StepIndicator,
  StepLabel,
  StepTitle,
  Stepper,
  Switch,
  TabItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tag,
  TagInput,
  TextField,
  Textarea,
  ThemeStudio,
  TimePicker,
  Toaster,
  Tooltip,
  UserIcon,
  VerifiedBadge,
  ViewToggle,
  YearInput,
  YearPicker,
  toast,
  PlusIcon,
  EditIcon,
  DeleteIcon,
  CopyIcon,
  FilterIcon,
  ShareIcon,
  DownloadIcon,
  LikeIcon,
  StarIcon,
  Grid,
  GridIcon,
  ListIcon
} from '@scalably/ui'

export const UI_KIT_SECTIONS = [
  { id: 'theme', label: 'Theme' },
  { id: 'buttons', label: 'Buttons' },
  { id: 'inputs', label: 'Inputs' },
  { id: 'pickers', label: 'Pickers' },
  { id: 'feedback', label: 'Feedback' },
  { id: 'data', label: 'Data' },
  { id: 'layout', label: 'Layout' },
  { id: 'nav', label: 'Nav' },
  { id: 'overlay', label: 'Overlay' },
  { id: 'media', label: 'Media' },
  { id: 'editors', label: 'Editors' },
  { id: 'brand', label: 'Brand' },
  { id: 'icons', label: 'Icons' }
] as const

const FIGMA_ZONE_KEY = 'scalably-figma-ui-zone'
const DEFAULT_FIGMA_ZONE = '@scalably/ui'
const FIGMA_ZONE_PRESETS = ['@scalably/ui', 'Lab Components', 'Design System']

const SectionTitleCtx = createContext<string>('')
const FigmaZoneCtx = createContext<string>(DEFAULT_FIGMA_ZONE)

async function pushShowcaseNodeToFigma(
  el: HTMLElement,
  rawName: string,
  zoneName = DEFAULT_FIGMA_ZONE
): Promise<boolean> {
  const cleanName = rawName.trim() || '@scalably/ui Component'
  const cleanZone = zoneName.trim() || DEFAULT_FIGMA_ZONE
  const figmaName = cleanName.startsWith('@scalably/ui') ? cleanName : `@scalably/ui / ${cleanName}`
  const res = await pushFigmaScreenToPlugin(el, {
    name: figmaName,
    zoneName: cleanZone,
    syncMode: 'create',
    skipClipboard: false,
    waitForAckMs: 4500
  })
  const actualZone = res.ack?.zoneName || cleanZone
  if (res.ack?.ok) {
    showPlaygroundToast(
      `Đã đẩy "${cleanName}" vào Zone "${actualZone}" (${res.ack.fileName || 'Figma'}${res.ack.pageName ? ` · ${res.ack.pageName}` : ''}) + copy JSON.`,
      'success'
    )
    return true
  }
  if (res.pluginOnline || res.autoLaunched) {
    showPlaygroundToast(
      `Đã gửi "${cleanName}" → Zone "${actualZone}" + copy JSON vào clipboard.`,
      'success'
    )
    return true
  }
  showPlaygroundToast(
    `Đã copy Figma JSON "${cleanName}" (Zone "${actualZone}")! Mở plugin Scalably Lab → Ctrl/Cmd+V.`,
    'info'
  )
  return true
}

function PushToFigmaPill({
  getElement,
  name,
  label = 'Figma',
  className = ''
}: {
  getElement: () => HTMLElement | null
  name: string
  label?: string
  className?: string
}) {
  const figmaZone = useContext(FigmaZoneCtx)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  const handlePush = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (busy) return
    const el = getElement()
    if (!el) return
    setBusy(true)
    try {
      await pushShowcaseNodeToFigma(el, name, figmaZone)
      setDone(true)
      window.setTimeout(() => setDone(false), 1800)
    } catch (err) {
      console.error('[ScalablyUiKit] Push to Figma failed:', err)
      showPlaygroundToast('Không thể đẩy component sang Figma. Vui lòng thử lại.', 'warning')
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      data-export-ignore="1"
      disabled={busy}
      onClick={handlePush}
      title={`Đẩy "${name}" sang Figma Component (+ copy JSON)`}
      className={`h-6 px-2.5 rounded-full border text-[10.5px] font-medium inline-flex items-center gap-1 transition cursor-pointer select-none shadow-2xs ${
        done
          ? 'bg-[#22BC4D]/12 border-[#22BC4D]/35 text-[#15803D]'
          : busy
            ? 'bg-[#36499B] border-[#36499B] text-white'
            : 'bg-[#F8FAFF] hover:bg-[#E1EAF8] border-[#E2E8F0] hover:border-[#36499B]/40 text-[#36499B]'
      } ${className}`}
    >
      {busy ? (
        <Loader2 className="w-3 h-3 animate-spin shrink-0" />
      ) : done ? (
        <Check className="w-3 h-3 shrink-0" strokeWidth={2.2} />
      ) : (
        <Upload className="w-3 h-3 shrink-0" strokeWidth={1.9} />
      )}
      <span>{done ? 'Sent' : busy ? 'Pushing…' : label}</span>
    </button>
  )
}

function Section({
  id,
  title,
  hint,
  components,
  children
}: {
  id: string
  title: string
  hint?: string
  /** @scalably/ui component names to one-click into Design Brief */
  components?: string[]
  children: React.ReactNode
}) {
  const bodyRef = useRef<HTMLDivElement>(null)
  return (
    <SectionTitleCtx.Provider value={title}>
      <section id={id} className="scroll-mt-24 mb-12 text-[#232323]">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-[#232323]">{title}</h2>
              {components?.map((name) => (
                <AddComponentToBrief key={name} componentName={name} />
              ))}
            </div>
            {hint ? <p className="text-sm text-[#777E90] mt-1">{hint}</p> : null}
          </div>
          <PushToFigmaPill
            getElement={() => bodyRef.current}
            name={title}
            label="Push Section"
            className="shrink-0 mt-0.5"
          />
        </div>
        <div ref={bodyRef}>{children}</div>
      </section>
    </SectionTitleCtx.Provider>
  )
}

function Panel({
  children,
  className = '',
  figmaName
}: {
  children: React.ReactNode
  className?: string
  figmaName?: string
}) {
  const sectionTitle = useContext(SectionTitleCtx)
  const contentRef = useRef<HTMLDivElement>(null)
  const [resolvedName, setResolvedName] = useState(() => figmaName || sectionTitle || 'Component')

  useEffect(() => {
    if (figmaName) {
      setResolvedName(figmaName)
      return
    }
    const root = contentRef.current
    if (!root) return
    const labelEl = root.querySelector('[data-sui-panel-label="1"]')
    const text = labelEl?.textContent?.trim()
    if (text) setResolvedName(text)
    else if (sectionTitle) setResolvedName(sectionTitle)
  }, [figmaName, sectionTitle])

  return (
    <div className="relative group/panel rounded-xl border border-[#E6E8EC] bg-white text-[#232323] overflow-hidden">
      <div
        data-export-ignore="1"
        className="flex items-center justify-between gap-2 px-4 py-2 border-b border-[#F1F5F9] bg-[#FAFCFF]"
      >
        <span className="text-[11px] font-medium text-[#646D82] truncate">
          {resolvedName}
        </span>
        <PushToFigmaPill getElement={() => contentRef.current} name={resolvedName} />
      </div>
      <div
        ref={contentRef}
        data-sui-panel-body="1"
        className={`p-5 ${className}`}
      >
        {children}
      </div>
    </div>
  )
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p
      data-sui-panel-label="1"
      className="text-[11px] font-semibold uppercase tracking-wide text-[#777E90] mb-2"
    >
      {children}
    </p>
  )
}

/**
 * TipTap RichTextEditor / BlockEditor throw during mount under React StrictMode
 * ("editor view is not available" in RichTextPlusMenu) and unmount the entire
 * #ui tree. Keep them opt-in so the rest of the @scalably/ui catalog stays up.
 */
function TipTapDemoSlot({
  label,
  children
}: {
  label: string
  children: React.ReactNode
}) {
  const [mounted, setMounted] = useState(false)

  if (!mounted) {
    return (
      <div className="flex flex-wrap items-center gap-2 py-1">
        <Button variant="outline" size="sm" onClick={() => setMounted(true)}>
          Load {label}
        </Button>
        <span className="text-[11px] text-[#777E90]">
          Mount on demand (avoids TipTap StrictMode crash on #ui).
        </span>
      </div>
    )
  }

  return <>{children}</>
}

/**
 * Studio · UI — live catalog from npm `@scalably/ui` (package components only).
 */
export default function ScalablyUiKit() {
  const [checked, setChecked] = useState(true)
  const [checks, setChecks] = useState<string[]>(['a'])
  const [radio, setRadio] = useState('a')
  const [on, setOn] = useState(true)
  const [selectVal, setSelectVal] = useState('lumaris')
  const [tags, setTags] = useState(['scalably', 'ui'])
  const [qty, setQty] = useState(2)
  const [range, setRange] = useState<number | [number, number]>(40)
  const [date, setDate] = useState<Date | null>(new Date())
  const [month, setMonth] = useState<Date | null>(new Date())
  const [year, setYear] = useState<number | null>(new Date().getFullYear())
  const [time, setTime] = useState<Date | null>(new Date())
  const [navTab, setNavTab] = useState('home')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [celebrateOpen, setCelebrateOpen] = useState(false)
  const [rte, setRte] = useState('<p>Hello from <strong>RichTextEditor</strong></p>')
  const [multiActive, setMultiActive] = useState(false)
  const [catalogTab, setCatalogTab] = useState<'scalably' | 'figma'>('scalably')
  const [figmaCount, setFigmaCount] = useState<number>(0)
  const [figmaZone, setFigmaZone] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(FIGMA_ZONE_KEY)
      return saved && saved.trim() ? saved.trim() : DEFAULT_FIGMA_ZONE
    } catch {
      return DEFAULT_FIGMA_ZONE
    }
  })
  const [zoneMenuOpen, setZoneMenuOpen] = useState(false)
  const zoneWrapRef = useRef<HTMLDivElement>(null)
  const [pickMode, setPickMode] = useState(false)
  const [pickPushing, setPickPushing] = useState(false)
  const [hoveredPick, setHoveredPick] = useState<{
    el: HTMLElement
    label: string
    rect: { left: number; top: number; width: number; height: number }
  } | null>(null)
  const showcaseRootRef = useRef<HTMLDivElement>(null)

  const updateFigmaZone = useCallback((nextZone: string) => {
    const cleaned = nextZone.trim() || DEFAULT_FIGMA_ZONE
    setFigmaZone(cleaned)
    try {
      localStorage.setItem(FIGMA_ZONE_KEY, cleaned)
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    if (!zoneMenuOpen) return
    const onDocClick = (e: MouseEvent) => {
      if (zoneWrapRef.current && !zoneWrapRef.current.contains(e.target as Node)) {
        setZoneMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [zoneMenuOpen])

  const resolvePickTarget = useCallback((raw: EventTarget | null): { el: HTMLElement; label: string } | null => {
    const scope = showcaseRootRef.current
    if (!(raw instanceof Element) || !scope || !scope.contains(raw)) return null
    if (raw.closest('[data-export-ignore="1"]')) return null

    // Find closest interactive/component candidate or direct showcase slot child
    let cur: HTMLElement | null = raw instanceof HTMLElement ? raw : raw.parentElement
    while (cur && cur !== scope) {
      if (cur.hasAttribute('data-sui-panel-label') || cur.hasAttribute('data-export-ignore')) {
        return null
      }
      const parent = cur.parentElement
      if (!parent) break
      const isRowWrapper =
        parent.classList.contains('sui-flex') ||
        parent.classList.contains('sui-grid') ||
        parent.hasAttribute('data-sui-panel-body') ||
        parent.classList.contains('sui-space-y-4')
      const tag = cur.tagName.toLowerCase()
      const isShowcaseWrapper =
        cur.hasAttribute('data-sui-panel-body') ||
        (cur.classList.contains('sui-w-full') && cur.classList.contains('sui-flex')) ||
        cur.classList.contains('sui-space-y-4')
      if (!isShowcaseWrapper && isRowWrapper && !cur.matches('section')) {
        const textHint = (cur.getAttribute('aria-label') || cur.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 32)
        const secTitle = cur.closest('section')?.querySelector('h2')?.textContent?.trim() || 'Component'
        const label = textHint && textHint.length <= 28 ? textHint : `${secTitle} · ${tag}`
        return { el: cur, label }
      }
      if (parent.hasAttribute('data-sui-panel-body')) {
        const panelLabel = parent.querySelector('[data-sui-panel-label="1"]')?.textContent?.trim()
        return { el: cur, label: panelLabel || cur.tagName.toLowerCase() }
      }
      cur = parent
    }
    return null
  }, [])

  useEffect(() => {
    if (!pickMode || catalogTab !== 'scalably') {
      setHoveredPick(null)
      return
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPickMode(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [pickMode, catalogTab])

  const handleShowcaseMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!pickMode || pickPushing) return
      const found = resolvePickTarget(e.target)
      if (!found) {
        setHoveredPick(null)
        return
      }
      const r = found.el.getBoundingClientRect()
      if (r.width < 6 || r.height < 6) {
        setHoveredPick(null)
        return
      }
      setHoveredPick({
        el: found.el,
        label: found.label,
        rect: { left: r.left, top: r.top, width: r.width, height: r.height }
      })
    },
    [pickMode, pickPushing, resolvePickTarget]
  )

  const handleShowcaseClickCapture = useCallback(
    async (e: React.MouseEvent) => {
      if (!pickMode || pickPushing) return
      const found = resolvePickTarget(e.target)
      if (!found) return
      e.preventDefault()
      e.stopPropagation()
      setPickPushing(true)
      try {
        await pushShowcaseNodeToFigma(found.el, found.label, figmaZone)
        if (!e.shiftKey) {
          setPickMode(false)
          setHoveredPick(null)
        }
      } catch (err) {
        console.error('[ScalablyUiKit] Pick push failed:', err)
        showPlaygroundToast('Không thể đẩy element sang Figma.', 'warning')
      } finally {
        setPickPushing(false)
      }
    },
    [pickMode, pickPushing, resolvePickTarget, figmaZone]
  )

  useEffect(() => {
    fetch('/__figma-sync?role=figma-components', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.items)) setFigmaCount(d.items.length)
      })
      .catch(() => null)
    const onOpenFigmaComp = () => setCatalogTab('figma')
    window.addEventListener('scalably-open-figma-component', onOpenFigmaComp)
    return () => window.removeEventListener('scalably-open-figma-component', onOpenFigmaComp)
  }, [])

  const selectOptions = useMemo(
    () => [
      { value: 'lumaris', label: 'Lumaris' },
      { value: 'ant', label: 'Ant' },
      { value: 'beat', label: 'Beat' }
    ],
    []
  )

  const countdownTarget = useMemo(() => {
    const d = new Date()
    d.setDate(d.getDate() + 3)
    return d
  }, [])

  return (
    <ScalablyUIProvider>
      <Toaster />
      <DialogHost />
      <BackToTop showAfter={400} />

      <div className="min-h-screen bg-[#F8FAFF] text-[#232323] pb-24">
        <header className="sticky top-0 z-20 border-b border-[#E6E8EC] bg-white/95 backdrop-blur">
          <div className="max-w-[1100px] mx-auto px-5 md:px-8 h-14 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#36499B]">
                  {catalogTab === 'scalably' ? '@scalably/ui' : 'Figma Library'}
                </p>
                <p className="text-[13px] font-medium text-[#232323] truncate">
                  {catalogTab === 'scalably'
                    ? 'Full package catalog · v0.23.5'
                    : 'Components pushed from Figma Desktop'}
                </p>
              </div>

              {/* Tab switcher: @scalably/ui vs Figma Components */}
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F1F5F9] border border-[#E6E8EC] shrink-0">
                <button
                  type="button"
                  onClick={() => setCatalogTab('scalably')}
                  className={`h-7 px-2.5 rounded-md text-[11.5px] font-medium transition cursor-pointer ${
                    catalogTab === 'scalably'
                      ? 'bg-[#36499B] text-white shadow-xs'
                      : 'text-[#777E90] hover:text-[#232323]'
                  }`}
                >
                  @scalably/ui
                </button>
                <button
                  type="button"
                  onClick={() => setCatalogTab('figma')}
                  className={`h-7 px-2.5 rounded-md text-[11.5px] font-medium transition cursor-pointer inline-flex items-center gap-1.5 ${
                    catalogTab === 'figma'
                      ? 'bg-[#36499B] text-white shadow-xs'
                      : 'text-[#777E90] hover:text-[#232323]'
                  }`}
                >
                  <span>Figma Components</span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[10px] ${
                      catalogTab === 'figma'
                        ? 'bg-white/20 text-white'
                        : 'bg-[#E1EAF8] text-[#36499B]'
                    }`}
                  >
                    {figmaCount}
                  </span>
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {catalogTab === 'scalably' && (
                <>
                  <div ref={zoneWrapRef} className="relative">
                    <button
                      type="button"
                      onClick={() => setZoneMenuOpen((v) => !v)}
                      className="h-8 px-3 rounded-full border border-[#E2E8F0] hover:border-[#36499B]/40 bg-white hover:bg-[#F8FAFF] text-[11.5px] font-medium text-[#232323] inline-flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
                      title="Section / Zone đích trên Figma để gom component đẩy lên"
                    >
                      <span className="text-[#646D82]">Zone:</span>
                      <span className="font-mono text-[#36499B] max-w-[130px] truncate">{figmaZone}</span>
                    </button>
                    {zoneMenuOpen && (
                      <div className="absolute right-0 top-full mt-1.5 w-[250px] rounded-xl border border-[#E6E8EC] bg-white shadow-[0_14px_34px_-8px_rgba(15,23,42,0.16)] p-2.5 z-50 text-xs">
                        <p className="text-[10.5px] font-medium text-[#646D82] mb-1.5">
                          Figma Target Section / Zone
                        </p>
                        <input
                          value={figmaZone}
                          onChange={(e) => updateFigmaZone(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === 'Escape') setZoneMenuOpen(false)
                          }}
                          placeholder="@scalably/ui"
                          className="w-full h-8 rounded-lg px-2.5 text-[12px] font-mono bg-white border border-[#D7DCE5] text-[#232323] outline-none focus:border-[#36499B] focus:ring-2 focus:ring-[#36499B]/15 mb-2"
                        />
                        <div className="flex flex-wrap gap-1">
                          {FIGMA_ZONE_PRESETS.map((z) => (
                            <button
                              key={z}
                              type="button"
                              onClick={() => {
                                updateFigmaZone(z)
                                setZoneMenuOpen(false)
                              }}
                              className={`px-2 py-0.5 rounded-full text-[10.5px] font-medium border cursor-pointer transition ${
                                figmaZone === z
                                  ? 'bg-[#36499B] border-[#36499B] text-white'
                                  : 'bg-[#F8FAFF] border-[#E2E8F0] text-[#646D82] hover:text-[#36499B]'
                              }`}
                            >
                              {z}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setPickMode((v) => !v)}
                    className={`h-8 px-3 rounded-full border text-[11.5px] font-medium inline-flex items-center gap-1.5 transition cursor-pointer ${
                      pickMode
                        ? 'bg-gradient-to-b from-[#4E66CC] via-[#36499B] to-[#273880] border-[#36499B] text-white shadow-[0_2px_8px_rgba(54,73,155,0.3)]'
                        : 'bg-white hover:bg-[#F8FAFF] border-[#E2E8F0] hover:border-[#36499B]/40 text-[#36499B] shadow-2xs'
                    }`}
                    title="Chọn bất kỳ component đơn lẻ nào trên trang để đẩy thẳng thành Component trên Figma (Shift+Click để chọn nhiều)"
                  >
                    <Crosshair className="w-3.5 h-3.5" strokeWidth={1.85} />
                    <span>{pickMode ? 'Picking Component… (Esc)' : 'Pick → Figma'}</span>
                  </button>
                </>
              )}
              <a
                href="https://scalably.com/dev/storybook"
                target="_blank"
                rel="noreferrer"
                className="text-[12px] font-medium text-[#2772F0] hover:underline shrink-0"
              >
                Storybook ↗
              </a>
            </div>
          </div>
          {catalogTab === 'scalably' && (
            <div className="max-w-[1100px] mx-auto px-5 md:px-8 pb-3 flex flex-col gap-2">
              <div className="flex gap-1 overflow-x-auto no-scrollbar">
                {UI_KIT_SECTIONS.map((s) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium text-[#646D82] hover:bg-[#E1EAF8] hover:text-[#36499B] transition-colors"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
              {pickMode && (
                <div className="w-fit text-[11px] text-[#36499B] font-medium bg-[#E1EAF8]/80 px-3 py-1 rounded-full border border-[#36499B]/20">
                  Rê chuột &amp; bấm vào từng nút / input / card bất kỳ để đẩy sang Figma (giữ Shift+Click để chọn liên tiếp · Esc để thoát)
                </div>
              )}
            </div>
          )}
        </header>

        {pickMode && hoveredPick && typeof document !== 'undefined' &&
          createPortal(
            <div
              aria-hidden="true"
              className="pointer-events-none fixed z-[9990] rounded-lg border-2 border-[#36499B] bg-[#36499B]/8 shadow-[0_0_0_2px_rgba(255,255,255,0.85)] transition-all duration-75"
              style={{
                left: hoveredPick.rect.left - 3,
                top: hoveredPick.rect.top - 3,
                width: hoveredPick.rect.width + 6,
                height: hoveredPick.rect.height + 6
              }}
            >
              <span className="absolute -top-6 left-0 px-2.5 py-0.5 rounded-full bg-[#36499B] text-white text-[10px] font-medium whitespace-nowrap shadow">
                → Figma: {hoveredPick.label} · {Math.round(hoveredPick.rect.width)}×{Math.round(hoveredPick.rect.height)}
              </span>
            </div>,
            document.body
          )}

        {catalogTab === 'figma' ? (
          <FigmaComponentsTab onCountChange={setFigmaCount} />
        ) : (
        <div
          ref={showcaseRootRef}
          onMouseMove={handleShowcaseMouseMove}
          onMouseLeave={() => pickMode && setHoveredPick(null)}
          onClickCapture={handleShowcaseClickCapture}
          className={`max-w-[1100px] mx-auto px-5 md:px-8 py-8 ${pickMode ? 'cursor-crosshair select-none' : ''}`}
        >
          <FigmaZoneCtx.Provider value={figmaZone}>
          {/* Theme */}
          <Section id="theme" title="ThemeStudio" hint="Built-in theme workbench from package" components={['ThemeStudio']}>
            <div className="rounded-xl border border-[#E6E8EC] overflow-hidden bg-white min-h-[480px] text-[#232323]">
              <ThemeStudio title="Scalably Theme Studio" />
            </div>
          </Section>

          {/* Buttons */}
          <Section
            id="buttons"
            title="Buttons"
            hint="Button · IconButton · MultipleSelectionButton"
            components={['Button', 'IconButton', 'MultipleSelectionButton']}
          >
            <div className="sui-space-y-4">
              <Panel className="sui-flex sui-flex-wrap sui-gap-3 sui-items-center">
                <Label>Button</Label>
                <div className="sui-w-full sui-flex sui-flex-wrap sui-gap-3 sui-items-center">
                  <Button variant="default">Default</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="text">Text</Button>
                  <Button variant="link">Link</Button>
                  <Button variant="destructive">Destructive</Button>
                  <Button size="sm">Small</Button>
                  <Button size="lg">Large</Button>
                  <Button loading>Loading</Button>
                  <Button disabled>Disabled</Button>
                  <Button leftIcon={<PlusIcon />}>With icon</Button>
                </div>
              </Panel>
              <Panel className="sui-flex sui-flex-wrap sui-gap-3 sui-items-center">
                <Label>IconButton</Label>
                <div className="sui-w-full sui-flex sui-flex-wrap sui-gap-2">
                  <IconButton aria-label="Search" icon={<SearchIcon />} />
                  <IconButton aria-label="Edit" variant="outline" icon={<EditIcon />} />
                  <IconButton aria-label="Delete" variant="destructive" icon={<DeleteIcon />} />
                  <IconButton aria-label="Settings" shape="square" icon={<SettingsIcon />} />
                </div>
              </Panel>
              <Panel>
                <Label>MultipleSelectionButton</Label>
                <MultipleSelectionButton
                  active={multiActive}
                  onActiveChange={setMultiActive}
                  selectedCount={3}
                  actions={<Button size="sm">Delete</Button>}
                />
              </Panel>
            </div>
          </Section>

          {/* Inputs */}
          <Section
            id="inputs"
            title="Inputs"
            hint="TextField · Input · Search · Password · Quantity · Code · Tag · Select · Check · Radio · Switch · RangeSlider"
            components={[
              'TextField',
              'Input',
              'SearchInput',
              'PasswordInput',
              'QuantityInput',
              'CodeInput',
              'TagInput',
              'Select',
              'CheckBox',
              'RadioGroup',
              'Switch',
              'RangeSlider',
              'Textarea'
            ]}
          >
            <Panel className="sui-grid sm:sui-grid-cols-2 sui-gap-4">
              <TextField label="TextField" placeholder="Enter text…" />
              <Input label="Input" placeholder="Native-style input…" />
              <SearchInput placeholder="Search…" />
              <PasswordInput label="Password" placeholder="••••••••" />
              <QuantityInput label="Quantity" value={qty} onChange={setQty} min={0} max={99} />
              <Select
                label="Select"
                options={selectOptions}
                value={selectVal}
                onChange={(v) => setSelectVal(Array.isArray(v) ? v[0] ?? '' : v)}
              />
              <TagInput label="TagInput" value={tags} onChange={setTags} placeholder="Add tag…" />
              <div>
                <Label>CodeInput / OtpInput</Label>
                <CodeInput variant="inline" length={4} expectedCode="1234" />
              </div>
              <div className="sui-flex sui-flex-col sui-gap-3">
                <CheckBox
                  checked={checked}
                  onChange={(e) => setChecked(e.target.checked)}
                  label="CheckBox"
                />
                <CheckBoxGroup
                  legend="CheckBoxGroup"
                  name="demo-checks"
                  options={[
                    { value: 'a', label: 'Alpha' },
                    { value: 'b', label: 'Beta' },
                    { value: 'c', label: 'Gamma' }
                  ]}
                  value={checks}
                  onChange={setChecks}
                />
                <RadioGroup value={radio} onChange={setRadio} legend="RadioGroup">
                  <Radio value="a" label="Option A" />
                  <Radio value="b" label="Option B" />
                </RadioGroup>
                <Switch checked={on} onChange={(e) => setOn(e.target.checked)} label="Switch" />
              </div>
              <div>
                <Label>RangeSlider</Label>
                <RangeSlider value={range} onChange={setRange} min={0} max={100} />
                <Textarea label="Textarea" placeholder="Notes…" rows={3} className="sui-mt-4" />
              </div>
            </Panel>
          </Section>

          {/* Pickers */}
          <Section
            id="pickers"
            title="Date & time pickers"
            hint="Date · Month · Year · Time"
            components={['DatePicker', 'DateInput', 'MonthPicker', 'YearPicker', 'TimePicker']}
          >
            <Panel className="sui-grid sm:sui-grid-cols-2 sui-gap-4">
              <DatePicker value={date} onChange={setDate} />
              <DateInput value={date} onChange={setDate} label="DateInput" />
              <MonthPicker value={month} onChange={setMonth} />
              <MonthInput value={month} onChange={setMonth} label="MonthInput" />
              <YearPicker mode="single" value={year ?? undefined} onChange={(v) => setYear(typeof v === 'number' ? v : null)} />
              <YearInput mode="single" value={year} onChange={setYear} label="YearInput" />
              <TimePicker value={time} onChange={setTime} />
            </Panel>
          </Section>

          {/* Feedback */}
          <Section
            id="feedback"
            title="Feedback"
            hint="Alert · Badge · Status · Progress · Skeleton · Empty · Loading · Countdown · Toast"
            components={[
              'Alert',
              'StatusBadge',
              'Badge',
              'Tag',
              'ProgressBar',
              'CircularProgress',
              'Skeleton',
              'EmptyState',
              'LoadingSpinner',
              'Countdown',
              'Toaster'
            ]}
          >
            <div className="sui-space-y-4">
              <Alert status="info" title="Info" description="Alert from @scalably/ui" />
              <Alert status="success" title="Success" description="Order completed" />
              <Alert status="warning" title="Warning" description="Check your settings" />
              <Alert status="error">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>Something went wrong</AlertDescription>
              </Alert>
              <Panel className="sui-flex sui-flex-wrap sui-gap-3 sui-items-center">
                <StatusBadge status="success">Active</StatusBadge>
                <StatusBadge status="warning">Pending</StatusBadge>
                <StatusBadge status="error">Failed</StatusBadge>
                <StatusBadge status="info">Info</StatusBadge>
                <Badge content="NEW" />
                <Tag label="Tag" />
                <VerifiedBadge />
                <IconBadge icon={<BellIcon />} count={5} />
              </Panel>
              <Panel className="sui-grid sm:sui-grid-cols-2 sui-gap-4 sui-items-center">
                <ProgressBar currentValue={64} maxValue={100} showValue label="ProgressBar" />
                <div className="sui-flex sui-gap-4 sui-items-center">
                  <CircularProgress variant="indeterminate" />
                  <CircularProgress variant="determinate" value={72} />
                  <LoadingSpinner size={28} message="Loading…" initialDelay={0} />
                </div>
                <Skeleton className="sui-h-4 sui-w-full" />
                <SkeletonText lines={3} />
              </Panel>
              <Panel>
                <EmptyState>
                  <EmptyStateTitle>EmptyState</EmptyStateTitle>
                  <EmptyStateDescription>No items yet — from package</EmptyStateDescription>
                </EmptyState>
              </Panel>
              <Panel className="sui-flex sui-flex-wrap sui-gap-3 sui-items-center">
                <Countdown targetDate={countdownTarget} label="Countdown" />
                <Button variant="secondary" onClick={() => toast.success('Toast from @scalably/ui')}>
                  Show toast
                </Button>
              </Panel>
            </div>
          </Section>

          {/* Data */}
          <Section
            id="data"
            title="Data display"
            hint="Card · Avatar · Rating · Accordion · AutoScrollText"
            components={['Card', 'Avatar', 'AvatarGroup', 'Rating', 'Accordion', 'Divider', 'AutoScrollText']}
          >
            <div className="sui-grid md:sui-grid-cols-2 sui-gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Card</CardTitle>
                  <CardDescription>CardHeader / Content / Footer</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="sui-flex sui-items-center sui-gap-3">
                    <AvatarGroup>
                      <Avatar>
                        <AvatarFallback>SC</AvatarFallback>
                      </Avatar>
                      <Avatar>
                        <AvatarFallback>UI</AvatarFallback>
                      </Avatar>
                    </AvatarGroup>
                    <div>
                      <p className="sui-text-sm sui-font-medium">Scalably</p>
                      <Rating value={4.5} readOnly precision={0.5} />
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button size="sm">Action</Button>
                </CardFooter>
              </Card>
              <Panel>
                <Accordion type="single" collapsible defaultValue="1">
                  <AccordionItem value="1">
                    <AccordionTrigger>Accordion item</AccordionTrigger>
                    <AccordionContent>Content from Accordion in @scalably/ui</AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="2">
                    <AccordionTrigger>Another item</AccordionTrigger>
                    <AccordionContent>More package content</AccordionContent>
                  </AccordionItem>
                </Accordion>
                <Divider className="sui-my-4" />
                <AutoScrollText>AutoScrollText · long marquee content scrolling horizontally when overflow · @scalably/ui</AutoScrollText>
              </Panel>
            </div>
          </Section>

          {/* Layout */}
          <Section
            id="layout"
            title="Layout & collections"
            hint="Box · Stack · Grid · List · Table · Pagination · Stepper · Carousel · ViewToggle"
            components={[
              'Box',
              'Stack',
              'Grid',
              'List',
              'Table',
              'Pagination',
              'Stepper',
              'Carousel',
              'ViewToggle'
            ]}
          >
            <div className="sui-space-y-4">
              <Panel>
                <Label>Box · Stack · Grid</Label>
                <Stack spacing={3}>
                  <Box className="sui-p-3 sui-rounded-lg sui-bg-[#E1EAF8]">Box</Box>
                  <Grid className="sui-grid-cols-3 sui-gap-2">
                    <Box className="sui-p-3 sui-rounded-lg sui-bg-[#F4F5F6]">1</Box>
                    <Box className="sui-p-3 sui-rounded-lg sui-bg-[#F4F5F6]">2</Box>
                    <Box className="sui-p-3 sui-rounded-lg sui-bg-[#F4F5F6]">3</Box>
                  </Grid>
                </Stack>
              </Panel>
              <Panel>
                <Label>List</Label>
                <List bordered>
                  <ListItem>
                    <ListItemText primary="List item one" secondary="Secondary text" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="List item two" secondary="More detail" />
                  </ListItem>
                </List>
              </Panel>
              <Panel className="sui-overflow-x-auto">
                <Label>Table</Label>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>Order #1024</TableCell>
                      <TableCell>
                        <StatusBadge status="success">Paid</StatusBadge>
                      </TableCell>
                      <TableCell>$128</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Order #1025</TableCell>
                      <TableCell>
                        <StatusBadge status="warning">Pending</StatusBadge>
                      </TableCell>
                      <TableCell>$64</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Panel>
              <Panel className="sui-flex sui-flex-wrap sui-gap-4 sui-items-center sui-justify-between">
                <Pagination total={50} pageSize={10} page={page} onPageChange={setPage} />
                <ViewToggle value={view} onChange={setView} />
              </Panel>
              <Panel>
                <Label>Stepper</Label>
                <Stepper activeStep={1}>
                  <Step>
                    <StepIndicator />
                    <StepLabel>
                      <StepTitle>Details</StepTitle>
                      <StepDescription>Basic info</StepDescription>
                    </StepLabel>
                  </Step>
                  <Step>
                    <StepIndicator />
                    <StepLabel>
                      <StepTitle>Review</StepTitle>
                      <StepDescription>Confirm</StepDescription>
                    </StepLabel>
                  </Step>
                  <Step>
                    <StepIndicator />
                    <StepLabel>
                      <StepTitle>Done</StepTitle>
                      <StepDescription>Finish</StepDescription>
                    </StepLabel>
                  </Step>
                </Stepper>
              </Panel>
              <Panel>
                <Label>Carousel</Label>
                <Carousel>
                  {['One', 'Two', 'Three', 'Four'].map((t) => (
                    <Card key={t} className="sui-min-w-[200px] sui-mr-3">
                      <CardContent className="sui-py-8 sui-text-center">{t}</CardContent>
                    </Card>
                  ))}
                </Carousel>
              </Panel>
            </div>
          </Section>

          {/* Nav */}
          <Section
            id="nav"
            title="Navigation"
            hint="Tabs · TabItem · Breadcrumb · Collapsible · BottomNavigation"
            components={['Tabs', 'TabItem', 'Breadcrumb', 'Collapsible', 'BottomNavigation']}
          >
            <div className="sui-space-y-4">
              <Panel>
                <Breadcrumb
                  items={[
                    { label: 'Home', href: '#' },
                    { label: 'Studio', href: '#' },
                    { label: 'UI Kit' }
                  ]}
                />
              </Panel>
              <Panel>
                <Tabs defaultValue="one">
                  <TabsList>
                    <TabsTrigger value="one">Overview</TabsTrigger>
                    <TabsTrigger value="two">Items</TabsTrigger>
                    <TabsTrigger value="three">Members</TabsTrigger>
                  </TabsList>
                  <TabsContent value="one" className="sui-pt-4">
                    <p className="sui-text-sm">TabsContent · Overview</p>
                  </TabsContent>
                  <TabsContent value="two" className="sui-pt-4">
                    <p className="sui-text-sm">TabsContent · Items</p>
                  </TabsContent>
                  <TabsContent value="three" className="sui-pt-4">
                    <p className="sui-text-sm">TabsContent · Members</p>
                  </TabsContent>
                </Tabs>
              </Panel>
              <Panel>
                <TabItem
                  items={[
                    { title: 'Overview', content: <p className="sui-text-sm sui-pt-3">TabItem · Overview</p> },
                    { title: 'Reviews', content: <p className="sui-text-sm sui-pt-3">TabItem · Reviews</p> },
                    { title: 'Settings', content: <p className="sui-text-sm sui-pt-3">TabItem · Settings</p> }
                  ]}
                  oneView
                />
              </Panel>
              <Panel>
                <Collapsible title="Collapsible — click to expand">
                  Hidden content from Collapsible in @scalably/ui.
                </Collapsible>
              </Panel>
              <Panel>
                <Label>BottomNavigation</Label>
                <BottomNavigation value={navTab} onValueChange={setNavTab}>
                  <BottomNavigationItem value="home" icon={<HomeIcon />} label="Home" />
                  <BottomNavigationItem value="search" icon={<SearchIcon />} label="Search" />
                  <BottomNavigationItem value="profile" icon={<UserIcon />} label="Profile" />
                </BottomNavigation>
              </Panel>
            </div>
          </Section>

          {/* Overlay */}
          <Section
            id="overlay"
            title="Overlay"
            hint="Tooltip · Modal · Drawer · Popover · DropdownMenu · Confirm · Celebration · AuthPrompt"
            components={[
              'Tooltip',
              'Modal',
              'Drawer',
              'Popover',
              'DropdownMenu',
              'ConfirmDialog',
              'CelebrationModal',
              'AuthPrompt'
            ]}
          >
            <Panel className="sui-flex sui-flex-wrap sui-gap-3">
              <Tooltip content="Tooltip from @scalably/ui">
                <Button variant="outline">Tooltip</Button>
              </Tooltip>
              <Button onClick={() => setModalOpen(true)}>Modal</Button>
              <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
                Drawer
              </Button>
              <Popover
                trigger={<Button variant="outline">Popover</Button>}
                title="Popover"
                description="Convenience API from package"
                content={<p className="sui-text-sm">Popover body content</p>}
              />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">DropdownMenu</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem>Edit</DropdownMenuItem>
                  <DropdownMenuItem>Duplicate</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>Delete</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
                ConfirmDialog
              </Button>
              <Button variant="secondary" onClick={() => setCelebrateOpen(true)}>
                CelebrationModal
              </Button>
            </Panel>
            <Panel className="sui-mt-4">
              <AuthPrompt />
            </Panel>

            <Modal
              open={modalOpen}
              onClose={() => setModalOpen(false)}
              title="Modal"
              description="Convenience Modal from @scalably/ui"
              footer={
                <>
                  <Button variant="outline" onClick={() => setModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={() => setModalOpen(false)}>Save</Button>
                </>
              }
            >
              <p className="sui-text-sm">Modal body content</p>
            </Modal>

            <Drawer
              open={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              title="Drawer"
              description="Slide-over from package"
              footer={<Button onClick={() => setDrawerOpen(false)}>Done</Button>}
            >
              <p className="sui-text-sm">Drawer body</p>
            </Drawer>

            <ConfirmDialog
              open={confirmOpen}
              onClose={() => setConfirmOpen(false)}
              onConfirm={() => setConfirmOpen(false)}
              title="Delete item?"
              description="This action cannot be undone."
              variant="danger"
            />

            <CelebrationModal open={celebrateOpen} onClose={() => setCelebrateOpen(false)} title="Congrats!">
              <p>CelebrationModal from @scalably/ui</p>
            </CelebrationModal>
          </Section>

          {/* Media */}
          <Section
            id="media"
            title="Media & upload"
            hint="FileUpload · ImageCropPlayground"
            components={['FileUpload', 'ImageCropPlayground']}
          >
            <div className="sui-space-y-4">
              <Panel>
                <FileUpload acceptedFileTypes={['image/*']} maxFiles={3} />
              </Panel>
              <div className="sui-rounded-xl sui-border sui-border-[#E6E8EC] sui-overflow-hidden sui-bg-white sui-min-h-[360px]">
                <ImageCropPlayground title="ImageCropPlayground" />
              </div>
            </div>
          </Section>

          {/* Editors */}
          <Section
            id="editors"
            title="Editors"
            hint="RichTextEditor · RichTextViewer · BlockEditor"
            components={['RichTextEditor', 'RichTextViewer', 'BlockEditor']}
          >
            <div className="sui-space-y-4">
              <Panel>
                <Label>RichTextEditor</Label>
                <TipTapDemoSlot label="RichTextEditor">
                  <RichTextEditor
                    label="RichTextEditor"
                    value={rte}
                    onChange={setRte}
                    minHeight="140px"
                    toolbarMode="basic"
                  />
                </TipTapDemoSlot>
              </Panel>
              <Panel>
                <Label>RichTextViewer</Label>
                <RichTextViewer content={rte} />
              </Panel>
              <Panel className="sui-min-h-[280px]">
                <Label>BlockEditor</Label>
                <TipTapDemoSlot label="BlockEditor">
                  <BlockEditor initialData="<p>Block editor content</p>" />
                </TipTapDemoSlot>
              </Panel>
            </div>
          </Section>

          {/* Brand */}
          <Section id="brand" title="Brand & chrome" hint="Logo · BackToTop (scroll down to see)" components={['Logo', 'BackToTop']}>
            <Panel className="sui-flex sui-flex-wrap sui-gap-6 sui-items-center">
              <Logo variant="app" />
              <Logo variant="campaign" />
              <Logo variant="membership" />
              <Logo variant="icon" />
            </Panel>
          </Section>

          {/* Icons sample */}
          <Section id="icons" title="Icons (sample)" hint="Package exports 100+ *Icon components — sample below">
            <Panel className="sui-flex sui-flex-wrap sui-gap-4 sui-items-center sui-text-[#232323]">
              {[
                ['Home', <HomeIcon key="h" />],
                ['Search', <SearchIcon key="s" />],
                ['User', <UserIcon key="u" />],
                ['Settings', <SettingsIcon key="g" />],
                ['Bell', <BellIcon key="b" />],
                ['Plus', <PlusIcon key="p" />],
                ['Edit', <EditIcon key="e" />],
                ['Delete', <DeleteIcon key="t" />],
                ['Copy', <CopyIcon key="c" />],
                ['Filter', <FilterIcon key="f" />],
                ['Share', <ShareIcon key="sh" />],
                ['Download', <DownloadIcon key="d" />],
                ['Like', <LikeIcon key="lk" />],
                ['Star', <StarIcon key="st" />],
                ['Check', <CheckIcon key="ck" />],
                ['Grid', <GridIcon key="gr" />],
                ['List', <ListIcon key="li" />]
              ].map(([name, icon]) => (
                <div key={String(name)} className="sui-flex sui-flex-col sui-items-center sui-gap-1 sui-w-14">
                  <span className="sui-w-6 sui-h-6 sui-flex sui-items-center sui-justify-center">{icon}</span>
                  <span className="sui-text-[10px] sui-text-[#777E90]">{name}</span>
                </div>
              ))}
            </Panel>
          </Section>

          <p className="sui-text-xs sui-text-[#777E90] sui-pb-8">
            Source: npm <code className="sui-font-mono">@scalably/ui@0.23.5</code> · full docs{' '}
            <a
              className="sui-text-[#2772F0]"
              href="https://scalably.com/dev/storybook"
              target="_blank"
              rel="noreferrer"
            >
              scalably.com/dev/storybook
            </a>
          </p>
          </FigmaZoneCtx.Provider>
        </div>
        )}
      </div>
    </ScalablyUIProvider>
  )
}
