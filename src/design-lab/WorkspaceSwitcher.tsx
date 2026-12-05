/**
 * Workspace switcher — multi-project isolation on the Lab board.
 */

import React, { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Folder, Plus } from 'lucide-react'
import { useLabLocale } from './labLocale'
import {
  LAB_WORKSPACE_CHANGED,
  createCustomWorkspace,
  getAllWorkspaces,
  getWorkspace,
  loadActiveWorkspaceId,
  setActiveWorkspaceId,
  type LabWorkspace,
  type WorkspaceId
} from './workspaces'

interface Props {
  onChange?: (id: WorkspaceId) => void
}

export function WorkspaceSwitcher({ onChange }: Props) {
  const { t } = useLabLocale()
  const [open, setOpen] = useState(false)
  const [activeId, setActiveId] = useState<WorkspaceId>(() => loadActiveWorkspaceId())
  const [workspaces, setWorkspaces] = useState<LabWorkspace[]>(() => getAllWorkspaces())
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const active = getWorkspace(activeId)

  useEffect(() => {
    const sync = () => {
      setActiveId(loadActiveWorkspaceId())
      setWorkspaces(getAllWorkspaces())
    }
    window.addEventListener(LAB_WORKSPACE_CHANGED, sync)
    return () => window.removeEventListener(LAB_WORKSPACE_CHANGED, sync)
  }, [])

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false)
        setCreating(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        setCreating(false)
      }
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const select = (ws: LabWorkspace) => {
    setActiveWorkspaceId(ws.id)
    setActiveId(ws.id)
    setOpen(false)
    setCreating(false)
    onChange?.(ws.id)
  }

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    const created = createCustomWorkspace(newName)
    setWorkspaces(getAllWorkspaces())
    setActiveId(created.id)
    setNewName('')
    setCreating(false)
    setOpen(false)
    onChange?.(created.id)
  }

  return (
    <div ref={rootRef} className="relative shrink-0" data-demo="workspace-switcher">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`h-8 pl-1.5 pr-2 rounded-md border box-border flex items-center gap-1.5 text-[11px] font-medium transition cursor-pointer max-w-[200px] ${
          open
            ? 'border-[#36499B] bg-[#36499B]/10 text-[#36499B]'
            : 'border-[var(--chrome-border)] text-[#232323] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
        }`}
        title={`${active.name} — ${active.blurb}`}
      >
        <span
          className="w-4 h-4 rounded flex items-center justify-center shrink-0"
          style={{ background: `${active.accent}18`, color: active.accent }}
        >
          <Folder className="w-2.5 h-2.5" />
        </span>
        <span className="truncate">{active.name}</span>
        <ChevronDown className={`w-3 h-3 shrink-0 text-[#777E90] transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open ? (
        <div
          className="absolute left-0 top-[calc(100%+6px)] z-[80] w-[290px] rounded-lg border border-[#E6E8EC] bg-white shadow-[0_12px_40px_rgba(3,7,18,0.12)] overflow-hidden dark:bg-[#1E2330] dark:border-slate-700"
          role="listbox"
          aria-label="Workspace"
        >
          <div className="px-3 py-2 border-b border-[#E6E8EC] dark:border-slate-700 flex items-center justify-between gap-2">
            <div>
              <p className="m-0 text-[10px] font-medium uppercase tracking-wider text-[#777E90]">
                {t({ en: 'Workspace', ja: 'ワークスペース', vi: 'Workspace' })}
              </p>
              <p className="m-0 mt-0.5 text-[11px] text-[#777E90] leading-snug">
                {t({
                  en: 'Select or create an isolated workspace.',
                  ja: 'ワークスペースを選択または新規作成。',
                  vi: 'Chọn hoặc tạo workspace riêng biệt.'
                })}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreating((v) => !v)}
              className="px-2 py-1 rounded-md text-[11px] font-medium text-[#36499B] bg-[#E1EAF8] hover:bg-[#36499B]/15 inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Plus className="w-3 h-3" />
              <span>{t({ en: 'New', ja: '新規作成', vi: 'Tạo mới' })}</span>
            </button>
          </div>

          {creating && (
            <form onSubmit={handleCreate} className="p-2 border-b border-[#E6E8EC] dark:border-slate-700 bg-[#F8FAFF] dark:bg-slate-900/40 flex items-center gap-1.5">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={t({
                  en: 'New workspace name...',
                  ja: '新しいワークスペース名...',
                  vi: 'Tên workspace mới...'
                })}
                autoFocus
                className="flex-1 min-w-0 h-7 px-2 rounded border border-[#E6E8EC] bg-white text-[11px] text-[#232323] outline-none focus:border-[#36499B]"
              />
              <button
                type="submit"
                className="h-7 px-2.5 rounded bg-[#36499B] text-white text-[11px] font-medium hover:bg-[#2E3E84] cursor-pointer shrink-0"
              >
                {t({ en: 'Create', ja: '作成', vi: 'Tạo' })}
              </button>
            </form>
          )}

          <ul className="m-0 p-1.5 list-none max-h-[280px] overflow-y-auto">
            {workspaces.map((ws) => {
              const on = ws.id === activeId
              return (
                <li key={ws.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={on}
                    data-demo={`workspace-${ws.id}`}
                    onClick={() => select(ws)}
                    className={`w-full flex items-start gap-2.5 px-2 py-2 rounded-md text-left transition cursor-pointer ${
                      on
                        ? 'bg-[#36499B]/10'
                        : 'hover:bg-[#F8FAFF] dark:hover:bg-slate-800/80'
                    }`}
                  >
                    <span
                      className="mt-0.5 w-2 h-2 rounded-full shrink-0"
                      style={{ background: ws.accent }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12px] font-medium text-[#232323] dark:text-white truncate">
                        {ws.name}
                      </span>
                      <span className="block text-[11px] text-[#777E90] leading-snug mt-0.5">
                        {ws.blurb}
                      </span>
                    </span>
                    {on ? <Check className="w-3.5 h-3.5 text-[#36499B] shrink-0 mt-0.5" /> : null}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
