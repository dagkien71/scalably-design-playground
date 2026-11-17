import React from 'react'
import type { LabFrame } from './types'
import WelcomeFrame from './frames/WelcomeFrame'
import TokensShowcaseFrame from './frames/TokensShowcaseFrame'
import AccountSettingsV2Frame from './frames/AccountSettingsV2Frame'
import ItemDetailV2Frame from './frames/ItemDetailV2Frame'
import MemberCardListV2Frame from './frames/MemberCardListV2Frame'
import MgmtProjectsV2Frame from './frames/MgmtProjectsV2Frame'
import HtmlForkFrame from './frames/HtmlForkFrame'
import GeneratingSkeletonFrame from './frames/GeneratingSkeletonFrame'
import { loadForks } from './forks'
import { loadFrameMeta, resolveSourceFrameId } from './frameMeta'
import { loadGeneratingSessions } from './generating'

/**
 * Static design frames.
 * AI rule: add Component under frames/, then one entry below — never touch cloned-pages/.
 */
export const LAB_FRAMES: LabFrame[] = [
  {
    id: 'welcome',
    title: 'Welcome · Empty artboard',
    shortLabel: 'Welcome',
    version: 'v1',
    notes: 'Starter canvas for new UI prompts',
    Component: WelcomeFrame
  },
  {
    id: 'tokens-showcase',
    title: 'Tokens Showcase',
    shortLabel: 'Tokens',
    version: 'v1',
    referencePageId: 'community-147',
    notes: 'Brand swatches + sample pass pattern',
    Component: TokensShowcaseFrame
  },
  {
    id: 'item-detail-v2',
    title: 'Shop Item Detail v2',
    shortLabel: 'Item Detail',
    version: 'v2',
    referencePageId: 'auth-shop-item-detail',
    notes: 'Brief redesign — Button, Tabs, TabItem, interactive Get Now',
    Component: ItemDetailV2Frame
  },
  {
    id: 'member-card-list-v2',
    title: 'Member Cards · List v2',
    shortLabel: 'Member Cards',
    version: 'v2',
    referencePageId: 'community-147',
    notes: 'Brief redesign — Card, AvatarGroup, Button, TabItem, LoadingSpinner, search/filter/modal',
    Component: MemberCardListV2Frame
  },
  {
    id: 'account-settings-v2',
    title: 'Account Settings v2',
    shortLabel: 'Settings',
    version: 'v2',
    referencePageId: 'auth-settings',
    notes: 'Brief redesign — TabItem, Card, AvatarGroup, Button, LoadingSpinner, LabModal',
    Component: AccountSettingsV2Frame
  },
  {
    id: 'mgmt-projects-v2',
    title: 'Management · Projects v2',
    shortLabel: 'Mgmt Projects',
    version: 'v2',
    referencePageId: 'auth-community-147-projects',
    notes: 'Brief redesign — Table, Modal+Stepper create flow, @scalably/ui',
    Component: MgmtProjectsV2Frame
  }
]

function findStaticFrame(id: string): LabFrame | undefined {
  return LAB_FRAMES.find((f) => f.id === id)
}

function forksAsFrames(): LabFrame[] {
  return loadForks().map((f) => ({
    id: f.id,
    title: f.title,
    shortLabel: f.shortLabel,
    referencePageId: f.sourcePageId,
    version: 'fork',
    notes: f.intent || `Forked from ${f.sourcePageId}`,
    Component: function ForkFrameBound() {
      return React.createElement(HtmlForkFrame, { forkId: f.id })
    }
  }))
}

function duplicatesAsFrames(): LabFrame[] {
  const meta = loadFrameMeta()
  return meta.duplicates
    .map((d) => {
      const sourceId = resolveSourceFrameId(d.sourceFrameId)
      const source = findStaticFrame(sourceId)
      if (!source) return null
      return {
        id: d.id,
        title: d.title,
        shortLabel: d.shortLabel,
        version: d.version,
        referencePageId: source.referencePageId,
        notes: `Copy of ${source.shortLabel}`,
        Component: source.Component
      } satisfies LabFrame
    })
    .filter(Boolean) as LabFrame[]
}

function generatingAsFrames(): LabFrame[] {
  return loadGeneratingSessions().map((s) => ({
    id: s.id,
    title: s.title,
    shortLabel: s.shortLabel,
    version: 'live',
    referencePageId: s.referencePageId,
    notes: s.intent || 'AI generating…',
    Component: function GeneratingBound() {
      return React.createElement(GeneratingSkeletonFrame, { sessionId: s.id })
    }
  }))
}

function applyRename(frame: LabFrame): LabFrame {
  const rename = loadFrameMeta().renames[frame.id]
  if (!rename) return frame
  return { ...frame, title: rename.title, shortLabel: rename.shortLabel }
}

/** Generating + forks + duplicates + static, with rename/hide applied. */
export function getAllLabFrames(): LabFrame[] {
  const hidden = new Set(loadFrameMeta().hidden)
  const generating = generatingAsFrames()
  const staticVisible = LAB_FRAMES.filter((f) => !hidden.has(f.id)).map(applyRename)
  const dups = duplicatesAsFrames()
    .filter((f) => !hidden.has(f.id))
    .map(applyRename)
  const forks = forksAsFrames()
    .filter((f) => !hidden.has(f.id))
    .map(applyRename)
  return [...generating, ...forks, ...dups, ...staticVisible]
}

export function getLabFrame(id: string | null | undefined): LabFrame {
  const all = getAllLabFrames()
  return all.find((f) => f.id === id) || getAllLabFrames()[0] || LAB_FRAMES[0]
}

export function isLabFrameId(id: string | null | undefined): boolean {
  if (!id) return false
  return getAllLabFrames().some((f) => f.id === id)
}
