import React, { useMemo, useState } from 'react'
import {
  Alert,
  AlertDescription,
  AlertTitle,
  ArrowLeftIcon,
  ArrowRightIcon,
  Button,
  CalendarIcon,
  ExternalLinkIcon,
  GlobeIcon,
  LinkIcon,
  Logo,
  ScalablyUIProvider,
  StatusBadge,
  WarnIcon
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import {
  CR003_FRAME_IDS,
  formatMsInTimezone,
  getBrowserTimezone,
  selectLinkForEdit,
  selectLinkForExpiredPreview,
  simulateTrackingLinkClick,
  useTrackingLinkExpState
} from '../trackingLinkExpStore'

export default function Cr003LinkExpiredPageFrame() {
  const { containerRef, isMobile } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const state = useTrackingLinkExpState()
  const viewerTz = useMemo(() => getBrowserTimezone(), [])
  const [testedCount, setTestedCount] = useState(0)

  const expiredLinks = useMemo(
    () => state.links.filter((l) => l.expirationEnabled),
    [state.links]
  )

  const activeLink = useMemo(
    () =>
      state.links.find((l) => l.id === state.previewLinkId) ??
      expiredLinks[0] ??
      state.links[0],
    [state.links, state.previewLinkId, expiredLinks]
  )

  const isFallbackMode = activeLink?.onExpireAction === 'redirect_fallback'

  const t = isJa
    ? {
        backToLinks: '計測リンク一覧へ戻る',
        editConfig: '有効期限を編集',
        badgeExpired: 'リンク期限切れ',
        badgeFallback: 'フォールバック転送設定',
        pageTitle: 'このリンクは有効期限が切れています',
        pageSubtitle:
          'アクセスされたプロモーションまたは招待リンクの受付期間が終了しました。最新のパスや商品はコミュニティページからご確認いただけます。',
        fallbackTitle: '期限切れのためフォールバックURLへ転送されます',
        fallbackSubtitle:
          'このリンクは有効期限を過ぎています。訪問者は指定された代替URLへ自動リダイレクトされ、このクリックは計測されません。',
        shortLinkLabel: '対象リンク',
        expiredAtLabel: '有効期限 (現地時間)',
        fallbackUrlLabel: '転送先 Fallback URL',
        primaryCta: 'Lumaris コミュニティを見る',
        fallbackCta: 'Fallback URL を開く',
        qaVerifyBtn: '期限後クリックをテスト (計測ブロック検証)',
        qaAlertTitle: 'アトリビューション保護が有効です',
        qaAlertDesc:
          'Total Clicks / Unique Clicks は増加せず、Cookie・Last-touch も更新されません（期限前の有効な計測履歴は保持されます）。',
        qaClicksFrozen: '記録済クリック (変化なし)',
        qaSwitchLabel: 'プレビュー対象リンク'
      }
    : {
        backToLinks: 'Back to Tracking Links',
        editConfig: 'Edit Expiration',
        badgeExpired: 'Link Expired',
        badgeFallback: 'Fallback Redirect Mode',
        pageTitle: 'This tracking link has expired',
        pageSubtitle:
          'The campaign or invitation link you followed is no longer active. You can still browse available passes and updates on the community page.',
        fallbackTitle: 'Expired link — redirects to Fallback URL',
        fallbackSubtitle:
          'This link has passed its expiration time. Visitors are automatically redirected to the configured fallback URL without recording attribution.',
        shortLinkLabel: 'Tracking Link',
        expiredAtLabel: 'Expired at (Local)',
        fallbackUrlLabel: 'Fallback URL',
        primaryCta: 'Explore Lumaris Community',
        fallbackCta: 'Continue to Fallback URL',
        qaVerifyBtn: 'Simulate Post-Expiry Click (Verify No Tracking)',
        qaAlertTitle: 'Attribution Blocked After Expiration',
        qaAlertDesc:
          'Total Clicks, Unique Clicks, cookies, and Last-touch are NOT updated. Prior valid clicks before expiration keep their attribution.',
        qaClicksFrozen: 'Recorded Clicks (Unchanged)',
        qaSwitchLabel: 'Preview Link'
      }

  const handleSimulateExpiredClick = () => {
    if (!activeLink) return
    simulateTrackingLinkClick(activeLink.id)
    setTestedCount((c) => c + 1)
  }

  return (
    <ScalablyUIProvider>
      <div
        ref={containerRef}
        className="w-full max-w-none min-h-full bg-[#F8FAFF] text-[#232323] flex flex-col"
      >
        {/* Minimal Top Header (Public Page + Ghost Back for Lab flow) */}
        <header
          className={`w-full bg-white border-b border-[#E6E8EC] ${
            isMobile ? 'px-3 py-2.5' : 'px-6 py-3'
          } flex items-center justify-between gap-2 flex-wrap`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateLabFlow(CR003_FRAME_IDS.list, { focus: true })}
              className="!border-0 !bg-transparent !text-[#232323] !px-0 h-8 text-[12px] font-medium gap-1.5"
            >
              <ArrowLeftIcon className="w-4 h-4 shrink-0" />
              <span>{t.backToLinks}</span>
            </Button>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Logo variant="app" className="h-5 w-auto" />
          </div>
        </header>

        {/* Main Centered Public Expired State */}
        <main
          className={`flex-1 flex flex-col items-center justify-center ${
            isMobile ? 'px-3 py-5' : 'px-6 py-10'
          }`}
        >
          <div className="w-full max-w-lg space-y-4 min-w-0">
            {/* Primary Expired Card */}
            <div
              className={`bg-white border border-[#E6E8EC] rounded-lg ${
                isMobile ? 'p-4 space-y-4' : 'p-6 space-y-5'
              }`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#F8FAFF] border border-[#E6E8EC] text-[#36499B]">
                  <WarnIcon className="w-5 h-5" />
                </div>
                <StatusBadge
                  status={isFallbackMode ? 'warning' : 'error'}
                  variant="soft"
                  size="sm"
                >
                  {isFallbackMode ? t.badgeFallback : t.badgeExpired}
                </StatusBadge>
              </div>

              <div className="space-y-1.5">
                <h1
                  className={`${
                    isMobile ? 'text-[18px]' : 'text-[20px]'
                  } font-medium tracking-[-0.02em] text-[#232323] m-0`}
                >
                  {isFallbackMode ? t.fallbackTitle : t.pageTitle}
                </h1>
                <p className="text-[13px] text-[#777E90] leading-relaxed m-0">
                  {isFallbackMode ? t.fallbackSubtitle : t.pageSubtitle}
                </p>
              </div>

              {/* Metadata Hairline Spec List */}
              {activeLink && (
                <div className="border-t border-b border-[#E6E8EC] py-3 space-y-2 text-[12px]">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[#777E90] inline-flex items-center gap-1.5 shrink-0">
                      <LinkIcon className="w-3.5 h-3.5" />
                      <span>{t.shortLinkLabel}</span>
                    </span>
                    <span className="font-mono text-[#232323] text-right break-all">
                      lumaris.scb.gg/{activeLink.shortCode}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[#777E90] inline-flex items-center gap-1.5 shrink-0">
                      <CalendarIcon className="w-3.5 h-3.5" />
                      <span>{t.expiredAtLabel}</span>
                    </span>
                    <span className="font-medium text-[#232323] text-right break-words">
                      {formatMsInTimezone(activeLink.expiresAtMs, viewerTz, isJa)}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[#777E90] inline-flex items-center gap-1.5 shrink-0">
                      <GlobeIcon className="w-3.5 h-3.5" />
                      <span>Timezone</span>
                    </span>
                    <span className="font-mono text-[#777E90] text-right">{viewerTz}</span>
                  </div>

                  {isFallbackMode && activeLink.fallbackUrl && (
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[#777E90] inline-flex items-center gap-1.5 shrink-0">
                        <ExternalLinkIcon className="w-3.5 h-3.5" />
                        <span>{t.fallbackUrlLabel}</span>
                      </span>
                      <span className="font-mono text-[#36499B] text-right break-all">
                        {activeLink.fallbackUrl}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Primary CTA */}
              <div className="space-y-2.5">
                <div data-figma-component="Scalably / Button / Primary" className="w-full">
                  <Button
                    variant="default"
                    size="md"
                    onClick={() => navigateLabFlow(CR003_FRAME_IDS.list, { focus: true })}
                    className="w-full h-10 rounded-md text-[13px] font-medium gap-2 !bg-[#36499B] hover:!bg-[#2E3E84] text-white"
                  >
                    <span>{isFallbackMode ? t.fallbackCta : t.primaryCta}</span>
                    <ArrowRightIcon className="w-4 h-4 shrink-0" />
                  </Button>
                </div>

                {activeLink && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      selectLinkForEdit(activeLink.id)
                      navigateLabFlow(CR003_FRAME_IDS.editor, { focus: true })
                    }}
                    className="w-full h-9 rounded-md text-[12px] font-medium !border-[#E6E8EC] !text-[#232323]"
                  >
                    {t.editConfig}
                  </Button>
                )}
              </div>
            </div>

            {/* Attribution Verification Card (Interactive QA Control) */}
            <div
              className={`bg-white border border-[#E6E8EC] rounded-lg ${
                isMobile ? 'p-3.5 space-y-3' : 'p-4 space-y-3'
              }`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[12px] font-medium text-[#232323]">
                  {t.qaSwitchLabel}
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {expiredLinks.slice(0, 3).map((link) => {
                    const selected = activeLink?.id === link.id
                    return (
                      <Button
                        key={link.id}
                        variant={selected ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => selectLinkForExpiredPreview(link.id)}
                        className={`h-7 px-2.5 rounded text-[11px] font-medium ${
                          selected
                            ? '!bg-[#36499B] text-white'
                            : '!border-[#E6E8EC] !text-[#232323] !bg-white'
                        }`}
                      >
                        {link.shortCode}
                      </Button>
                    )
                  })}
                </div>
              </div>

              {activeLink && (
                <div className="flex items-center justify-between gap-2 text-[12px] pt-2 border-t border-[#E6E8EC]">
                  <span className="text-[#777E90]">{t.qaClicksFrozen}</span>
                  <span className="font-mono font-medium text-[#232323] tabular-nums">
                    {activeLink.totalClicks.toLocaleString()} / {activeLink.uniqueClicks.toLocaleString()}
                  </span>
                </div>
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={handleSimulateExpiredClick}
                className="w-full h-8 rounded-md text-[12px] font-medium !border-[#E6E8EC] !text-[#36499B]"
              >
                {t.qaVerifyBtn}
                {testedCount > 0 ? ` (${testedCount})` : ''}
              </Button>

              {testedCount > 0 && (
                <Alert status="info" variant="soft" size="sm" className="rounded-lg">
                  <AlertTitle className="text-[12px] font-medium">{t.qaAlertTitle}</AlertTitle>
                  <AlertDescription className="text-[12px]">{t.qaAlertDesc}</AlertDescription>
                </Alert>
              )}
            </div>
          </div>
        </main>
      </div>
    </ScalablyUIProvider>
  )
}
