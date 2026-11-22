import React, { useMemo, useState } from 'react'
import {
  Badge,
  BellIcon,
  Button,
  CartIcon,
  CheckIcon,
  DigitalCardIcon,
  EmptyState,
  EmptyStateDescription,
  EmptyStateTitle,
  FileTextIcon,
  IconButton,
  ScalablyUIProvider,
  SearchInput,
  StatusBadge,
  Tag,
  UserIcon
} from '@scalably/ui'

const PRIMARY = '#36499B'
const INFO = '#2772F0'
const SUCCESS = '#22BC4D'
const DANGER = '#EA3540'
const SURFACE = '#FFFFFF'
const INK = '#232323'
const MUTED = '#777E90'
const BORDER = '#E6E8EC'
const CANVAS = '#F8FAFF'

type TabId = 'all' | 'feed' | 'members' | 'system'

type Notif = {
  id: string
  tab: Exclude<TabId, 'all'>
  title: string
  titleJa: string
  body: string
  bodyJa: string
  time: string
  unread: boolean
  category: 'order' | 'pass' | 'member' | 'report'
  actions: { primary: string; primaryJa: string; secondary?: string; secondaryJa?: string }
}

const SEED: Notif[] = [
  {
    id: '1',
    tab: 'feed',
    category: 'order',
    title: 'Order Confirmation',
    titleJa: '注文確認が完了しました',
    body: 'Your order #ORD-9824 for Lumaris official merch was confirmed and is being packed.',
    bodyJa: 'Lumaris公式グッズの注文（#ORD-9824）が確定し、現在梱包中です。',
    time: '10:52, 16 Nov 2026',
    unread: true,
    actions: { primary: 'View Order', primaryJa: '注文詳細', secondary: 'Track Package', secondaryJa: '配送状況' }
  },
  {
    id: '2',
    tab: 'system',
    category: 'pass',
    title: 'Pass has expired',
    titleJa: 'メンバーシップパスの有効期限が切れました',
    body: 'Your Membership A4 Subscription Tax Excluded for Lumaris has expired. Renew to keep benefits.',
    bodyJa: 'Lumarisの「メンバーシップA4サブスクリプション」の有効期限が終了しました。特典維持のため更新してください。',
    time: '07:00, 15 Nov 2026',
    unread: true,
    actions: { primary: 'Renew Pass', primaryJa: 'パスを更新する', secondary: 'Plan Details', secondaryJa: 'プラン詳細' }
  },
  {
    id: '3',
    tab: 'system',
    category: 'pass',
    title: 'Pass renewed successfully',
    titleJa: 'メンバーシップパス更新完了',
    body: 'Your Membership A4 Subscription for Lumaris has been renewed for the next billing cycle.',
    bodyJa: 'LumarisメンバーシップA4の次回更新処理が正常に完了しました。',
    time: '10:51, 14 Nov 2026',
    unread: false,
    actions: { primary: 'View Invoice', primaryJa: '請求書を見る' }
  },
  {
    id: '4',
    tab: 'members',
    category: 'member',
    title: 'New Member Joined!',
    titleJa: '新しいメンバーが参加しました！',
    body: 'A new member @kenji_lumaris joined Lumaris community. Say hello in the community feed.',
    bodyJa: '新しいメンバー @kenji_lumaris がコミュニティに参加しました。フィードで挨拶しましょう。',
    time: '04:38, 13 Nov 2026',
    unread: true,
    actions: { primary: 'Say Hello', primaryJa: '挨拶を送る', secondary: 'View Profile', secondaryJa: 'プロフィール' }
  },
  {
    id: '5',
    tab: 'feed',
    category: 'report',
    title: 'Event report ready',
    titleJa: 'イベントレポートが公開されました',
    body: 'The monthly Lumaris Creator Summit recap report and analytics are now ready for review.',
    bodyJa: '月次Lumarisクリエイターサミットの総括レポートおよび分析データが閲覧可能になりました。',
    time: '02:50, 13 Nov 2026',
    unread: false,
    actions: { primary: 'Download Report', primaryJa: 'レポート閲覧', secondary: 'Share', secondaryJa: '共有' }
  }
]

const TABS: { id: TabId; labelEn: string; labelJa: string }[] = [
  { id: 'all', labelEn: 'All', labelJa: 'すべて' },
  { id: 'feed', labelEn: 'Feed', labelJa: 'フィード' },
  { id: 'members', labelEn: 'Members', labelJa: 'メンバー' },
  { id: 'system', labelEn: 'System/Account', labelJa: 'システム' }
]

/**
 * Notifications v2 — Refined Scalably Notifications Hub.
 * Redesigned inspected notification list section with @scalably/ui components,
 * rich categorization, bilingual EN/JA support, search & interactive cards.
 */
export default function NotificationsV2Frame() {
  const [tab, setTab] = useState<TabId>('all')
  const [items, setItems] = useState<Notif[]>(SEED)
  const [selected, setSelected] = useState<string | null>('1')
  const [query, setQuery] = useState('')
  const [onlyUnread, setOnlyUnread] = useState(false)
  const [lang, setLang] = useState<'en' | 'ja'>('en')

  const unreadCount = useMemo(() => items.filter((n) => n.unread).length, [items])

  const countsByTab = useMemo(() => {
    return {
      all: items.length,
      feed: items.filter((i) => i.tab === 'feed').length,
      members: items.filter((i) => i.tab === 'members').length,
      system: items.filter((i) => i.tab === 'system').length
    }
  }, [items])

  const filtered = useMemo(() => {
    return items.filter((n) => {
      if (tab !== 'all' && n.tab !== tab) return false
      if (onlyUnread && !n.unread) return false
      if (query.trim()) {
        const q = query.toLowerCase()
        const matchTitle = n.title.toLowerCase().includes(q) || n.titleJa.toLowerCase().includes(q)
        const matchBody = n.body.toLowerCase().includes(q) || n.bodyJa.toLowerCase().includes(q)
        if (!matchTitle && !matchBody) return false
      }
      return true
    })
  }, [items, tab, onlyUnread, query])

  const markAll = () => {
    setItems((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  const toggleRead = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: !n.unread } : n))
    )
  }

  const renderCategoryIcon = (category: Notif['category']) => {
    switch (category) {
      case 'order':
        return (
          <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 bg-[#E1EAF8] text-[#36499B]">
            <CartIcon className="w-4 h-4" />
          </div>
        )
      case 'pass':
        return (
          <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 bg-[#FEE2E2] text-[#EA3540]">
            <DigitalCardIcon className="w-4 h-4" />
          </div>
        )
      case 'member':
        return (
          <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 bg-[#DCFCE7] text-[#16A34A]">
            <UserIcon className="w-4 h-4" />
          </div>
        )
      case 'report':
      default:
        return (
          <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 bg-[#E0E7FF] text-[#4F46E5]">
            <FileTextIcon className="w-4 h-4" />
          </div>
        )
    }
  }

  return (
    <ScalablyUIProvider>
      <div
        className="min-h-full w-full select-none"
        style={{
          fontFamily: "Poppins, 'Noto Sans JP', system-ui, sans-serif",
          background: CANVAS,
          color: INK
        }}
      >
        {/* Top Header */}
        <header
          className="sticky top-0 z-10 border-b px-6 py-4 flex items-center justify-between gap-4"
          style={{ background: SURFACE, borderColor: BORDER }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
              style={{ background: 'rgba(54,73,155,0.08)', color: PRIMARY }}
            >
              <BellIcon className="w-5 h-5 text-[#36499B]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-[18px] font-semibold tracking-tight text-[#232323]">
                  {lang === 'en' ? 'Notifications' : '通知一覧'}
                </h1>
                {unreadCount > 0 ? (
                  <Badge variant="standard">
                    {unreadCount} {lang === 'en' ? 'unread' : '件未読'}
                  </Badge>
                ) : (
                  <StatusBadge status="success">
                    {lang === 'en' ? 'All caught up' : '確認済み'}
                  </StatusBadge>
                )}
              </div>
              <p className="text-[12px] text-[#777E90] mt-0.5">
                {lang === 'en'
                  ? 'Stay up to date with transactions, memberships, and community feed'
                  : '取引、メンバーシップ、コミュニティの最新情報'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLang(lang === 'en' ? 'ja' : 'en')}
            >
              {lang === 'en' ? '日本語' : 'English'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={markAll}
              disabled={unreadCount === 0}
            >
              {lang === 'en' ? 'Mark all as read' : 'すべて既読にする'}
            </Button>
          </div>
        </header>

        {/* Filters and Controls Bar */}
        <div
          className="px-6 py-3.5 border-b flex flex-wrap items-center justify-between gap-3"
          style={{ background: SURFACE, borderColor: BORDER }}
        >
          {/* Tab Filter Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {TABS.map((t) => {
              const active = tab === t.id
              const count = countsByTab[t.id]
              return (
                <Button
                  key={t.id}
                  variant={active ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTab(t.id)}
                >
                  <span>{lang === 'en' ? t.labelEn : t.labelJa}</span>
                  <span
                    className={`ml-1.5 text-[11px] px-1.5 py-0.2 rounded-full font-mono ${
                      active ? 'bg-white/25 text-white' : 'bg-black/5 text-[#777E90]'
                    }`}
                  >
                    {count}
                  </span>
                </Button>
              )
            })}
          </div>

          {/* Search & Unread Toggle */}
          <div className="flex items-center gap-2 min-w-[280px]">
            <div className="flex-1 min-w-[180px]">
              <SearchInput
                placeholder={lang === 'en' ? 'Search notifications...' : '通知を検索...'}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <Button
              variant={onlyUnread ? 'secondary' : 'outline'}
              size="sm"
              onClick={() => setOnlyUnread(!onlyUnread)}
            >
              {lang === 'en' ? 'Unread only' : '未読のみ'}
            </Button>
          </div>
        </div>

        {/* Redesigned Inspected Notification List Section */}
        <div className="px-6 py-5 space-y-3 max-w-none">
          {!filtered.length ? (
            <div className="py-16 text-center bg-white rounded-xl border border-[#E6E8EC]">
              <EmptyState>
                <EmptyStateTitle>
                  {lang === 'en' ? 'No notifications found' : '該当する通知がありません'}
                </EmptyStateTitle>
                <EmptyStateDescription>
                  {lang === 'en'
                    ? 'No notifications match your current filter settings.'
                    : '現在のフィルター条件に一致する通知はありません。'}
                </EmptyStateDescription>
              </EmptyState>
            </div>
          ) : (
            filtered.map((n) => {
              const isOpen = selected === n.id
              return (
                <div
                  key={n.id}
                  onClick={() => setSelected(isOpen ? null : n.id)}
                  className={`group relative rounded-xl border p-4 transition-all duration-150 cursor-pointer ${
                    isOpen
                      ? 'bg-[#F9FBFF] border-[#36499B] shadow-xs'
                      : 'bg-white border-[#E6E8EC] hover:border-[#36499B]/40 hover:bg-[#FAFCFF]'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    {/* Category Icon */}
                    {renderCategoryIcon(n.category)}

                    {/* Main Content Area */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0 flex-wrap">
                          <span className="text-[14px] font-medium text-[#232323] tracking-tight">
                            {lang === 'en' ? n.title : n.titleJa}
                          </span>
                          {n.unread && (
                            <StatusBadge status="info">
                              {lang === 'en' ? 'New' : '新着'}
                            </StatusBadge>
                          )}
                          <Tag>
                            {n.category.toUpperCase()}
                          </Tag>
                        </div>

                        {/* Top-right meta & read toggle */}
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[12px] text-[#777E90] font-mono">
                            {n.time}
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => toggleRead(n.id, e)}
                          >
                            {n.unread ? (lang === 'en' ? 'Mark read' : '既読') : (lang === 'en' ? 'Unread' : '未読')}
                          </Button>
                        </div>
                      </div>

                      {/* Notification Body */}
                      <p className="text-[13px] text-[#555] mt-1.5 leading-relaxed">
                        {lang === 'en' ? n.body : n.bodyJa}
                      </p>

                      {/* Expanded Action Dock */}
                      {isOpen && (
                        <div className="mt-3.5 pt-3 border-t border-[#E6E8EC] flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="default"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation()
                              }}
                            >
                              {lang === 'en' ? n.actions.primary : n.actions.primaryJa}
                            </Button>
                            {n.actions.secondary && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation()
                                }}
                              >
                                {lang === 'en' ? n.actions.secondary : n.actions.secondaryJa}
                              </Button>
                            )}
                          </div>
                          <span className="text-[11px] text-[#777E90]">
                            {lang === 'en' ? 'Ref: #NTF-' + n.id : '通知ID: #NTF-' + n.id}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Footer info & archive link */}
        <div className="px-6 py-4 flex items-center justify-between border-t border-[#E6E8EC] bg-white">
          <p className="text-[12px] text-[#777E90]">
            {lang === 'en'
              ? `Showing ${filtered.length} of ${items.length} notifications`
              : `${items.length}件中 ${filtered.length}件を表示中`}
          </p>
          <Button variant="outline" size="sm">
            {lang === 'en' ? 'View Notification Archive' : '過去の通知アーカイブ'}
          </Button>
        </div>
      </div>
    </ScalablyUIProvider>
  )
}
