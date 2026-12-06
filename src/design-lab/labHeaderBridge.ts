import type { LabFrame } from './types'
import type { WorkspaceId } from './workspaces'

export interface LabHeaderSnapshot {
  viewMode: 'board' | 'focus'
  commentMode: boolean
  openCommentCount: number
  connectorCount: number
  frames: LabFrame[]
  activeFrame: LabFrame | null
}

export interface LabHeaderActions {
  setViewMode: (m: 'board' | 'focus') => void
  toggleCommentMode: () => void
  openPrototype: () => void
  selectWorkspace: (wsId: WorkspaceId) => void
  applyViewportPreset: (vp: 'desktop' | 'tablet' | 'mobile') => void
  getExportTargetElement: () => HTMLElement | null
  ensureBoardMode: () => void
}

export const LAB_CHROME_THEME_EVENT = 'scalably-lab-chrome-theme-changed'
