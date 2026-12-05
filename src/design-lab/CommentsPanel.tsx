import React, { useMemo, useState } from 'react'
import { Check, MessageSquare, Trash2, X } from 'lucide-react'
import type { LabComment } from './comments'
import { Avatar, resolveAuthor } from './avatar'
import { useLabLocale, type LabLocale } from './labLocale'

function relativeTime(iso: string, locale: LabLocale) {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return locale === 'ja' ? 'たった今' : locale === 'vi' ? 'Vừa xong' : 'Just now'
  if (m < 60) return locale === 'ja' ? `${m}分前` : locale === 'vi' ? `${m}m trước` : `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return locale === 'ja' ? `${h}時間前` : locale === 'vi' ? `${h}h trước` : `${h}h ago`
  const d = Math.floor(h / 24)
  return locale === 'ja' ? `${d}日前` : locale === 'vi' ? `${d}d trước` : `${d}d ago`
}

type Filter = 'open' | 'resolved'

interface Props {
  comments: LabComment[]
  activeId: string | null
  onSelect: (id: string) => void
  onDelete: (id: string) => void
  onResolve: (id: string, resolved: boolean) => void
  onClose?: () => void
}

export function CommentsPanel({
  comments,
  activeId,
  onSelect,
  onDelete,
  onResolve,
  onClose
}: Props) {
  const { locale, t } = useLabLocale()
  const [filter, setFilter] = useState<Filter>('open')

  const indexed = useMemo(
    () => comments.map((c, i) => ({ c, index: i + 1 })),
    [comments]
  )

  const list = useMemo(() => {
    return indexed.filter(({ c }) => (filter === 'resolved' ? !!c.resolved : !c.resolved))
  }, [indexed, filter])

  const openCount = comments.filter((c) => !c.resolved).length
  const resolvedCount = comments.filter((c) => c.resolved).length

  return (
    <aside className="comments-panel lab-chrome-panel shrink-0 w-[300px] flex flex-col min-h-0 h-full">
      <div
        className="shrink-0 px-3.5 pt-3 pb-2"
        style={{ borderBottom: '1px solid var(--chrome-border-soft)' }}
      >
        <div className="flex items-center gap-2 mb-2.5">
          <MessageSquare className="w-3.5 h-3.5" style={{ color: '#8B5CF6' }} />
          <h2 className="text-[13px] font-semibold" style={{ color: 'var(--chrome-text)' }}>
            {t({ en: 'Comments', ja: 'コメント', vi: 'Bình luận' })}
          </h2>
          <span className="text-[11px] tabular-nums" style={{ color: 'var(--chrome-text-3)' }}>
            {comments.length}
          </span>
          {onClose ? (
            <button
              type="button"
              className="ml-auto w-7 h-7 rounded-md inline-flex items-center justify-center hover:opacity-80"
              style={{ color: 'var(--chrome-text-2)' }}
              title={t({ en: 'Close sidebar', ja: 'サイドバーを閉じる', vi: 'Đóng thanh bình luận' })}
              onClick={onClose}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span className="ml-auto" />
          )}
        </div>
        <div className="lab-chrome-seg flex gap-1 p-0.5 rounded-lg">
          {(
            [
              ['open', t({ en: `Open (${openCount})`, ja: `未解決 (${openCount})`, vi: `Đang mở (${openCount})` })],
              ['resolved', t({ en: `Resolved (${resolvedCount})`, ja: `解決済み (${resolvedCount})`, vi: `Đã xong (${resolvedCount})` })]
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`lab-chrome-seg-btn flex-1 h-7 rounded-md text-[11px] font-medium transition ${
                filter === id ? 'is-active' : ''
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto">
        {list.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <p className="text-[12px]" style={{ color: 'var(--chrome-text-3)' }}>
              {filter === 'open'
                ? t({ en: 'No open comments', ja: '未解決のコメントはありません', vi: 'Chưa có bình luận nào' })
                : t({ en: 'No resolved comments', ja: '解決済みのコメントはありません', vi: 'Chưa có bình luận đã xử lý' })}
            </p>
            {filter === 'open' && (
              <p className="text-[11px] mt-1.5" style={{ color: 'var(--chrome-muted)' }}>
                {t({
                  en: 'Click the artboard to leave a note',
                  ja: 'アートボードをクリックしてメモを残す',
                  vi: 'Nhấn lên màn hình để để lại ghi chú'
                })}
              </p>
            )}
          </div>
        ) : (
          <ul className="py-1">
            {list.map(({ c, index }) => {
              const active = activeId === c.id
              const author = resolveAuthor(c.author)
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(c.id)}
                    className="w-full text-left px-3.5 py-2.5 border-l-2 transition"
                    style={{
                      borderLeftColor: active ? '#8B5CF6' : 'transparent',
                      background: active ? 'var(--chrome-active)' : 'transparent'
                    }}
                    onMouseEnter={(e) => {
                      if (!active) e.currentTarget.style.background = 'var(--chrome-hover)'
                    }}
                    onMouseLeave={(e) => {
                      if (!active) e.currentTarget.style.background = 'transparent'
                    }}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="relative shrink-0 mt-0.5">
                        <Avatar author={author} size={24} />
                        <span
                          className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full text-[9px] font-bold text-white flex items-center justify-center"
                          style={{ background: `hsl(${author.hue} 62% 42%)` }}
                        >
                          {index}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-1.5">
                          <span
                            className="text-[12px] font-semibold truncate"
                            style={{ color: 'var(--chrome-text)' }}
                          >
                            {author.name}
                          </span>
                          <span
                            className="text-[10px] shrink-0"
                            style={{ color: 'var(--chrome-text-3)' }}
                          >
                            {relativeTime(c.createdAt, locale)}
                          </span>
                        </div>
                        <p
                          className="text-[12px] leading-snug mt-0.5 line-clamp-3"
                          style={{ color: 'var(--chrome-text-2)' }}
                        >
                          {c.text}
                        </p>
                        <p
                          className="text-[10px] font-mono mt-1 truncate"
                          style={{ color: 'var(--chrome-muted)' }}
                        >
                          {c.anchor.type === 'element'
                            ? c.anchor.selector
                            : `${c.anchor.xPct.toFixed(0)}%, ${c.anchor.yPct.toFixed(0)}%`}
                        </p>
                      </div>
                    </div>
                  </button>
                  {active && (
                    <div className="flex items-center gap-1 px-3.5 pb-2.5 pl-[52px]">
                      <button
                        type="button"
                        className="h-6 px-2 rounded-md text-[11px] flex items-center gap-1"
                        style={{ color: 'var(--chrome-text-2)' }}
                        onClick={() => onResolve(c.id, !c.resolved)}
                      >
                        <Check className="w-3 h-3" />
                        {c.resolved
                          ? t({ en: 'Re-open', ja: '再オープン', vi: 'Mở lại' })
                          : t({ en: 'Resolve', ja: '解決', vi: 'Đã xong' })}
                      </button>
                      <button
                        type="button"
                        className="h-6 px-2 rounded-md text-[11px] flex items-center gap-1 text-red-500/80"
                        onClick={() => onDelete(c.id)}
                      >
                        <Trash2 className="w-3 h-3" />
                        {t({ en: 'Delete', ja: '削除', vi: 'Xoá' })}
                      </button>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </aside>
  )
}
