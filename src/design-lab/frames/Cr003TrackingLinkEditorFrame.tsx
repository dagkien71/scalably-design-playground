import React, { useEffect, useMemo, useState } from 'react'
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  CalendarIcon,
  CheckIcon,
  ExternalLinkIcon,
  GlobeIcon,
  InfoCircleIcon,
  Input,
  LinkIcon,
  Radio,
  Select,
  StatusBadge,
  Switch
} from '@scalably/ui'
import {
  ScalablyProjectCard,
  ScalablyProjectSidebarShell
} from '../ScalablyProjectShell'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import {
  CR003_FRAME_IDS,
  formatMsInTimezone,
  getBrowserTimezone,
  isTrackingLinkExpired,
  isValidHttpUrl,
  localDatePartsToUtcMs,
  msToLocalDateParts,
  saveTrackingLinkRecord,
  selectLinkForExpiredPreview,
  useTrackingLinkExpState,
  type LinkExpireAction,
  type TrackingLinkRecord
} from '../trackingLinkExpStore'

const TIMEZONE_OPTIONS = [
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo (UTC+09:00)' },
  { value: 'Asia/Ho_Chi_Minh', label: 'Asia/Ho_Chi_Minh (UTC+07:00)' },
  { value: 'UTC', label: 'UTC (UTC+00:00)' },
  { value: 'America/Los_Angeles', label: 'America/Los_Angeles (UTC-08:00)' }
]

export default function Cr003TrackingLinkEditorFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const state = useTrackingLinkExpState()

  const browserTz = useMemo(() => {
    const detected = getBrowserTimezone()
    return TIMEZONE_OPTIONS.some((o) => o.value === detected) ? detected : 'Asia/Tokyo'
  }, [])

  const editingLink = useMemo(
    () =>
      state.creatingNew
        ? null
        : state.links.find((l) => l.id === state.editingLinkId) ?? state.links[0] ?? null,
    [state.creatingNew, state.editingLinkId, state.links]
  )

  const [name, setName] = useState('')
  const [shortCode, setShortCode] = useState('')
  const [destinationUrl, setDestinationUrl] = useState('')
  const [expirationEnabled, setExpirationEnabled] = useState(false)
  const [timezone, setTimezone] = useState(browserTz)
  const [dateStr, setDateStr] = useState('')
  const [timeStr, setTimeStr] = useState('23:59')
  const [onExpireAction, setOnExpireAction] = useState<LinkExpireAction>('show_expired_page')
  const [fallbackUrl, setFallbackUrl] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [savedBanner, setSavedBanner] = useState(false)

  useEffect(() => {
    setErrors({})
    setSavedBanner(false)
    if (!editingLink) {
      // New link: Set Expiration defaults OFF per CR-003-01
      const defParts = msToLocalDateParts(Date.now() + 7 * 86400 * 1000, browserTz)
      setName('')
      setShortCode('campaign-link')
      setDestinationUrl('https://lumaris.scalably.com/passes/spring-vip')
      setExpirationEnabled(false)
      setTimezone(browserTz)
      setDateStr(defParts.date)
      setTimeStr(defParts.time)
      setOnExpireAction('show_expired_page')
      setFallbackUrl('')
      return
    }

    const tz = TIMEZONE_OPTIONS.some((o) => o.value === browserTz) ? browserTz : editingLink.timezone
    const parts = msToLocalDateParts(editingLink.expiresAtMs, tz)
    setName(editingLink.name)
    setShortCode(editingLink.shortCode)
    setDestinationUrl(editingLink.destinationUrl)
    setExpirationEnabled(editingLink.expirationEnabled)
    setTimezone(tz)
    setDateStr(parts.date)
    setTimeStr(parts.time)
    setOnExpireAction(editingLink.onExpireAction || 'show_expired_page')
    setFallbackUrl(editingLink.fallbackUrl || '')
  }, [editingLink, browserTz])

  const computedUtcMs = useMemo(() => {
    if (!expirationEnabled) return null
    return localDatePartsToUtcMs(dateStr, timeStr, timezone)
  }, [expirationEnabled, dateStr, timeStr, timezone])

  const willBeExpiredNow = computedUtcMs != null && Date.now() >= computedUtcMs

  const t = isJa
    ? {
        back: '計測リンク一覧へ戻る',
        titleCreate: '計測リンクを作成',
        titleEdit: '計測リンクを編集',
        subtitle: '基本情報と有効期限（CR-003-01）を設定します。期限後のクリックは計測対象外になります。',
        basicHeading: 'リンク基本情報',
        nameLabel: 'リンク名',
        namePlaceholder: '例：Spring Pass Launch · Discord',
        codeLabel: 'ショートコード',
        destLabel: '遷移先 URL (Destination URL)',
        expSectionTitle: 'Set Expiration（有効期限を設定）',
        expSectionDesc: 'オフの場合、期限なしで通常の計測ルールが適用されます。',
        expiresAtLabel: 'Expires at（有効期限日時）',
        dateLabel: '日付',
        timeLabel: '時刻 (24h)',
        tzLabel: 'タイムゾーン (ブラウザ現地時間)',
        utcMsLabel: 'API送信値 (UTC Unix ms)',
        whenExpiresLabel: 'When Link Expires（期限切れ時の挙動）',
        optExpiredPageTitle: 'Show “Link expired” page',
        optExpiredPageDesc: 'システムのデフォルト期限切れ案内ページを表示します。',
        optFallbackTitle: 'Redirect to fallback URL',
        optFallbackDesc: '指定した代替URLへリダイレクトします（新規クリックは計測されません）。',
        fallbackLabel: 'Fallback URL（必須）',
        fallbackPlaceholder: 'https://lumaris.scalably.com/store',
        attrTitle: '期限切れ後のアトリビューション仕様',
        attrDesc:
          'Expires at 以降のクリックは Total / Unique Clicks・Cookie・Last-touch に記録されません。期限前の有効クリックによるアトリビューションは維持されます。',
        summaryHeading: '設定プレビュー',
        summaryStatus: '現在の判定',
        summaryActive: '有効',
        summaryExpired: '期限切れ',
        summaryNoExp: '期限なし',
        summaryLocal: '表示日時',
        summaryBehavior: '期限後の動作',
        previewExpiredBtn: '期限切れ画面を確認',
        saveBtn: '変更を保存',
        createBtn: '計測リンクを作成',
        cancelBtn: 'キャンセル',
        savedTitle: '計測リンクを保存しました',
        savedDesc: 'UTC ミリ秒タイムスタンプと期限切れ設定が反映されました。',
        errName: 'リンク名を入力してください。',
        errDest: '有効な http(s) URL を入力してください。',
        errDate: '有効な日付と時刻 (YYYY-MM-DD / HH:mm) を入力してください。',
        errFallbackReq: 'Redirect to fallback URL を選択した場合、Fallback URL は必須です。',
        errFallbackInvalid: 'Fallback URL は有効な http:// または https:// URL を入力してください。'
      }
    : {
        back: 'Back to Tracking Links',
        titleCreate: 'Create Tracking Link',
        titleEdit: 'Edit Tracking Link',
        subtitle: 'Configure link details and per-link expiration rules (CR-003-01).',
        basicHeading: 'Link Details',
        nameLabel: 'Link Name',
        namePlaceholder: 'e.g. Spring Pass Launch · Discord',
        codeLabel: 'Short Code',
        destLabel: 'Destination URL',
        expSectionTitle: 'Set Expiration',
        expSectionDesc: 'When off, this link does not expire and records clicks normally.',
        expiresAtLabel: 'Expires at',
        dateLabel: 'Date',
        timeLabel: 'Time (24h)',
        tzLabel: 'Timezone (User local timezone)',
        utcMsLabel: 'API Payload (UTC Unix ms)',
        whenExpiresLabel: 'When Link Expires',
        optExpiredPageTitle: 'Show “Link expired” page',
        optExpiredPageDesc: 'Display the default Scalably system expiration notice page.',
        optFallbackTitle: 'Redirect to fallback URL',
        optFallbackDesc: 'Redirect visitors to an alternative URL without recording attribution.',
        fallbackLabel: 'Fallback URL (Required)',
        fallbackPlaceholder: 'https://lumaris.scalably.com/store',
        attrTitle: 'Post-Expiration Attribution Rule',
        attrDesc:
          'Clicks at or after Expires at will NOT increment Total/Unique Clicks, set cookies, or overwrite Last-touch. Prior valid clicks retain attribution.',
        summaryHeading: 'Configuration Summary',
        summaryStatus: 'Live Status',
        summaryActive: 'Active',
        summaryExpired: 'Expired',
        summaryNoExp: 'No Expiration',
        summaryLocal: 'Local Time',
        summaryBehavior: 'On Expiry',
        previewExpiredBtn: 'Preview Expired Page',
        saveBtn: 'Save Tracking Link',
        createBtn: 'Create Tracking Link',
        cancelBtn: 'Cancel',
        savedTitle: 'Tracking link saved',
        savedDesc: 'UTC millisecond timestamp and expiration behavior have been stored.',
        errName: 'Please enter a link name.',
        errDest: 'Please enter a valid http(s) destination URL.',
        errDate: 'Please provide a valid expiration date and time (YYYY-MM-DD / HH:mm).',
        errFallbackReq: 'Fallback URL is required when “Redirect to fallback URL” is selected.',
        errFallbackInvalid: 'Fallback URL must be a valid http:// or https:// URL.'
      }

  const handleToggleExpiration = (checked: boolean) => {
    setExpirationEnabled(checked)
    setSavedBanner(false)
    if (checked) {
      // Default to Show "Link expired" page if no prior action saved
      if (!onExpireAction) setOnExpireAction('show_expired_page')
      if (!dateStr) {
        const p = msToLocalDateParts(Date.now() + 7 * 86400 * 1000, timezone)
        setDateStr(p.date)
        setTimeStr(p.time)
      }
    } else {
      setErrors((prev) => {
        const next = { ...prev }
        delete next.expiresAt
        delete next.fallbackUrl
        return next
      })
    }
  }

  const handleTimezoneChange = (nextTz: string) => {
    // Re-display the SAME UTC instant in the newly picked timezone (QA scenario #3!)
    const currentMs = localDatePartsToUtcMs(dateStr, timeStr, timezone)
    setTimezone(nextTz)
    if (currentMs != null) {
      const converted = msToLocalDateParts(currentMs, nextTz)
      setDateStr(converted.date)
      setTimeStr(converted.time)
    }
  }

  const handleSave = () => {
    const nextErrs: Record<string, string> = {}
    if (!name.trim()) nextErrs.name = t.errName
    if (!isValidHttpUrl(destinationUrl)) nextErrs.destinationUrl = t.errDest

    let utcMs: number | null = null
    if (expirationEnabled) {
      utcMs = localDatePartsToUtcMs(dateStr, timeStr, timezone)
      if (utcMs == null) {
        nextErrs.expiresAt = t.errDate
      }
      if (onExpireAction === 'redirect_fallback') {
        if (!fallbackUrl.trim()) {
          nextErrs.fallbackUrl = t.errFallbackReq
        } else if (!isValidHttpUrl(fallbackUrl)) {
          nextErrs.fallbackUrl = t.errFallbackInvalid
        }
      }
    }

    setErrors(nextErrs)
    if (Object.keys(nextErrs).length > 0) return

    const cleanCode =
      shortCode
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-_]/g, '-') || 'link-' + String(Date.now()).slice(-4)

    const record: TrackingLinkRecord = {
      id: editingLink ? editingLink.id : `tl-${Date.now()}`,
      name: name.trim(),
      shortCode: cleanCode,
      destinationUrl: destinationUrl.trim(),
      totalClicks: editingLink?.totalClicks ?? 0,
      uniqueClicks: editingLink?.uniqueClicks ?? 0,
      joinedCount: editingLink?.joinedCount ?? 0,
      conversions: editingLink?.conversions ?? 0,
      expirationEnabled,
      expiresAtMs: expirationEnabled ? utcMs : null,
      timezone,
      onExpireAction: expirationEnabled ? onExpireAction : 'show_expired_page',
      fallbackUrl:
        expirationEnabled && onExpireAction === 'redirect_fallback' ? fallbackUrl.trim() : '',
      hasPriorValidAttribution: editingLink?.hasPriorValidAttribution ?? false,
      updatedAt: new Date().toISOString()
    }

    saveTrackingLinkRecord(record)
    setSavedBanner(true)
  }

  const handleOpenPreview = () => {
    if (editingLink) selectLinkForExpiredPreview(editingLink.id)
    navigateLabFlow(CR003_FRAME_IDS.expiredPage, { focus: true })
  }

  const previewBadge = !expirationEnabled ? (
    <StatusBadge status="inactive" variant="soft" size="sm">
      {t.summaryNoExp}
    </StatusBadge>
  ) : willBeExpiredNow ? (
    <StatusBadge status="error" variant="soft" size="sm">
      {t.summaryExpired}
    </StatusBadge>
  ) : (
    <StatusBadge status="success" variant="soft" size="sm">
      {t.summaryActive}
    </StatusBadge>
  )

  return (
    <ScalablyProjectSidebarShell
      activeNavKey="links"
      backLabel={t.back}
      onBack={() => navigateLabFlow(CR003_FRAME_IDS.list, { focus: true })}
      title={editingLink ? t.titleEdit : t.titleCreate}
      subtitle={t.subtitle}
    >
      <div ref={containerRef} className="space-y-4 min-w-0 w-full">
        {savedBanner && (
          <Alert status="success" variant="soft" size="sm" className="rounded-lg">
            <AlertTitle className="text-[13px] font-medium">{t.savedTitle}</AlertTitle>
            <AlertDescription className="text-[12px]">{t.savedDesc}</AlertDescription>
          </Alert>
        )}

        <div className={`grid gap-4 items-start ${isMobile || isTablet ? 'grid-cols-1' : 'grid-cols-12'}`}>
          {/* Left / Main Column: Link Details + Set Expiration */}
          <div className={`${isMobile || isTablet ? '' : 'col-span-8'} space-y-4 min-w-0`}>
            {/* Basic Details Card */}
            <ScalablyProjectCard
              title={t.basicHeading}
              contentClassName={isMobile ? '!p-3 space-y-3' : '!p-4 space-y-3.5'}
            >
              <div className="space-y-1.5">
                <label className="block text-[12px] font-medium text-[#232323]">
                  {t.nameLabel}
                </label>
                <Input
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    setSavedBanner(false)
                  }}
                  placeholder={t.namePlaceholder}
                  className="rounded-md"
                />
                {errors.name && (
                  <p className="text-[11px] text-[#DC2626] m-0">{errors.name}</p>
                )}
              </div>

              <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                <div className="space-y-1.5 min-w-0">
                  <label className="block text-[12px] font-medium text-[#232323]">
                    {t.codeLabel}
                  </label>
                  <Input
                    value={shortCode}
                    onChange={(e) => {
                      setShortCode(e.target.value)
                      setSavedBanner(false)
                    }}
                    placeholder="spring-vip"
                    className="rounded-md font-mono"
                  />
                  <p className="text-[11px] font-mono text-[#777E90] truncate m-0">
                    https://lumaris.scb.gg/{shortCode || '...'}
                  </p>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <label className="block text-[12px] font-medium text-[#232323]">
                    {t.destLabel}
                  </label>
                  <Input
                    value={destinationUrl}
                    onChange={(e) => {
                      setDestinationUrl(e.target.value)
                      setSavedBanner(false)
                    }}
                    placeholder="https://lumaris.scalably.com/passes/..."
                    className="rounded-md"
                  />
                  {errors.destinationUrl && (
                    <p className="text-[11px] text-[#DC2626] m-0">{errors.destinationUrl}</p>
                  )}
                </div>
              </div>
            </ScalablyProjectCard>

            {/* CR-003-01 Expiration Configuration Card */}
            <ScalablyProjectCard contentClassName={isMobile ? '!p-3 space-y-3.5' : '!p-4 space-y-4'}>
              {/* Set Expiration Switch Row */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <CalendarIcon className="w-4 h-4 text-[#36499B] shrink-0" />
                    <span className="text-[14px] font-medium text-[#232323]">
                      {t.expSectionTitle}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#777E90] mt-0.5 mb-0 leading-relaxed">
                    {t.expSectionDesc}
                  </p>
                </div>
                <div className="shrink-0 pt-0.5">
                  <Switch
                    checked={expirationEnabled}
                    onChange={(e) => {
                      const next = typeof e === 'boolean' ? e : Boolean(e?.target?.checked)
                      handleToggleExpiration(next)
                    }}
                  />
                </div>
              </div>

              {/* Expanded Expiration Fields (hidden when Set Expiration is OFF) */}
              {expirationEnabled && (
                <div className="pt-3.5 border-t border-[#E6E8EC] space-y-4">
                  {/* Expires at + Timezone */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[12px] font-medium text-[#232323]">
                        {t.expiresAtLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#777E90]">
                        <GlobeIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>{timezone}</span>
                      </span>
                    </div>

                    <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
                      <div className="space-y-1 min-w-0">
                        <span className="block text-[11px] text-[#777E90]">{t.dateLabel}</span>
                        <Input
                          type="date"
                          value={dateStr}
                          onChange={(e) => {
                            setDateStr(e.target.value)
                            setSavedBanner(false)
                          }}
                          className="rounded-md"
                        />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <span className="block text-[11px] text-[#777E90]">{t.timeLabel}</span>
                        <Input
                          type="time"
                          value={timeStr}
                          onChange={(e) => {
                            setTimeStr(e.target.value)
                            setSavedBanner(false)
                          }}
                          className="rounded-md"
                        />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <span className="block text-[11px] text-[#777E90]">{t.tzLabel}</span>
                        <Select
                          value={timezone}
                          onChange={(val) => handleTimezoneChange(String(val))}
                          options={TIMEZONE_OPTIONS}
                        />
                      </div>
                    </div>

                    {errors.expiresAt && (
                      <p className="text-[11px] text-[#DC2626] m-0">{errors.expiresAt}</p>
                    )}

                    {/* UTC Unix ms Verification Strip */}
                    {computedUtcMs != null && (
                      <div className="flex items-center justify-between gap-2 flex-wrap px-3 py-2 rounded-md bg-[#F8FAFF] border border-[#E6E8EC] text-[11px]">
                        <span className="text-[#777E90]">{t.utcMsLabel}</span>
                        <span className="font-mono font-medium text-[#232323] break-all">
                          {computedUtcMs} ({new Date(computedUtcMs).toISOString()})
                        </span>
                      </div>
                    )}
                  </div>

                  {/* When Link Expires (Strictly 2 REQ-003 Options) */}
                  <div className="space-y-2 pt-2 border-t border-[#E6E8EC]">
                    <span className="block text-[12px] font-medium text-[#232323]">
                      {t.whenExpiresLabel}
                    </span>

                    <div className="space-y-2">
                      <div
                        onClick={() => {
                          setOnExpireAction('show_expired_page')
                          setSavedBanner(false)
                          setErrors((prev) => {
                            const next = { ...prev }
                            delete next.fallbackUrl
                            return next
                          })
                        }}
                        className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                          onExpireAction === 'show_expired_page'
                            ? 'border-[#36499B] bg-[#F8FAFF]'
                            : 'border-[#E6E8EC] bg-white'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <Radio
                            name="when-link-expires"
                            value="show_expired_page"
                            checked={onExpireAction === 'show_expired_page'}
                            onChange={() => setOnExpireAction('show_expired_page')}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-[13px] font-medium text-[#232323]">
                              {t.optExpiredPageTitle}
                            </div>
                            <p className="text-[12px] text-[#777E90] mt-0.5 mb-0">
                              {t.optExpiredPageDesc}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div
                        onClick={() => {
                          setOnExpireAction('redirect_fallback')
                          setSavedBanner(false)
                        }}
                        className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                          onExpireAction === 'redirect_fallback'
                            ? 'border-[#36499B] bg-[#F8FAFF]'
                            : 'border-[#E6E8EC] bg-white'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <Radio
                            name="when-link-expires"
                            value="redirect_fallback"
                            checked={onExpireAction === 'redirect_fallback'}
                            onChange={() => setOnExpireAction('redirect_fallback')}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-[13px] font-medium text-[#232323]">
                              {t.optFallbackTitle}
                            </div>
                            <p className="text-[12px] text-[#777E90] mt-0.5 mb-0">
                              {t.optFallbackDesc}
                            </p>
                          </div>
                        </div>

                        {onExpireAction === 'redirect_fallback' && (
                          <div
                            className="mt-3 pt-3 border-t border-[#E6E8EC] space-y-1.5"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <label className="block text-[12px] font-medium text-[#232323]">
                              {t.fallbackLabel}
                            </label>
                            <Input
                              value={fallbackUrl}
                              onChange={(e) => {
                                setFallbackUrl(e.target.value)
                                setSavedBanner(false)
                              }}
                              placeholder={t.fallbackPlaceholder}
                              className="rounded-md bg-white"
                            />
                            {errors.fallbackUrl && (
                              <p className="text-[11px] text-[#DC2626] m-0">
                                {errors.fallbackUrl}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Attribution Rule Notice */}
                  <Alert status="info" variant="soft" size="sm" className="rounded-lg">
                    <AlertTitle className="text-[12px] font-medium">{t.attrTitle}</AlertTitle>
                    <AlertDescription className="text-[12px]">{t.attrDesc}</AlertDescription>
                  </Alert>
                </div>
              )}

              {/* Form Footer Actions */}
              <div className="pt-3 border-t border-[#E6E8EC] flex items-center justify-end gap-2 flex-wrap">
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => navigateLabFlow(CR003_FRAME_IDS.list, { focus: true })}
                  className="h-9 px-3.5 rounded-md text-[12px] font-medium !border-[#E6E8EC] !text-[#232323]"
                >
                  {t.cancelBtn}
                </Button>
                <div data-figma-component="Scalably / Button / Primary" className="shrink-0">
                  <Button
                    variant="default"
                    size="md"
                    onClick={handleSave}
                    className="h-9 px-4 rounded-md text-[12px] font-medium gap-1.5 !bg-[#36499B] hover:!bg-[#2E3E84] text-white"
                  >
                    <CheckIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>{editingLink ? t.saveBtn : t.createBtn}</span>
                  </Button>
                </div>
              </div>
            </ScalablyProjectCard>
          </div>

          {/* Right Column: Live Summary & Preview */}
          <div className={`${isMobile || isTablet ? '' : 'col-span-4'} space-y-4 min-w-0`}>
            <ScalablyProjectCard
              title={t.summaryHeading}
              contentClassName={isMobile ? '!p-3 space-y-3' : '!p-4 space-y-3'}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] text-[#777E90]">{t.summaryStatus}</span>
                {previewBadge}
              </div>

              <div className="border-t border-[#E6E8EC] pt-2.5 space-y-2 text-[12px]">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[#777E90] shrink-0">URL</span>
                  <span className="font-mono text-[#36499B] text-right break-all">
                    lumaris.scb.gg/{shortCode || '—'}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[#777E90] shrink-0">{t.summaryLocal}</span>
                  <span className="text-[#232323] font-medium text-right break-words">
                    {expirationEnabled
                      ? formatMsInTimezone(computedUtcMs, timezone, isJa)
                      : t.summaryNoExp}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[#777E90] shrink-0">{t.summaryBehavior}</span>
                  <span className="text-[#232323] font-medium text-right break-words">
                    {!expirationEnabled
                      ? '—'
                      : onExpireAction === 'redirect_fallback'
                        ? t.optFallbackTitle
                        : t.optExpiredPageTitle}
                  </span>
                </div>
              </div>

              {editingLink && (
                <div className="border-t border-[#E6E8EC] pt-2.5 flex items-center justify-between text-[12px]">
                  <span className="text-[#777E90]">
                    {isJa ? '既存クリック履歴' : 'Recorded Clicks'}
                  </span>
                  <span className="font-medium text-[#232323] tabular-nums">
                    {editingLink.totalClicks.toLocaleString()} / {editingLink.uniqueClicks.toLocaleString()}
                  </span>
                </div>
              )}

              <div className="pt-2 border-t border-[#E6E8EC] space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleOpenPreview}
                  className="w-full h-9 rounded-md text-[12px] font-medium gap-1.5 !border-[#E6E8EC] !text-[#36499B]"
                >
                  <ExternalLinkIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.previewExpiredBtn}</span>
                </Button>
                <div className="flex items-start gap-1.5 text-[11px] text-[#777E90]">
                  <InfoCircleIcon className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#777E90]" />
                  <span>
                    {isJa
                      ? '別タイムゾーンの端末で開き直しても同一のUTC時刻が現地時間で表示されます。'
                      : 'Re-opening on a device in another timezone renders the exact same UTC instant in local time.'}
                  </span>
                </div>
              </div>
            </ScalablyProjectCard>
          </div>
        </div>
      </div>
    </ScalablyProjectSidebarShell>
  )
}
