/**
 * Prepare a redesign-page Brief pack from an HtmlForkFrame (or Reference page).
 * Dispatches into BriefProvider so tray opens ready for Run AI.
 */

import { PAGES_CATALOG } from '../types/pages'
import { createId, type BriefItem, type DesignBrief } from '../brief/types'
import { emptyBrief } from '../brief/store'
import { getFork } from './forks'

export const PREPARE_REDESIGN_EVENT = 'scalably-prepare-redesign'
export const FOCUS_BRIEF_INTENT_EVENT = 'scalably-focus-brief-intent'

export const DEMO_COMPLEX_PAGE_ID = 'auth-dashboard' as const

export interface PrepareRedesignDetail {
  forkId: string
  forkTitle: string
  sourcePageId?: string
  pageTitle?: string
  pageRoute?: string
  intent?: string
  /** Wipe prior Brief contents before packing (demo / clean power path) */
  replace?: boolean
  components?: string[]
  colors?: { hex: string; title: string; role: string }[]
}

export const DEFAULT_FORK_REDESIGN_COMPONENTS = [
  'Button',
  'Card',
  'Table',
  'Tabs',
  'Badge',
  'StatusBadge',
  'SearchInput',
  'Input',
  'Avatar'
]

export const DEFAULT_FORK_REDESIGN_COLORS: { hex: string; title: string; role: string }[] = [
  { hex: '#36499B', title: 'Brand primary', role: 'primary' },
  { hex: '#2772F0', title: 'Info / link', role: 'info' },
  { hex: '#232323', title: 'Ink / text', role: 'text' },
  { hex: '#777E90', title: 'Muted text', role: 'muted' },
  { hex: '#E6E8EC', title: 'Border', role: 'border' },
  { hex: '#F8FAFF', title: 'Canvas soft', role: 'surface' },
  { hex: '#FFFFFF', title: 'White', role: 'surface' },
  { hex: '#22BC4D', title: 'Success', role: 'success' }
]

export function defaultForkRedesignIntent(pageTitle: string): string {
  return [
    `Redesign "${pageTitle}" as Scalably product UI (redesign-page).`,
    'Full parity with the Reference / fork — keep every section, metric, table, filter, field, badge, and CTA; restyle only.',
    'Prefer @scalably/ui: Button, Card, Table, Tabs, Badge, StatusBadge, SearchInput, Input, Avatar.',
    'Tokens: primary #36499B, link #2772F0, text #232323, muted #777E90, border #E6E8EC, page #F8FAFF.',
    'EN/JA via useLabLocale (no per-screen language toggle). Interactive controls on.',
    'One responsive frame with useArtboardDevice for desktop (~1280), tablet (~768), mobile (~390).',
    'Mobile (390px): zero horizontal scroll (vertical scroll only, no overflow-x-auto), zero content outbox/clipping, single gutter, single unified sheet, no card-in-card, no font-bold 700, no rounded-xl/2xl.',
    'No marketing hero, no purple AI gradients, no decorative emoji.'
  ].join(' ')
}

export function dashboardDemoRedesignIntent(): string {
  return [
    'Redesign Creator Dashboard (auth-dashboard) after Fork to Lab.',
    'Dense product admin surface: keep stats strip, charts/tables, filters, date range, export, and primary CTAs — full parity.',
    'Restyle with Scalably tokens + @scalably/ui (Button, Card, Table, Tabs, Badge, StatusBadge, SearchInput, Avatar).',
    'useArtboardDevice for 3 viewports (zero horizontal scroll & zero outbox/clipping on mobile 390px); interactive; EN/JA; Lab frame in registry.',
    'Stay close to Reference IA — presentation upgrade, not a new product scope.'
  ].join(' ')
}

/** Build the next DesignBrief from a prepare request (pure). */
export function buildRedesignBrief(
  current: DesignBrief,
  detail: PrepareRedesignDetail
): DesignBrief {
  const base = detail.replace
    ? {
        ...emptyBrief(),
        interactive: true,
        viewports: ['desktop', 'tablet', 'mobile'] as DesignBrief['viewports']
      }
    : { ...current }

  const intent =
    (detail.intent && detail.intent.trim()) ||
    (detail.replace ? defaultForkRedesignIntent(detail.pageTitle || detail.forkTitle) : '') ||
    base.intent ||
    defaultForkRedesignIntent(detail.pageTitle || detail.forkTitle)

  const items: BriefItem[] = detail.replace ? [] : [...base.items]
  const now = new Date().toISOString()

  const ensureFrame = () => {
    if (items.some((i) => i.kind === 'frame' && i.frameId === detail.forkId)) return
    items.push({
      id: createId('frame'),
      kind: 'frame',
      frameId: detail.forkId,
      title: detail.forkTitle,
      detail: 'Base · Lab HTML fork',
      createdAt: now
    })
  }

  const ensurePage = () => {
    if (!detail.sourcePageId) return
    if (items.some((i) => i.kind === 'page' && i.pageId === detail.sourcePageId)) return
    items.push({
      id: createId('page'),
      kind: 'page',
      pageId: detail.sourcePageId,
      title: detail.pageTitle || detail.sourcePageId,
      route: detail.pageRoute,
      detail: 'Reference base · fork then redesign',
      createdAt: now
    })
  }

  const ensureColor = (hex: string, title: string, role: string) => {
    if (items.some((i) => i.kind === 'color' && i.hex.toUpperCase() === hex.toUpperCase())) return
    items.push({
      id: createId('color'),
      kind: 'color',
      hex: hex.toUpperCase(),
      title,
      role,
      createdAt: now
    })
  }

  const ensureComponent = (name: string) => {
    if (items.some((i) => i.kind === 'component' && i.componentName === name)) return
    items.push({
      id: createId('comp'),
      kind: 'component',
      packageName: '@scalably/ui',
      componentName: name,
      title: name,
      createdAt: now
    })
  }

  ensureFrame()
  ensurePage()
  for (const c of detail.colors || DEFAULT_FORK_REDESIGN_COLORS) {
    ensureColor(c.hex, c.title, c.role)
  }
  for (const name of detail.components || DEFAULT_FORK_REDESIGN_COMPONENTS) {
    ensureComponent(name)
  }

  return {
    ...base,
    flow: 'redesign-page',
    intent,
    interactive: true,
    viewports: ['desktop', 'tablet', 'mobile'],
    screens: [],
    items,
    updatedAt: now
  }
}

export function requestPrepareRedesign(detail: PrepareRedesignDetail) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(PREPARE_REDESIGN_EVENT, { detail }))
  window.dispatchEvent(new Event('scalably-open-brief'))
  window.setTimeout(() => {
    window.dispatchEvent(new Event(FOCUS_BRIEF_INTENT_EVENT))
  }, 120)
}

/** Resolve fork + catalog meta, then open redesign-page Brief ready for Run AI. */
export function prepareForkRedesignFromId(
  forkId: string,
  opts?: { replace?: boolean; intent?: string }
): boolean {
  const fork = getFork(forkId)
  if (!fork) return false
  const meta = PAGES_CATALOG.find((p) => p.id === fork.sourcePageId)
  const pageTitle = meta?.title || fork.sourcePageId
  const strongDefault =
    fork.sourcePageId === DEMO_COMPLEX_PAGE_ID
      ? dashboardDemoRedesignIntent()
      : defaultForkRedesignIntent(pageTitle)
  // Prefer explicit opts, else a full redesign pack. Short fork notes from the
  // optional post-Fork prompt are appended — they must not wipe the power path.
  const note = (fork.intent || '').trim()
  const intent =
    opts?.intent ||
    (note.length >= 80 ? note : note ? `${strongDefault} Designer notes: ${note}` : strongDefault)
  requestPrepareRedesign({
    forkId: fork.id,
    forkTitle: fork.title || fork.shortLabel,
    sourcePageId: fork.sourcePageId,
    pageTitle,
    pageRoute: meta?.route,
    intent,
    replace: opts?.replace ?? true
  })
  return true
}
