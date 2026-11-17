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

export type BriefFlowId =
  | 'redesign-page'
  | 'new-screen'
  | 'compose-components'
  | 'restyle-tokens'
  | 'custom'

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
  items: BriefItem[]
}

export const BRIEF_FLOW_META: Record<
  BriefFlowId,
  { label: string; hint: string; promptLead: string }
> = {
  'redesign-page': {
    label: 'Redesign page',
    hint: 'Fork Reference → Lab trước, rồi redesign trên fork',
    promptLead: 'Fork Reference→Lab if base listed, then redesign. Keep product intent.'
  },
  'new-screen': {
    label: 'New screen',
    hint: 'Tạo màn mới trong Lab từ Brief',
    promptLead: 'New Lab screen from Brief; optional fork if Reference base listed.'
  },
  'compose-components': {
    label: 'Compose UI',
    hint: 'Ghép các component đã chọn thành một layout',
    promptLead: 'Compose listed @scalably/ui + colors/images into one Lab layout.'
  },
  'restyle-tokens': {
    label: 'Restyle tokens',
    hint: 'Áp màu / token mới lên UI hiện có',
    promptLead: 'Fork if Reference base listed, then restyle via colors/tokens.'
  },
  custom: {
    label: 'Custom',
    hint: 'Chỉ theo intent + items',
    promptLead: 'Follow Intent + Items; fork first if Reference base listed.'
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
