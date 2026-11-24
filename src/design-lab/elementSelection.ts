/**
 * Multi-element selection helpers for Design Lab (Figma-like Cmd/Ctrl + Shift).
 */
import type { ElementComputedSpecs } from './elementSpecs'

export interface ElementSelectOptions {
  /** Cmd (Mac) / Ctrl (Win) + click — toggle membership */
  toggle?: boolean
  /** Shift + click on canvas — add to selection (non-toggle) */
  add?: boolean
  /** Refresh specs of an already-selected node (resize / inspector) without collapsing multi-select */
  update?: boolean
}

export type ElementSelectHandler = (
  specs: ElementComputedSpecs | ElementComputedSpecs[] | null,
  opts?: ElementSelectOptions
) => void

export function sameElement(a: ElementComputedSpecs, b: ElementComputedSpecs): boolean {
  if (a.domNode && b.domNode) return a.domNode === b.domNode
  return a.path === b.path && (a.screen?.id ?? '') === (b.screen?.id ?? '')
}

/** Primary = last selected (most recent click), Figma-like. */
export function primaryElement(
  selected: ElementComputedSpecs[]
): ElementComputedSpecs | null {
  return selected.length ? selected[selected.length - 1]! : null
}

export function applyElementSelection(
  prev: ElementComputedSpecs[],
  specs: ElementComputedSpecs | ElementComputedSpecs[] | null,
  opts?: ElementSelectOptions
): ElementComputedSpecs[] {
  if (specs === null) return []
  if (Array.isArray(specs)) {
    // Range / bulk replace — keep order, drop duplicates by DOM node
    const out: ElementComputedSpecs[] = []
    for (const s of specs) {
      if (!out.some((p) => sameElement(p, s))) out.push(s)
    }
    return out
  }
  if (opts?.update) {
    const idx = prev.findIndex((p) => sameElement(p, specs))
    if (idx >= 0) {
      const next = [...prev]
      next[idx] = specs
      return next
    }
    return prev.length > 0 ? prev : [specs]
  }
  if (opts?.toggle) {
    const idx = prev.findIndex((p) => sameElement(p, specs))
    if (idx >= 0) return prev.filter((_, i) => i !== idx)
    return [...prev, specs]
  }
  if (opts?.add) {
    const idx = prev.findIndex((p) => sameElement(p, specs))
    if (idx >= 0) {
      // Already selected → bump to primary
      return [...prev.filter((_, i) => i !== idx), specs]
    }
    return [...prev, specs]
  }
  return [specs]
}
