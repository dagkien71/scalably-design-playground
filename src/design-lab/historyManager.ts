/**
 * Ultra-lightweight Undo / Redo History Manager for Design Lab manual overrides
 * Uses Delta CSS Text Patches (~50-100 bytes per record) with a fixed 30-step Ring Buffer.
 * Zero RAM leak risk: bounded array size, validates node presence, no DOM tree clones.
 */

export interface HistoryRecord {
  node: HTMLElement
  prevCssText: string
  nextCssText: string
  description?: string
  timestamp: number
}

const MAX_HISTORY = 30

class HistoryManager {
  private undoStack: HistoryRecord[] = []
  private redoStack: HistoryRecord[] = []
  private listeners: Set<() => void> = new Set()

  /**
   * Record a manual change
   */
  public record(node: HTMLElement, prevCssText: string, nextCssText: string, description?: string) {
    if (prevCssText === nextCssText) return
    if (!document.contains(node)) return

    this.undoStack.push({
      node,
      prevCssText,
      nextCssText,
      description,
      timestamp: Date.now()
    })

    if (this.undoStack.length > MAX_HISTORY) {
      this.undoStack.shift() // Drop oldest entry to maintain bounded memory
    }

    // Any new action clears redo stack
    this.redoStack = []
    this.notify()
  }

  /**
   * Undo last action
   */
  public undo(): boolean {
    const record = this.undoStack.pop()
    if (!record) return false

    if (document.contains(record.node)) {
      record.node.style.cssText = record.prevCssText
    }

    this.redoStack.push(record)
    if (this.redoStack.length > MAX_HISTORY) {
      this.redoStack.shift()
    }

    this.notify()
    this.broadcastEvent('scalably-history-undo', record)
    return true
  }

  /**
   * Redo last undone action
   */
  public redo(): boolean {
    const record = this.redoStack.pop()
    if (!record) return false

    if (document.contains(record.node)) {
      record.node.style.cssText = record.nextCssText
    }

    this.undoStack.push(record)
    if (this.undoStack.length > MAX_HISTORY) {
      this.undoStack.shift()
    }

    this.notify()
    this.broadcastEvent('scalably-history-redo', record)
    return true
  }

  public canUndo(): boolean {
    return this.undoStack.length > 0
  }

  public canRedo(): boolean {
    return this.redoStack.length > 0
  }

  public clear() {
    this.undoStack = []
    this.redoStack = []
    this.notify()
  }

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  private notify() {
    this.listeners.forEach((fn) => {
      try {
        fn()
      } catch {
        /* ignore */
      }
    })
  }

  private broadcastEvent(name: string, record: HistoryRecord) {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent(name, {
          detail: {
            node: record.node,
            prevCssText: record.prevCssText,
            nextCssText: record.nextCssText
          }
        })
      )
    }
  }
}

export const designHistory = new HistoryManager()

/**
 * Global Keyboard Shortcut Hook: Ctrl+Z (Undo) and Ctrl+Y / Ctrl+Shift+Z (Redo)
 */
export function setupGlobalHistoryShortcuts() {
  if (typeof window === 'undefined') return () => {}

  const handleKeyDown = (e: KeyboardEvent) => {
    // Never intercept typing in forms/inputs
    const activeTag = (document.activeElement?.tagName || '').toUpperCase()
    const isInput =
      activeTag === 'INPUT' ||
      activeTag === 'TEXTAREA' ||
      activeTag === 'SELECT' ||
      (document.activeElement as HTMLElement)?.isContentEditable

    if (isInput) return

    const isCtrl = e.ctrlKey || e.metaKey

    if (isCtrl && !e.altKey) {
      if (e.key === 'z' || e.key === 'Z') {
        if (e.shiftKey) {
          // Ctrl + Shift + Z => Redo
          if (designHistory.canRedo()) {
            e.preventDefault()
            e.stopPropagation()
            designHistory.redo()
          }
        } else {
          // Ctrl + Z => Undo
          if (designHistory.canUndo()) {
            e.preventDefault()
            e.stopPropagation()
            designHistory.undo()
          }
        }
      } else if (e.key === 'y' || e.key === 'Y') {
        // Ctrl + Y => Redo
        if (designHistory.canRedo()) {
          e.preventDefault()
          e.stopPropagation()
          designHistory.redo()
        }
      }
    }
  }

  window.addEventListener('keydown', handleKeyDown, true)
  return () => window.removeEventListener('keydown', handleKeyDown, true)
}
