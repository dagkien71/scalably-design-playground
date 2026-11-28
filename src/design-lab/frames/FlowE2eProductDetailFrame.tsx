import React, { useState } from 'react'
import { Alert, Button, CartIcon, LoadingSpinner, QuantityInput, StarIcon, Textarea } from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { useE2eFlowState } from '../e2eFlowState'
import { useOfferDetailData } from '../data/useCommunityExplorerData'
import { useE2eProductReviews } from '../data/useE2eFlowApi'
import { E2eFlowShell, FigmaSlot } from '../e2eFlowShell'

const FRAME_ID = 'flow-e2e-product-detail'

export default function FlowE2eProductDetailFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, update } = useE2eFlowState()

  const { offer, loading, apiError } = useOfferDetailData(
    FRAME_ID,
    state.offerId,
    state.communityId
  )
  const { reviews, submitReview, submitting } = useE2eProductReviews(
    FRAME_ID,
    offer.id,
    state.communityId
  )

  const [qty, setQty] = useState(1)
  const [feedback, setFeedback] = useState('')
  const [score, setScore] = useState(5)
  const [reviewMsg, setReviewMsg] = useState<string | null>(null)

  const maxQty = typeof offer.stock === 'number' ? Math.max(1, offer.stock) : 10

  const syncCartAndGo = (goCheckout: boolean) => {
    update((p) => {
      const existing = p.cart.find((c) => c.offerId === offer.id)
      const nextCart = existing
        ? p.cart.map((c) => (c.offerId === offer.id ? { ...c, qty } : c))
        : [
            ...p.cart,
            {
              offerId: offer.id,
              code: offer.code,
              name: offer.name,
              price: offer.price,
              qty,
              imageUrl: offer.imageUrl,
              type: offer.type
            }
          ]
      return { ...p, cart: nextCart }
    })
    navigateLabFlow(goCheckout ? 'flow-e2e-cart-preview' : 'flow-e2e-store-catalog')
  }

  const handleReview = async () => {
    if (!feedback.trim()) return
    const res = await submitReview(score, feedback.trim())
    setReviewMsg(
      res.ok
        ? isJa
          ? 'レビューを投稿しました。'
          : 'Review submitted.'
        : res.error || 'Failed to post review'
    )
    if (res.ok) setFeedback('')
  }

  return (
    <div ref={containerRef} className="w-full max-w-none min-w-0">
      <E2eFlowShell
        frameId={FRAME_ID}
        layout="sidebar"
        title={offer.name}
        subtitle={`${offer.shopName} · #${offer.code || offer.id}`}
        backTarget="flow-e2e-store-catalog"
        backLabel={isJa ? 'ストアへ戻る' : 'Store Catalog'}
        endpointLabel="GET /product-offers/{id} · GET /reviews · POST /reviews"
        isMobile={isMobile}
        isTablet={isTablet}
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
          <div className="space-y-4 min-w-0">
            <div
              className={`bg-white border border-[#E6E8EC] rounded-lg flex min-w-0 ${
                isMobile ? 'flex-col divide-y divide-[#E6E8EC]' : 'flex-row divide-x divide-[#E6E8EC]'
              }`}
            >
              <div className={`${isMobile ? 'w-full h-48 rounded-t-lg' : 'w-72 shrink-0 rounded-l-lg'} bg-[#F8FAFF] overflow-hidden`}>
                <img src={offer.imageUrl} alt={offer.name} className="w-full h-full object-cover" />
              </div>

              <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-3 min-w-0">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[12px] text-[#777E90]">
                    <span>{offer.type}</span>
                    <span>
                      {isJa ? '在庫' : 'Stock'}: {offer.stock}
                    </span>
                  </div>
                  <div className="text-[20px] font-semibold text-[#36499B] tabular-nums">
                    ¥{offer.price.toLocaleString()}
                    <span className="text-[11px] font-normal text-[#777E90] ml-1.5">
                      ({isJa ? '税込' : 'Tax Included'})
                    </span>
                  </div>
                  <p className="text-[13px] text-[#232323] leading-relaxed">{offer.description}</p>
                </div>

                <div className="pt-3 border-t border-[#E6E8EC] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] text-[#777E90]">{isJa ? '数量' : 'Quantity'}</span>
                    <QuantityInput value={qty} min={1} max={maxQty} onChange={setQty} />
                  </div>
                  <div className={`flex gap-2 ${isMobile ? 'flex-col' : 'items-center'}`}>
                    <FigmaSlot
                      name="Scalably / Button / Primary"
                      label={isJa ? 'カートで試算' : `Order Preview · ¥${(offer.price * qty).toLocaleString()}`}
                      className="flex-1"
                    >
                      <Button
                        variant="default"
                        onClick={() => syncCartAndGo(true)}
                        className="w-full rounded-md"
                      >
                        {isJa
                          ? `カートで試算 · ¥${(offer.price * qty).toLocaleString()}`
                          : `Order Preview · ¥${(offer.price * qty).toLocaleString()}`}
                      </Button>
                    </FigmaSlot>
                    <Button
                      variant="outline"
                      onClick={() => syncCartAndGo(false)}
                      leftIcon={<CartIcon size={13} />}
                      className="rounded-md"
                    >
                      {isJa ? 'カートに追加' : 'Add to Cart'}
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Member Reviews Section */}
            <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC]">
              <div className="p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[15px] font-medium text-[#232323]">
                    {isJa ? `レビュー (${reviews.length})` : `Member Reviews (${reviews.length})`}
                  </h2>
                  <div className="flex items-center gap-1">
                    {[5, 4, 3].map((s) => (
                      <Button
                        key={s}
                        variant={score === s ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setScore(s)}
                        leftIcon={<StarIcon size={11} />}
                      >
                        {s}
                      </Button>
                    ))}
                  </div>
                </div>
                {reviewMsg && (
                  <Alert status="info">
                    <span>{reviewMsg}</span>
                  </Alert>
                )}
                <Textarea
                  rows={2}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder={isJa ? 'レビューを入力...' : 'Share feedback via POST /reviews...'}
                />
                <div className="flex justify-end">
                  <Button variant="outline" size="sm" disabled={submitting} onClick={handleReview}>
                    {isJa ? 'レビューを送信' : 'Post Review'}
                  </Button>
                </div>
              </div>

              {reviews.map((r) => (
                <div key={r.id} className="p-3.5 space-y-1">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-medium text-[#232323]">{r.author}</span>
                    <span className="text-[#777E90]">
                      ★ {r.score} · {r.createdAt}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#777E90] leading-relaxed">{r.feedback}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </E2eFlowShell>
    </div>
  )
}
