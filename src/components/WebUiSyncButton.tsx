import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Globe,
  Laptop,
  RefreshCw,
  RotateCcw,
  Smartphone,
  Sparkles,
  Tablet,
  X
} from 'lucide-react'
import { useLabLocale } from '../design-lab/labLocale'
import type { StudioViewport } from '../clonedPagesLoader'
import { PROMPT_HISTORY_CHANGED } from '../brief/promptHistory'
import { showPlaygroundToast } from '../utils/toast'
import type { PageId } from '../types/pages'

type SyncStatusState = 'idle' | 'crawling' | 'crawled' | 'ai-syncing' | 'done' | 'error'

interface SyncResultItem {
  id: string
  title?: string
  route: string
  finalUrl: string
  viewport: string
  htmlPath: string
  screenshotPath: string
  sizeKb: number
}

interface WebuiSyncStatus {
  status: SyncStatusState
  jobId?: string
  mode?: 'ai' | 'crawl-only'
  scope?: 'current' | 'custom' | 'all'
  currentPageId?: string
  currentRoute?: string
  viewport?: string
  completedTargets?: number
  totalTargets?: number
  message?: string
  error?: string
  results?: SyncResultItem[]
  completedAt?: string
  updatedAt?: string
}

export interface WebUiSyncButtonProps {
  activePage: PageId
  activePageTitle: string
  activePageRoute: string
  viewport: StudioViewport
  disabled?: boolean
}

export function WebUiSyncButton({
  activePage,
  activePageTitle,
  activePageRoute,
  viewport,
  disabled = false
}: WebUiSyncButtonProps) {
  const { t } = useLabLocale()
  const [open, setOpen] = useState(false)
  const [syncStatus, setSyncStatus] = useState<WebuiSyncStatus>({ status: 'idle' })
  const [scope, setScope] = useState<'current' | 'custom' | 'all'>('current')
  const [syncMode, setSyncMode] = useState<'ai' | 'crawl-only'>('ai')
  const [syncViewport, setSyncViewport] = useState<'current' | 'all'>('current')
  const [customUrl, setCustomUrl] = useState('')
  const [newPageTitle, setNewPageTitle] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const wrapRef = useRef<HTMLDivElement>(null)
  const prevStatusRef = useRef<SyncStatusState>('idle')

  const isBusy =
    submitting ||
    syncStatus.status === 'crawling' ||
    syncStatus.status === 'crawled' ||
    syncStatus.status === 'ai-syncing'

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch('/__sync-webui', { cache: 'no-store' })
      if (!res.ok) return
      const data = (await res.json()) as { ok?: boolean; status?: WebuiSyncStatus }
      if (!data.status) return

      const prev = prevStatusRef.current
      const next = data.status.status || 'idle'
      prevStatusRef.current = next
      setSyncStatus(data.status)

      if (prev !== next) {
        if (next === 'done') {
          showPlaygroundToast(
            data.status.message ||
              t({
                en: 'Web UI synced 1-1 from test-membership!',
                ja: 'test-membership から 1-1 同期が完了しました！',
                vi: 'Đã đồng bộ Web UI 1-1 từ test-membership!'
              }),
            'success'
          )
          window.dispatchEvent(new Event(PROMPT_HISTORY_CHANGED))
          window.dispatchEvent(new Event('scalably-sync-activity-refresh'))
        } else if (next === 'ai-syncing') {
          window.dispatchEvent(new Event(PROMPT_HISTORY_CHANGED))
          window.dispatchEvent(new Event('scalably-sync-activity-refresh'))
        } else if (next === 'error') {
          showPlaygroundToast(data.status.message || 'Web UI sync failed', 'warning')
        }
      }
    } catch {
      /* ignore */
    }
  }, [t])

  // Initial fetch on mount
  useEffect(() => {
    void fetchStatus()
  }, [fetchStatus])

  // Poll faster when busy or popover open
  useEffect(() => {
    if (!isBusy && !open) return
    const ms = isBusy ? 1000 : 3500
    const id = window.setInterval(() => {
      void fetchStatus()
    }, ms)
    return () => window.clearInterval(id)
  }, [isBusy, open, fetchStatus])

  // Close popover on outside click
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  const startSync = async (overrides?: {
    scope?: 'current' | 'custom' | 'all'
    mode?: 'ai' | 'crawl-only'
    vp?: 'current' | 'all'
  }) => {
    const useScope = overrides?.scope ?? scope
    const useMode = overrides?.mode ?? syncMode
    const useVp = overrides?.vp ?? syncViewport

    if (useScope === 'custom' && !customUrl.trim()) {
      showPlaygroundToast(
        t({
          en: 'Enter a route or URL from test-membership.scalably.com',
          ja: 'test-membership.scalably.com のルートまたはURLを入力してください',
          vi: 'Nhập route hoặc URL trên test-membership.scalably.com'
        }),
        'info'
      )
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/__sync-webui', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sync',
          mode: useMode,
          scope: useScope,
          pageId: activePage,
          pageTitle: activePageTitle,
          route: activePageRoute,
          viewport: useVp === 'all' ? 'all' : viewport,
          customUrl: useScope === 'custom' ? customUrl.trim() : undefined,
          newPageTitle: useScope === 'custom' ? newPageTitle.trim() : undefined
        })
      })
      const data = (await res.json()) as {
        ok?: boolean
        status?: WebuiSyncStatus
        error?: string
      }
      if (!res.ok || !data.ok) {
        showPlaygroundToast(data.error || 'Failed to start Web UI sync', 'warning')
      } else {
        if (data.status) {
          prevStatusRef.current = data.status.status
          setSyncStatus(data.status)
        }
        showPlaygroundToast(
          useMode === 'ai'
            ? t({
                en: `Crawling ${useScope === 'all' ? 'all Web UI pages' : activePageTitle} & waking AI for 1-1 sync...`,
                ja: `${useScope === 'all' ? '全ページ' : activePageTitle} をクロールしてAI 1-1同期を開始しました...`,
                vi: `Đang crawl ${useScope === 'all' ? 'toàn bộ Web UI' : activePageTitle} và gọi AI sync 1-1...`
              })
            : t({
                en: `Crawling ${useScope === 'all' ? 'all Web UI pages' : activePageTitle} from test-membership...`,
                ja: `test-membership からクロール中...`,
                vi: `Đang crawl ${useScope === 'all' ? 'toàn bộ Web UI' : activePageTitle} từ test-membership...`
              }),
          'info'
        )
      }
    } catch (err) {
      showPlaygroundToast(String(err), 'warning')
    } finally {
      setSubmitting(false)
    }
  }

  const handleReset = async () => {
    try {
      await fetch('/__sync-webui', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset' })
      })
      prevStatusRef.current = 'idle'
      setSyncStatus({ status: 'idle' })
    } catch {
      /* ignore */
    }
  }

  const mainLabel =
    syncStatus.status === 'crawling'
      ? t({ en: 'Crawling…', ja: '取得中…', vi: 'Đang crawl…' })
      : syncStatus.status === 'crawled' || syncStatus.status === 'ai-syncing'
        ? t({ en: 'Syncing…', ja: '同期中…', vi: 'AI đang sync…' })
        : t({ en: 'Sync 1-1', ja: '1-1同期', vi: 'Sync 1-1' })

  return (
    <div ref={wrapRef} className="relative group inline-flex items-center shrink-0">
      <div
        className={`inline-flex items-center h-8 rounded-full overflow-hidden border shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-opacity ${
          disabled
            ? 'opacity-35 border-[#E2E8F0] bg-[#F8FAFF]'
            : 'border-[#36499B]/25 bg-white'
        }`}
      >
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            if (disabled) return
            if (isBusy) {
              setOpen(true)
              return
            }
            void startSync({ scope: 'current', mode: syncMode, vp: syncViewport })
          }}
          className={`flex items-center gap-1.5 h-8 pl-2.5 pr-2 text-[11px] font-medium transition whitespace-nowrap ${
            disabled
              ? 'cursor-not-allowed bg-[#F8FAFF] text-[#777E90]'
              : isBusy
                ? 'cursor-pointer bg-gradient-to-b from-[#4E66CC] via-[#36499B] to-[#273880] text-white'
                : 'cursor-pointer bg-white hover:bg-[#F1F5FB] text-[#36499B]'
          }`}
          title={
            disabled
              ? t({ en: 'Sync UI 1-1 (Web UI tab only)', ja: '1-1同期（Web UIのみ）', vi: 'Sync UI 1-1 (chỉ dùng ở Web UI)' })
              : t({
                  en: 'Crawl current page from test-membership.scalably.com and sync UI 1-1 with AI',
                  ja: 'test-membership.scalably.com から現在の画面を取得し AI で 1-1 同期します',
                  vi: 'Lên test-membership.scalably.com crawl UI hiện tại và gọi AI đồng bộ 1-1'
                })
          }
        >
          {isBusy ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5" strokeWidth={1.85} />
          )}
          <span>{mainLabel}</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            if (disabled) return
            const next = !open
            setOpen(next)
            if (next) void fetchStatus()
          }}
          className={`flex items-center justify-center w-6 h-8 border-l transition ${
            disabled
              ? 'cursor-not-allowed bg-[#F8FAFF] text-[#777E90] border-[#E2E8F0]'
              : isBusy
                ? 'cursor-pointer bg-[#273880] text-white border-white/20'
                : 'cursor-pointer bg-white hover:bg-[#F1F5FB] text-[#36499B] border-[#E2E8F0]'
          }`}
          aria-label="Sync UI options"
          title={
            disabled
              ? t({ en: 'Sync options (Web UI tab only)', ja: '同期設定（Web UIのみ）', vi: 'Tuỳ chọn sync (chỉ dùng ở Web UI)' })
              : t({
                  en: 'Sync options (Custom URL, All pages, Quick Crawl)',
                  ja: '同期オプション（カスタムURL・全画面・クイック取得）',
                  vi: 'Tuỳ chọn đồng bộ (URL riêng, Tất cả trang, Crawl nhanh)'
                })
          }
        >
          <ChevronDown className={`w-3 h-3 transition-transform ${open && !disabled ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {open && !disabled && (
        <div className="absolute left-0 top-9 z-50 w-[370px] max-w-[92vw] rounded-lg border border-[#E6E8EC] bg-white shadow-xl text-[#232323] overflow-hidden">
          {/* Header */}
          <div className="px-3.5 py-2.5 border-b border-[#E6E8EC] bg-[#F8FAFF] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#232323] flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#36499B] shrink-0" />
                <span className="truncate">
                  {t({
                    en: 'Sync Live UI (1-1)',
                    ja: 'ライブ UI 1-1 同期',
                    vi: 'Đồng bộ UI trực tiếp (1-1)'
                  })}
                </span>
              </div>
              <div className="text-[10.5px] text-[#777E90] truncate mt-0.5">
                test-membership.scalably.com
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded hover:bg-[#E6E8EC]/60 text-[#777E90] hover:text-[#232323] cursor-pointer"
              aria-label="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-3.5 space-y-3 text-xs">
            {/* Live status banner */}
            {syncStatus.status !== 'idle' && (
              <div
                className={`rounded-md border px-2.5 py-2 text-[11px] flex items-start justify-between gap-2 ${
                  syncStatus.status === 'error'
                    ? 'bg-[#EA3540]/8 border-[#EA3540]/30 text-[#EA3540]'
                    : syncStatus.status === 'done'
                      ? 'bg-[#22BC4D]/10 border-[#22BC4D]/30 text-[#166534]'
                      : 'bg-[#E1EAF8]/60 border-[#36499B]/25 text-[#36499B]'
                }`}
              >
                <div className="flex items-start gap-2 min-w-0">
                  {syncStatus.status === 'error' ? (
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  ) : syncStatus.status === 'done' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#22BC4D]" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5 shrink-0 mt-0.5 animate-spin" />
                  )}
                  <div className="min-w-0">
                    <div className="font-medium break-words">
                      {syncStatus.message || syncStatus.status}
                    </div>
                    {syncStatus.results && syncStatus.results.length > 0 && (
                      <div className="mt-1 text-[10px] opacity-80 truncate">
                        {syncStatus.results.map((r) => `${r.id} (${r.sizeKb}KB)`).join(' · ')}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="p-1 rounded hover:bg-black/5 shrink-0 cursor-pointer"
                  title={t({ en: 'Reset status', ja: 'リセット', vi: 'Đặt lại trạng thái' })}
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* Scope */}
            <div>
              <div className="text-[11px] font-medium text-[#777E90] mb-1.5">
                {t({ en: 'Target Scope', ja: '同期対象', vi: 'Phạm vi đồng bộ' })}
              </div>
              <div className="grid grid-cols-3 gap-1 p-0.5 rounded-md bg-[#F8FAFF] border border-[#E6E8EC]">
                {(
                  [
                    ['current', t({ en: 'Current', ja: '現在の画面', vi: 'Trang này' })],
                    ['custom', t({ en: 'Custom URL', ja: 'URL指定', vi: 'Nhập URL' })],
                    ['all', t({ en: 'All Pages', ja: '全ページ', vi: 'Tất cả' })]
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setScope(id)}
                    className={`h-7 rounded text-[11px] font-medium transition cursor-pointer ${
                      scope === id
                        ? 'bg-[#36499B] text-white'
                        : 'text-[#777E90] hover:text-[#232323] hover:bg-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {scope === 'current' && (
              <div className="rounded-md border border-[#E6E8EC] bg-[#F8FAFF] px-2.5 py-2">
                <div className="font-medium text-[#232323] truncate">{activePageTitle}</div>
                <div className="text-[10.5px] text-[#777E90] truncate mt-0.5 font-mono">
                  {activePageRoute}
                </div>
              </div>
            )}

            {scope === 'custom' && (
              <div className="space-y-2">
                <input
                  type="text"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  placeholder="/en/community/147/project/394"
                  className="w-full h-8 px-2.5 rounded-md border border-[#E6E8EC] bg-white text-xs text-[#232323] outline-none focus:border-[#36499B]"
                />
                <input
                  type="text"
                  value={newPageTitle}
                  onChange={(e) => setNewPageTitle(e.target.value)}
                  placeholder={t({
                    en: 'Optional page name (if new route)',
                    ja: 'ページ名（新規ルートの場合・任意）',
                    vi: 'Tên trang (tuỳ chọn nếu là route mới)'
                  })}
                  className="w-full h-8 px-2.5 rounded-md border border-[#E6E8EC] bg-white text-xs text-[#232323] outline-none focus:border-[#36499B]"
                />
              </div>
            )}

            {scope === 'all' && (
              <div className="rounded-md border border-[#E6E8EC] bg-[#F8FAFF] px-2.5 py-2 text-[11px] text-[#777E90]">
                {t({
                  en: 'Batch-crawls all toolbar pages from test-membership.scalably.com (~1–2 min).',
                  ja: 'ツールバーの全画面を test-membership.scalably.com から一括取得します（約1〜2分）。',
                  vi: 'Crawl hàng loạt toàn bộ các trang trên toolbar từ test-membership.scalably.com (khoảng 1–2 phút).'
                })}
              </div>
            )}

            {/* Viewport & Mode */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <div className="text-[11px] font-medium text-[#777E90] mb-1">
                  {t({ en: 'Viewport', ja: 'ビューポート', vi: 'Kích thước' })}
                </div>
                <div className="grid grid-cols-2 gap-1 p-0.5 rounded-md bg-[#F8FAFF] border border-[#E6E8EC]">
                  <button
                    type="button"
                    onClick={() => setSyncViewport('current')}
                    className={`h-6 rounded text-[10.5px] font-medium flex items-center justify-center gap-1 cursor-pointer ${
                      syncViewport === 'current'
                        ? 'bg-white text-[#36499B] shadow-xs'
                        : 'text-[#777E90] hover:text-[#232323]'
                    }`}
                  >
                    {viewport === 'mobile' ? (
                      <Smartphone className="w-3 h-3" />
                    ) : viewport === 'tablet' ? (
                      <Tablet className="w-3 h-3" />
                    ) : (
                      <Laptop className="w-3 h-3" />
                    )}
                    <span className="capitalize">{viewport}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSyncViewport('all')}
                    className={`h-6 rounded text-[10.5px] font-medium flex items-center justify-center gap-1 cursor-pointer ${
                      syncViewport === 'all'
                        ? 'bg-white text-[#36499B] shadow-xs'
                        : 'text-[#777E90] hover:text-[#232323]'
                    }`}
                  >
                    <span>D+T+M</span>
                  </button>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-medium text-[#777E90] mb-1">
                  {t({ en: 'Sync Mode', ja: '同期モード', vi: 'Chế độ' })}
                </div>
                <div className="grid grid-cols-2 gap-1 p-0.5 rounded-md bg-[#F8FAFF] border border-[#E6E8EC]">
                  <button
                    type="button"
                    onClick={() => setSyncMode('ai')}
                    className={`h-6 rounded text-[10.5px] font-medium cursor-pointer ${
                      syncMode === 'ai'
                        ? 'bg-white text-[#36499B] shadow-xs'
                        : 'text-[#777E90] hover:text-[#232323]'
                    }`}
                  >
                    AI 1-1
                  </button>
                  <button
                    type="button"
                    onClick={() => setSyncMode('crawl-only')}
                    className={`h-6 rounded text-[10.5px] font-medium cursor-pointer ${
                      syncMode === 'crawl-only'
                        ? 'bg-white text-[#36499B] shadow-xs'
                        : 'text-[#777E90] hover:text-[#232323]'
                    }`}
                  >
                    {t({ en: 'Crawl', ja: '取得のみ', vi: 'Crawl' })}
                  </button>
                </div>
              </div>
            </div>

            <div className="text-[10.5px] text-[#777E90] leading-relaxed">
              {syncMode === 'ai'
                ? t({
                    en: 'Crawls live HTML + CSS + screenshot from test-membership, then wakes AI to verify & fix 1-1 visual parity.',
                    ja: 'test-membership から最新の HTML・CSS・スクリーンショットを取得し、AI が 1-1 の再現性を検証・修正します。',
                    vi: 'Crawl HTML + CSS + ảnh chụp thực tế từ test-membership, sau đó đánh thức AI kiểm tra & chỉnh chuẩn 1-1.'
                  })
                : t({
                    en: 'Directly overwrites local cloned HTML snapshot via headless Chrome (fast DOM refresh).',
                    ja: 'ヘッドレス Chrome でローカルの HTML スナップショットを直接更新します（高速）。',
                    vi: 'Cập nhật trực tiếp file HTML clone từ Chrome headless (nhanh, không gọi AI).'
                  })}
            </div>

            {/* Primary CTA */}
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void startSync()}
              className="w-full h-8 rounded-md bg-[#36499B] hover:bg-[#2E3E84] disabled:opacity-60 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              {isBusy ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>
                {isBusy
                  ? mainLabel
                  : syncMode === 'ai'
                    ? t({
                        en: 'Crawl & Sync UI 1-1 with AI',
                        ja: 'クロールして AI で 1-1 同期',
                        vi: 'Crawl & Sync UI 1-1 với AI'
                      })
                    : t({
                        en: 'Quick Crawl Snapshot Now',
                        ja: '今すぐスナップショット取得',
                        vi: 'Crawl nhanh ngay bây giờ'
                      })}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
