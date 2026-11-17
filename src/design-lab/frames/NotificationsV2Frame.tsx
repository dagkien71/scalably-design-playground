import React, { useMemo, useState } from 'react'
import {
  Button,
  EmptyState,
  EmptyStateDescription,
  EmptyStateTitle,
  ScalablyUIProvider,
  StatusBadge
} from '@scalably/ui'
import { Bell } from 'lucide-react'

const PRIMARY = '#36499B'
const INFO = '#2772F0'
const SURFACE = '#FFFFFF'
const INK = '#18181B'
const MUTED = '#777E90'
const BORDER = '#E6E8EC'
const CANVAS = '#F8FAFF'

type TabId = 'all' | 'feed' | 'members' | 'system'

type Notif = {
  id: string
  tab: Exclude<TabId, 'all'>
  title: string
  body: string
  time: string
  unread: boolean
}

const SEED: Notif[] = [
  {
    id: '1',
    tab: 'feed',
    title: 'Order Confirmation',
    body: 'Your order for Lumaris merch was confirmed.',
    time: '10:52, 16 Nov 2026',
    unread: true
  },
  {
    id: '2',
    tab: 'system',
    title: 'Pass has expired',
    body: 'Your Membership A4 Subscription Tax Excluded for Lumaris has expired.',
    time: '07:00, 15 Nov 2026',
    unread: true
  },
  {
    id: '3',
    tab: 'system',
    title: 'Pass has expired',
    body: 'Your Membership A4 Subscription for Lumaris has expired.',
    time: '10:51, 16 Nov 2026',
    unread: false
  },
  {
    id: '4',
    tab: 'members',
    title: 'New Member Joined!',
    body: 'A new member joined Lumaris. Say hello in the feed.',
    time: '04:38, 13 Nov 2026',
    unread: true
  },
  {
    id: '5',
    tab: 'feed',
    title: 'Event report ready',
    body: 'You can view the event report prepared by the host.',
    time: '02:50, 13 Nov 2026',
    unread: false
  }
]

const TABS: { id: TabId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'feed', label: 'Feed' },
  { id: 'members', label: 'Members' },
  { id: 'system', label: 'System/Account' }
]

/**
 * Notifications v2 — redesign of auth-notifications (Brief).
 * Parity: title, Mark all as read, filters, list rows, See all.
 */
export default function NotificationsV2Frame() {
  const [tab, setTab] = useState<TabId>('all')
  const [items, setItems] = useState(SEED)
  const [selected, setSelected] = useState<string | null>(null)

  const filtered = useMemo(
    () => (tab === 'all' ? items : items.filter((n) => n.tab === tab)),
    [items, tab]
  )
  const unreadCount = items.filter((n) => n.unread).length

  const markAll = () => {
    setItems((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  return (
    <ScalablyUIProvider>
      <div
        className="min-h-full w-full"
        style={{
          fontFamily: "Poppins, 'Noto Sans JP', system-ui, sans-serif",
          background: CANVAS,
          color: INK
        }}
      >
        <header
          className="sticky top-0 z-10 border-b px-6 py-4 flex items-center justify-between gap-4"
          style={{ background: SURFACE, borderColor: BORDER }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(54,73,155,0.1)', color: PRIMARY }}
            >
              <Bell size={18} />
            </div>
            <div className="min-w-0">
              <h1 className="text-[20px] font-semibold tracking-tight">Notifications</h1>
              <p className="text-[12px]" style={{ color: MUTED }}>
                {unreadCount ? `${unreadCount} unread` : 'All caught up'}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={markAll}
            disabled={!unreadCount}
            style={{ borderColor: BORDER, color: PRIMARY }}
          >
            Mark all as read
          </Button>
        </header>

        <div className="px-6 pt-4 flex flex-wrap gap-2">
          {TABS.map((t) => {
            const on = tab === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className="rounded-full px-3.5 py-1.5 text-[13px] font-medium border transition-colors"
                style={{
                  borderColor: on ? PRIMARY : BORDER,
                  background: on ? 'rgba(54,73,155,0.1)' : SURFACE,
                  color: on ? PRIMARY : MUTED
                }}
              >
                {t.label}
              </button>
            )
          })}
        </div>

        <div className="px-6 py-5 space-y-2 max-w-none">
          {!filtered.length ? (
            <div className="py-16">
              <EmptyState>
                <EmptyStateTitle>No notifications</EmptyStateTitle>
                <EmptyStateDescription>
                  You have no notifications yet. Please come back later.
                </EmptyStateDescription>
              </EmptyState>
            </div>
          ) : (
            filtered.map((n) => {
              const open = selected === n.id
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSelected(open ? null : n.id)}
                  className="w-full text-left rounded-xl border px-4 py-3.5 transition-colors"
                  style={{
                    background: open ? '#EEF2FB' : SURFACE,
                    borderColor: open ? PRIMARY : BORDER
                  }}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="mt-1.5 w-2 h-2 rounded-full shrink-0"
                      style={{ background: n.unread ? INFO : 'transparent' }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[14px] font-semibold">{n.title}</span>
                        {n.unread ? <StatusBadge status="info">New</StatusBadge> : null}
                      </div>
                      <p className="text-[12px] mt-0.5" style={{ color: MUTED }}>
                        {n.time}
                      </p>
                      {(open || n.unread) && (
                        <p className="text-[13px] mt-2 leading-relaxed" style={{ color: INK }}>
                          {n.body}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              )
            })
          )}
        </div>

        <div className="px-6 pb-8">
          <button
            type="button"
            className="text-[14px] font-medium hover:underline"
            style={{ color: INFO }}
          >
            See all notifications
          </button>
        </div>
      </div>
    </ScalablyUIProvider>
  )
}
