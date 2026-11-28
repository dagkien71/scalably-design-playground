import React, { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, ClipboardCopy, Component, Download, FileCode2, Image as ImageIcon, Layers, Loader2, Send } from 'lucide-react'
import {
  clearFigmaSyncQueue,
  copyFigmaComponentPayload,
  copyFigmaSvgToClipboard,
  downloadFigmaSvg,
  downloadPngFromSvg,
  findLabFrameRootElement,
  getFigmaSyncStatus,
  pushFigmaLibrarySetupToPlugin,
  pushFigmaScreenToPlugin,
  type FigmaSyncStatus
} from './exportToFigma'
import { showPlaygroundToast } from '../utils/toast'

interface WorkspaceFrameRef {
  id: string
  name: string
}

interface Props {
  /** Human-readable name of the current screen/frame */
  targetName: string
  /** Optional Lab frame id (stored in component payload for mapping demos) */
  frameId?: string
  /** Resolves the live DOM root element to capture */
  getTargetElement: () => HTMLElement | null
  /** Optional list of all screens in the active workspace for 1-click batch push */
  workspaceFrames?: WorkspaceFrameRef[]
  /** Switches canvas to Board mode so all workspace artboards are mounted before batch push */
  onEnsureBoardMode?: () => void
  /** Optional dark-bar styling (used inside StudioTopNav for Web UI Reference mode) */
  variant?: 'lab' | 'dark-nav'
}

export function FigmaExportMenu({
  targetName,
  frameId,
  getTargetElement,
  workspaceFrames,
  onEnsureBoardMode,
  variant = 'lab'
}: Props) {
  const [open, setOpen] = useState(false)
  const [busyAction, setBusyAction] = useState<
    'push' | 'push-all' | 'setup-5' | 'svg' | 'copy' | 'png' | 'component' | null
  >(null)
  const [batchProgress, setBatchProgress] = useState<{ done: number; total: number } | null>(null)
  const [fullHeight, setFullHeight] = useState(true)
  const [justCopied, setJustCopied] = useState(false)
  const [syncStatus, setSyncStatus] = useState<FigmaSyncStatus>({ pluginOnline: false, pluginTarget: null })
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true
    const checkStatus = async () => {
      const st = await getFigmaSyncStatus()
      if (active) setSyncStatus(st)
    }
    checkStatus()
    const timer = window.setInterval(checkStatus, open ? 1500 : 4000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('mousedown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const runExport = async (
    action: 'push' | 'push-all' | 'setup-5' | 'svg' | 'copy' | 'png' | 'component'
  ) => {
    if (busyAction) return
    if (action === 'push-all') {
      const list = workspaceFrames || []
      if (!list.length) {
        showPlaygroundToast('Không có màn hình nào trong workspace hiện tại.', 'warning')
        return
      }
      setBusyAction('push-all')
      setBatchProgress({ done: 0, total: list.length })
      setOpen(false)
      try {
        onEnsureBoardMode?.()
        // Disable Board viewport culling so ALL off-screen artboards mount their real DOM
        window.dispatchEvent(new CustomEvent('scalably-lab-export-mount-all', { detail: true }))
        // Wait for every workspace artboard to mount real content (not culled placeholder)
        const waitDeadline = Date.now() + 3000
        while (Date.now() < waitDeadline) {
          const mounted = list.filter((f) => {
            const el = findLabFrameRootElement(f.id)
            return !!el && el.querySelectorAll('[data-figma-component], [data-figma-sync-target], button, h1, h2').length > 0
          }).length
          if (mounted >= list.length) break
          await new Promise((r) => setTimeout(r, 140))
        }
        // Let mock data hooks, ResizeObserver & images settle across all newly un-culled frames
        await new Promise((r) => setTimeout(r, 900))

        // Clear any stale queued jobs before starting a fresh workspace batch
        await clearFigmaSyncQueue()

        // Step 1: Create/ensure all 6 shared Main Components first
        const libRes = await pushFigmaLibrarySetupToPlugin()
        const isOnline = !!(libRes.pluginOnline || libRes.autoLaunched || libRes.ack?.ok)

        let pushedCount = 0
        let totalInstances = 0
        let skippedCount = 0

        for (let i = 0; i < list.length; i++) {
          const item = list[i]
          const el = findLabFrameRootElement(item.id)
          if (!el) {
            skippedCount++
            setBatchProgress({ done: i + 1, total: list.length })
            continue
          }
          const res = await pushFigmaScreenToPlugin(el, {
            name: item.name,
            frameId: item.id,
            fullHeight,
            skipClipboard: true,
            waitForAckMs: isOnline ? 3500 : 0
          })
          pushedCount++
          if (res.ack?.instanceCount) {
            totalInstances += res.ack.instanceCount
          } else if (res.payload.kind === 'scalably-lab-figma-screen') {
            totalInstances += res.payload.instances.length
          }
          setBatchProgress({ done: i + 1, total: list.length })
        }

        setJustCopied(true)
        setTimeout(() => setJustCopied(false), 2200)
        if (isOnline) {
          showPlaygroundToast(
            `Đã đẩy 6 Main Components + ${pushedCount}/${list.length} màn hình (${totalInstances} instances) lên Figma!`,
            'success'
          )
        } else {
          showPlaygroundToast(
            `Đã xếp hàng 6 Main Components + ${pushedCount} màn hình (${totalInstances} instances)${skippedCount ? `, bỏ qua ${skippedCount}` : ''}. Mở plugin “Import” trên Figma Desktop để tự động nhận tất cả!`,
            'info'
          )
        }
      } catch (err) {
        console.error('[FigmaExportMenu] Batch push failed:', err)
        showPlaygroundToast('Đẩy hàng loạt lên Figma thất bại.', 'warning')
      } finally {
        window.dispatchEvent(new CustomEvent('scalably-lab-export-mount-all', { detail: false }))
        setBusyAction(null)
        setBatchProgress(null)
      }
      return
    }
    if (action === 'setup-5') {
      setBusyAction('setup-5')
      try {
        const res = await pushFigmaLibrarySetupToPlugin()
        if (res.ack?.ok) {
          const where = `${res.ack.fileName || 'Figma'} / ${res.ack.pageName || 'Page'}`
          showPlaygroundToast(`Đã tạo 6 Main Components trên ${where}!`, 'success')
        } else if (res.ack && !res.ack.ok) {
          showPlaygroundToast(`Figma Plugin báo lỗi: ${res.ack.error || 'Unknown'}`, 'warning')
        } else if (res.pluginOnline || res.autoLaunched) {
          showPlaygroundToast('Đã mở plugin & gửi lệnh tạo 6 Main Components sang Figma!', 'success')
        } else {
          showPlaygroundToast('Đã xếp hàng tạo 6 Main Components. Hãy mở plugin Import trên Figma!', 'info')
        }
        setOpen(false)
      } catch (err) {
        console.error('[FigmaExportMenu] Setup 6 components failed:', err)
        showPlaygroundToast('Tạo 6 Main Components thất bại.', 'warning')
      } finally {
        setBusyAction(null)
      }
      return
    }
    const el = getTargetElement()
    if (!el) {
      showPlaygroundToast('Không tìm thấy màn hình để export.', 'warning')
      return
    }

    setBusyAction(action)
    try {
      // Let React paint loading spinner before synchronous DOM layout measurement
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))

      const opts = {
        name: targetName || 'scalably-screen',
        fullHeight
      }

      if (action === 'push') {
        const res = await pushFigmaScreenToPlugin(el, { ...opts, frameId })
        setJustCopied(true)
        setTimeout(() => setJustCopied(false), 1800)
        if (res.ack?.ok) {
          const where = `${res.ack.fileName || 'Figma'} / ${res.ack.pageName || 'Page'}`
          showPlaygroundToast(
            `Đã đẩy “${res.ack.name || targetName}” (${res.ack.instanceCount || 0} instances) lên ${where}!`,
            'success'
          )
        } else if (res.ack && !res.ack.ok) {
          showPlaygroundToast(`Figma Plugin báo lỗi: ${res.ack.error || 'Unknown'}`, 'warning')
        } else if (res.pluginOnline || res.autoLaunched) {
          const where = res.pluginTarget
            ? `${res.pluginTarget.fileName} / ${res.pluginTarget.pageName}`
            : 'Figma Desktop'
          showPlaygroundToast(`Đã mở plugin & gửi sang ${where}!`, 'success')
        } else if (res.needsAccessibility) {
          showPlaygroundToast(
            'macOS chưa cấp quyền Accessibility để tự bấm menu Figma (System Settings → Privacy & Security → Accessibility). Hoặc mở sẵn plugin Import 1 lần!',
            'warning'
          )
        } else {
          showPlaygroundToast(
            'Đã xếp hàng & copy JSON. Mở plugin “Import” trên Figma Desktop để tự động nhận!',
            'info'
          )
        }
        setOpen(false)
      } else if (action === 'svg') {
        const res = await downloadFigmaSvg(el, opts)
        showPlaygroundToast(
          `Đã xuất ${res.filename} (${res.stats.layers} layers · ${res.stats.texts} text) — kéo thả vào Figma để chỉnh sửa`,
          'success'
        )
        setOpen(false)
      } else if (action === 'copy') {
        const res = await copyFigmaSvgToClipboard(el, opts)
        setJustCopied(true)
        setTimeout(() => setJustCopied(false), 1800)
        showPlaygroundToast(
          `Đã copy SVG (${res.width}×${res.height}) — mở Figma và bấm Ctrl+V để dán trực tiếp!`,
          'success'
        )
        setOpen(false)
      } else if (action === 'component') {
        const { payload } = await copyFigmaComponentPayload(el, {
          ...opts,
          frameId
        })
        setJustCopied(true)
        setTimeout(() => setJustCopied(false), 1800)
        const syncHint =
          payload.kind === 'scalably-lab-figma-screen'
            ? `Screen + ${payload.instances.length} Instance(s)`
            : payload.syncMode === 'instance' && (payload.componentNodeId || payload.componentName)
              ? `Instance → ${payload.componentName || payload.componentNodeId}`
              : 'new Component from SVG'
        showPlaygroundToast(
          `Đã copy JSON (${syncHint}). Mở plugin → Paste from clipboard → Create Screen / Instance (KHÔNG Ctrl+V lên canvas).`,
          'success'
        )
        setOpen(false)
      } else {
        const res = await downloadPngFromSvg(el, opts, 2)
        showPlaygroundToast(`Đã xuất ${res.filename} (@2x)`, 'success')
        setOpen(false)
      }
    } catch (err) {
      console.error('[FigmaExportMenu] Export failed:', err)
      showPlaygroundToast('Export thất bại. Vui lòng thử lại.', 'warning')
    } finally {
      setBusyAction(null)
    }
  }

  const triggerClass =
    variant === 'dark-nav'
      ? 'flex items-center gap-1.5 h-8 px-2.5 rounded-md text-[11px] font-medium bg-[#36499B] hover:bg-[#2E3E84] text-white border border-white/15 transition cursor-pointer shrink-0 select-none box-border'
      : 'flex items-center gap-1.5 h-8 px-2.5 rounded-md text-[11px] font-medium transition cursor-pointer select-none border border-[#36499B]/35 bg-[#36499B]/10 hover:bg-[#36499B]/15 text-[#36499B] dark:bg-[#36499B]/30 dark:border-[#60A5FA]/35 dark:text-blue-200 dark:hover:bg-[#36499B]/45 box-border'

  return (
    <div ref={wrapRef} className="relative shrink-0" data-export-ignore="1">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        disabled={!!busyAction}
        className={triggerClass}
        title="Export UI sang file SVG chỉnh sửa được trên Figma"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {busyAction ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
        ) : justCopied ? (
          <Check className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
        ) : (
          <Download className="w-3.5 h-3.5 shrink-0" />
        )}
        <span>
          {busyAction === 'push-all' && batchProgress
            ? `Pushing ${batchProgress.done}/${batchProgress.total}…`
            : busyAction
              ? 'Exporting…'
              : 'Export Figma'}
        </span>
        <ChevronDown className={`w-3 h-3 opacity-70 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-1.5 w-[300px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#161B26] text-[#232323] dark:text-slate-100 shadow-2xl z-[200] overflow-hidden"
        >
          {/* Header */}
          <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 bg-[#F8FAFF] dark:bg-slate-900/60">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#777E90]">
              Export to Figma
            </div>
            <div className="text-[12px] font-medium text-[#232323] dark:text-white truncate mt-0.5">
              {targetName}
            </div>
          </div>

          {/* Actions */}
          <div className="p-1.5 space-y-0.5">
            <button
              type="button"
              role="menuitem"
              disabled={!!busyAction}
              onClick={() => runExport('push')}
              className="w-full flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-left bg-[#36499B]/8 hover:bg-[#36499B]/15 dark:bg-[#36499B]/20 dark:hover:bg-[#36499B]/35 transition cursor-pointer disabled:opacity-50"
            >
              <span className="mt-0.5 w-7 h-7 rounded-md bg-[#36499B] text-white flex items-center justify-center shrink-0">
                {busyAction === 'push' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-1.5 text-[12px] font-medium text-[#232323] dark:text-white">
                  <span>Push to Figma (1-Click)</span>
                  <span
                    className={`inline-block w-2 h-2 rounded-full shrink-0 ${
                      syncStatus.pluginOnline ? 'bg-[#22BC4D]' : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                  />
                </span>
                <span className="block text-[11px] leading-snug mt-0.5 truncate text-[#777E90]">
                  {syncStatus.pluginOnline && syncStatus.pluginTarget
                    ? `● ${syncStatus.pluginTarget.fileName} / ${syncStatus.pluginTarget.pageName}`
                    : 'Đẩy thẳng Frame + Instance (mở plugin Import để nối)'}
                </span>
              </span>
            </button>

            {workspaceFrames && workspaceFrames.length > 1 && (
              <button
                type="button"
                role="menuitem"
                disabled={!!busyAction}
                onClick={() => runExport('push-all')}
                className="w-full flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-left bg-[#2772F0]/10 hover:bg-[#2772F0]/18 dark:bg-[#2772F0]/20 dark:hover:bg-[#2772F0]/35 transition cursor-pointer disabled:opacity-50"
              >
                <span className="mt-0.5 w-7 h-7 rounded-md bg-[#2772F0] text-white flex items-center justify-center shrink-0">
                  {busyAction === 'push-all' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Layers className="w-3.5 h-3.5" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-medium text-[#232323] dark:text-white">
                    Push All ({workspaceFrames.length} Screens + 6 Mains)
                  </span>
                  <span className="block text-[11px] text-[#777E90] leading-snug mt-0.5">
                    Tạo 6 Main Component dùng chung + đẩy toàn bộ {workspaceFrames.length} màn vào lưới 4 cột Figma
                  </span>
                </span>
              </button>
            )}

            <button
              type="button"
              role="menuitem"
              disabled={!!busyAction}
              onClick={() => runExport('setup-5')}
              className="w-full flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-[#E1EAF8]/60 dark:hover:bg-slate-800 transition cursor-pointer disabled:opacity-50"
            >
              <span className="mt-0.5 w-7 h-7 rounded-md bg-[#36499B]/10 dark:bg-[#36499B]/30 text-[#36499B] dark:text-blue-300 flex items-center justify-center shrink-0">
                {busyAction === 'setup-5' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Component className="w-3.5 h-3.5" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[12px] font-medium text-[#232323] dark:text-white">
                  Create 6 Main Components
                </span>
                <span className="block text-[11px] text-[#777E90] leading-snug mt-0.5">
                  Tạo 6 Main Component dùng chung (Primary/Secondary Btn, Input, Search, Badge, Card)
                </span>
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              disabled={!!busyAction}
              onClick={() => runExport('component')}
              className="w-full flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-[#E1EAF8]/60 dark:hover:bg-slate-800 transition cursor-pointer disabled:opacity-50"
            >
              <span className="mt-0.5 w-7 h-7 rounded-md bg-[#22BC4D]/12 dark:bg-[#22BC4D]/20 text-[#22BC4D] flex items-center justify-center shrink-0">
                {busyAction === 'component' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Component className="w-3.5 h-3.5" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[12px] font-medium text-[#232323] dark:text-white">
                  Copy Screen + Instances (plugin)
                </span>
                <span className="block text-[11px] text-[#777E90] leading-snug mt-0.5">
                  Cả màn + Button map Figma Main → dán trong plugin (không Ctrl+V canvas).
                </span>
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              disabled={!!busyAction}
              onClick={() => runExport('svg')}
              className="w-full flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-[#E1EAF8]/60 dark:hover:bg-slate-800 transition cursor-pointer disabled:opacity-50"
            >
              <span className="mt-0.5 w-7 h-7 rounded-md bg-[#36499B]/10 dark:bg-[#36499B]/30 text-[#36499B] dark:text-blue-300 flex items-center justify-center shrink-0">
                {busyAction === 'svg' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FileCode2 className="w-3.5 h-3.5" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[12px] font-medium text-[#232323] dark:text-white">
                  Download .svg (Figma Editable)
                </span>
                <span className="block text-[11px] text-[#777E90] leading-snug mt-0.5">
                  Tải file vector giữ layer, text, icon, màu — kéo thả vào Figma
                </span>
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              disabled={!!busyAction}
              onClick={() => runExport('copy')}
              className="w-full flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-[#E1EAF8]/60 dark:hover:bg-slate-800 transition cursor-pointer disabled:opacity-50"
            >
              <span className="mt-0.5 w-7 h-7 rounded-md bg-[#2772F0]/10 dark:bg-[#2772F0]/25 text-[#2772F0] dark:text-blue-300 flex items-center justify-center shrink-0">
                {busyAction === 'copy' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <ClipboardCopy className="w-3.5 h-3.5" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[12px] font-medium text-[#232323] dark:text-white">
                  Copy SVG → Paste Figma (Ctrl+V)
                </span>
                <span className="block text-[11px] text-[#777E90] leading-snug mt-0.5">
                  Copy vào clipboard rồi sang Figma dán trực tiếp lên canvas
                </span>
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              disabled={!!busyAction}
              onClick={() => runExport('png')}
              className="w-full flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer disabled:opacity-50"
            >
              <span className="mt-0.5 w-7 h-7 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                {busyAction === 'png' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <ImageIcon className="w-3.5 h-3.5" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[12px] font-medium text-[#232323] dark:text-white">
                  Download .png @2x
                </span>
                <span className="block text-[11px] text-[#777E90] leading-snug mt-0.5">
                  Ảnh chất lượng cao để đối chiếu pixel bên cạnh bản SVG
                </span>
              </span>
            </button>
          </div>

          {/* Options Footer */}
          <div className="px-3 py-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40">
            <label className="flex items-center justify-between gap-2 cursor-pointer select-none">
              <span className="text-[11px] text-[#777E90] dark:text-slate-400">
                Capture full scrollable height
              </span>
              <input
                type="checkbox"
                checked={fullHeight}
                onChange={(e) => setFullHeight(e.target.checked)}
                className="w-3.5 h-3.5 accent-[#36499B] cursor-pointer"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  )
}
