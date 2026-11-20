import type { DesignBrief, BriefFrameItem, BriefPageItem } from '../brief/types'
import { getAllLabFrames } from './registry'
import { getFrameGroupKey } from './boardLayout'
import type { PromptHistoryEntry } from '../brief/promptHistory'

export interface BriefTargetResult {
  isExistingRedesign: boolean
  targetFrameId?: string
  group: string
  isNewGroup: boolean
}

/**
 * Detect whether the incoming Brief redesigns an existing screen in Lab,
 * or requires a brand new deliverable (new screen flow, UI component, or non-Lab clone redesign).
 */
export function detectBriefTarget(
  brief: DesignBrief,
  latest?: PromptHistoryEntry | null
): BriefTargetResult {
  const allLabFrames = getAllLabFrames({ includeRevealTargets: true })

  if (brief.flow === 'redesign-page') {
    // 1. Look for explicit frame item in brief items
    const frameItem = brief.items.find((i): i is BriefFrameItem => i.kind === 'frame')
    if (frameItem) {
      const match = allLabFrames.find((f) => f.id === frameItem.frameId)
      if (match) {
        return {
          isExistingRedesign: true,
          targetFrameId: match.id,
          group: getFrameGroupKey(match),
          isNewGroup: false
        }
      }
    }

    // 2. Look for page item that matches an existing Lab frame
    const pageItem = brief.items.find((i): i is BriefPageItem => i.kind === 'page')
    if (pageItem) {
      const match = allLabFrames.find(
        (f) => f.id === pageItem.pageId || f.referencePageId === pageItem.pageId
      )
      if (match) {
        return {
          isExistingRedesign: true,
          targetFrameId: match.id,
          group: getFrameGroupKey(match),
          isNewGroup: false
        }
      }
    }

    // 3. Look for referencePageId in latest prompt
    const latestRefPage = (latest as any)?.referencePageId
    if (latestRefPage) {
      const match = allLabFrames.find(
        (f) => f.id === latestRefPage || f.referencePageId === latestRefPage
      )
      if (match) {
        return {
          isExistingRedesign: true,
          targetFrameId: match.id,
          group: getFrameGroupKey(match),
          isNewGroup: false
        }
      }
    }
  }

  // Case B: New UI, new component, or redesign of a screen NOT in Lab -> Create a new group at the bottom!
  let groupKey = 'gen:new-flow'
  if (brief.flow === 'ui-component') {
    const compName = brief.intent.trim() || 'UI Component'
    const slug = compName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 20) || 'component'
    groupKey = `gen:comp-${slug}`
  } else if (brief.flow === 'new-screen') {
    const rawName = brief.screens?.[0] || brief.intent || 'new-flow'
    const slug = rawName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 20) || 'flow'
    groupKey = `gen:flow-${slug}`
  } else {
    // Redesign of a cloned page not yet in Lab
    const rawName = brief.intent || 'new-redesign'
    const slug = rawName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 20) || 'redesign'
    groupKey = `gen:page-${slug}`
  }

  return {
    isExistingRedesign: false,
    targetFrameId: undefined,
    group: groupKey,
    isNewGroup: true
  }
}
