import React, { useEffect, useState } from 'react'
import {
  Alert,
  ArrowLeftIcon,
  Button,
  Card,
  CartIcon,
  CheckIcon,
  DeliveryIcon,
  LikeIcon,
  MinusIcon,
  PlusIcon,
  ShareIcon,
  ShieldIcon,
  StarIcon,
  StatusBadge,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@scalably/ui'
import { LabModal } from '../labPortal'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { StoreJourneyShell } from '../storeJourneyShell'
import { STORE_PRODUCTS, useStoreJourneyState } from '../storeJourneyState'

export default function FlowStoreDetailFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, selectedProduct, cartCount, update } = useStoreJourneyState()

  const [angleIndex, setAngleIndex] = useState(0)
  const [selectedVariant, setSelectedVariant] = useState(selectedProduct.variants[0])
  const [qty, setQty] = useState(1)
  const [specTab, setSpecTab] = useState<'overview' | 'specs' | 'shipping'>('overview')
  const [addedBanner, setAddedBanner] = useState(false)
  const [buyModalOpen, setBuyModalOpen] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)

  useEffect(() => {
    setAngleIndex(0)
    setSelectedVariant(selectedProduct.variants[0])
    setQty(1)
    setAddedBanner(false)
  }, [selectedProduct.id])

  const activeAngle =
    selectedProduct.galleryAngles[angleIndex] || selectedProduct.galleryAngles[0]
  const isLiked = state.likedIds.includes(selectedProduct.id)
  const savings = selectedProduct.price - selectedProduct.memberPrice

  const handleAddToCart = () => {
    update((prev) => {
      const existing = prev.cart.find(
        (c) => c.productId === selectedProduct.id && c.variant === selectedVariant
      )
      if (existing) {
        return {
          ...prev,
          cart: prev.cart.map((c) =>
            c.productId === selectedProduct.id && c.variant === selectedVariant
              ? { ...c, qty: Math.min(selectedProduct.stock, c.qty + qty) }
              : c
          )
        }
      }
      return {
        ...prev,
        cart: [
          ...prev.cart,
          { productId: selectedProduct.id, variant: selectedVariant, qty }
        ]
      }
    })
    setAddedBanner(true)
    window.setTimeout(() => setAddedBanner(false), 3000)
  }

  const toggleLike = () => {
    update((prev) => {
      const exists = prev.likedIds.includes(selectedProduct.id)
      return {
        ...prev,
        likedIds: exists
          ? prev.likedIds.filter((id) => id !== selectedProduct.id)
          : [...prev.likedIds, selectedProduct.id]
      }
    })
  }

  const galleryBlock = (
    <div className="space-y-2.5 min-w-0">
      <div
        className={`relative w-full rounded-lg border border-[#E6E8EC] bg-[#F2F6FC] overflow-hidden ${
          isMobile ? 'h-[230px]' : 'h-[320px]'
        }`}
      >
        <img
          src={activeAngle.imageUrl}
          alt={isJa ? selectedProduct.nameJa : selectedProduct.nameEn}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-2.5 left-2.5">
          <StatusBadge
            status="info"
            variant="soft"
            size="sm"
            className="!bg-white/95 !border !border-[#E6E8EC] shadow-2xs"
          >
            {isJa ? activeAngle.labelJa : activeAngle.labelEn}
          </StatusBadge>
        </div>
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
          <Button
            variant="text"
            size="icon"
            aria-label="Wishlist"
            onClick={toggleLike}
            className="!h-8 !w-8 !p-0 !bg-white/90 !border !border-[#E6E8EC] rounded-md"
          >
            <LikeIcon
              className={`w-4 h-4 ${isLiked ? 'text-[#EA3540]' : 'text-[#777E90]'}`}
            />
          </Button>
          <Button
            variant="text"
            size="icon"
            aria-label="Share"
            onClick={() => setAddedBanner(true)}
            className="!h-8 !w-8 !p-0 !bg-white/90 !border !border-[#E6E8EC] rounded-md"
          >
            <ShareIcon className="w-4 h-4 text-[#232323]" />
          </Button>
        </div>
      </div>

      {/* Angle Thumbnails */}
      <div className="grid grid-cols-3 gap-2">
        {selectedProduct.galleryAngles.map((ang, idx) => {
          const isAct = idx === angleIndex
          return (
            <Button
              key={ang.id}
              variant="text"
              onClick={() => setAngleIndex(idx)}
              style={{ minHeight: 40 }}
              className={`!h-auto !p-1 rounded-md !border flex items-center gap-1.5 min-w-0 ${
                isAct
                  ? '!border-[#36499B] !bg-[#E1EAF8]/40'
                  : '!border-[#E6E8EC] !bg-white hover:!bg-[#F8FAFF]'
              }`}
            >
              <img
                src={ang.imageUrl}
                alt={isJa ? ang.labelJa : ang.labelEn}
                className="w-8 h-8 rounded object-cover shrink-0"
              />
              <span className="text-[11px] font-medium text-[#232323] truncate">
                {isJa ? ang.labelJa : ang.labelEn}
              </span>
            </Button>
          )
        })}
      </div>
    </div>
  )

  const purchaseInfoBlock = (
    <div className="space-y-3.5 min-w-0">
      <div className="space-y-1 min-w-0">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <span className="text-[11px] font-medium text-[#36499B] bg-[#E1EAF8] px-2 py-0.5 rounded">
            {isJa ? selectedProduct.categoryJa : selectedProduct.categoryEn} · {selectedProduct.sku}
          </span>
          <StatusBadge
            status={selectedProduct.stock <= 15 ? 'warning' : 'success'}
            variant="soft"
            size="sm"
          >
            {isJa ? `在庫 ${selectedProduct.stock}点` : `${selectedProduct.stock} in stock`}
          </StatusBadge>
        </div>

        <h1
          className={`font-medium tracking-tight text-[#232323] pt-1 ${
            isMobile ? 'text-[18px]' : 'text-[20px]'
          }`}
        >
          {isJa ? selectedProduct.nameJa : selectedProduct.nameEn}
        </h1>

        <div className="flex items-center gap-2 text-[12px] text-[#777E90]">
          <span className="flex items-center gap-1 text-[#232323] font-medium">
            <StarIcon className="w-3.5 h-3.5 text-[#F59E0B]" />
            {selectedProduct.rating.toFixed(1)}
          </span>
          <span>
            ({selectedProduct.reviews} {isJa ? '件のレビュー' : 'verified reviews'})
          </span>
        </div>
      </div>

      {/* Price Strip */}
      <div className="py-2.5 border-t border-b border-[#E6E8EC] flex items-baseline justify-between gap-2 flex-wrap">
        <div className="flex items-baseline gap-2">
          <span className="text-[22px] font-medium text-[#232323]">
            ¥{selectedProduct.memberPrice.toLocaleString()}
          </span>
          <span className="text-[13px] text-[#777E90] line-through">
            ¥{selectedProduct.price.toLocaleString()}
          </span>
        </div>
        <span className="text-[11px] font-medium text-[#22BC4D]">
          {isJa
            ? `会員優待 -¥${savings.toLocaleString()}`
            : `Member saves ¥${savings.toLocaleString()}`}
        </span>
      </div>

      {/* Variant Picker */}
      <div className="space-y-1.5 min-w-0">
        <span className="block text-[12px] font-medium text-[#232323]">
          {isJa ? 'バリエーション・サイズ選択' : 'Select Variant'}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {selectedProduct.variants.map((v) => {
            const isAct = v === selectedVariant
            return (
              <Button
                key={v}
                variant="outline"
                size="sm"
                onClick={() => setSelectedVariant(v)}
                style={{ minHeight: 32 }}
                className={`!h-8 !px-3 !text-[12px] rounded-md ${
                  isAct
                    ? '!border-[#36499B] !bg-[#E1EAF8] !text-[#36499B] font-medium'
                    : '!border-[#E6E8EC] !bg-white !text-[#232323]'
                }`}
              >
                {v}
              </Button>
            )
          })}
        </div>
      </div>

      {/* Quantity */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-medium text-[#232323]">
          {isJa ? '数量' : 'Quantity'}
        </span>
        <div className="inline-flex items-center border border-[#E6E8EC] rounded-md bg-white">
          <Button
            variant="text"
            size="sm"
            aria-label="Decrease quantity"
            disabled={qty <= 1}
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            style={{ minHeight: 32, minWidth: 32 }}
            className="!h-8 !w-8 !p-0 !border-0 text-[#232323]"
          >
            <MinusIcon className="w-3.5 h-3.5" />
          </Button>
          <span className="w-9 text-center text-[13px] font-medium text-[#232323] select-none">
            {qty}
          </span>
          <Button
            variant="text"
            size="sm"
            aria-label="Increase quantity"
            disabled={qty >= selectedProduct.stock}
            onClick={() => setQty((q) => Math.min(selectedProduct.stock, q + 1))}
            style={{ minHeight: 32, minWidth: 32 }}
            className="!h-8 !w-8 !p-0 !border-0 text-[#232323]"
          >
            <PlusIcon className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {addedBanner && (
        <Alert status="success" variant="soft" size="sm">
          {isJa
            ? `カートに追加しました（現在合計 ${cartCount}点）`
            : `Added to cart (${cartCount} item${cartCount > 1 ? 's' : ''} in cart)`}
        </Alert>
      )}

      {/* Single Primary CTA + Secondary Buy Now */}
      <div className="space-y-2 pt-1">
        <Button
          variant="default"
          onClick={handleAddToCart}
          leftIcon={<CartIcon className="w-4 h-4 text-white" />}
          style={{ minHeight: 42 }}
          className="w-full !h-10.5 !bg-[#36499B] hover:!bg-[#2E3E84] !text-white rounded-md text-[13px] font-medium"
        >
          {isJa
            ? `カートに入れる · ¥${(selectedProduct.memberPrice * qty).toLocaleString()}`
            : `Add to Cart · ¥${(selectedProduct.memberPrice * qty).toLocaleString()}`}
        </Button>

        <Button
          variant="outline"
          onClick={() => {
            setOrderPlaced(false)
            setBuyModalOpen(true)
          }}
          style={{ minHeight: 38 }}
          className="w-full !h-9.5 rounded-md border-[#E6E8EC] text-[#232323] text-[13px] font-medium"
        >
          {isJa ? '今すぐ購入手続き' : 'Buy Now'}
        </Button>
      </div>

      {/* Trust Notes */}
      <div className="pt-2 space-y-1.5 text-[11px] text-[#777E90]">
        <div className="flex items-center gap-1.5">
          <DeliveryIcon className="w-3.5 h-3.5 text-[#36499B] shrink-0" />
          <span>
            {isJa
              ? '会員様 ¥5,000以上で日本国内送料無料'
              : 'Complimentary Japan domestic shipping over ¥5,000'}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <ShieldIcon className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
          <span>
            {isJa
              ? 'Scalably 正規品保証・オンチェーン購入証明対応'
              : 'Authentic studio craftsmanship · 14-day easy returns'}
          </span>
        </div>
      </div>
    </div>
  )

  const detailSpecsTabs = (
    <Tabs
      value={specTab}
      onValueChange={(v) =>
        setSpecTab(
          v === 'specs' || v === 'shipping' ? v : 'overview'
        )
      }
      variant="line"
    >
      <TabsList className="w-full flex-wrap justify-start border-b border-[#E6E8EC]">
        <TabsTrigger value="overview" className="text-[12px] font-medium">
          {isJa ? '商品説明' : 'Overview'}
        </TabsTrigger>
        <TabsTrigger value="specs" className="text-[12px] font-medium">
          {isJa ? '仕様・サイズ' : 'Specifications'}
        </TabsTrigger>
        <TabsTrigger value="shipping" className="text-[12px] font-medium">
          {isJa ? '配送について' : 'Shipping'}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="pt-3 text-[13px] text-[#4A4A4A] leading-relaxed">
        {isJa ? selectedProduct.descriptionJa : selectedProduct.descriptionEn}
      </TabsContent>

      <TabsContent value="specs" className="pt-2">
        <div className="divide-y divide-[#E6E8EC] text-[12px]">
          {(isJa ? selectedProduct.specsJa : selectedProduct.specsEn).map((row) => (
            <div key={row.label} className="py-2 flex items-center justify-between gap-2 min-w-0">
              <span className="text-[#777E90] shrink-0">{row.label}</span>
              <span className="font-medium text-[#232323] text-right break-words">
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </TabsContent>

      <TabsContent value="shipping" className="pt-3 text-[12px] text-[#4A4A4A] space-y-1.5">
        <p>
          {isJa
            ? '通常 2〜3 営業日以内に東京倉庫よりヤマト運輸にて発送いたします。'
            : 'Ships from Tokyo fulfillment center within 2–3 business days via Yamato Transport.'}
        </p>
        <p className="text-[#777E90]">
          {isJa
            ? '未開封・未使用に限り、到着後14日以内の返品が可能です。'
            : 'Eligible for 14-day returns in original unopened packaging.'}
        </p>
      </TabsContent>
    </Tabs>
  )

  const otherProducts = STORE_PRODUCTS.filter((p) => p.id !== selectedProduct.id).slice(0, 3)

  return (
    <div ref={containerRef} className="w-full max-w-full min-w-0">
      <StoreJourneyShell
        activeFrame="flow-store-detail"
        isMobile={isMobile}
        isTablet={isTablet}
      >
        <div className={isMobile ? 'space-y-3 min-w-0' : 'space-y-4 min-w-0'}>
          {/* Strict Top-Left Ghost Black Back Control */}
          <div>
            <Button
              variant="text"
              onClick={() => navigateLabFlow('flow-store-catalog')}
              leftIcon={<ArrowLeftIcon className="w-4 h-4 text-[#232323]" />}
              style={{ minHeight: 34 }}
              className="!border-0 !bg-transparent !text-[#232323] hover:!bg-[#F2F6FC] !px-0 text-[13px] font-medium"
            >
              {isJa ? 'ストア一覧へ戻る' : 'Back to Store'}
            </Button>
          </div>

          {/* Main Product Detail Area */}
          {isMobile ? (
            <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
              <div className="px-2.5 py-2.5 min-w-0">{galleryBlock}</div>
              <div className="px-2.5 py-2.5 min-w-0">{purchaseInfoBlock}</div>
              <div className="px-2.5 py-2.5 min-w-0">{detailSpecsTabs}</div>
            </div>
          ) : (
            <div className="space-y-4 min-w-0">
              <Card className="!bg-white !border !border-[#E6E8EC] !rounded-lg !p-5 shadow-xs">
                <div className={`grid gap-6 ${isTablet ? 'grid-cols-1' : 'grid-cols-12'}`}>
                  <div className={isTablet ? '' : 'col-span-6 min-w-0'}>
                    {galleryBlock}
                  </div>
                  <div className={isTablet ? '' : 'col-span-6 min-w-0'}>
                    {purchaseInfoBlock}
                  </div>
                </div>
              </Card>

              <Card className="!bg-white !border !border-[#E6E8EC] !rounded-lg !p-5 shadow-xs">
                {detailSpecsTabs}
              </Card>
            </div>
          )}

          {/* Related Products Switcher */}
          <div className="bg-white border border-[#E6E8EC] rounded-lg min-w-0">
            <div className="px-3 py-2.5 border-b border-[#E6E8EC] flex items-center justify-between">
              <span className="text-[13px] font-medium text-[#232323]">
                {isJa ? '他のストア商品を見る' : 'More from Lumaris Store'}
              </span>
              <Button
                variant="text"
                size="sm"
                onClick={() => navigateLabFlow('flow-store-catalog')}
                className="!h-auto !p-0 !border-0 text-[12px] text-[#2772F0]"
              >
                {isJa ? 'すべて見る' : 'View All'}
              </Button>
            </div>
            <div
              className={
                isMobile
                  ? 'divide-y divide-[#E6E8EC]'
                  : 'grid grid-cols-3 divide-x divide-[#E6E8EC]'
              }
            >
              {otherProducts.map((item) => (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    update((prev) => ({ ...prev, selectedProductId: item.id }))
                  }
                  onKeyDown={(e) =>
                    e.key === 'Enter' &&
                    update((prev) => ({ ...prev, selectedProductId: item.id }))
                  }
                  className="px-3 py-2.5 flex items-center gap-2.5 cursor-pointer hover:bg-[#F8FAFF] transition-colors min-w-0"
                >
                  <img
                    src={item.imageUrl}
                    alt={isJa ? item.nameJa : item.nameEn}
                    className="w-11 h-11 rounded-md object-cover border border-[#E6E8EC] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-medium text-[#232323] truncate">
                      {isJa ? item.nameJa : item.nameEn}
                    </p>
                    <p className="text-[11px] text-[#36499B] font-medium">
                      ¥{item.memberPrice.toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Express Buy Now Confirmation LabModal */}
        <LabModal
          isOpen={buyModalOpen}
          onClose={() => setBuyModalOpen(false)}
          title={isJa ? '注文内容の確認' : 'Express Order Summary'}
        >
          <div className="p-4 space-y-3 font-['Poppins','Noto_Sans_JP',sans-serif]">
            {orderPlaced ? (
              <div className="py-4 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-[#ECFDF5] text-[#22BC4D] flex items-center justify-center mx-auto">
                  <CheckIcon className="w-5 h-5" />
                </div>
                <p className="text-[14px] font-medium text-[#232323]">
                  {isJa ? 'ご注文が確定しました！' : 'Order confirmed!'}
                </p>
                <p className="text-[12px] text-[#777E90]">
                  {isJa
                    ? `${state.userEmail} 宛てに注文控えを送信しました。`
                    : `Confirmation sent to ${state.userEmail}.`}
                </p>
              </div>
            ) : (
              <>
                <div className="divide-y divide-[#E6E8EC] border-t border-b border-[#E6E8EC] text-[12px]">
                  <div className="py-2 flex justify-between gap-2">
                    <span className="text-[#777E90]">{isJa ? '商品' : 'Product'}</span>
                    <span className="font-medium text-[#232323] text-right">
                      {isJa ? selectedProduct.nameJa : selectedProduct.nameEn}
                    </span>
                  </div>
                  <div className="py-2 flex justify-between gap-2">
                    <span className="text-[#777E90]">{isJa ? '仕様 / 数量' : 'Variant / Qty'}</span>
                    <span className="text-[#232323]">
                      {selectedVariant} × {qty}
                    </span>
                  </div>
                  <div className="py-2 flex justify-between gap-2">
                    <span className="text-[#777E90]">{isJa ? 'お支払い合計' : 'Member Total'}</span>
                    <span className="text-[14px] font-medium text-[#36499B]">
                      ¥{(selectedProduct.memberPrice * qty).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <Button
                    variant="outline"
                    onClick={() => setBuyModalOpen(false)}
                    className="rounded-md border-[#E6E8EC] text-[#232323]"
                  >
                    {isJa ? 'キャンセル' : 'Cancel'}
                  </Button>
                  <Button
                    variant="default"
                    onClick={() => setOrderPlaced(true)}
                    className="!bg-[#36499B] hover:!bg-[#2E3E84] !text-white rounded-md"
                  >
                    {isJa ? '注文を確定する' : 'Confirm Purchase'}
                  </Button>
                </div>
              </>
            )}
          </div>
        </LabModal>
      </StoreJourneyShell>
    </div>
  )
}
