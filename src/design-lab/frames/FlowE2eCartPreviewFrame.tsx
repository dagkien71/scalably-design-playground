import React, { useEffect, useState } from 'react'
import { Alert, ArrowRightIcon, Button, Input, QuantityInput, StatusBadge } from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { useE2eFlowState } from '../e2eFlowState'
import { previewCartWithApi } from '../data/useE2eFlowApi'
import { useScreenDataMode } from '../ScreenDataModeContext'
import { E2eFlowShell, FigmaSlot } from '../e2eFlowShell'

const FRAME_ID = 'flow-e2e-cart-preview'

export default function FlowE2eCartPreviewFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, update, cartSubtotal } = useE2eFlowState()
  const { isRealData } = useScreenDataMode(FRAME_ID)

  const [promoInput, setPromoInput] = useState(state.promoCode)
  const [preview, setPreview] = useState({ shippingFee: 500, discount: 1080, total: cartSubtotal })
  const [busy, setBusy] = useState(false)

  const runPreview = async (items = state.cart, postal = state.shippingAddress.postalCode) => {
    setBusy(true)
    try {
      const res = await previewCartWithApi(isRealData, items, postal)
      setPreview({ shippingFee: res.shippingFee, discount: res.discount, total: res.total })
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    void runPreview(state.cart, state.shippingAddress.postalCode)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRealData, state.cart.length, cartSubtotal])

  const setItemQty = (offerId: number, qty: number) => {
    update((p) => ({
      ...p,
      cart:
        qty <= 0
          ? p.cart.filter((c) => c.offerId !== offerId)
          : p.cart.map((c) => (c.offerId === offerId ? { ...c, qty } : c))
    }))
  }

  return (
    <div ref={containerRef} className="w-full max-w-none min-w-0">
      <E2eFlowShell
        frameId={FRAME_ID}
        layout="focused"
        title={isJa ? 'カート・送料試算' : 'Cart & Order Preview'}
        subtitle={
          isJa
            ? 'POST /orders/preview-cart により送料・割引・最終金額をリアルタイム計算します。'
            : 'Adjust item quantities, apply a promo code, and calculate shipping before checkout.'
        }
        backTarget="flow-e2e-product-detail"
        backLabel={isJa ? '商品詳細へ' : 'Product Detail'}
        endpointLabel="POST /orders/preview-cart"
        isMobile={isMobile}
        isTablet={isTablet}
      >
        {state.cart.length === 0 ? (
          <Alert status="warning">
            <span>{isJa ? 'カートは空です。ストアから商品を追加してください。' : 'Cart is empty. Add offers from Store Catalog.'}</span>
          </Alert>
        ) : null}

        <div
          className={`bg-white border border-[#E6E8EC] rounded-lg min-w-0 ${
            isMobile ? 'divide-y divide-[#E6E8EC]' : 'grid grid-cols-12 divide-x divide-[#E6E8EC]'
          }`}
        >
          <div className={isMobile ? 'divide-y divide-[#E6E8EC]' : 'col-span-7 divide-y divide-[#E6E8EC]'}>
            {state.cart.map((item) => (
              <div key={item.offerId} className="p-3.5 sm:p-4 flex items-center justify-between gap-3 min-w-0">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-12 h-12 rounded-md object-cover border border-[#E6E8EC] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-medium text-[#232323] truncate">{item.name}</div>
                    <div className="text-[11px] text-[#777E90] tabular-nums">
                      ¥{item.price.toLocaleString()} · #{item.code || item.offerId}
                    </div>
                  </div>
                </div>
                <div className="shrink-0">
                  <QuantityInput value={item.qty} min={0} max={20} onChange={(v) => setItemQty(item.offerId, v)} />
                </div>
              </div>
            ))}
          </div>

          <div className={isMobile ? 'p-3.5 space-y-3' : 'col-span-5 p-5 space-y-3.5'}>
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-[#232323]">
                {isJa ? '注文試算サマリー' : 'Summary Preview'}
              </span>
              <StatusBadge status="info" variant="soft" size="sm">
                {busy ? '...' : 'POST /preview-cart'}
              </StatusBadge>
            </div>

            <div className="flex gap-2">
              <div className="flex-1 min-w-0">
                <FigmaSlot name="Scalably / Input / Text" label={promoInput || 'Promo code'}>
                  <Input
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (SCALABLY)"
                  />
                </FigmaSlot>
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  update((p) => ({ ...p, promoCode: promoInput.trim() }))
                  void runPreview(state.cart, state.shippingAddress.postalCode)
                }}
              >
                {isJa ? '適用' : 'Apply'}
              </Button>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[#E6E8EC] text-[12px]">
              <div className="flex justify-between">
                <span className="text-[#777E90]">{isJa ? '小計' : 'Subtotal'}</span>
                <span className="tabular-nums">¥{cartSubtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#777E90]">{isJa ? '送料' : 'Shipping'}</span>
                <span className="tabular-nums">¥{preview.shippingFee.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#22BC4D]">
                <span>{isJa ? '割引' : 'Discount'}</span>
                <span className="tabular-nums">-¥{preview.discount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E6E8EC] text-[15px] font-semibold">
                <span>{isJa ? '合計金額' : 'Estimated Total'}</span>
                <span className="text-[#36499B] tabular-nums">¥{preview.total.toLocaleString()}</span>
              </div>
            </div>

            <FigmaSlot name="Scalably / Button / Primary" label={isJa ? 'お支払い・確定へ進む' : 'Proceed to Checkout'}>
              <Button
                variant="default"
                disabled={state.cart.length === 0}
                onClick={() => navigateLabFlow('flow-e2e-checkout')}
                rightIcon={<ArrowRightIcon size={14} />}
                className="w-full rounded-md"
              >
                {isJa ? 'お支払い・確定へ進む' : 'Proceed to Checkout'}
              </Button>
            </FigmaSlot>
          </div>
        </div>
      </E2eFlowShell>
    </div>
  )
}
