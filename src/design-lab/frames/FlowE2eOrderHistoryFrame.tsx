import React, { useState } from 'react'
import { Alert, Button, LoadingSpinner, StatusBadge } from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { useE2eFlowState } from '../e2eFlowState'
import { useE2eOrdersAndPasses } from '../data/useE2eFlowApi'
import { E2eFlowShell, FigmaSlot } from '../e2eFlowShell'

const FRAME_ID = 'flow-e2e-order-history'

export default function FlowE2eOrderHistoryFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { update } = useE2eFlowState()
  const [tab, setTab] = useState<'orders' | 'passes'>('orders')

  const { orders, passes, loading, apiError } = useE2eOrdersAndPasses(FRAME_ID)

  return (
    <div ref={containerRef} className="w-full max-w-none min-w-0">
      <E2eFlowShell
        frameId={FRAME_ID}
        layout="sidebar"
        title={isJa ? '注文履歴・保有パス' : 'Orders & Digital Passes'}
        subtitle={
          isJa
            ? 'GET /orders と GET /nfts から購入履歴とメンバーシップパスを一元確認できます。'
            : 'Inspect past purchases and active membership / voucher NFT passes.'
        }
        backTarget="flow-e2e-order-confirmation"
        backLabel={isJa ? '注文完了画面へ' : 'Order Receipt'}
        endpointLabel="GET /orders · GET /nfts"
        isMobile={isMobile}
        isTablet={isTablet}
      >
        <div className="flex flex-wrap gap-2">
          <Button variant={tab === 'orders' ? 'default' : 'outline'} size="sm" onClick={() => setTab('orders')}>
            {isJa ? `注文 (${orders.length})` : `Orders (${orders.length})`}
          </Button>
          <Button variant={tab === 'passes' ? 'default' : 'outline'} size="sm" onClick={() => setTab('passes')}>
            {isJa ? `保有NFTパス (${passes.length})` : `Digital Passes (${passes.length})`}
          </Button>
        </div>

        {apiError && (
          <Alert status="error">
            <span>{apiError}</span>
          </Alert>
        )}

        {loading ? (
          <div className="py-10 flex justify-center bg-white border border-[#E6E8EC] rounded-lg">
            <LoadingSpinner size={24} />
          </div>
        ) : tab === 'orders' ? (
          <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
            {orders.map((o) => (
              <div
                key={o.id}
                className={`p-3.5 sm:p-4 flex gap-3 min-w-0 ${
                  isMobile ? 'flex-col' : 'items-center justify-between'
                }`}
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[12px] font-medium text-[#232323]">{o.code}</span>
                    <FigmaSlot name="Scalably / Badge / Status" label={o.status}>
                      <StatusBadge status={o.status === 'cancel' ? 'error' : o.status === 'pending' ? 'warning' : 'success'} variant="soft" size="sm">
                        {o.status}
                      </StatusBadge>
                    </FigmaSlot>
                    <span className="text-[11px] text-[#777E90]">{o.shippingStatus}</span>
                  </div>
                  <div className="text-[13px] text-[#232323] truncate">{o.itemName}</div>
                  <div className="text-[11px] text-[#777E90]">{o.createdAt}</div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <span className="text-[14px] font-medium text-[#36499B] tabular-nums">
                    {o.currency === 'WAX' ? `${o.amount} WAX` : `¥${o.amount.toLocaleString()}`}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      update((p) => ({
                        ...p,
                        lastOrderId: o.id,
                        lastOrderCode: o.code,
                        lastOrderTotal: o.amount,
                        lastOrderStatus: o.status
                      }))
                      navigateLabFlow('flow-e2e-order-confirmation')
                    }}
                  >
                    {isJa ? '詳細' : 'Receipt'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {passes.map((p) => (
              <FigmaSlot key={p.id} name="Scalably / Card / Item" label={p.name}>
              <div className="bg-white border border-[#E6E8EC] rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-[#777E90]">{p.tokenSerial}</span>
                  <StatusBadge status={p.status === 'active' ? 'success' : 'info'} variant="soft" size="sm">
                    {p.status}
                  </StatusBadge>
                </div>
                <div className="text-[14px] font-medium text-[#232323]">{p.name}</div>
                <div className="text-[12px] text-[#777E90]">
                  {p.communityName} · {p.kind}
                </div>
              </div>
              </FigmaSlot>
            ))}
          </div>
        )}
      </E2eFlowShell>
    </div>
  )
}
