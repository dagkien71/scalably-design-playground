import React, { useState, useRef, useEffect, useMemo } from 'react'
import { Search, X, Check, Layers, ChevronDown } from 'lucide-react'
import { useLabLocale } from './labLocale'
import type { LabFrame, LabFrameId } from './types'

interface ScreenSearchPickerProps {
  frames: LabFrame[]
  currentFrameId: LabFrameId
  onSelectFrame: (id: LabFrameId) => void
  onNavigateToFrame?: (id: LabFrameId) => void
}

export function ScreenSearchPicker({
  frames,
  currentFrameId,
  onSelectFrame,
  onNavigateToFrame
}: ScreenSearchPickerProps) {
  const { t } = useLabLocale()
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const currentFrame = useMemo(() => {
    return frames.find((f) => f.id === currentFrameId) || frames[0]
  }, [frames, currentFrameId])

  // Filter frames based on search query
  const filteredFrames = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return frames

    return frames.filter((f) => {
      const matchTitle = (f.title || '').toLowerCase().includes(q)
      const matchShort = (f.shortLabel || '').toLowerCase().includes(q)
      const matchId = (f.id || '').toLowerCase().includes(q)
      const matchNotes = (f.notes || '').toLowerCase().includes(q)
      const matchVersion = (f.version || '').toLowerCase().includes(q)
      const matchGroup = (f.group || '').toLowerCase().includes(q)
      return matchTitle || matchShort || matchId || matchNotes || matchVersion || matchGroup
    })
  }, [frames, query])

  // Group filtered frames by category
  const groupedFrames = useMemo(() => {
    const groups: { [key: string]: LabFrame[] } = {
      Flows: [],
      Screens: [],
      Components: [],
      Forks: []
    }

    filteredFrames.forEach((f) => {
      if (f.id.startsWith('fork-')) {
        groups.Forks.push(f)
      } else if (f.group?.startsWith('flow:') || f.id.startsWith('flow-')) {
        groups.Flows.push(f)
      } else if (f.group === 'components' || f.id.includes('modal') || f.id.includes('popup')) {
        groups.Components.push(f)
      } else {
        groups.Screens.push(f)
      }
    })

    return Object.entries(groups).filter(([_, items]) => items.length > 0)
  }, [filteredFrames])

  // Reset highlight index when query or filtered results change
  useEffect(() => {
    setHighlightedIndex(0)
  }, [query, isOpen])

  // Keyboard shortcut Ctrl+K / Cmd+K or "/" to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') && target !== inputRef.current) {
        return
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIsOpen(true)
        setTimeout(() => inputRef.current?.focus(), 50)
      } else if (e.key === '/' && target !== inputRef.current) {
        e.preventDefault()
        setIsOpen(true)
        setTimeout(() => inputRef.current?.focus(), 50)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
        setQuery('')
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelect = (id: LabFrameId) => {
    onSelectFrame(id)
    onNavigateToFrame?.(id)
    // Dispatch global pan-to-frame event for BoardCanvas
    window.dispatchEvent(new CustomEvent('scalably-lab-pan-to-frame', { detail: { frameId: id } }))
    setIsOpen(false)
    setQuery('')
    inputRef.current?.blur()
  }

  // Handle keyboard navigation within dropdown
  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setIsOpen(true)
        e.preventDefault()
      }
      return
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightedIndex((prev) => (prev + 1) % Math.max(1, filteredFrames.length))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex((prev) => (prev - 1 + filteredFrames.length) % Math.max(1, filteredFrames.length))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (filteredFrames[highlightedIndex]) {
        handleSelect(filteredFrames[highlightedIndex].id)
      }
    } else if (e.key === 'Escape') {
      e.preventDefault()
      setIsOpen(false)
      setQuery('')
      inputRef.current?.blur()
    }
  }

  let flatIndexCounter = 0

  return (
    <div ref={containerRef} className="relative flex-1 min-w-[140px] max-w-[260px]">
      {/* Sleek Command Trigger / Input */}
      {!isOpen ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => {
            setIsOpen(true)
            setTimeout(() => inputRef.current?.focus(), 50)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              setIsOpen(true)
              setTimeout(() => inputRef.current?.focus(), 50)
            }
          }}
          className="group flex items-center justify-between gap-2 h-8 px-2.5 rounded-md border border-slate-200/80 dark:border-slate-700/80 bg-white/90 dark:bg-slate-900/90 hover:bg-white dark:hover:bg-slate-900 hover:border-[#36499B]/40 hover:shadow-xs transition-all cursor-pointer select-none box-border"
        >
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Search className="w-4 h-4 text-slate-400 group-hover:text-[#36499B] transition-colors shrink-0" />
            <span className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
              {currentFrame
                ? currentFrame.shortLabel || currentFrame.title
                : t({ en: 'Search screens...', ja: '画面を検索...', vi: 'Tìm màn hình...' })}
            </span>
            {currentFrame?.version && (
              <span className="text-[10px] font-mono font-semibold text-[#36499B] dark:text-indigo-300 bg-[#E1EAF8] dark:bg-[#36499B]/30 px-1.5 py-0.5 rounded-md shrink-0">
                {currentFrame.version}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0 text-slate-400">
            <kbd className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700 group-hover:border-slate-300 transition-colors">
              ⌘K
            </kbd>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-colors" />
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 h-8 px-2.5 rounded-md border border-[#36499B] bg-white dark:bg-slate-900 shadow-xs ring-2 ring-[#36499B]/15 transition-all box-border">
          <Search className="w-4 h-4 text-[#36499B] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder={t({
              en: 'Type screen name, flow or version...',
              ja: '画面名・フロー・バージョンを入力...',
              vi: 'Nhập tên màn hình, luồng hoặc phiên bản...'
            })}
            className="w-full bg-transparent text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none"
            autoFocus
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                inputRef.current?.focus()
              }}
              className="p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded shrink-0 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          ) : (
            <kbd className="text-[9px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 px-1 py-0.2 rounded border border-slate-200 dark:border-slate-700 shrink-0">
              esc
            </kbd>
          )}
        </div>
      )}

      {/* Dropdown Results Menu */}
      {isOpen && (
        <div
          ref={listRef}
          className="absolute left-0 top-full mt-1.5 z-50 w-full sm:w-[380px] max-h-[400px] overflow-y-auto rounded-xl bg-white dark:bg-[#1A1F2C] border border-slate-200 dark:border-slate-800 shadow-xl py-1.5 animate-in fade-in slide-in-from-top-1 duration-100"
        >
          {/* Header Stats */}
          <div className="px-3 py-1.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 text-[10px] text-slate-400">
            <span>
              {query
                ? t({
                    en: `Matching screens (${filteredFrames.length})`,
                    ja: `一致する画面 (${filteredFrames.length})`,
                    vi: `Màn hình khớp (${filteredFrames.length})`
                  })
                : t({
                    en: `All Screens (${frames.length})`,
                    ja: `すべての画面 (${frames.length})`,
                    vi: `Tất cả màn hình (${frames.length})`
                  })}
            </span>
            <span className="text-[9px] text-slate-400">
              {t({
                en: 'Press ↑↓ to navigate · ↵ to select',
                ja: '↑↓で移動 · ↵で選択',
                vi: '↑↓ để chọn · ↵ để mở'
              })}
            </span>
          </div>

          {filteredFrames.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-slate-400">
              <p>
                {t({
                  en: `No screens found matching "${query}"`,
                  ja: `「${query}」に一致する画面が見つかりません`,
                  vi: `Không tìm thấy màn hình nào khớp "${query}"`
                })}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">
                {t({
                  en: 'Try searching by screen title, version, or flow name.',
                  ja: '画面タイトル、バージョン、フロー名で検索してください。',
                  vi: 'Thử tìm theo tên màn hình, phiên bản hoặc luồng.'
                })}
              </p>
            </div>
          ) : (
            <div className="py-1">
              {groupedFrames.map(([groupName, groupItems]) => (
                <div key={groupName} className="mb-2 last:mb-0">
                  <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Layers className="w-3 h-3" />
                    <span>{groupName}</span>
                    <span className="text-[9px] font-normal text-slate-400">({groupItems.length})</span>
                  </div>

                  <div className="space-y-0.5 px-1.5">
                    {groupItems.map((f) => {
                      const itemIndex = flatIndexCounter++
                      const isHighlighted = itemIndex === highlightedIndex
                      const isActive = f.id === currentFrameId

                      return (
                        <div
                          key={f.id}
                          role="option"
                          aria-selected={isActive}
                          onClick={() => handleSelect(f.id)}
                          onMouseEnter={() => setHighlightedIndex(itemIndex)}
                          className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
                            isHighlighted
                              ? 'bg-[#36499B]/10 dark:bg-[#36499B]/20 text-[#36499B] dark:text-indigo-300'
                              : isActive
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-medium'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0 pr-2">
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                isActive ? 'bg-[#36499B] dark:bg-indigo-400' : 'bg-slate-300 dark:bg-slate-600'
                              }`}
                            />
                            <div className="truncate">
                              <span className="font-medium">{f.shortLabel || f.title}</span>
                              {f.title && f.title !== f.shortLabel && (
                                <span className="ml-1.5 text-[10px] text-slate-400 dark:text-slate-500 truncate">
                                  {f.title}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {f.version && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                                {f.version}
                              </span>
                            )}
                            {isActive && <Check className="w-3.5 h-3.5 text-[#36499B] dark:text-indigo-400" />}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
