import React, { useMemo } from 'react'
import {
  Button,
  Card,
  CartIcon,
  LikeIcon,
  SearchInput,
  Select,
  StarIcon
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
      {
        value: 'popular',
        label: isJa ? '人気順' : isMobile ? 'Popular' : 'Most Popular'
      },
      {
        value: 'price-asc',
        label: isJa ? (isMobile ? '安い順' : '価格の安い順') : isMobile ? 'Price: Low' : 'Price: Low to High'
      },
      {
        value: 'price-desc',
        label: isJa ? (isMobile ? '高い順' : '価格の高い順') : isMobile ? 'Price: High' : 'Price: High to Low'
      }
    ],
    [isJa, isMobile]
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

          {/* Clean Scalably Underline Category Tabs & Slim Search/Sort Strip */}
          <div className={isMobile ? 'space-y-2.5 min-w-0' : 'min-w-0'}>
            <div
              className={`border-b border-[#E6E8EC] min-w-0 ${
                isMobile
                  ? 'flex flex-wrap items-center gap-x-4 gap-y-1'
                  : 'flex items-end justify-between gap-4'
              }`}
            >
              <div
                className={`flex flex-wrap items-center min-w-0 ${
                  isMobile ? 'gap-x-4 gap-y-1 w-full' : 'gap-x-6'
                }`}
              >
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
                      style={{ minHeight: isMobile ? 34 : 38 }}
                      className={`!px-0.5 !py-1 !rounded-none !bg-transparent !border-0 !border-b-2 -mb-px transition-colors shrink-0 ${
                        isMobile ? '!h-[34px] !text-[12.5px]' : '!h-[38px] !text-[13px]'
                      } ${
                        isAct
                          ? '!border-b-[#36499B] !text-[#36499B] font-medium'
                          : '!border-b-transparent !text-[#777E90] hover:!text-[#232323]'
                      }`}
                    >
                      {isJa ? cat.ja : cat.en}
                    </Button>
                  )
                })}
              </div>

              {!isMobile && (
                <div className="w-60 shrink-0 pb-2">
                  <SearchInput
                    variant="full"
                    value={state.searchQuery}
                    onChange={(e) =>
                      update((prev) => ({ ...prev, searchQuery: e.target.value }))
                    }
                    onSearch={(val) =>
                      update((prev) => ({ ...prev, searchQuery: val }))
                    }
                    placeholder={isJa ? '商品名・SKUを検索...' : 'Search products or SKU...'}
                    containerClassName="w-full min-w-0"
                    className="!h-9 !px-3 !py-0 !bg-white !border-[#E6E8EC] !rounded-[6px] !text-[13px]"
                    clearable
                  />
                </div>
              )}
            </div>

            {isMobile && (
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex-1 min-w-0">
                  <SearchInput
                    variant="full"
                    value={state.searchQuery}
                    onChange={(e) =>
                      update((prev) => ({ ...prev, searchQuery: e.target.value }))
                    }
                    onSearch={(val) =>
                      update((prev) => ({ ...prev, searchQuery: val }))
                    }
                    placeholder={isJa ? '商品を検索...' : 'Search items...'}
                    containerClassName="w-full min-w-0"
                    className="!h-9 !px-3 !py-0 !bg-white !border-[#E6E8EC] !rounded-[6px] !text-[12.5px]"
                    clearable
                  />
                </div>
                <div className="w-[122px] shrink-0">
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
                    className="w-full !h-9 !bg-white !border-[#E6E8EC] !rounded-[6px] !text-[12px]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Product Grid: Authentic Scalably Item Card Format */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-[#E6E8EC] rounded-lg p-6 text-center text-[13px] text-[#777E90]">
              {isJa
                ? '条件に一致する商品は見つかりませんでした。'
                : 'No products matched your search or category filter.'}
            </div>
          ) : (
            <div
              className={`grid ${
                isMobile
                  ? 'grid-cols-2 gap-x-2.5 gap-y-4'
                  : isTablet
                    ? 'grid-cols-2 gap-x-4 gap-y-6'
                    : 'grid-cols-3 gap-x-4 gap-y-6'
              }`}
            >
              {filteredProducts.map((product) => {
                const isLiked = state.likedIds.includes(product.id)
                const titleText = isJa ? product.nameJa : product.nameEn
                return (
                  <div
                    key={product.id}
                    className={`flex flex-col justify-between h-full min-w-0 ${
                      isMobile ? 'gap-2' : 'gap-2.5'
                    }`}
                  >
                    {/* Scalably Portrait Card Shell */}
                    <Card
                      padding="none"
                      className="w-full relative !bg-white !border !border-[#E6E8EC] hover:!border-[#36499B]/45 !rounded-[6px] !p-0 shadow-xs hover:shadow-md overflow-hidden flex flex-col justify-between transition-all duration-200 cursor-pointer min-w-0 group"
                      onClick={() => openProductDetail(product.id)}
                    >
                      {/* Portrait Image Container */}
                      <div className="relative w-full aspect-[4/5] shrink-0 overflow-hidden bg-[#F2F6FC] border-b border-[#E6E8EC] flex items-center justify-center">
                        <img
                          src={product.imageUrl}
                          alt={titleText}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div
                          className={`absolute ${
                            isMobile ? 'top-1.5 right-1.5' : 'top-2.5 right-2.5'
                          }`}
                        >
                          <Button
                            variant="text"
                            size="icon"
                            aria-label="Toggle wishlist"
                            onClick={(e) => toggleLike(product.id, e)}
                            style={{ minHeight: 28, minWidth: 28 }}
                            className="!h-7 !w-7 !p-0 !bg-white/90 !border !border-[#E6E8EC] !rounded-[6px]"
                          >
                            <LikeIcon
                              className={`w-3.5 h-3.5 ${
                                isLiked ? 'text-[#EA3540]' : 'text-[#777E90]'
                              }`}
                            />
                          </Button>
                        </div>
                      </div>

                      {/* Card Body: Title + Primary Price & Tax Note */}
                      <div
                        className={`w-full flex flex-col justify-center min-w-0 bg-white ${
                          isMobile ? 'px-2.5 py-2 gap-1' : 'px-3 py-3 gap-1.5'
                        }`}
                      >
                        <h2
                          title={titleText}
                          className={`font-medium text-[#232323] group-hover:text-[#36499B] transition-colors truncate ${
                            isMobile
                              ? 'text-[13px] leading-[18px]'
                              : 'text-[15px] leading-[22px]'
                          }`}
                        >
                          {titleText}
                        </h2>

                        <div className="flex items-baseline gap-1 min-w-0">
                          <span
                            className={`whitespace-nowrap leading-none font-medium shrink-0 text-[#36499B] ${
                              isMobile ? 'text-[15px]' : 'text-[18px]'
                            }`}
                          >
                            ¥{product.memberPrice.toLocaleString()}
                          </span>
                          <span className="truncate text-[11px] leading-none font-normal text-[#777E90]">
                            {isJa ? '(税込)' : '(Tax Inc.)'}
                          </span>
                        </div>
                      </div>
                    </Card>

                    {/* Scalably Below-Card Key-Value Spec Rows */}
                    <div className="flex flex-col gap-1 px-0.5 min-w-0 flex-1 justify-start">
                      {isMobile ? (
                        <div className="flex items-center justify-between gap-1 text-[11px] text-[#777E90] min-w-0">
                          <span className="truncate">
                            {isJa ? `在庫 ${product.stock}` : `Stock ${product.stock}`}
                          </span>
                          <span className="flex items-center gap-0.5 text-[#232323] font-medium shrink-0">
                            <StarIcon className="w-3 h-3 text-[#F59E0B]" />
                            {product.rating.toFixed(1)}
                          </span>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center justify-between gap-2 text-[12px] text-[#777E90] min-w-0">
                            <span>{isJa ? '在庫' : 'Stock'}</span>
                            <span className="text-[#232323] font-medium shrink-0">
                              {product.stock}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 text-[12px] text-[#777E90] min-w-0">
                            <span>{isJa ? 'カテゴリ' : 'Category'}</span>
                            <span className="text-[#232323] font-medium truncate">
                              {isJa ? product.categoryJa : product.categoryEn}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 text-[12px] text-[#777E90] min-w-0">
                            <span>{isJa ? '評価' : 'Rating'}</span>
                            <span className="flex items-center gap-1 text-[#232323] font-medium shrink-0">
                              <StarIcon className="w-3 h-3 text-[#F59E0B]" />
                              {product.rating.toFixed(1)} ({product.reviews})
                            </span>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Scalably Full-Width Primary CTA + Quick-Add */}
                    <div className="flex items-center gap-1.5 mt-auto min-w-0">
                      <Button
                        variant="default"
                        size={isMobile ? 'sm' : 'md'}
                        onClick={() => openProductDetail(product.id)}
                        style={{ minHeight: isMobile ? 32 : 40 }}
                        className={`flex-1 min-w-0 !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !rounded-[6px] font-medium ${
                          isMobile ? '!h-8 !text-[12px]' : '!h-10 !text-[13px]'
                        }`}
                      >
                        {isJa ? '今すぐ購入' : 'Get Now'}
                      </Button>
                      {!isMobile && (
                        <Button
                          variant="outline"
                          size="md"
                          aria-label="Quick add to cart"
                          onClick={(e) =>
                            quickAddToCart(product.id, product.variants[0], e)
                          }
                          style={{ minHeight: 40, minWidth: 40 }}
                          className="!h-10 !w-10 !p-0 !bg-white !border !border-[#E6E8EC] !rounded-[6px] text-[#36499B] hover:!bg-[#F8FAFF] shrink-0"
                        >
                          <CartIcon className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </StoreJourneyShell>
    </div>
  )
}
