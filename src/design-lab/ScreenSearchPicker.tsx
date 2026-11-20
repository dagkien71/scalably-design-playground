import React, { useState, useRef, useEffect, useMemo } from 'react'
import { Search, X, Check, Layers, ChevronDown } from 'lucide-react'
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
      // Don't intercept if user is typing in another input/textarea
      const target = e.target as HTMLElement
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') && target !== inputRef.current) {
        return
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
        setIsOpen(true)
      } else if (e.key === '/' && target !== inputRef.current) {
        e.preventDefault()
        inputRef.current?.focus()
        setIsOpen(true)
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
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelect = (id: LabFrameId) => {
    onSelectFrame(id)
    onNavigateToFrame?.(id)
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
      inputRef.current?.blur()
    }
  }

  // Flattened index tracking for keyboard navigation across groups
  let flatIndexCounter = 0

  return (
    <div ref={containerRef} className="relative flex-1 max-w-md min-w-[220px]">
      {/* Search Input Bar */}
      <div
        className={`flex items-center gap-2 h-8 px-2.5 rounded-lg border transition-all duration-150 ${
          isOpen
            ? 'bg-white dark:bg-[#1E2330] border-[#36499B] shadow-sm ring-1 ring-[#36499B]/20'
            : 'bg-white/80 dark:bg-[#161B26]/80 hover:bg-white dark:hover:bg-[#1E2330] border-slate-200 dark:border-slate-800'
        }`}
      >
        <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            if (!isOpen) setIsOpen(true)
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleInputKeyDown}
          placeholder={
            currentFrame
              ? `Screen: ${currentFrame.shortLabel} (${frames.length} total)...`
              : 'Search screen (e.g. Login, Checkout)...'
          }
          className="w-full bg-transparent text-[11px] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none"
        />

        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              inputRef.current?.focus()
            }}
            className="p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded shrink-0"
            title="Clear search"
          >
            <X className="w-3 h-3" />
          </button>
        ) : (
          <div className="flex items-center gap-1.5 shrink-0">
            {currentFrame && (
              <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-medium text-slate-600 dark:text-slate-300 max-w-[110px] truncate">
                {currentFrame.shortLabel}
                {currentFrame.version && (
                  <span className="text-[9px] text-[#36499B] dark:text-indigo-400 font-semibold">
                    {currentFrame.version}
                  </span>
                )}
              </span>
            )}
            <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[9px] font-medium text-slate-400 bg-slate-100 dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
              ⌘K
            </kbd>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 cursor-pointer ${
                isOpen ? 'rotate-180' : ''
              }`}
              onClick={() => {
                if (!isOpen) {
                  inputRef.current?.focus()
                  setIsOpen(true)
                } else {
                  setIsOpen(false)
                }
              }}
            />
          </div>
        )}
      </div>

      {/* Dropdown Results Menu */}
      {isOpen && (
        <div
          ref={listRef}
          className="absolute left-0 right-0 top-full mt-1.5 z-50 max-h-[360px] overflow-y-auto rounded-xl bg-white dark:bg-[#1A1F2C] border border-slate-200 dark:border-slate-800 shadow-xl py-1.5 animate-in fade-in slide-in-from-top-1 duration-100"
          style={{ minWidth: '320px' }}
        >
          {/* Header Stats */}
          <div className="px-3 py-1.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 text-[10px] text-slate-400">
            <span>
              {query ? `Matching screens (${filteredFrames.length})` : `All Screens (${frames.length})`}
            </span>
            <span className="text-[9px] text-slate-400">Press ↑↓ to navigate · ↵ to select</span>
          </div>

          {filteredFrames.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-slate-400">
              <p>No screens found matching &ldquo;{query}&rdquo;</p>
              <p className="text-[10px] text-slate-400 mt-1">Try searching by screen title, version, or flow name.</p>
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
