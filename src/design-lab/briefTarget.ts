import type { DesignBrief, BriefFrameItem, BriefPageItem } from '../brief/types'
import { getAllLabFrames } from './registry'
import { getFrameGroupKey } from './boardLayout'
import type { PromptHistoryEntry } from '../brief/promptHistory'
import { getActiveTargetSlot } from './slots'

export interface BriefTargetResult {
  isExistingRedesign: boolean
  targetFrameId?: string
  targetFrameIds?: string[]
  titles?: string[]
  group: string
  isNewGroup: boolean
}

/**
 * Detect whether the incoming Brief redesigns an existing screen in Lab,
 * or requires a brand new deliverable (new screen flow, UI component, or non-Lab clone redesign).
 * Supports single screen or multi-screen packs (all screens in brief will be targeted).
 */
export function detectBriefTarget(
  brief: DesignBrief,
  latest?: PromptHistoryEntry | null
): BriefTargetResult {
  // 0. If user has an active target slot, they want to generate into that slot as an independent screen!
  // NEVER treat as an in-place redesign that replaces the base screen in-place.
  const activeSlot = getActiveTargetSlot() || brief.targetSlot
  if (activeSlot) {
    const screenTitles =
      brief.flow === 'new-screen' && (brief.screens?.length || 0) > 0 ? [...brief.screens!] : []
    const titles = screenTitles.length ? screenTitles : [activeSlot.title || 'Slot Design']
    return {
      isExistingRedesign: false,
      targetFrameId: undefined,
      targetFrameIds: undefined,
      titles,
      group: titles.length > 1 ? 'gen:slot-flow' : 'slots',
      isNewGroup: titles.length > 1
    }
  }

  const allLabFrames = getAllLabFrames({ includeRevealTargets: true })

  // 1. Look for explicit frame items in brief items (supports 1 or multiple screens!)
  const frameItems = brief.items.filter((i): i is BriefFrameItem => i.kind === 'frame')
  if (frameItems.length > 0) {
    const validPairs = frameItems
      .map((it) => {
        const match = allLabFrames.find((f) => f.id === it.frameId)
        return match ? { item: it, frame: match } : null
      })
      .filter((p): p is { item: BriefFrameItem; frame: (typeof allLabFrames)[0] } => Boolean(p))

    if (validPairs.length > 0) {
      return {
        isExistingRedesign: true,
        targetFrameId: validPairs[0].frame.id,
        targetFrameIds: validPairs.map((p) => p.frame.id),
        titles: validPairs.map((p) => p.item.title || p.frame.title || p.frame.shortLabel || p.frame.id),
        group: getFrameGroupKey(validPairs[0].frame),
        isNewGroup: false
      }
    }
  }

  // 2. Look for page items that match existing Lab frames
  const pageItems = brief.items.filter((i): i is BriefPageItem => i.kind === 'page')
  if (pageItems.length > 0) {
    const validPairs = pageItems
      .map((it) => {
        const match = allLabFrames.find(
          (f) => f.id === it.pageId || f.referencePageId === it.pageId
        )
        return match ? { item: it, frame: match } : null
      })
      .filter((p): p is { item: BriefPageItem; frame: (typeof allLabFrames)[0] } => Boolean(p))

    if (validPairs.length > 0) {
      return {
        isExistingRedesign: true,
        targetFrameId: validPairs[0].frame.id,
        targetFrameIds: validPairs.map((p) => p.frame.id),
        titles: validPairs.map((p) => p.item.title || p.frame.title || p.frame.shortLabel || p.frame.id),
        group: getFrameGroupKey(validPairs[0].frame),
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
        targetFrameIds: [match.id],
        titles: [match.title || match.shortLabel || match.id],
        group: getFrameGroupKey(match),
        isNewGroup: false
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
