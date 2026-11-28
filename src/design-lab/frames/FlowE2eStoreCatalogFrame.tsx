import React, { useState } from 'react'
import {
  Alert,
  ArrowRightIcon,
  Button,
  Card,
  CartIcon,
  LoadingSpinner,
  Pagination,
  SearchInput,
  StarIcon
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { useE2eFlowState } from '../e2eFlowState'
import { useCommunityOffersData } from '../data/useCommunityExplorerData'
import { E2eFlowShell, FigmaSlot } from '../e2eFlowShell'

const FRAME_ID = 'flow-e2e-store-catalog'

export default function FlowE2eStoreCatalogFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, update, cartCount } = useE2eFlowState()

  const [search, setSearch] = useState('')
  const [offerType, setOfferType] = useState<'All' | 'public' | 'membersOnly' | 'memberCardHolder'>('All')
  const [page, setPage] = useState(1)

  const { offers, totalItems, loading, apiError } = useCommunityOffersData({
    frameId: FRAME_ID,
    communityId: state.communityId,
    search,
    offerType,
    page
  })

  const openDetail = (o: (typeof offers)[number]) => {
    update((p) => ({
      ...p,
      offerId: o.id,
      offerCode: o.code,
      offerTitle: o.name,
      offerPrice: o.price,
      offerImage: o.imageUrl,
      offerType: o.type,
      offerShopName: o.shopName
    }))
    navigateLabFlow('flow-e2e-product-detail')
  }

  const addToCart = (o: (typeof offers)[number], e: React.MouseEvent) => {
    e.stopPropagation()
    update((p) => {
      const existing = p.cart.find((c) => c.offerId === o.id)
      const nextCart = existing
        ? p.cart.map((c) => (c.offerId === o.id ? { ...c, qty: c.qty + 1 } : c))
        : [
            ...p.cart,
            {
              offerId: o.id,
              code: o.code,
              name: o.name,
              price: o.price,
              qty: 1,
              imageUrl: o.imageUrl,
              type: o.type
            }
          ]
      return { ...p, cart: nextCart }
    })
  }

  return (
    <div ref={containerRef} className="w-full max-w-none min-w-0">
      <E2eFlowShell
        frameId={FRAME_ID}
        layout="sidebar"
        title={`${state.communityName} · ${isJa ? 'ストア商品' : 'Store Catalog'} (${totalItems})`}
        subtitle={
          isJa
            ? '公開・メンバー限定商品およびデジタルカード特典一覧。'
            : 'Filter live offers by eligibility tier, inspect details, or add directly to cart.'
        }
        backTarget="flow-e2e-community-home"
        backLabel={isJa ? 'ハブへ戻る' : 'Hub Overview'}
        endpointLabel="GET /product-offers/on-sale"
        isMobile={isMobile}
        isTablet={isTablet}
        rightAction={
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigateLabFlow('flow-e2e-cart-preview')}
            leftIcon={<CartIcon size={13} />}
          >
            {isJa ? `カート (${cartCount})` : `Cart (${cartCount})`}
          </Button>
        }
      >
        <div
          className={`bg-white border border-[#E6E8EC] rounded-lg p-3 flex gap-2 min-w-0 ${
            isMobile ? 'flex-col' : 'items-center justify-between'
          }`}
        >
          <div className="flex-1 min-w-0">
            <FigmaSlot name="Scalably / Search / Field" label={isJa ? '商品名・コードで検索...' : 'Search offers or SKU...'}>
              <SearchInput
                placeholder={isJa ? '商品名・コードで検索...' : 'Search offers or SKU...'}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
              />
            </FigmaSlot>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'All', en: 'All', ja: 'すべて' },
                { id: 'public', en: 'Public', ja: '公開' },
                { id: 'membersOnly', en: 'Members', ja: 'メンバー限定' },
                { id: 'memberCardHolder', en: 'Pass Holders', ja: 'カード保有者' }
              ] as const
            ).map((t) => (
              <Button
                key={t.id}
                variant={offerType === t.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => {
                  setOfferType(t.id)
                  setPage(1)
                }}
              >
                {isJa ? t.ja : t.en}
              </Button>
            ))}
          </div>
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
        ) : (
          <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : isTablet ? 'grid-cols-2' : 'grid-cols-3'}`}>
            {offers.map((o) => (
              <FigmaSlot key={o.id} name="Scalably / Card / Item" label={o.name}>
              <Card
                variant="interactive"
                padding="none"
                onClick={() => openDetail(o)}
                className="bg-white border border-[#E6E8EC] rounded-lg overflow-hidden flex flex-col cursor-pointer"
              >
                <div className="h-40 bg-[#F8FAFF] border-b border-[#E6E8EC] overflow-hidden">
                  <img src={o.imageUrl} alt={o.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5 min-w-0">
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-1 text-[11px] text-[#777E90]">
                      <span className="truncate">{o.type}</span>
                      <span className="inline-flex items-center gap-0.5 text-[#232323]">
                        <StarIcon size={11} />
                        {o.rating || '4.8'}
                      </span>
                    </div>
                    <h2 className="text-[14px] font-medium text-[#232323] truncate mt-0.5">{o.name}</h2>
                    <div className="text-[14px] font-medium text-[#36499B] mt-1 tabular-nums">
                      ¥{o.price.toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 pt-2 border-t border-[#E6E8EC]">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => addToCart(o, e)}
                      leftIcon={<CartIcon size={12} />}
                      className="flex-1 rounded-md"
                    >
                      {isJa ? '追加' : 'Add'}
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        openDetail(o)
                      }}
                      rightIcon={<ArrowRightIcon size={12} />}
                      className="rounded-md"
                    >
                      {isJa ? '詳細' : 'Detail'}
                    </Button>
                  </div>
                </div>
              </Card>
              </FigmaSlot>
            ))}
          </div>
        )}

        {totalItems > 6 && (
          <div className="flex justify-center pt-1">
            <Pagination
              total={totalItems}
              pageSize={6}
              page={page}
              onPageChange={setPage}
            />
          </div>
        )}
      </E2eFlowShell>
    </div>
  )
}
