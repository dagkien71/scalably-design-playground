/** Design Brief — designer intent pack for AI (not a shopping cart). */

export type BriefItemKind =
  | 'goal'
  | 'color'
  | 'component'
  | 'page'
  | 'frame'
  | 'image'
  | 'token'
  | 'link'
  | 'note'

/** Product workflows: redesign existing screen, create new screen/flow, or design isolated UI component/modal. */
export type BriefFlowId = 'redesign-page' | 'new-screen' | 'ui-component'

/** Target surfaces for the Brief deliverable (multi-select). */
export type BriefViewportId = 'desktop' | 'mobile' | 'tablet'

export type BriefThinkingMode = 'thinking' | 'fast'

export function normalizeBriefThinkingMode(raw: unknown): BriefThinkingMode {
  return raw === 'fast' ? 'fast' : 'thinking'
}

export const BRIEF_VIEWPORT_META: Record<
  BriefViewportId,
  { label: string; labHint: string }
> = {
  desktop: { label: 'Desktop', labHint: '~1280' },
  mobile: { label: 'Mobile', labHint: '~390' },
  tablet: { label: 'Tablet', labHint: '~768' }
}

export const BRIEF_VIEWPORT_IDS: BriefViewportId[] = ['desktop', 'mobile', 'tablet']

export function normalizeBriefViewports(raw: unknown): BriefViewportId[] {
  const allowed = new Set<BriefViewportId>(BRIEF_VIEWPORT_IDS)
  const list = Array.isArray(raw)
    ? raw.filter((v): v is BriefViewportId => typeof v === 'string' && allowed.has(v as BriefViewportId))
    : []
  const unique = [...new Set(list)]
  return unique.length ? unique : ['desktop', 'tablet', 'mobile']
}

/** Legacy Brief flows (pre-simplify) → map into the supported ids. */
const LEGACY_FLOW_MAP: Record<string, BriefFlowId> = {
  'redesign-page': 'redesign-page',
  'new-screen': 'new-screen',
  'ui-component': 'ui-component',
  component: 'ui-component',
  modal: 'ui-component',
  popup: 'ui-component',
  'compose-components': 'ui-component',
  'restyle-tokens': 'redesign-page',
  custom: 'redesign-page'
}

export function normalizeBriefFlow(flow: unknown): BriefFlowId {
  if (typeof flow === 'string' && flow in LEGACY_FLOW_MAP) {
    return LEGACY_FLOW_MAP[flow]
  }
  return 'redesign-page'
}

export interface BriefItemBase {
  id: string
  kind: BriefItemKind
  title: string
  detail?: string
  createdAt: string
  pinned?: boolean
}

export interface BriefColorItem extends BriefItemBase {
  kind: 'color'
  hex: string
  role?: string
}

export interface BriefComponentItem extends BriefItemBase {
  kind: 'component'
  packageName: string
  componentName: string
}

export interface BriefPageItem extends BriefItemBase {
  kind: 'page'
  pageId: string
  route?: string
}

export interface BriefFrameItem extends BriefItemBase {
  kind: 'frame'
  frameId: string
}

export interface BriefImageItem extends BriefItemBase {
  kind: 'image'
  src: string
  alt?: string
  workspacePath?: string
}

export interface BriefTokenItem extends BriefItemBase {
  kind: 'token'
  tokenKey: string
  tokenValue: string
}

export interface BriefLinkItem extends BriefItemBase {
  kind: 'link'
  url: string
}

export interface BriefGoalItem extends BriefItemBase {
  kind: 'goal'
}

export interface BriefNoteItem extends BriefItemBase {
  kind: 'note'
}

export type BriefItem =
  | BriefGoalItem
  | BriefColorItem
  | BriefComponentItem
  | BriefPageItem
  | BriefFrameItem
  | BriefImageItem
  | BriefTokenItem
  | BriefLinkItem
  | BriefNoteItem

export interface DesignBrief {
  version: 1
  updatedAt: string
  /** Active flow / recipe that shapes the AI prompt */
  flow: BriefFlowId
  /** Freeform primary instruction (always shown first to AI) */
  intent: string
  /**
   * When true, AI should wire working UI (modals, forms, pagination, toggles).
   * When false/undefined, visual mock is enough — controls may be non-functional.
   */
  interactive?: boolean
  /**
   * AI Execution Mode:
   * - 'thinking': Deep planning — reads UI Root clones, SCALABLY_REUSE_RULES.md, linked docs, & Visual QA.
   * - 'fast': No-thinking rapid mode — surgical UI edit with @scalably/ui tokens + quick tsc only.
   */
  thinkingMode?: BriefThinkingMode
  /**
   * Target viewports for the deliverable. Multi-select.
   * Default: desktop + mobile. AI should cover every listed viewport (responsive frame
   * and/or separate Lab artboards at matching widths).
   */
  viewports?: BriefViewportId[]
  /**
   * Named screens for a **new-screen** flow pack (no Reference required).
   * Studio spawns one Lab skeleton per entry when generation starts.
   */
  screens?: string[]
  /** Attached Artboard Slot on Canvas to receive the new screen (preserves base screens untouched). */
  targetSlot?: {
    id: string
    title: string
    width: number
    height: number
    preset?: string
  }
  items: BriefItem[]
}

export function normalizeBriefScreens(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  const out: string[] = []
  for (const v of raw) {
    if (typeof v !== 'string') continue
    const t = v.trim()
    if (!t || out.includes(t)) continue
    out.push(t)
  }
  return out
}

export const BRIEF_FLOW_META: Record<
  BriefFlowId,
  { label: string; hint: string; promptLead: string }
> = {
  'redesign-page': {
    label: 'Redesign page',
    hint: 'Usually 1 screen (or a tight pair)',
    promptLead:
      'Fork Reference→Lab if base listed, then redesign close to the original. Full product parity — do not drop titles, copy, fields, or controls. Apply Brief Items on the existing structure. Prefer one base screen unless Intent asks for a pair.'
  },
  'new-screen': {
    label: 'New screen',
    hint: 'New UI / flow — Intent names the screens; Reference is optional',
    promptLead:
      'New Lab UI or multi-screen flow from Intent (+ Items). Reference Base is optional (pattern only). If Intent lists N screens/steps, create N Lab frames with shared visual language — do not require Reference clones that do not exist yet.'
  },
  'ui-component': {
    label: 'UI Component / Modal',
    hint: 'Component / Modal / Popup đơn lẻ — chỉ code component, không code cả trang',
    promptLead:
      'Component-only design: Focus EXCLUSIVELY on coding the requested UI component/popup itself. Do NOT code a full page, mock background, or fake dashboard around it. Render the component centered on a clean canvas with interactive states (open/close/variants). Register in registry.ts with group: "components".'
  }
}

export function createId(prefix = 'b'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

/** Input for addItem — keeps discriminant so color/component/page fields type-check. */
export type BriefItemDraft = {
  [K in BriefItem['kind']]: Omit<Extract<BriefItem, { kind: K }>, 'id' | 'createdAt'> & {
    id?: string
  }
}[BriefItem['kind']]
