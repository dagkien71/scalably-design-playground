import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Check, Copy, Layers, Plus, RefreshCw, Search, Trash2 } from 'lucide-react'
import { useBrief } from '../brief/BriefContext'
import { showPlaygroundToast } from '../utils/toast'

export interface FigmaLibraryItem {
  id: string
  figmaNodeId: string
  name: string
  nodeType?: string
  key?: string | null
  width: number
  height: number
  fileName?: string
  pageName?: string
  zoneName?: string
  svg: string
  updatedAt: string
}

export function FigmaComponentsTab({
  onCountChange
}: {
  onCountChange?: (count: number) => void
}) {
  const brief = useBrief()
  const [items, setItems] = useState<FigmaLibraryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const loadItems = useCallback(async () => {
    try {
      const res = await fetch('/__figma-sync?role=figma-components', { cache: 'no-store' })
      if (!res.ok) return
      const data = (await res.json()) as { ok?: boolean; items?: FigmaLibraryItem[] }
      if (Array.isArray(data.items)) {
        setItems(data.items)
        onCountChange?.(data.items.length)
      }
    } catch {
      /* ignore */
    } finally {
      setLoading(false)
    }
  }, [onCountChange])

  useEffect(() => {
    loadItems()
    const timer = window.setInterval(loadItems, 2500)
    const onOpenComp = (ev: Event) => {
      const name = (ev as CustomEvent<{ name?: string }>).detail?.name
      if (name) setQuery(name)
      loadItems()
    }
    window.addEventListener('scalably-open-figma-component', onOpenComp)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('scalably-open-figma-component', onOpenComp)
    }
  }, [loadItems])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (it) =>
        it.name.toLowerCase().includes(q) ||
        (it.fileName || '').toLowerCase().includes(q) ||
        (it.pageName || '').toLowerCase().includes(q) ||
        (it.zoneName || '').toLowerCase().includes(q) ||
        (it.figmaNodeId || '').toLowerCase().includes(q)
    )
  }, [items, query])

  const copyText = async (id: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      window.setTimeout(() => setCopiedId(null), 1600)
      showPlaygroundToast(`Đã copy ${label}`, 'success')
    } catch {
      showPlaygroundToast('Không thể copy vào clipboard.', 'warning')
    }
  }

  const removeItem = async (id: string) => {
    try {
      const res = await fetch('/__figma-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete-figma-component', id })
      })
      if (res.ok) {
        const next = items.filter((it) => it.id !== id)
        setItems(next)
        onCountChange?.(next.length)
        showPlaygroundToast('Đã xóa component khỏi danh sách Figma.', 'info')
      }
    } catch {
      showPlaygroundToast('Xóa thất bại.', 'warning')
    }
  }

  return (
    <div className="max-w-[1100px] mx-auto px-5 md:px-8 py-6 space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-[#E6E8EC] rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-[#777E90] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm component Figma theo tên, file hoặc nodeId..."
            className="w-full h-9 pl-9 pr-3 rounded-md border border-[#E6E8EC] bg-[#F8FAFF] text-[12.5px] text-[#232323] outline-none focus:border-[#36499B]"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] text-[#777E90]">
            {items.length} component{items.length === 1 ? '' : 's'}
          </span>
          <button
            type="button"
            onClick={loadItems}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-[#E6E8EC] bg-white hover:bg-[#F8FAFF] text-[12px] font-medium text-[#232323] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#36499B]" />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* Empty State or Grid */}
      {loading ? (
        <div className="bg-white border border-[#E6E8EC] rounded-lg p-12 text-center text-[13px] text-[#777E90]">
          Đang tải danh sách Figma Components…
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-[#E6E8EC] rounded-lg p-10 text-center space-y-2.5">
          <div className="w-10 h-10 rounded-lg bg-[#E1EAF8] text-[#36499B] mx-auto flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <p className="text-[14px] font-medium text-[#232323]">
            {items.length === 0
              ? 'Chưa có component nào được push từ Figma'
              : 'Không tìm thấy component khớp từ khóa'}
          </p>
          <p className="text-[12px] text-[#777E90] max-w-md mx-auto">
            Trên Figma Desktop: chọn 1 hoặc nhiều Component/Frame → mở plugin{' '}
            <strong className="font-medium text-[#232323]">Import</strong> (bấm{' '}
            <code className="px-1 py-0.5 rounded bg-[#F8FAFF] border border-[#E6E8EC] text-[#36499B]">
              ▾
            </code>{' '}
            để mở rộng) → bấm{' '}
            <strong className="font-medium text-[#36499B]">Push → Lab</strong>.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const svgDataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(item.svg)}`
            const isCopiedSvg = copiedId === `svg:${item.id}`
            const isCopiedAttr = copiedId === `attr:${item.id}`
            return (
              <div
                key={item.id}
                className="bg-white border border-[#E6E8EC] rounded-lg overflow-hidden flex flex-col justify-between hover:border-[#36499B]/45 transition-colors"
              >
                {/* SVG Preview Box */}
                <div
                  className="h-44 border-b border-[#E6E8EC] p-4 flex items-center justify-center overflow-hidden"
                  style={{
                    backgroundColor: '#F8FAFF',
                    backgroundImage:
                      'radial-gradient(circle at 1px 1px, #E6E8EC 1px, transparent 0)',
                    backgroundSize: '12px 12px'
                  }}
                >
                  <img
                    src={svgDataUrl}
                    alt={item.name}
                    className="max-w-full max-h-full object-contain drop-shadow-xs"
                  />
                </div>

                {/* Metadata + Actions */}
                <div className="p-3.5 space-y-2.5">
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[13px] font-medium text-[#232323] truncate" title={item.name}>
                        {item.name}
                      </h3>
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#E1EAF8] text-[#36499B] shrink-0">
                        {item.nodeType || 'COMPONENT'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#777E90] truncate mt-0.5">
                      {item.width}×{item.height}px · {item.pageName || 'Page'}
                      {item.zoneName && item.zoneName !== item.pageName ? ` / ${item.zoneName}` : ''} · #{item.figmaNodeId}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 pt-1 border-t border-[#E6E8EC]">
                    <button
                      type="button"
                      onClick={() => {
                        brief.addItem({
                          kind: 'component',
                          packageName: 'Figma',
                          componentName: item.name,
                          title: item.name,
                          detail: `Wrap with <div data-figma-component="${item.name}">...</div> (${item.width}×${item.height}px)`
                        })
                        showPlaygroundToast(`Đã thêm “${item.name}” vào Brief!`, 'success')
                      }}
                      className="inline-flex items-center justify-center gap-1 h-7 px-2.5 rounded-md bg-[#36499B] hover:bg-[#2E3E84] text-[11px] font-medium text-white cursor-pointer shrink-0"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Brief</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => copyText(`svg:${item.id}`, item.svg, 'SVG')}
                      className="flex-1 inline-flex items-center justify-center gap-1 h-7 px-2 rounded-md border border-[#E6E8EC] bg-white hover:bg-[#F8FAFF] text-[11px] font-medium text-[#232323] cursor-pointer"
                    >
                      {isCopiedSvg ? (
                        <Check className="w-3 h-3 text-[#22BC4D]" />
                      ) : (
                        <Copy className="w-3 h-3 text-[#777E90]" />
                      )}
                      <span>Copy SVG</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          `attr:${item.id}`,
                          `<div data-figma-component="${item.name}">...</div>`,
                          'data-figma-component'
                        )
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1 h-7 px-2 rounded-md border border-[#E6E8EC] bg-white hover:bg-[#F8FAFF] text-[11px] font-medium text-[#36499B] cursor-pointer"
                    >
                      {isCopiedAttr ? (
                        <Check className="w-3 h-3 text-[#22BC4D]" />
                      ) : (
                        <Copy className="w-3 h-3 text-[#36499B]" />
                      )}
                      <span>Copy Tag</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      title="Xóa khỏi danh sách"
                      className="inline-flex items-center justify-center h-7 w-7 rounded-md border border-[#E6E8EC] bg-white hover:bg-red-50 text-[#777E90] hover:text-[#EA3540] cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
