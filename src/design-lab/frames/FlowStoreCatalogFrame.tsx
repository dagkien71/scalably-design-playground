import React, { useMemo } from 'react'
import {
  ArrowRightIcon,
  Button,
  Card,
  CartIcon,
  LikeIcon,
  SearchInput,
  Select,
  StarIcon,
  StatusBadge
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { StoreJourneyShell } from '../storeJourneyShell'
import {
  STORE_PRODUCTS,
  useStoreJourneyState,
  type StoreCategory
} from '../storeJourneyState'

export default function FlowStoreCatalogFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, update } = useStoreJourneyState()

  const sortOptions = useMemo(
    () => [
      { value: 'popular', label: isJa ? '人気順' : 'Most Popular' },
      { value: 'price-asc', label: isJa ? '価格の安い順' : 'Price: Low to High' },
      { value: 'price-desc', label: isJa ? '価格の高い順' : 'Price: High to Low' }
    ],
    [isJa]
  )

  const categories: Array<{ id: StoreCategory; en: string; ja: string }> = [
    { id: 'all', en: 'All', ja: 'すべて' },
    { id: 'apparel', en: 'Apparel', ja: 'アパレル' },
    { id: 'coffee', en: 'Coffee', ja: 'コーヒー' },
    { id: 'accessories', en: 'Desk & Gear', ja: 'ギア・雑貨' }
  ]

  const filteredProducts = useMemo(() => {
    const q = state.searchQuery.trim().toLowerCase()
    const list = STORE_PRODUCTS.filter((p) => {
      if (state.category !== 'all' && p.category !== state.category) return false
      if (!q) return true
      return (
        p.nameEn.toLowerCase().includes(q) ||
        p.nameJa.toLowerCase().includes(q) ||
        p.summaryEn.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
      )
    })

    if (state.sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.memberPrice - b.memberPrice)
    }
    if (state.sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.memberPrice - a.memberPrice)
    }
    return list
  }, [state.category, state.searchQuery, state.sortBy])

  const openProductDetail = (productId: string) => {
    update((prev) => ({ ...prev, selectedProductId: productId }))
    navigateLabFlow('flow-store-detail')
  }

  const toggleLike = (productId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    update((prev) => {
      const exists = prev.likedIds.includes(productId)
      return {
        ...prev,
        likedIds: exists
          ? prev.likedIds.filter((id) => id !== productId)
          : [...prev.likedIds, productId]
      }
    })
  }

  const quickAddToCart = (
    productId: string,
    defaultVariant: string,
    e: React.MouseEvent
  ) => {
    e.stopPropagation()
    update((prev) => {
      const existing = prev.cart.find(
        (c) => c.productId === productId && c.variant === defaultVariant
      )
      if (existing) {
        return {
          ...prev,
          cart: prev.cart.map((c) =>
            c.productId === productId && c.variant === defaultVariant
              ? { ...c, qty: c.qty + 1 }
              : c
          )
        }
      }
      return {
        ...prev,
        cart: [...prev.cart, { productId, variant: defaultVariant, qty: 1 }]
      }
    })
  }

  return (
    <div ref={containerRef} className="w-full max-w-full min-w-0">
      <StoreJourneyShell
        activeFrame="flow-store-catalog"
        isMobile={isMobile}
        isTablet={isTablet}
      >
        <div className={isMobile ? 'space-y-2.5 min-w-0' : 'space-y-4 min-w-0'}>
          {/* Page Header Block inside Content */}
          <div
            className={`flex gap-2 min-w-0 ${
              isMobile ? 'flex-col' : 'items-end justify-between'
            }`}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[11px] font-medium text-[#36499B] bg-[#E1EAF8] px-1.5 py-0.5 rounded">
                  {isJa ? '会員ログイン済み' : 'Member Verified'}
                </span>
                <span className="text-[11px] text-[#777E90] truncate">
                  {state.userName}
                </span>
              </div>
              <h1
                className={`font-medium tracking-tight text-[#232323] ${
                  isMobile ? 'text-[18px]' : 'text-[20px]'
                }`}
              >
                {isJa ? 'ストア商品一覧' : 'Store Catalog'}
              </h1>
              <p className="text-[12px] text-[#777E90] mt-0.5">
                {isJa
                  ? '商品をクリックして詳細・カラー/サイズ選択ページへ進めます。'
                  : 'Select any item below to inspect full specs, choose variants, and order.'}
              </p>
            </div>

            {!isMobile && (
              <div className="w-44 shrink-0">
                <Select
                  size="sm"
                  value={state.sortBy}
                  onChange={(v) =>
                    update((prev) => ({
                      ...prev,
                      sortBy:
                        v === 'price-asc' || v === 'price-desc' ? v : 'popular'
                    }))
                  }
                  options={sortOptions}
                />
              </div>
            )}
          </div>

          {/* Search & Category Filter Toolbar */}
          <div className="bg-white border border-[#E6E8EC] rounded-lg">
            <div
              className={`flex gap-2 min-w-0 ${
                isMobile
                  ? 'flex-col px-2.5 py-2.5'
                  : 'flex-row items-center justify-between px-4 py-3'
              }`}
            >
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                {categories.map((cat) => {
                  const isAct = state.category === cat.id
                  return (
                    <Button
                      key={cat.id}
                      variant="text"
                      size="sm"
                      onClick={() =>
                        update((prev) => ({ ...prev, category: cat.id }))
                      }
                      style={{ minHeight: 30 }}
                      className={`!h-7.5 !px-2.5 !text-[12px] rounded-md !border shrink-0 ${
                        isAct
                          ? '!bg-[#36499B] !text-white !border-[#36499B] !font-medium'
                          : '!bg-[#F8FAFF] !text-[#4A4A4A] !border-[#E6E8EC] hover:!text-[#232323]'
                      }`}
                    >
                      {isJa ? cat.ja : cat.en}
                    </Button>
                  )
                })}
              </div>

              <div className={`flex gap-2 min-w-0 ${isMobile ? 'w-full flex-col' : 'items-center shrink-0'}`}>
                <div className={isMobile ? 'w-full min-w-0' : 'w-64 shrink-0'}>
                  <SearchInput
                    value={state.searchQuery}
                    onChange={(e) =>
                      update((prev) => ({ ...prev, searchQuery: e.target.value }))
                    }
                    onSearch={(val) =>
                      update((prev) => ({ ...prev, searchQuery: val }))
                    }
                    placeholder={isJa ? '商品名・SKUを検索...' : 'Search products or SKU...'}
                    containerClassName="w-full min-w-0"
                    clearable
                  />
                </div>
                {isMobile && (
                  <div className="w-full min-w-0">
                    <Select
                      size="sm"
                      value={state.sortBy}
                      onChange={(v) =>
                        update((prev) => ({
                          ...prev,
                          sortBy:
                            v === 'price-asc' || v === 'price-desc' ? v : 'popular'
                        }))
                      }
                      options={sortOptions}
                      className="w-full"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Product List Rendering: Single Unified Sheet on Mobile vs Grid Cards on Tablet/Desktop */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-[#E6E8EC] rounded-lg p-6 text-center text-[13px] text-[#777E90]">
              {isJa
                ? '条件に一致する商品は見つかりませんでした。'
                : 'No products matched your search or category filter.'}
            </div>
          ) : isMobile ? (
            /* Mobile: Single Unified Sheet — compact horizontal media rows */
            <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
              {filteredProducts.map((product) => {
                const isLiked = state.likedIds.includes(product.id)
                return (
                  <div
                    key={product.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => openProductDetail(product.id)}
                    onKeyDown={(e) =>
                      e.key === 'Enter' && openProductDetail(product.id)
                    }
                    className="px-2.5 py-2.5 flex items-start gap-2.5 cursor-pointer hover:bg-[#F8FAFF] transition-colors min-w-0"
                  >
                    {/* Thumbnail */}
                    <div className="w-20 h-20 rounded-md bg-[#F2F6FC] border border-[#E6E8EC] shrink-0 overflow-hidden">
                      <img
                        src={product.imageUrl}
                        alt={isJa ? product.nameJa : product.nameEn}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Text & Price & Action */}
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-1.5 min-w-0">
                        <span className="text-[10px] font-medium text-[#36499B] bg-[#E1EAF8] px-1.5 py-0.5 rounded truncate">
                          {isJa ? product.categoryJa : product.categoryEn}
                        </span>
                        <span className="flex items-center gap-0.5 text-[11px] text-[#232323] shrink-0">
                          <StarIcon className="w-3 h-3 text-[#F59E0B]" />
                          {product.rating.toFixed(1)}
                        </span>
                      </div>

                      <h2 className="text-[13px] font-medium text-[#232323] line-clamp-1">
                        {isJa ? product.nameJa : product.nameEn}
                      </h2>

                      <div className="flex items-center justify-between gap-2 pt-0.5 min-w-0">
                        <div className="flex items-baseline gap-1.5 min-w-0">
                          <span className="text-[14px] font-medium text-[#232323]">
                            ¥{product.memberPrice.toLocaleString()}
                          </span>
                          <span className="text-[11px] text-[#777E90] line-through">
                            ¥{product.price.toLocaleString()}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            variant="text"
                            size="sm"
                            aria-label="Wishlist"
                            onClick={(e) => toggleLike(product.id, e)}
                            style={{ minHeight: 28, minWidth: 28 }}
                            className="!h-7 !w-7 !p-0 !border-0"
                          >
                            <LikeIcon
                              className={`w-3.5 h-3.5 ${
                                isLiked ? 'text-[#EA3540]' : 'text-[#777E90]'
                              }`}
                            />
                          </Button>
                          <Button
                            variant="default"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              openProductDetail(product.id)
                            }}
                            style={{ minHeight: 28 }}
                            className="!h-7 !px-2.5 !text-[11px] !bg-[#36499B] !text-white rounded-md font-medium"
                          >
                            {isJa ? '詳細' : 'View'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            /* Tablet (2-col) & Desktop (3-col) Product Card Grid */
            <div className={`grid gap-4 ${isTablet ? 'grid-cols-2' : 'grid-cols-3'}`}>
              {filteredProducts.map((product) => {
                const isLiked = state.likedIds.includes(product.id)
                return (
                  <Card
                    key={product.id}
                    className="!bg-white !border !border-[#E6E8EC] hover:!border-[#36499B]/45 !rounded-lg !p-0 shadow-xs overflow-hidden flex flex-col justify-between transition-all cursor-pointer min-w-0"
                    onClick={() => openProductDetail(product.id)}
                  >
                    <div className="min-w-0">
                      <div className="relative h-44 bg-[#F2F6FC] border-b border-[#E6E8EC] overflow-hidden">
                        <img
                          src={product.imageUrl}
                          alt={isJa ? product.nameJa : product.nameEn}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2.5 left-2.5">
                          <StatusBadge
                            status={product.stock <= 15 ? 'warning' : 'info'}
                            variant="soft"
                            size="sm"
                            className="!bg-white/95 !border !border-[#E6E8EC] shadow-2xs"
                          >
                            {isJa ? product.badgeJa : product.badgeEn}
                          </StatusBadge>
                        </div>
                        <div className="absolute top-2.5 right-2.5">
                          <Button
                            variant="text"
                            size="icon"
                            aria-label="Toggle wishlist"
                            onClick={(e) => toggleLike(product.id, e)}
                            className="!h-7 !w-7 !p-0 !bg-white/90 !border !border-[#E6E8EC] rounded-md"
                          >
                            <LikeIcon
                              className={`w-3.5 h-3.5 ${
                                isLiked ? 'text-[#EA3540]' : 'text-[#777E90]'
                              }`}
                            />
                          </Button>
                        </div>
                      </div>

                      <div className="p-3.5 space-y-1.5 min-w-0">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-medium text-[#36499B]">
                            {isJa ? product.categoryJa : product.categoryEn}
                          </span>
                          <span className="flex items-center gap-1 text-[#232323]">
                            <StarIcon className="w-3.5 h-3.5 text-[#F59E0B]" />
                            {product.rating.toFixed(1)} ({product.reviews})
                          </span>
                        </div>

                        <h2 className="text-[14px] font-medium text-[#232323] line-clamp-1">
                          {isJa ? product.nameJa : product.nameEn}
                        </h2>

                        <p className="text-[12px] text-[#777E90] line-clamp-2 leading-relaxed">
                          {isJa ? product.summaryJa : product.summaryEn}
                        </p>
                      </div>
                    </div>

                    <div className="px-3.5 py-3 border-t border-[#E6E8EC] flex items-center justify-between gap-2 bg-[#F8FAFF]/60">
                      <div className="min-w-0">
                        <span className="text-[15px] font-medium text-[#232323]">
                          ¥{product.memberPrice.toLocaleString()}
                        </span>
                        <span className="ml-1.5 text-[11px] text-[#777E90] line-through">
                          ¥{product.price.toLocaleString()}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <Button
                          variant="outline"
                          size="sm"
                          aria-label="Quick add to cart"
                          onClick={(e) =>
                            quickAddToCart(product.id, product.variants[0], e)
                          }
                          className="!h-8 !w-8 !p-0 rounded-md border-[#E6E8EC] text-[#36499B]"
                        >
                          <CartIcon className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="default"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            openProductDetail(product.id)
                          }}
                          rightIcon={<ArrowRightIcon className="w-3.5 h-3.5 text-white" />}
                          className="!h-8 !px-3 !text-[12px] !bg-[#36499B] hover:!bg-[#2E3E84] !text-white rounded-md font-medium"
                        >
                          {isJa ? '詳細' : 'Details'}
                        </Button>
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </StoreJourneyShell>
    </div>
  )
}
