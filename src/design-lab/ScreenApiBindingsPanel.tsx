import React, { useEffect, useMemo, useState } from 'react'
import { Check, Database, Play, Plus, RefreshCw, Search, Sparkles, Trash2 } from 'lucide-react'
import type { LabFrame } from './types'
import { showPlaygroundToast } from '../utils/toast'
import { loadSwaggerConfig } from './ScreenDataModeContext'

interface SwaggerEndpoint {
  id: string
  method: string
  path: string
  tag: string
  summary: string
  requestBodySchema?: unknown
  responseSchema?: unknown
}

export interface ScreenApiBinding {
  id: string
  frameId: string
  method: string
  path: string
  tag?: string
  summary?: string
  note: string
  requestBodySchema?: unknown
  responseSchema?: unknown
  status: 'pending' | 'wired'
  updatedAt?: string
}

const METHOD_COLOR: Record<string, string> = {
  GET: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  POST: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  PUT: 'bg-amber-50 text-amber-700 border-amber-200',
  PATCH: 'bg-amber-50 text-amber-700 border-amber-200',
  DELETE: 'bg-rose-50 text-rose-700 border-rose-200'
}

export function ScreenApiBindingsPanel({ frame }: { frame: LabFrame }) {
  const [endpoints, setEndpoints] = useState<SwaggerEndpoint[]>([])
  const [syncingSwagger, setSyncingSwagger] = useState(false)
  const [search, setSearch] = useState('')
  const [selectedEp, setSelectedEp] = useState<SwaggerEndpoint | null>(null)
  const [note, setNote] = useState('')
  const [bindings, setBindings] = useState<ScreenApiBinding[]>([])
  const [saving, setSaving] = useState(false)
  const [runningId, setRunningId] = useState<string | null>(null)

  // Load cached Swagger endpoints
  useEffect(() => {
    fetch('/__swagger')
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d.catalog?.endpoints) {
          setEndpoints(d.catalog.endpoints)
        }
      })
      .catch(() => {})
  }, [])

  // Load saved API bindings for the selected screen
  useEffect(() => {
    fetch(`/__screen-apis?frameId=${encodeURIComponent(frame.id)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && Array.isArray(d.items)) {
          setBindings(d.items)
        }
      })
      .catch(() => {})
  }, [frame.id])

  const handleSyncSwagger = async () => {
    setSyncingSwagger(true)
    try {
      const cfg = loadSwaggerConfig()
      const res = await fetch('/__swagger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: cfg.swaggerUrl })
      })
      const d = await res.json()
      if (d?.ok && d.catalog?.endpoints) {
        setEndpoints(d.catalog.endpoints)
        showPlaygroundToast(`Synced ${d.catalog.count} endpoints!`, 'success')
      }
    } catch {
      showPlaygroundToast('Sync Swagger thất bại.', 'warning')
    } finally {
      setSyncingSwagger(false)
    }
  }

  const matchedEndpoints = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return endpoints.slice(0, 10)
    return endpoints
      .filter(
        (ep) =>
          ep.path.toLowerCase().includes(q) ||
          ep.method.toLowerCase().includes(q) ||
          ep.summary.toLowerCase().includes(q) ||
          ep.tag.toLowerCase().includes(q)
      )
      .slice(0, 15)
  }, [endpoints, search])

  const handleSave = async (runAfterSave: boolean) => {
    if (!selectedEp) return
    setSaving(true)
    try {
      const res = await fetch('/__screen-apis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add',
          frameId: frame.id,
          item: {
            method: selectedEp.method,
            path: selectedEp.path,
            tag: selectedEp.tag,
            summary: selectedEp.summary,
            note: note.trim(),
            requestBodySchema: selectedEp.requestBodySchema,
            responseSchema: selectedEp.responseSchema,
            status: 'pending'
          }
        })
      })
      const d = await res.json()
      if (!d?.ok) throw new Error(d?.error || 'Save failed')
      setBindings(d.items || [])
      const createdId = d.item?.id as string | undefined
      setSelectedEp(null)
      setSearch('')
      setNote('')

      if (runAfterSave && createdId) {
        await handleRunBinding(createdId)
      } else {
        showPlaygroundToast('Đã lưu API & Note vào Screen (ai cũng có thể bấm Run sau).', 'success')
      }
    } catch {
      showPlaygroundToast('Không thể lưu API binding.', 'warning')
    } finally {
      setSaving(false)
    }
  }

  const handleRunBinding = async (bindingId?: string) => {
    setRunningId(bindingId || 'ALL')
    try {
      const res = await fetch('/__screen-apis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'run',
          frameId: frame.id,
          frameTitle: frame.title,
          id: bindingId
        })
      })
      const d = await res.json()
      if (!d?.ok) throw new Error(d?.error || 'Run failed')
      setBindings(d.items || [])
      showPlaygroundToast('Đã gửi lệnh cho AI gắn API vào Screen!', 'success')
    } catch {
      showPlaygroundToast('Chạy AI gắn API thất bại.', 'warning')
    } finally {
      setRunningId(null)
    }
  }

  const handleDeleteBinding = async (id: string) => {
    try {
      const res = await fetch('/__screen-apis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', frameId: frame.id, id })
      })
      const d = await res.json()
      if (d?.ok) setBindings(d.items || [])
    } catch {
      /* ignore */
    }
  }

  const pendingCount = bindings.filter((b) => b.status !== 'wired').length

  return (
    <div className="space-y-3 select-text">
      {/* Add API Composer */}
      <div className="rounded-lg border border-[#E6E8EC] bg-[#F8FAFF] p-2.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#232323]">
            <Database className="w-3.5 h-3.5 text-[#36499B]" />
            <span>Add API from Swagger</span>
          </div>
          <button
            type="button"
            onClick={handleSyncSwagger}
            disabled={syncingSwagger}
            className="text-[10px] text-[#36499B] hover:underline inline-flex items-center gap-1 cursor-pointer"
            title="Làm mới danh sách API từ Swagger"
          >
            <RefreshCw className={`w-3 h-3 ${syncingSwagger ? 'animate-spin' : ''}`} />
            <span>{endpoints.length ? `${endpoints.length} APIs` : 'Sync'}</span>
          </button>
        </div>

        {/* Search Swagger API */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#7D848F] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              if (selectedEp) setSelectedEp(null)
            }}
            placeholder="Tìm API (vd: product-offers, orders, auth)…"
            className="w-full h-8 pl-8 pr-2.5 rounded-md border border-[#E6E8EC] bg-white text-[11px] text-[#232323] outline-none focus:border-[#36499B]"
          />
        </div>

        {/* Search Results Dropdown */}
        {!selectedEp && (search.trim().length > 0 || endpoints.length > 0) && search.trim().length > 0 && (
          <div className="max-h-44 overflow-y-auto rounded-md border border-[#E6E8EC] bg-white divide-y divide-[#E6E8EC]">
            {matchedEndpoints.length === 0 ? (
              <div className="p-2 text-[11px] text-[#7D848F] text-center">No matching API</div>
            ) : (
              matchedEndpoints.map((ep) => (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => {
                    setSelectedEp(ep)
                    setSearch(`${ep.method} ${ep.path}`)
                  }}
                  className="w-full px-2 py-1.5 text-left hover:bg-[#F8FAFF] flex items-center gap-1.5 cursor-pointer"
                >
                  <span
                    className={`px-1.5 py-0.5 rounded border text-[9px] font-bold shrink-0 ${
                      METHOD_COLOR[ep.method] || 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {ep.method}
                  </span>
                  <span className="text-[10px] font-mono text-[#232323] truncate flex-1">
                    {ep.path}
                  </span>
                </button>
              ))
            )}
          </div>
        )}

        {/* Selected API + Logic Note */}
        {selectedEp && (
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between gap-1.5 px-2 py-1 rounded bg-white border border-[#36499B]/30">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className={`px-1.5 py-0.5 rounded border text-[9px] font-bold shrink-0 ${
                    METHOD_COLOR[selectedEp.method] || ''
                  }`}
                >
                  {selectedEp.method}
                </span>
                <span className="text-[10px] font-mono font-semibold text-[#232323] truncate">
                  {selectedEp.path}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedEp(null)
                  setSearch('')
                }}
                className="text-[10px] text-[#7D848F] hover:text-[#232323] cursor-pointer"
              >
                ×
              </button>
            </div>

            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="Ghi note logic ở đây (vd: bấm Get Now gọi API này, check restriction-rule, hiện toast khi xong)…"
              className="w-full p-2 rounded-md border border-[#E6E8EC] bg-white text-[11px] text-[#232323] outline-none focus:border-[#36499B]"
            />

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(false)}
                className="flex-1 h-7 px-2 rounded-md border border-[#E6E8EC] bg-white hover:bg-[#F8FAFF] text-[11px] font-medium text-[#232323] inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Save Note</span>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(true)}
                className="flex-1 h-7 px-2 rounded-md bg-[#36499B] hover:bg-[#2E3E84] text-white text-[11px] font-medium inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                <span>Save & Run</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Saved API Bindings on this Screen */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-[#232323]">
            Saved APIs ({bindings.length})
          </span>
          {pendingCount > 0 && (
            <button
              type="button"
              disabled={runningId !== null}
              onClick={() => handleRunBinding(undefined)}
              className="h-6 px-2 rounded bg-[#36499B] hover:bg-[#2E3E84] text-white text-[10px] font-medium inline-flex items-center gap-1 cursor-pointer"
            >
              <Play className="w-2.5 h-2.5" />
              <span>Run All ({pendingCount})</span>
            </button>
          )}
        </div>

        {bindings.length === 0 ? (
          <div className="rounded-md border border-dashed border-[#E6E8EC] p-3 text-center text-[11px] text-[#7D848F]">
            Chưa có API nào gắn vào màn hình này. Tìm API ở trên để thêm & để lại note logic.
          </div>
        ) : (
          <div className="space-y-2">
            {bindings.map((b) => (
              <div
                key={b.id}
                className="rounded-md border border-[#E6E8EC] bg-white p-2.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`px-1.5 py-0.5 rounded border text-[9px] font-bold shrink-0 ${
                        METHOD_COLOR[b.method] || 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {b.method}
                    </span>
                    <code className="text-[10px] font-mono font-semibold text-[#232323] truncate">
                      {b.path}
                    </code>
                  </div>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-medium shrink-0 ${
                      b.status === 'wired'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {b.status === 'wired' ? 'Wired' : 'Pending'}
                  </span>
                </div>

                {b.note && (
                  <p className="text-[11px] text-[#5B6370] bg-[#F8FAFF] rounded px-2 py-1 border border-[#E6E8EC] whitespace-pre-wrap">
                    {b.note}
                  </p>
                )}

                <div className="flex items-center justify-between pt-0.5">
                  <button
                    type="button"
                    disabled={runningId !== null}
                    onClick={() => handleRunBinding(b.id)}
                    className="h-6 px-2 rounded border border-[#36499B]/30 bg-[#EEF2FF] hover:bg-[#36499B] hover:text-white text-[#36499B] text-[10px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    {b.status === 'wired' ? <Check className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
                    <span>{runningId === b.id ? 'Running…' : b.status === 'wired' ? 'Re-Run AI' : 'Run AI'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteBinding(b.id)}
                    className="p-1 rounded text-[#7D848F] hover:text-rose-600 cursor-pointer"
                    title="Xóa API note"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
