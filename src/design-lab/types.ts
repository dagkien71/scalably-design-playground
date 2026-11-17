import type { ComponentType } from 'react'

export type LabFrameId = string

export interface LabFrameMeta {
  id: LabFrameId
  title: string
  shortLabel: string
  /** Optional link to a Reference clone page id for split compare */
  referencePageId?: string
  version?: string
  notes?: string
}

export interface LabFrame extends LabFrameMeta {
  Component: ComponentType
}
