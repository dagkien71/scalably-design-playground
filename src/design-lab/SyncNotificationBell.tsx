import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Bell,
  CheckCheck,
  Clock,
  Component,
  Globe,
  Layout,
  Palette,
  Send,
  Sparkles,
  Trash2
} from 'lucide-react'
import {
  fetchPromptHistory,
  PROMPT_HISTORY_CHANGED,
  type PromptHistoryEntry
} from '../brief/promptHistory'
import { showPlaygroundToast } from '../utils/toast'
import { LAB_STATUS_CHANGED, pruneStaleGeneratingSessions } from './generating'
import { requestBoardPanToFrame } from './boardPanIntent'
import { useLabLocale, type LabLocale } from './labLocale'
import { getAllLabFrames, isLabFrameId } from './registry'
import {
  getWorkspace,
  loadActiveWorkspaceId,
  rememberCustomWorkspaceFrameIds,
  rememberDemoFrameIds,
  resolveWorkspaceForFrame,
  setActiveWorkspaceId
} from './workspaces'
import type { LabFrameId } from './types'
import type { PageId } from '../types/pages'

export type SyncActivityKind =
  | 'component-added'
  | 'component-updated'
  | 'screen-added'
  | 'screen-updated'
  | 'tokens-updated'
  | 'pushed-to-figma'
  | 'genai-running'
  | 'genai-done'
  | 'genai-queued'

export interface SyncActivityItem {
  id: string
  at: string
  kind: SyncActivityKind
  title: string
  detail?: string
  targetId?: string
  targetName?: string
  targetMode?: 'reference' | 'lab' | 'ui'
  workspaceId?: string
  workspaceName?: string
  labFrameIds?: string[]
  read?: boolean
}

type FilterTab = 'all' | 'genai' | 'components' | 'screens' | 'styles'

const GENAI_READ_KEY = 'scalably-genai-noti-read'
const GENAI_CLEARED_KEY = 'scalably-genai-noti-cleared'

function loadIdSet(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return new Set()
    const arr = JSON.parse(raw)
    return Array.isArray(arr) ? new Set(arr.filter((x) => typeof x === 'string')) : new Set()
  } catch {
    return new Set()
  }
}

function saveIdSet(key: string, set: Set<string>) {
  try {
    localStorage.setItem(key, JSON.stringify(Array.from(set).slice(-100)))
  } catch {
    /* ignore */
  }
}

function mapPromptEntryToActivity(
  entry: PromptHistoryEntry,
  readSet: Set<string>
): SyncActivityItem {
  const kind: SyncActivityKind =
    entry.status === 'done'
      ? 'genai-done'
      : entry.status === 'active' || entry.status === 'pending'
        ? 'genai-running'
        : 'genai-queued'
  const isWebUiSync =
    entry.source === 'webui-sync' ||
    entry.scope === 'webui-sync' ||
    entry.id.startsWith('webui-sync-')
  const targetId = isWebUiSync
    ? entry.generatingFrameId || entry.labFrameId || undefined
    : entry.labFrameId || entry.generatingFrameId || undefined
  const allFrames = !isWebUiSync ? getAllLabFrames({ includeRevealTargets: true }) : []
  const matchedFrame = targetId ? allFrames.find((f) => f.id === targetId) : undefined
  const ownerWs =
    !isWebUiSync && entry.activeWorkspaceId
      ? getWorkspace(entry.activeWorkspaceId)
      : !isWebUiSync && targetId && !targetId.startsWith('gen-')
        ? resolveWorkspaceForFrame(targetId, allFrames)
        : null
  return {
    id: `genai:${entry.id}`,
    at: entry.at,
    kind,
    title: entry.intent || 'GenAI Request',
    detail: entry.message || entry.promptPreview,
    targetId,
    targetName: matchedFrame?.shortLabel || targetId,
    targetMode: isWebUiSync ? 'reference' : 'lab',
    workspaceId: ownerWs?.id,
    workspaceName: isWebUiSync ? 'Web UI' : ownerWs?.name,
    labFrameIds: entry.labFrameIds,
    read: readSet.has(`genai:${entry.id}`)
  }
}

function formatRelativeTime(iso: string, locale: LabLocale): string {
  const ts = Date.parse(iso)
  if (!Number.isFinite(ts)) return ''
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000))
  if (diffSec < 15) return locale === 'ja' ? 'たった今' : locale === 'vi' ? 'Vừa xong' : 'Just now'
  if (diffSec < 60) return locale === 'ja' ? `${diffSec}秒前` : locale === 'vi' ? `${diffSec}s trước` : `${diffSec}s ago`
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return locale === 'ja' ? `${diffMin}分前` : locale === 'vi' ? `${diffMin}m trước` : `${diffMin}m ago`
  const diffHour = Math.floor(diffMin / 60)
  if (diffHour < 24) return locale === 'ja' ? `${diffHour}時間前` : locale === 'vi' ? `${diffHour}h trước` : `${diffHour}h ago`
  const diffDay = Math.floor(diffHour / 24)
  return locale === 'ja' ? `${diffDay}日前` : locale === 'vi' ? `${diffDay}d trước` : `${diffDay}d ago`
}

function isWebUiActivity(item: SyncActivityItem): boolean {
  return (
    item.targetMode === 'reference' ||
    item.id.startsWith('genai:webui-sync-') ||
    /^Web UI Sync/i.test(item.title) ||
    /^Sync Web UI/i.test(item.title)
  )
}

function kindMeta(
  kind: SyncActivityKind,
  t: <T>(d: { en: T; ja: T; vi: T }) => T,
  item?: SyncActivityItem
) {
  if (item && isWebUiActivity(item)) {
    return {
      Icon: Globe,
      badge:
        kind === 'genai-running'
          ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30'
          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
      label:
        kind === 'genai-running'
          ? t({ en: 'Web UI · Syncing', ja: 'Web UI · 同期中', vi: 'Web UI · Đang sync' })
          : t({ en: 'Web UI · 1-1 Synced', ja: 'Web UI · 1-1同期完了', vi: 'Web UI · Đã sync 1-1' })
    }
  }
  switch (kind) {
    case 'component-added':
      return {
        Icon: Component,
        badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
        label: t({ en: 'New Component', ja: '新規コンポーネント', vi: 'Component mới' })
      }
    case 'component-updated':
      return {
        Icon: Component,
        badge: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
        label: t({ en: 'Component', ja: 'コンポーネント', vi: 'Component' })
      }
    case 'screen-added':
    case 'screen-updated':
      return {
        Icon: Layout,
        badge: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30',
        label:
          kind === 'screen-added'
            ? t({ en: 'New Screen', ja: '新規画面', vi: 'Màn hình mới' })
            : t({ en: 'Screen', ja: '画面', vi: 'Màn hình' })
      }
    case 'tokens-updated':
      return {
        Icon: Palette,
        badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
        label: t({ en: 'Styles', ja: 'スタイル', vi: 'Styles' })
      }
    case 'genai-running':
      return {
        Icon: Sparkles,
        badge: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
        label: t({ en: 'GenAI · Running', ja: 'GenAI · 実行中', vi: 'GenAI · Đang chạy' })
      }
    case 'genai-done':
      return {
        Icon: Sparkles,
        badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
        label: t({ en: 'GenAI · Done', ja: 'GenAI · 完了', vi: 'GenAI · Hoàn thành' })
      }
    case 'genai-queued':
      return {
        Icon: Sparkles,
        badge: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
        label: t({ en: 'GenAI · Queued', ja: 'GenAI · 待機', vi: 'GenAI · Đã lưu' })
      }
    case 'pushed-to-figma':
    default:
      return {
        Icon: Send,
        badge: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
        label: t({ en: 'Figma Push', ja: 'Figma送信', vi: 'Đẩy Figma' })
      }
  }
}

export function SyncNotificationBell({
  size = 'sm',
  onSelectFrame,
  onSelectPage,
  onStudioModeChange
}: {
  size?: 'sm' | 'md'
  onSelectFrame?: (id: LabFrameId) => void
  onSelectPage?: (id: PageId) => void
  onStudioModeChange?: (mode: 'reference' | 'lab' | 'ui' | 'api') => void
}) {
  const { locale, t } = useLabLocale()
  const [open, setOpen] = useState(false)
  const [logs, setLogs] = useState<SyncActivityItem[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [filter, setFilter] = useState<FilterTab>('all')
  const wrapRef = useRef<HTMLDivElement>(null)
  const seenIdsRef = useRef<Set<string> | null>(null)

  const fetchLogs = useCallback(async () => {
    try {
      const [syncRes, promptFile] = await Promise.all([
        fetch('/__figma-sync?role=activity-log', { cache: 'no-store' }).catch(() => null),
        fetchPromptHistory().catch(() => null)
      ])

      let syncLogs: SyncActivityItem[] = []
      if (syncRes && syncRes.ok) {
        const data = (await syncRes.json()) as {
          ok?: boolean
          logs?: SyncActivityItem[]
        }
        if (Array.isArray(data.logs)) syncLogs = data.logs
      }

      const readSet = loadIdSet(GENAI_READ_KEY)
      const clearedSet = loadIdSet(GENAI_CLEARED_KEY)
      const genaiLogs: SyncActivityItem[] = (promptFile?.entries ?? [])
        .filter((e) => !clearedSet.has(`genai:${e.id}`))
        .map((e) => mapPromptEntryToActivity(e, readSet))

      const merged = [...genaiLogs, ...syncLogs].sort(
        (a, b) => (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0)
      )
      setLogs(merged)
      setUnreadCount(merged.filter((l) => !l.read).length)

      if (seenIdsRef.current === null) {
        seenIdsRef.current = new Set(merged.map((l) => `${l.id}:${l.kind}`))
      } else {
        const newestUnread = merged.find(
          (l) => !l.read && !seenIdsRef.current!.has(`${l.id}:${l.kind}`)
        )
        for (const item of merged) seenIdsRef.current.add(`${item.id}:${item.kind}`)
        if (newestUnread) {
          showPlaygroundToast(
            `${newestUnread.title}${newestUnread.detail ? ` — ${newestUnread.detail}` : ''}`,
            newestUnread.kind === 'genai-done' ? 'success' : 'info'
          )
        }
      }
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    fetchLogs()
    const timer = window.setInterval(fetchLogs, 2500)
    const onRefresh = () => {
      fetchLogs()
    }
    window.addEventListener('scalably-sync-activity-refresh', onRefresh)
    window.addEventListener(PROMPT_HISTORY_CHANGED, onRefresh)
    window.addEventListener(LAB_STATUS_CHANGED, onRefresh)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('scalably-sync-activity-refresh', onRefresh)
      window.removeEventListener(PROMPT_HISTORY_CHANGED, onRefresh)
      window.removeEventListener(LAB_STATUS_CHANGED, onRefresh)
    }
  }, [fetchLogs])

  useEffect(() => {
    if (!open) return
    const onClickOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [open])

  const filteredLogs = useMemo(() => {
    if (filter === 'all') return logs
    if (filter === 'genai') {
      return logs.filter(
        (l) => l.kind === 'genai-running' || l.kind === 'genai-done' || l.kind === 'genai-queued'
      )
    }
    if (filter === 'components') {
      return logs.filter((l) => l.kind === 'component-added' || l.kind === 'component-updated')
    }
    if (filter === 'screens') {
      return logs.filter(
        (l) =>
          l.kind === 'screen-added' ||
          l.kind === 'screen-updated' ||
          l.kind === 'pushed-to-figma' ||
          isWebUiActivity(l)
      )
    }
    return logs.filter((l) => l.kind === 'tokens-updated')
  }, [logs, filter])

  const markAllRead = async () => {
    try {
      const readSet = loadIdSet(GENAI_READ_KEY)
      for (const l of logs) {
        if (l.id.startsWith('genai:')) readSet.add(l.id)
      }
      saveIdSet(GENAI_READ_KEY, readSet)
      await fetch('/__figma-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mark-activity-read' })
      }).catch(() => null)
      setLogs((prev) => prev.map((l) => ({ ...l, read: true })))
      setUnreadCount(0)
    } catch {
      /* ignore */
    }
  }

  const clearAll = async () => {
    try {
      const clearedSet = loadIdSet(GENAI_CLEARED_KEY)
      for (const l of logs) {
        if (l.id.startsWith('genai:')) clearedSet.add(l.id)
      }
      saveIdSet(GENAI_CLEARED_KEY, clearedSet)
      await fetch('/__figma-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'clear-activity-log' })
      }).catch(() => null)
      setLogs([])
      setUnreadCount(0)
    } catch {
      /* ignore */
    }
  }

  return (
    <div ref={wrapRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={() => {
          const next = !open
          setOpen(next)
          if (next) fetchLogs()
        }}
        className={`relative flex items-center justify-center rounded-full border transition cursor-pointer select-none shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${
          size === 'md' ? 'w-8 h-8' : 'w-7 h-7'
        } ${
          open
            ? 'bg-gradient-to-b from-[#4E66CC] via-[#36499B] to-[#273880] border-[#36499B] text-white shadow-[0_2px_6px_rgba(54,73,155,0.28)]'
            : 'bg-white border-[#E2E8F0] text-[#5E6577] hover:border-[#36499B]/40 hover:text-[#36499B] hover:bg-[#F8FAFF]'
        }`}
        title={t({
          en: 'Sync Activity & Notifications (7-day auto-retention)',
          ja: '同期アクティビティと通知（7日間自動保持）',
          vi: 'Hoạt động Sync & Thông báo (tự xoá sau 7 ngày)'
        })}
      >
        <Bell className={size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'} strokeWidth={1.85} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#EA3540] text-white text-[9.5px] leading-none font-bold flex items-center justify-center ring-[1.5px] ring-white dark:ring-[#10141C] shadow-xs tabular-nums">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-10 z-50 w-[360px] max-w-[92vw] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden">
          <div className="px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <div>
              <div className="text-[12px] font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <span>{t({ en: 'Sync Notifications', ja: '同期通知', vi: 'Thông báo Sync' })}</span>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[9.5px] font-medium text-slate-500 dark:text-slate-400">
                  <Clock className="w-2.5 h-2.5" />{' '}
                  {t({ en: '7-day retention', ja: '7日間で自動削除', vi: 'Tự xoá sau 7 ngày' })}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-[#36499B] cursor-pointer"
                  title={t({
                    en: 'Mark all as read',
                    ja: 'すべて既読にする',
                    vi: 'Đánh dấu đã đọc tất cả'
                  })}
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                </button>
              )}
              {logs.length > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-rose-600 cursor-pointer"
                  title={t({
                    en: 'Clear all logs',
                    ja: 'すべてのログを削除',
                    vi: 'Xoá toàn bộ log'
                  })}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1 flex-wrap bg-slate-50/70 dark:bg-slate-950/40">
            {(
              [
                { id: 'all', label: t({ en: 'All', ja: 'すべて', vi: 'Tất cả' }) },
                { id: 'genai', label: 'GenAI' },
                { id: 'components', label: t({ en: 'Components', ja: 'コンポーネント', vi: 'Components' }) },
                { id: 'screens', label: t({ en: 'Screens', ja: '画面', vi: 'Screens' }) },
                { id: 'styles', label: t({ en: 'Styles', ja: 'スタイル', vi: 'Styles' }) }
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-2 py-1 rounded text-[10.5px] font-medium cursor-pointer transition ${
                  filter === tab.id
                    ? 'bg-[#36499B] text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="max-h-[320px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {filteredLogs.length === 0 ? (
              <div className="px-4 py-8 text-center text-[11.5px] text-slate-400 dark:text-slate-500">
                {t({
                  en: 'No sync activity in the last 7 days.',
                  ja: '過去7日間の同期アクティビティはありません。',
                  vi: 'Chưa có hoạt động sync nào trong 7 ngày qua.'
                })}
              </div>
            ) : (
              filteredLogs.map((item) => {
                const meta = kindMeta(item.kind, t, item)
                const Icon = meta.Icon
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (!item.read) {
                        if (item.id.startsWith('genai:')) {
                          const readSet = loadIdSet(GENAI_READ_KEY)
                          readSet.add(item.id)
                          saveIdSet(GENAI_READ_KEY, readSet)
                        } else {
                          fetch('/__figma-sync', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ action: 'mark-activity-read', id: item.id })
                          }).catch(() => null)
                        }
                        setLogs((prev) => prev.map((l) => (l.id === item.id ? { ...l, read: true } : l)))
                        setUnreadCount((c) => Math.max(0, c - 1))
                      }
                      if (
                        item.kind === 'tokens-updated' ||
                        item.kind === 'component-added' ||
                        item.kind === 'component-updated'
                      ) {
                        onStudioModeChange?.('ui')
                        window.setTimeout(() => {
                          window.dispatchEvent(
                            new CustomEvent('scalably-open-figma-component', {
                              detail: { name: item.targetName || '' }
                            })
                          )
                        }, 80)
                        setOpen(false)
                        return
                      }

                      if (isWebUiActivity(item)) {
                        if (item.targetId && onSelectPage) {
                          onSelectPage(item.targetId as PageId)
                        } else {
                          onStudioModeChange?.('reference')
                          if (item.targetId) {
                            window.location.hash = `#${item.targetId}`
                          }
                        }
                        setOpen(false)
                        return
                      }

                      if (item.targetId) {
                        const targetFrameId = item.targetId
                        const allFrames = getAllLabFrames({ includeRevealTargets: true })
                        const exists =
                          allFrames.some((f) => f.id === targetFrameId) ||
                          isLabFrameId(targetFrameId)

                        if (targetFrameId.startsWith('gen-') && !exists) {
                          showPlaygroundToast(
                            t({
                              en: `Skeleton ${targetFrameId} has already completed or been cleared.`,
                              ja: `スケルトン ${targetFrameId} はすでに完了または削除されています。`,
                              vi: `Khung tạo ${targetFrameId} đã chuyển thành màn hoàn chỉnh hoặc không còn tồn tại.`
                            }),
                            'info'
                          )
                          setOpen(false)
                          return
                        }

                        if (item.kind === 'genai-done') {
                          pruneStaleGeneratingSessions({ forceClearRevealing: true })
                        }

                        const ownerWs = item.workspaceId
                          ? getWorkspace(item.workspaceId)
                          : resolveWorkspaceForFrame(targetFrameId, allFrames)
                        const bindIds =
                          item.labFrameIds && item.labFrameIds.length
                            ? item.labFrameIds
                            : [targetFrameId]
                        if (ownerWs.id === 'ws-demo') {
                          rememberDemoFrameIds(bindIds)
                        } else if (ownerWs.id !== 'ws-scalably') {
                          rememberCustomWorkspaceFrameIds(ownerWs.id, bindIds)
                        }
                        const prevWsId = loadActiveWorkspaceId()
                        if (ownerWs && ownerWs.id !== prevWsId) {
                          setActiveWorkspaceId(ownerWs.id)
                          showPlaygroundToast(
                            t({
                              en: `Switched workspace to "${ownerWs.name}" → ${item.targetName || targetFrameId}`,
                              ja: `ワークスペースを「${ownerWs.name}」に切り替えました`,
                              vi: `Đã chuyển sang Workspace "${ownerWs.name}" → ${item.targetName || targetFrameId}`
                            }),
                            'info'
                          )
                        }

                        if (onSelectFrame) {
                          onSelectFrame(targetFrameId as LabFrameId)
                        } else {
                          onStudioModeChange?.('lab')
                        }
                        requestBoardPanToFrame(targetFrameId)
                        window.setTimeout(() => {
                          requestBoardPanToFrame(targetFrameId)
                        }, 160)
                        setOpen(false)
                      }
                    }}
                    className={`w-full text-left px-3.5 py-2.5 flex items-start gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition cursor-pointer ${
                      !item.read ? 'bg-indigo-50/40 dark:bg-indigo-950/20' : ''
                    }`}
                  >
                    <div className={`mt-0.5 w-6 h-6 rounded border flex items-center justify-center shrink-0 ${meta.badge}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11.5px] font-medium text-slate-900 dark:text-slate-100 truncate">
                          {item.title}
                        </span>
                        {!item.read && <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />}
                      </div>
                      {item.detail && (
                        <p className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {item.detail}
                        </p>
                      )}
                      <div className="text-[9.5px] text-slate-400 dark:text-slate-500 mt-1 flex items-center gap-1.5 flex-wrap">
                        <span>{meta.label} · {formatRelativeTime(item.at, locale)}</span>
                        {(item.workspaceName || (!isWebUiActivity(item) && item.targetId)) && (() => {
                          const wsLabel =
                            item.workspaceName ||
                            (item.targetId && !item.targetId.startsWith('gen-')
                              ? resolveWorkspaceForFrame(
                                  item.targetId,
                                  getAllLabFrames({ includeRevealTargets: true })
                                ).name
                              : undefined)
                          return wsLabel ? (
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                              {wsLabel}
                            </span>
                          ) : null
                        })()}
                      </div>
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
