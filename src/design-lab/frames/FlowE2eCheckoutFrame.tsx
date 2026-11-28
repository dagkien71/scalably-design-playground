import React, { useState } from 'react'
import { Alert, Button, CheckBox, Input, LockIcon, Select } from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { useE2eFlowState } from '../e2eFlowState'
import { extractErrorMessage, recordApiTrace } from '../data/useE2eFlowApi'
import { callTypedApi } from '../api/generated'
import { useScreenDataMode } from '../ScreenDataModeContext'
import { E2eFlowShell, FigmaSlot } from '../e2eFlowShell'

const FRAME_ID = 'flow-e2e-checkout'

export default function FlowE2eCheckoutFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, update, cartSubtotal } = useE2eFlowState()
  const { isRealData } = useScreenDataMode(FRAME_ID)

  const [addr, setAddr] = useState(state.shippingAddress)
  const [currency, setCurrency] = useState<'JPY' | 'WAX'>(state.currency)
  const [agree, setAgree] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const finalTotal = Math.max(0, cartSubtotal + (cartSubtotal > 0 ? 500 : 0) - (state.promoCode ? 1080 : 0))

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!agree) {
      setError(isJa ? '注文確定条件に同意してください。' : 'Please confirm order terms before paying.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      if (!isRealData) {
        const orderId = Math.floor(90500 + Math.random() * 400)
        const orderCode = `ORD-2026-${orderId}`
        recordApiTrace('POST /orders · POST /orders/checkout-by-local-currency', true, 201, 28, 'mock')
        update((p) => ({
          ...p,
          currency,
          shippingAddress: addr,
          lastOrderId: orderId,
          lastOrderCode: orderCode,
          lastOrderTotal: finalTotal,
          lastOrderStatus: 'success'
        }))
        navigateLabFlow('flow-e2e-order-confirmation')
        return
      }

      const encodedOffers = state.cart.map((c) => JSON.stringify({ productOfferId: c.offerId, quantity: c.qty }))
      const createRes = await callTypedApi<{ id?: number; code?: string; totalPrice?: number; data?: { id?: number; code?: string } }>(
        'POST /orders',
        {
          body: {
            communityId: state.communityId,
            itemType: 'productOffer',
            templatesOrder: [],
            productOffersOrder: encodedOffers,
            currency,
            promotionCode: state.promoCode || undefined,
            email: state.email,
            language: locale,
            dataUserAddress: addr as unknown as Record<string, unknown>
          }
        }
      )
      recordApiTrace('POST /orders', createRes.ok, createRes.status, createRes.elapsedMs, 'live')
      if (!createRes.ok || !createRes.data) {
        setError(extractErrorMessage(createRes))
        return
      }
      const orderId = Number(createRes.data.id ?? createRes.data.data?.id ?? 0)
      const orderCode = String(createRes.data.code ?? createRes.data.data?.code ?? `ORD-${orderId}`)
      if (orderId > 0) {
        const payRes =
          finalTotal === 0
            ? await callTypedApi('PATCH /orders/{id}/checkout-with-price-is-zero', {
                params: { id: orderId },
                body: { orderCode }
              })
            : await callTypedApi('POST /orders/checkout-by-local-currency', { body: { orderId } })
        recordApiTrace('POST /orders/checkout-by-local-currency', payRes.ok, payRes.status, payRes.elapsedMs, 'live')
      }
      update((p) => ({
        ...p,
        currency,
        shippingAddress: addr,
        lastOrderId: orderId || p.lastOrderId,
        lastOrderCode: orderCode,
        lastOrderTotal: Number(createRes.data?.totalPrice ?? finalTotal),
        lastOrderStatus: 'success'
      }))
      navigateLabFlow('flow-e2e-order-confirmation')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div ref={containerRef} className="w-full max-w-none min-w-0">
      <E2eFlowShell
        frameId={FRAME_ID}
        layout="focused"
        title={isJa ? 'チェックアウト・注文確定' : 'Checkout & Payment'}
        subtitle={
          isJa
            ? '配送先・通貨を指定し POST /orders および決済 API を実行します。'
            : 'Creates the order via POST /orders and settles payment through Swagger checkout.'
        }
        backTarget="flow-e2e-cart-preview"
        backLabel={isJa ? 'カートに戻る' : 'Back to Cart'}
        endpointLabel="POST /orders · POST /orders/checkout-by-local-currency"
        isMobile={isMobile}
        isTablet={isTablet}
      >
        {error && (
          <Alert status="error">
            <span>{error}</span>
          </Alert>
        )}

        <form
          onSubmit={handleCheckout}
          className={`bg-white border border-[#E6E8EC] rounded-lg min-w-0 ${
            isMobile ? 'divide-y divide-[#E6E8EC]' : 'grid grid-cols-12 divide-x divide-[#E6E8EC]'
          }`}
        >
          <div className={isMobile ? 'p-3.5 space-y-3' : 'col-span-7 p-5 space-y-3'}>
            <h2 className="text-[15px] font-medium text-[#232323]">
              {isJa ? '配送先・受取人情報' : 'Shipping & Contact Details'}
            </h2>
            <div className={`grid gap-2.5 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
              <div>
                <label className="block text-[11px] text-[#777E90] mb-1">
                  {isJa ? 'お名前' : 'Recipient name'}
                </label>
                <Input
                  value={addr.recipientName}
                  onChange={(e) => setAddr((a) => ({ ...a, recipientName: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#777E90] mb-1">
                  {isJa ? '郵便番号' : 'Postal code'}
                </label>
                <Input
                  value={addr.postalCode}
                  onChange={(e) => setAddr((a) => ({ ...a, postalCode: e.target.value }))}
                />
              </div>
            </div>
            <div className={`grid gap-2.5 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
              <div>
                <label className="block text-[11px] text-[#777E90] mb-1">
                  {isJa ? '都道府県・市区町村' : 'City / Prefecture'}
                </label>
                <Input
                  value={`${addr.prefecture} ${addr.city}`}
                  onChange={(e) => setAddr((a) => ({ ...a, city: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#777E90] mb-1">
                  {isJa ? '電話番号' : 'Phone'}
                </label>
                <Input
                  value={addr.phone}
                  onChange={(e) => setAddr((a) => ({ ...a, phone: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] text-[#777E90] mb-1">
                {isJa ? '番地・建物名' : 'Street address'}
              </label>
              <Input
                value={addr.addressLine}
                onChange={(e) => setAddr((a) => ({ ...a, addressLine: e.target.value }))}
              />
            </div>
          </div>

          <div className={isMobile ? 'p-3.5 space-y-3' : 'col-span-5 p-5 space-y-3.5'}>
            <h2 className="text-[15px] font-medium text-[#232323]">
              {isJa ? '決済方法' : 'Settlement Currency'}
            </h2>
            <Select
              value={currency}
              onChange={(v) => setCurrency(v === 'WAX' ? 'WAX' : 'JPY')}
              options={[
                { value: 'JPY', label: 'JPY (Local Currency)' },
                { value: 'WAX', label: 'WAX (Web3 Wallet)' }
              ]}
            />

            <div className="pt-2 border-t border-[#E6E8EC] flex items-center justify-between text-[15px] font-semibold">
              <span>{isJa ? 'お支払い合計' : 'Total Due'}</span>
              <span className="text-[#36499B] tabular-nums">¥{finalTotal.toLocaleString()}</span>
            </div>

            <CheckBox
              checked={agree}
              onChange={() => setAgree((a) => !a)}
              label={isJa ? '注文内容と配送条件を確認しました' : 'I confirm order summary and shipping terms'}
            />

            <FigmaSlot name="Scalably / Button / Primary" label={isJa ? '注文を確定する' : `Place Order · ¥${finalTotal.toLocaleString()}`}>
              <Button
                type="submit"
                variant="default"
                disabled={submitting}
                leftIcon={<LockIcon size={13} />}
                className="w-full rounded-md"
              >
                {submitting
                  ? isJa
                    ? '決済処理中...'
                    : 'Submitting Order...'
                  : isJa
                    ? `注文を確定する · ¥${finalTotal.toLocaleString()}`
                    : `Place Order · ¥${finalTotal.toLocaleString()}`}
              </Button>
            </FigmaSlot>
          </div>
        </form>
      </E2eFlowShell>
    </div>
  )
}
