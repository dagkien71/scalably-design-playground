import React, { useMemo, useState } from 'react'
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  CalendarIcon,
  CheckIcon,
  CopyIcon,
  EmptyState,
  ExternalLinkIcon,
  LinkIcon,
  PlusIcon,
  StatusBadge,
  Switch,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow
} from '@scalably/ui'
import {
  ScalablyProjectCard,
  ScalablyProjectSearch,
  ScalablyProjectSidebarShell,
  ScalablyProjectTabs
} from '../ScalablyProjectShell'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import {
  CR003_FRAME_IDS,
  formatMsInTimezone,
  getBrowserTimezone,
  isTrackingLinkExpired,
  selectLinkForEdit,
  selectLinkForExpiredPreview,
  simulateTrackingLinkClick,
  startNewTrackingLink,
  toggleTrackingLinkExpiration,
  useTrackingLinkExpState,
  type TrackingLinkRecord
} from '../trackingLinkExpStore'

type FilterTab = 'all' | 'active' | 'expired' | 'no-limit'

export default function Cr003TrackingLinksListFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const state = useTrackingLinkExpState()
  const viewerTz = useMemo(() => getBrowserTimezone(), [])

  const [activeTab, setActiveTab] = useState<FilterTab>('all')
  const [search, setSearch] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const t = isJa
    ? {
        title: '計測リンク',
        subtitle: 'リンクごとの有効期限・期限切れ時の挙動を設定し、期限後の新規クリック計測を自動で停止します。',
        createBtn: '計測リンクを作成',
        tabAll: 'すべて',
        tabActive: '有効',
        tabExpired: '期限切れ',
        tabNoLimit: '期限なし',
        searchPlaceholder: 'リンク名・ショートコードで検索...',
        colLink: 'リンク / 遷移先',
        colStatus: '状態',
        colExpires: '有効期限 (現地時間)',
        colBehavior: '期限切れ時の挙動',
        colClicks: 'クリック (合計 / ユニーク)',
        colActions: '操作',
        statusActive: '有効',
        statusExpired: '期限切れ',
        statusNoLimit: '期限なし',
        behaviorExpiredPage: '期限切れページを表示',
        behaviorFallback: 'フォールバックURLへ転送',
        behaviorNone: '設定なし',
        editBtn: '編集',
        testBtn: 'クリック検証',
        previewBtn: '期限画面',
        copied: 'コピー済',
        emptyTitle: '該当する計測リンクがありません',
        emptyDesc: '検索条件またはフィルターを変更して再度お試しください。',
        resetFilter: 'フィルターをリセット',
        simExpiredTitle: '期限切れクリックを検知 — 計測をブロックしました',
        simActiveTitle: '有効クリックを記録しました',
        simBlockedDetail:
          'Total Clicks / Unique Clicks・Cookie・Last-touch は更新されません（期限前の有効なアトリビューションは保持）。',
        simRecordedDetail: '通常の計測ルールに従い Total Clicks / Unique Clicks が +1 されました。',
        openExpiredPage: '期限切れ画面を開く',
        toggleLabel: '期限設定'
      }
    : {
        title: 'Tracking Links',
        subtitle: 'Configure per-link expiration and post-expiry behavior. New clicks at or after expiration are excluded from attribution.',
        createBtn: 'Create Tracking Link',
        tabAll: 'All',
        tabActive: 'Active',
        tabExpired: 'Expired',
        tabNoLimit: 'No Expiration',
        searchPlaceholder: 'Search by link name or short code...',
        colLink: 'Link / Destination',
        colStatus: 'Status',
        colExpires: 'Expires at (Local)',
        colBehavior: 'When Link Expires',
        colClicks: 'Clicks (Total / Unique)',
        colActions: 'Actions',
        statusActive: 'Active',
        statusExpired: 'Expired',
        statusNoLimit: 'No Expiration',
        behaviorExpiredPage: 'Show “Link expired” page',
        behaviorFallback: 'Redirect to fallback URL',
        behaviorNone: '—',
        editBtn: 'Edit',
        testBtn: 'Test Click',
        previewBtn: 'Expired Page',
        copied: 'Copied',
        emptyTitle: 'No tracking links found',
        emptyDesc: 'Adjust your search keyword or status filter to view links.',
        resetFilter: 'Reset filters',
        simExpiredTitle: 'Expired click — attribution blocked',
        simActiveTitle: 'Valid click recorded',
        simBlockedDetail:
          'Total Clicks, Unique Clicks, cookies, and Last-touch were NOT updated. Prior valid attribution remains intact.',
        simRecordedDetail: 'Normal redirect applied. Total Clicks and Unique Clicks incremented by +1.',
        openExpiredPage: 'View Expired Page',
        toggleLabel: 'Expiration'
      }

  const counts = useMemo(() => {
    let active = 0
    let expired = 0
    let noLimit = 0
    for (const l of state.links) {
      if (!l.expirationEnabled) noLimit++
      else if (isTrackingLinkExpired(l)) expired++
      else active++
    }
    return { all: state.links.length, active, expired, noLimit }
  }, [state.links])

  const filteredLinks = useMemo(() => {
    const q = search.trim().toLowerCase()
    return state.links.filter((l) => {
      const exp = isTrackingLinkExpired(l)
      if (activeTab === 'active' && (!l.expirationEnabled || exp)) return false
      if (activeTab === 'expired' && !exp) return false
      if (activeTab === 'no-limit' && l.expirationEnabled) return false
      if (!q) return true
      return (
        l.name.toLowerCase().includes(q) ||
        l.shortCode.toLowerCase().includes(q) ||
        l.destinationUrl.toLowerCase().includes(q)
      )
    })
  }, [state.links, activeTab, search])

  const handleCopy = (link: TrackingLinkRecord) => {
    const url = `https://lumaris.scb.gg/${link.shortCode}`
    try {
      navigator.clipboard?.writeText(url)
    } catch {
      /* ignore */
    }
    setCopiedId(link.id)
    window.setTimeout(() => setCopiedId((prev) => (prev === link.id ? null : prev)), 1500)
  }

  const handleEdit = (linkId: string) => {
    selectLinkForEdit(linkId)
    navigateLabFlow(CR003_FRAME_IDS.editor, { focus: true })
  }

  const handleCreate = () => {
    startNewTrackingLink()
    navigateLabFlow(CR003_FRAME_IDS.editor, { focus: true })
  }

  const handleTestClick = (link: TrackingLinkRecord) => {
    simulateTrackingLinkClick(link.id)
  }

  const handleOpenExpiredPage = (linkId: string) => {
    selectLinkForExpiredPreview(linkId)
    navigateLabFlow(CR003_FRAME_IDS.expiredPage, { focus: true })
  }

  const renderStatusBadge = (link: TrackingLinkRecord) => {
    if (!link.expirationEnabled) {
      return (
        <StatusBadge status="inactive" variant="soft" size="sm">
          {t.statusNoLimit}
        </StatusBadge>
      )
    }
    if (isTrackingLinkExpired(link)) {
      return (
        <StatusBadge status="error" variant="soft" size="sm">
          {t.statusExpired}
        </StatusBadge>
      )
    }
    return (
      <StatusBadge status="success" variant="soft" size="sm">
        {t.statusActive}
      </StatusBadge>
    )
  }

  const renderBehaviorLabel = (link: TrackingLinkRecord) => {
    if (!link.expirationEnabled) return t.behaviorNone
    return link.onExpireAction === 'redirect_fallback' ? t.behaviorFallback : t.behaviorExpiredPage
  }

  const headerPrimaryAction = (
    <div data-figma-component="Scalably / Button / Primary" className="shrink-0">
      <Button
        variant="default"
        size="md"
        onClick={handleCreate}
        className="h-9 px-3.5 rounded-md text-[12px] font-medium gap-1.5 !bg-[#36499B] hover:!bg-[#2E3E84] text-white"
      >
        <PlusIcon className="w-3.5 h-3.5 shrink-0" />
        <span>{t.createBtn}</span>
      </Button>
    </div>
  )

  return (
    <ScalablyProjectSidebarShell
      activeNavKey="links"
      title={t.title}
      subtitle={t.subtitle}
      headerRight={headerPrimaryAction}
    >
      <div ref={containerRef} className="space-y-4 min-w-0 w-full">
        {/* Summary KPI Strip (flat hairline, minimal Scalably palette) */}
        <div
          className={`grid gap-3 ${
            isMobile ? 'grid-cols-2' : 'grid-cols-4'
          }`}
        >
          {[
            { label: t.tabAll, value: counts.all },
            { label: t.tabActive, value: counts.active },
            { label: t.tabExpired, value: counts.expired },
            { label: t.tabNoLimit, value: counts.noLimit }
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white border border-[#E6E8EC] rounded-lg px-3.5 py-2.5 min-w-0"
            >
              <div className="text-[11px] text-[#777E90] truncate">{stat.label}</div>
              <div className="text-[18px] font-medium text-[#232323] tabular-nums mt-0.5">
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* Live Click Simulation Feedback Alert */}
        {state.lastClickSim && (
          <Alert
            status={state.lastClickSim.expired ? 'warning' : 'success'}
            variant="soft"
            size="sm"
            className="rounded-lg"
          >
            <AlertTitle className="text-[13px] font-medium">
              {state.lastClickSim.expired ? t.simExpiredTitle : t.simActiveTitle} ·{' '}
              {state.lastClickSim.linkName}
            </AlertTitle>
            <AlertDescription className="text-[12px] space-y-1.5">
              <p className="m-0">
                {state.lastClickSim.expired ? t.simBlockedDetail : t.simRecordedDetail}
              </p>
              {state.lastClickSim.expired && (
                <div className="flex items-center gap-2 flex-wrap pt-1">
                  {state.lastClickSim.action === 'redirect_fallback' && state.lastClickSim.targetUrl ? (
                    <span className="text-[11px] font-mono text-[#232323] bg-white border border-[#E6E8EC] rounded px-2 py-0.5 break-all">
                      → {state.lastClickSim.targetUrl}
                    </span>
                  ) : null}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenExpiredPage(state.lastClickSim!.linkId)}
                    className="h-7 px-2.5 rounded text-[11px] font-medium !border-[#E6E8EC] !bg-white !text-[#36499B]"
                  >
                    <ExternalLinkIcon className="w-3 h-3 mr-1" />
                    <span>{t.openExpiredPage}</span>
                  </Button>
                </div>
              )}
            </AlertDescription>
          </Alert>
        )}

        {/* Tabs + Search Bar */}
        <ScalablyProjectCard contentClassName={isMobile ? '!p-3 space-y-3' : '!p-4 space-y-3'}>
          <div className={`flex gap-3 ${isMobile || isTablet ? 'flex-col' : 'items-center justify-between'}`}>
            <div className="min-w-0 flex-1">
              {isMobile ? (
                <div className="flex items-center gap-1.5 flex-wrap">
                  {(
                    [
                      { key: 'all', label: t.tabAll, count: counts.all },
                      { key: 'active', label: t.tabActive, count: counts.active },
                      { key: 'expired', label: t.tabExpired, count: counts.expired },
                      { key: 'no-limit', label: t.tabNoLimit, count: counts.noLimit }
                    ] as const
                  ).map((item) => {
                    const active = activeTab === item.key
                    return (
                      <Button
                        key={item.key}
                        variant={active ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setActiveTab(item.key)}
                        className={`h-7 px-2.5 rounded text-[11px] font-medium ${
                          active
                            ? '!bg-[#36499B] text-white'
                            : '!border-[#E6E8EC] !bg-white !text-[#232323]'
                        }`}
                      >
                        {item.label} ({item.count})
                      </Button>
                    )
                  })}
                </div>
              ) : (
                <ScalablyProjectTabs
                  activeKey={activeTab}
                  onChange={(k) => setActiveTab(k as FilterTab)}
                  tabs={[
                    { key: 'all', label: t.tabAll, badge: counts.all },
                    { key: 'active', label: t.tabActive, badge: counts.active },
                    { key: 'expired', label: t.tabExpired, badge: counts.expired },
                    { key: 'no-limit', label: t.tabNoLimit, badge: counts.noLimit }
                  ]}
                />
              )}
            </div>
            <div className={isMobile || isTablet ? 'w-full' : 'w-[240px] shrink-0'}>
              <ScalablyProjectSearch
                value={search}
                onChange={setSearch}
                placeholder={t.searchPlaceholder}
              />
            </div>
          </div>

          {filteredLinks.length === 0 ? (
            <div className="py-6">
              <EmptyState
                title={t.emptyTitle}
                description={t.emptyDesc}
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setActiveTab('all')
                      setSearch('')
                    }}
                    className="rounded-md text-[12px]"
                  >
                    {t.resetFilter}
                  </Button>
                }
              />
            </div>
          ) : isMobile || isTablet ? (
            /* Mobile / Tablet: unified vertical sheet with hairline dividers (ZERO horizontal scroll) */
            <div className="divide-y divide-[#E6E8EC] border border-[#E6E8EC] rounded-lg bg-white">
              {filteredLinks.map((link) => {
                const expired = isTrackingLinkExpired(link)
                return (
                  <div key={link.id} className="p-3 space-y-2.5 min-w-0">
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-medium text-[#232323] break-words">
                          {link.name}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
                          <LinkIcon className="w-3 h-3 text-[#777E90] shrink-0" />
                          <span className="text-[11px] font-mono text-[#36499B] truncate">
                            lumaris.scb.gg/{link.shortCode}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0">{renderStatusBadge(link)}</div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-[#F1F3F6]">
                      <div className="min-w-0">
                        <span className="block text-[#777E90]">{t.colExpires}</span>
                        <span className="block text-[#232323] font-medium break-words mt-0.5">
                          {link.expirationEnabled
                            ? formatMsInTimezone(link.expiresAtMs, viewerTz, isJa)
                            : t.statusNoLimit}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[#777E90]">{t.colClicks}</span>
                        <span className="block text-[#232323] font-medium tabular-nums mt-0.5">
                          {link.totalClicks.toLocaleString()} / {link.uniqueClicks.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {link.expirationEnabled && (
                      <div className="text-[11px] text-[#777E90] break-words">
                        <span>{t.colBehavior}: </span>
                        <span className="text-[#232323] font-medium">{renderBehaviorLabel(link)}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#F1F3F6] flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <Switch
                          checked={link.expirationEnabled}
                          onChange={(e) => {
                            const next = typeof e === 'boolean' ? e : Boolean(e?.target?.checked)
                            toggleTrackingLinkExpiration(link.id, next)
                          }}
                        />
                        <span className="text-[11px] text-[#777E90]">{t.toggleLabel}</span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleTestClick(link)}
                          className="h-7 px-2 rounded text-[11px] !border-[#E6E8EC] !text-[#232323]"
                        >
                          {t.testBtn}
                        </Button>
                        {expired && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenExpiredPage(link.id)}
                            className="h-7 px-2 rounded text-[11px] !border-[#E6E8EC] !text-[#36499B]"
                          >
                            {t.previewBtn}
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(link.id)}
                          className="h-7 px-2.5 rounded text-[11px] !border-[#E6E8EC] !text-[#36499B]"
                        >
                          {t.editBtn}
                        </Button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            /* Desktop: Canonical @scalably/ui Table (5 crisp columns fitting 1280px artboard cleanly) */
            <TableRoot className="w-full table-fixed">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[27%] !px-2.5">{t.colLink}</TableHead>
                  <TableHead className="w-[17%] !px-2.5">{t.colStatus}</TableHead>
                  <TableHead className="w-[26%] !px-2.5">{t.colExpires}</TableHead>
                  <TableHead className="w-[13%] !px-2.5">{t.colClicks}</TableHead>
                  <TableHead className="w-[17%] !px-2.5 text-right">{t.colActions}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLinks.map((link) => {
                  const expired = isTrackingLinkExpired(link)
                  return (
                    <TableRow key={link.id}>
                      <TableCell className="!px-2.5 !py-3">
                        <div className="min-w-0">
                          <div className="text-[12px] font-medium text-[#232323] truncate">
                            {link.name}
                          </div>
                          <div className="flex items-center gap-1 mt-0.5 min-w-0">
                            <span className="text-[11px] font-mono text-[#36499B] truncate">
                              lumaris.scb.gg/{link.shortCode}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleCopy(link)}
                              aria-label="Copy short URL"
                              className="!h-5 !px-1 !min-w-0 text-[10px] !text-[#777E90] shrink-0"
                            >
                              {copiedId === link.id ? (
                                <CheckIcon className="w-3 h-3 text-[#059669]" />
                              ) : (
                                <CopyIcon className="w-3 h-3" />
                              )}
                            </Button>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="!px-2.5 !py-3">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {renderStatusBadge(link)}
                          <Switch
                            checked={link.expirationEnabled}
                            onChange={(e) => {
                              const next = typeof e === 'boolean' ? e : Boolean(e?.target?.checked)
                              toggleTrackingLinkExpiration(link.id, next)
                            }}
                          />
                        </div>
                      </TableCell>
                      <TableCell className="!px-2.5 !py-3">
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-1 text-[12px] text-[#232323] truncate">
                            {link.expirationEnabled && (
                              <CalendarIcon className="w-3 h-3 text-[#777E90] shrink-0" />
                            )}
                            <span className="truncate">
                              {link.expirationEnabled
                                ? formatMsInTimezone(link.expiresAtMs, viewerTz, isJa)
                                : t.statusNoLimit}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#777E90] truncate">
                            {renderBehaviorLabel(link)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="!px-2.5 !py-3">
                        <div className="text-[12px] font-medium text-[#232323] tabular-nums">
                          {link.totalClicks.toLocaleString()}
                        </div>
                        <div className="text-[11px] text-[#777E90] tabular-nums">
                          {link.uniqueClicks.toLocaleString()} uniq
                        </div>
                      </TableCell>
                      <TableCell className="!px-2.5 !py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-1 flex-wrap">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleTestClick(link)}
                            className="h-7 px-2 rounded text-[11px] !border-[#E6E8EC] !text-[#232323]"
                          >
                            {isJa ? '検証' : 'Test'}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(link.id)}
                            className="h-7 px-2 rounded text-[11px] !border-[#E6E8EC] !text-[#36499B]"
                          >
                            {t.editBtn}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </TableRoot>
          )}
        </ScalablyProjectCard>
      </div>
    </ScalablyProjectSidebarShell>
  )
}
