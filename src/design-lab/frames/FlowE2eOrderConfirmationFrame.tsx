import React, { useEffect, useState } from 'react'
import { Alert, ArrowRightIcon, Button, CheckIcon, StatusBadge } from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { useE2eFlowState } from '../e2eFlowState'
import { extractErrorMessage, recordApiTrace } from '../data/useE2eFlowApi'
import { callTypedApi } from '../api/generated'
import { useScreenDataMode } from '../ScreenDataModeContext'
import { E2eFlowShell, FigmaSlot } from '../e2eFlowShell'

const FRAME_ID = 'flow-e2e-order-confirmation'

export default function FlowE2eOrderConfirmationFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, update } = useE2eFlowState()
  const { isRealData } = useScreenDataMode(FRAME_ID)

  const [statusText, setStatusText] = useState(state.lastOrderStatus || 'success')
  const [notice, setNotice] = useState<string | null>(null)
  const [canceling, setCanceling] = useState(false)

  useEffect(() => {
    if (!isRealData || !state.lastOrderId) return
    callTypedApi<{ status?: string; shippingStatus?: string; totalPrice?: number }>('GET /orders/order/{id}', {
      params: { id: state.lastOrderId }
    }).then((res) => {
      recordApiTrace('GET /orders/order/{id}', res.ok, res.status, res.elapsedMs, 'live')
      if (res.ok && res.data?.status) setStatusText(String(res.data.status))
    })
  }, [isRealData, state.lastOrderId])

  const handleCancelOrder = async () => {
    setCanceling(true)
    try {
      if (!isRealData) {
        recordApiTrace('PATCH /orders/{id}/cancel', true, 200, 16, 'mock')
        setStatusText('cancel')
        update((p) => ({ ...p, lastOrderStatus: 'cancel' }))
        setNotice(isJa ? '注文をキャンセルしました（Mock）。' : 'Order cancelled (Mock).')
        return
      }
      const res = await callTypedApi('PATCH /orders/{id}/cancel', { params: { id: state.lastOrderId } })
      recordApiTrace('PATCH /orders/{id}/cancel', res.ok, res.status, res.elapsedMs, 'live')
      if (res.ok) {
        setStatusText('cancel')
        update((p) => ({ ...p, lastOrderStatus: 'cancel' }))
        setNotice(isJa ? '注文をキャンセルしました。' : 'Order cancelled cleanly.')
      } else {
        setNotice(extractErrorMessage(res))
      }
    } finally {
      setCanceling(false)
    }
  }

  return (
    <div ref={containerRef} className="w-full max-w-none min-w-0">
      <E2eFlowShell
        frameId={FRAME_ID}
        layout="focused"
        title={isJa ? 'ご注文完了・領収明細' : 'Order Confirmed'}
        subtitle={`${isJa ? '注文コード' : 'Order Code'}: ${state.lastOrderCode} · ID #${state.lastOrderId}`}
        backTarget="flow-e2e-store-catalog"
        backLabel={isJa ? 'ストアへ戻る' : 'Back to Store'}
        endpointLabel="GET /orders/order/{id} · PATCH /orders/{id}/cancel"
        isMobile={isMobile}
        isTablet={isTablet}
      >
        {notice && (
          <Alert status="info">
            <span>{notice}</span>
          </Alert>
        )}

        <div className="bg-white border border-[#E6E8EC] rounded-lg max-w-2xl mx-auto divide-y divide-[#E6E8EC]">
          <div className="p-5 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-md bg-[#E1EAF8] text-[#36499B] flex items-center justify-center shrink-0">
                <CheckIcon size={18} />
              </div>
              <div>
                <h2 className="text-[16px] font-medium text-[#232323]">
                  {statusText === 'cancel'
                    ? isJa
                      ? '注文がキャンセルされました'
                      : 'Order Cancelled'
                    : isJa
                      ? '決済と注文登録が完了しました'
                      : 'Payment & Order Registered'}
                </h2>
                <p className="text-[12px] text-[#777E90] mt-0.5">
                  {state.shippingAddress.recipientName} · {state.shippingAddress.postalCode}{' '}
                  {state.shippingAddress.city}
                </p>
              </div>
            </div>
            <FigmaSlot name="Scalably / Badge / Status" label={statusText}>
              <StatusBadge status={statusText === 'cancel' ? 'error' : 'success'} variant="soft">
                {statusText}
              </StatusBadge>
            </FigmaSlot>
          </div>

          <div className="p-5 space-y-2 text-[13px]">
            <div className="flex justify-between">
              <span className="text-[#777E90]">{isJa ? '注文番号' : 'Order Reference'}</span>
              <span className="font-mono font-medium">{state.lastOrderCode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#777E90]">{isJa ? '決済通貨' : 'Currency'}</span>
              <span>{state.currency}</span>
            </div>
            <div className="flex justify-between text-[15px] font-semibold pt-2 border-t border-[#E6E8EC]">
              <span>{isJa ? '請求確定額' : 'Total Paid'}</span>
              <span className="text-[#36499B] tabular-nums">¥{state.lastOrderTotal.toLocaleString()}</span>
            </div>
          </div>

          <div className={`p-4 flex gap-2 ${isMobile ? 'flex-col' : 'items-center justify-between'}`}>
            <Button
              variant="outline"
              disabled={canceling || statusText === 'cancel'}
              onClick={handleCancelOrder}
              className="rounded-md text-[#EA3540]"
            >
              {isJa ? '注文をキャンセル' : 'Cancel Order'}
            </Button>
            <FigmaSlot name="Scalably / Button / Primary" label={isJa ? '注文履歴・パス一覧へ' : 'View Orders & Digital Passes'}>
              <Button
                variant="default"
                onClick={() => navigateLabFlow('flow-e2e-order-history')}
                rightIcon={<ArrowRightIcon size={14} />}
                className="rounded-md"
              >
                {isJa ? '注文履歴・パス一覧へ' : 'View Orders & Digital Passes'}
              </Button>
            </FigmaSlot>
          </div>
        </div>
      </E2eFlowShell>
    </div>
  )
}
