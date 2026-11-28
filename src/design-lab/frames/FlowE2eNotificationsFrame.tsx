import React from 'react'
import { Alert, BellIcon, Button, CheckIcon, LoadingSpinner, StatusBadge } from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { useE2eNotificationsData } from '../data/useE2eOpsApi'
import { E2eFlowShell, FigmaSlot } from '../e2eFlowShell'

const FRAME_ID = 'flow-e2e-notifications'

export default function FlowE2eNotificationsFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'

  const { items, unreadCount, loading, apiError, markRead, markAllRead } =
    useE2eNotificationsData(FRAME_ID)

  return (
    <div ref={containerRef} className="w-full max-w-none min-w-0">
      <E2eFlowShell
        frameId={FRAME_ID}
        layout="sidebar"
        title={`${isJa ? '通知センター' : 'Notifications'} (${unreadCount})`}
        subtitle={
          isJa
            ? '注文更新・限定ドロップ・メンバー承認通知をリアルタイム管理します。'
            : 'Real-time order updates, drop announcements, and membership notifications.'
        }
        endpointLabel="GET /notifications · GET /notifications/unread-count · PATCH /notifications/read-all"
        isMobile={isMobile}
        isTablet={isTablet}
        rightAction={
          <Button
            variant="outline"
            size="sm"
            disabled={unreadCount === 0}
            onClick={() => void markAllRead()}
            leftIcon={<CheckIcon size={13} />}
          >
            {isJa ? 'すべて既読' : 'Mark All Read'}
          </Button>
        }
      >
        {apiError && (
          <Alert status="error">
            <span>{apiError}</span>
          </Alert>
        )}

        {loading ? (
          <div className="py-10 flex justify-center bg-white border border-[#E6E8EC] rounded-lg">
            <LoadingSpinner size={24} />
          </div>
        ) : (
          <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC]">
            {items.map((n) => (
              <div
                key={n.id}
                className={`p-3.5 sm:p-4 flex gap-3 min-w-0 ${
                  isMobile ? 'flex-col' : 'items-center justify-between'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <div className="w-8 h-8 rounded-md bg-[#F8FAFF] border border-[#E6E8EC] flex items-center justify-center shrink-0">
                    <BellIcon size={14} className={n.read ? 'text-[#777E90]' : 'text-[#36499B]'} />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-medium text-[#232323]">{n.title}</span>
                      {!n.read && (
                        <FigmaSlot name="Scalably / Badge / Status" label={isJa ? '未読' : 'Unread'}>
                          <StatusBadge status="info" variant="soft" size="sm">
                            {isJa ? '未読' : 'Unread'}
                          </StatusBadge>
                        </FigmaSlot>
                      )}
                    </div>
                    <p className="text-[12px] text-[#777E90]">{n.content}</p>
                    <div className="text-[11px] text-[#777E90]">
                      {n.type} · {n.createdAt}
                    </div>
                  </div>
                </div>
                {!n.read && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void markRead(n.id)}
                    className="shrink-0"
                  >
                    {isJa ? '既読にする' : 'Mark Read'}
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </E2eFlowShell>
    </div>
  )
}
