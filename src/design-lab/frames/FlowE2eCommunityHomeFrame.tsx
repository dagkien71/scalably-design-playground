import React, { useState } from 'react'
import { Alert, ArrowRightIcon, Button, CheckIcon, LoadingSpinner, StatusBadge, UsersIcon } from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { useE2eFlowState } from '../e2eFlowState'
import { useE2eCommunityDetail } from '../data/useE2eFlowApi'
import { E2eFlowShell, FigmaSlot } from '../e2eFlowShell'

const FRAME_ID = 'flow-e2e-community-home'

export default function FlowE2eCommunityHomeFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state } = useE2eFlowState()

  const { loading, apiError, aboutText, membersCount, isMember, joinCommunity } =
    useE2eCommunityDetail(FRAME_ID, state.communityId)
  const [notice, setNotice] = useState<string | null>(null)

  const handleJoin = async () => {
    const res = await joinCommunity()
    setNotice(
      res.ok
        ? isJa
          ? 'コミュニティに参加しました。'
          : 'Membership activated for this community.'
        : res.error || 'Join failed'
    )
  }

  return (
    <div ref={containerRef} className="w-full max-w-none min-w-0">
      <E2eFlowShell
        frameId={FRAME_ID}
        layout="sidebar"
        title={`${state.communityName} · ${isJa ? 'ハブ概要' : 'Community Overview'}`}
        subtitle={`@${state.communityAlias} · ID #${state.communityId}`}
        backTarget="flow-e2e-communities"
        backLabel={isJa ? '一覧へ戻る' : 'Communities'}
        endpointLabel="GET /communities/{id}/public-info · GET /communities/{id}/is-membership · POST /communities/{id}/join-by-id"
        isMobile={isMobile}
        isTablet={isTablet}
        rightAction={
          <FigmaSlot name="Scalably / Button / Primary" label={isJa ? 'ストアを見る' : 'Browse Offers'}>
            <Button
              variant="default"
              size="sm"
              onClick={() => navigateLabFlow('flow-e2e-store-catalog')}
              rightIcon={<ArrowRightIcon size={13} />}
            >
              {isJa ? 'ストアを見る' : 'Browse Offers'}
            </Button>
          </FigmaSlot>
        }
      >
        {apiError && (
          <Alert status="error">
            <span>{apiError}</span>
          </Alert>
        )}
        {notice && (
          <Alert status="info">
            <span>{notice}</span>
          </Alert>
        )}

        {loading ? (
          <div className="py-10 flex justify-center bg-white border border-[#E6E8EC] rounded-lg">
            <LoadingSpinner size={24} />
          </div>
        ) : (
          <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
            <div className="p-4 sm:p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StatusBadge status={isMember ? 'success' : 'info'} variant="soft" size="sm">
                    {isMember ? (isJa ? '参加済み' : 'Active Member') : isJa ? 'ゲスト' : 'Public Visitor'}
                  </StatusBadge>
                  <span className="inline-flex items-center gap-1 text-[12px] text-[#777E90]">
                    <UsersIcon size={13} />
                    {membersCount} {isJa ? 'メンバー' : 'Members'}
                  </span>
                </div>
                {!isMember ? (
                  <Button variant="default" size="sm" onClick={handleJoin}>
                    {isJa ? 'コミュニティに参加' : 'Join Community'}
                  </Button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[12px] text-[#22BC4D]">
                    <CheckIcon size={13} />
                    {isJa ? '会員特典が有効です' : 'Member offers unlocked'}
                  </span>
                )}
              </div>

              <p className="text-[13px] text-[#232323] leading-relaxed">{aboutText}</p>
            </div>

            <div className={`grid divide-[#E6E8EC] ${isMobile ? 'grid-cols-1 divide-y' : 'grid-cols-3 divide-x'}`}>
              <div className="p-4 space-y-1">
                <div className="text-[11px] text-[#777E90]">{isJa ? '公式ストア' : 'Official Storefront'}</div>
                <div className="text-[15px] font-medium text-[#232323]">{isJa ? '限定商品・パス' : 'Offers & Digital Passes'}</div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigateLabFlow('flow-e2e-store-catalog')}
                  className="mt-2"
                >
                  {isJa ? '商品一覧へ' : 'Open Store Catalog'}
                </Button>
              </div>
              <div className="p-4 space-y-1">
                <div className="text-[11px] text-[#777E90]">{isJa ? '注文・保有パス' : 'Orders & Wallet'}</div>
                <div className="text-[15px] font-medium text-[#232323]">{isJa ? '購入履歴とNFT確認' : 'Order History & NFTs'}</div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigateLabFlow('flow-e2e-order-history')}
                  className="mt-2"
                >
                  {isJa ? '履歴を見る' : 'View Orders'}
                </Button>
              </div>
              <div className="p-4 space-y-1">
                <div className="text-[11px] text-[#777E90]">{isJa ? 'クリエイター運用' : 'Creator Operations'}</div>
                <div className="text-[15px] font-medium text-[#232323]">{isJa ? '商品出品・売上分析' : 'Manage Shop & Orders'}</div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigateLabFlow('flow-e2e-creator-shop')}
                  className="mt-2"
                >
                  {isJa ? '管理画面へ' : 'Open Creator Ops'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </E2eFlowShell>
    </div>
  )
}
