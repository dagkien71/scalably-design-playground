import React, { useState } from 'react'
import { Alert, Button, Input, LoadingSpinner, PlusIcon, StatusBadge } from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { useE2eFlowState } from '../e2eFlowState'
import { useE2eCreatorOrdersData } from '../data/useE2eOpsApi'
import { E2eFlowShell, FigmaSlot } from '../e2eFlowShell'

const FRAME_ID = 'flow-e2e-creator-orders'

export default function FlowE2eCreatorOrdersFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state } = useE2eFlowState()

  const { orders, avgRating, reviewCount, loading, apiError, createQuickDraftProduct } =
    useE2eCreatorOrdersData(FRAME_ID, state.communityId)

  const [draftName, setDraftName] = useState('')
  const [draftPrice, setDraftPrice] = useState('3800')
  const [notice, setNotice] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)

  const totalRevenue = orders.reduce((sum, o) => sum + (o.status !== 'cancel' ? o.amount : 0), 0)

  const handleCreateDraft = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!draftName.trim()) return
    setCreating(true)
    try {
      const res = await createQuickDraftProduct(draftName.trim(), Number(draftPrice) || 1000)
      setNotice(
        res.ok
          ? isJa
            ? `下書き商品「${draftName.trim()}」を作成しました。`
            : `Created draft product "${draftName.trim()}".`
          : res.error || 'Failed'
      )
      if (res.ok) setDraftName('')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div ref={containerRef} className="w-full max-w-none min-w-0">
      <E2eFlowShell
        frameId={FRAME_ID}
        layout="sidebar"
        title={isJa ? 'コミュニティ売上・注文管理' : 'Creator Orders & Review Analytics'}
        subtitle={`${state.communityName} · ${isJa ? '受注・レビュー集計・下書き出品' : 'Community fulfillment ledger, review scores, and product creation.'}`}
        backTarget="flow-e2e-creator-shop"
        backLabel={isJa ? 'ショップ管理へ' : 'Creator Shop'}
        endpointLabel="GET /orders/for-community · GET /reviews/summary · POST /brand-marketer/products"
        isMobile={isMobile}
        isTablet={isTablet}
      >
        <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          <div className="bg-white border border-[#E6E8EC] rounded-lg p-3.5">
            <div className="text-[11px] text-[#777E90]">{isJa ? 'コミュニティ売上合計' : 'Community GMV'}</div>
            <div className="text-[20px] font-semibold text-[#36499B] tabular-nums mt-0.5">
              ¥{totalRevenue.toLocaleString()}
            </div>
          </div>
          <div className="bg-white border border-[#E6E8EC] rounded-lg p-3.5">
            <div className="text-[11px] text-[#777E90]">{isJa ? '平均評価スコア' : 'Average Rating'}</div>
            <div className="text-[20px] font-semibold text-[#232323] tabular-nums mt-0.5">
              ★ {avgRating.toFixed(1)}
            </div>
          </div>
          <div className="bg-white border border-[#E6E8EC] rounded-lg p-3.5">
            <div className="text-[11px] text-[#777E90]">{isJa ? '総レビュー数' : 'Total Reviews'}</div>
            <div className="text-[20px] font-semibold text-[#232323] tabular-nums mt-0.5">
              {reviewCount}
            </div>
          </div>
        </div>

        {notice && (
          <Alert status="info">
            <span>{notice}</span>
          </Alert>
        )}
        {apiError && (
          <Alert status="error">
            <span>{apiError}</span>
          </Alert>
        )}

        <form
          onSubmit={handleCreateDraft}
          className={`bg-white border border-[#E6E8EC] rounded-lg p-3.5 flex gap-2 min-w-0 ${
            isMobile ? 'flex-col' : 'items-center'
          }`}
        >
          <div className="flex-1 min-w-0">
            <FigmaSlot name="Scalably / Input / Text" label={draftName || 'Quick draft product name...'}>
              <Input
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder={isJa ? '新規下書き商品名...' : 'Quick draft product name...'}
              />
            </FigmaSlot>
          </div>
          <div className={isMobile ? 'w-full' : 'w-32 shrink-0'}>
            <Input
              value={draftPrice}
              onChange={(e) => setDraftPrice(e.target.value)}
              placeholder="JPY"
            />
          </div>
          <FigmaSlot name="Scalably / Button / Primary" label={isJa ? '下書き登録' : 'Create Draft'} className="shrink-0">
            <Button
              type="submit"
              variant="default"
              disabled={creating}
              leftIcon={<PlusIcon size={13} />}
            >
              {isJa ? '下書き登録' : 'Create Draft'}
            </Button>
          </FigmaSlot>
        </form>

        {loading ? (
          <div className="py-10 flex justify-center bg-white border border-[#E6E8EC] rounded-lg">
            <LoadingSpinner size={24} />
          </div>
        ) : (
          <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC]">
            {orders.map((o) => (
              <div
                key={o.id}
                className={`p-3.5 flex gap-2 min-w-0 ${
                  isMobile ? 'flex-col' : 'items-center justify-between'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[12px] font-medium text-[#232323]">{o.code}</span>
                    <StatusBadge status={o.status === 'cancel' ? 'error' : 'success'} variant="soft" size="sm">
                      {o.shippingStatus}
                    </StatusBadge>
                  </div>
                  <div className="text-[12px] text-[#777E90] truncate">{o.itemName}</div>
                </div>
                <div className="text-[14px] font-medium text-[#36499B] tabular-nums shrink-0">
                  ¥{o.amount.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </E2eFlowShell>
    </div>
  )
}
