import React, { useCallback, useState } from 'react'
import {
  Check,
  ChevronsLeft,
  ChevronsRight,
  Search,
  ShoppingCart,
  Star,
  Store,
  ThumbsUp
} from 'lucide-react'
import { useArtboardDevice } from '../useArtboardDevice'
import { LabModal } from '../labPortal'
import {
  STORE_PAGE_SIZE,
  useStoreCatalogData,
  type ProductItem
} from '../data/useStoreCatalogData'

export default function FigmaScreenStoreV1Frame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const [activeStoreId, setActiveStoreId] = useState<string>('LU')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activeNav, setActiveNav] = useState<'catalog' | 'detail' | 'account'>('catalog')
  const [category, setCategory] = useState<string>('All')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({})
  const [cartCounts, setCartCounts] = useState<Record<string, number>>({})
  const [orderItem, setOrderItem] = useState<ProductItem | null>(null)
  const [orderQty, setOrderQty] = useState(1)
  const [orderDone, setOrderDone] = useState(false)

  const handleResetCategory = useCallback(() => setCategory('All'), [])
  const handleResetPage = useCallback(() => setPage(1), [])
  const handleSelectStoreId = useCallback((id: string) => setActiveStoreId(id), [])

  const {
    isRealData,
    stores,
    currentStore,
    categories,
    displayedProducts,
    loadingStores,
    loadingProducts,
    apiError,
    totalPages,
    totalItems
  } = useStoreCatalogData({
    frameId: 'figma-screen-store-v1',
    activeStoreId,
    onSelectStoreId: handleSelectStoreId,
    category,
    onResetCategory: handleResetCategory,
    page,
    onResetPage: handleResetPage,
    search
  })

  const totalCart = Object.values(cartCounts).reduce((a, b) => a + b, 0)

  const toggleLike = (id: string) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const addToCart = (id: string) => {
    setCartCounts((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }))
  }

  const openOrderModal = (item: ProductItem) => {
    setOrderItem(item)
    setOrderQty(1)
    setOrderDone(false)
  }

  return (
    <div
      ref={containerRef}
      className="w-full min-h-screen bg-[#F8FAFF] text-[#232323] font-sans flex"
    >
      {/* Desktop / Tablet Left Rail + Sidebar */}
      {!isMobile && (
        <aside className="flex shrink-0 bg-white border-r border-[#E6E8EC]">
          {/* Workspace Icon Rail */}
          <div className="w-[52px] border-r border-[#E6E8EC] py-3 flex flex-col items-center gap-2.5 bg-white">
            {loadingStores && (
              <div className="w-8 h-8 rounded-md border border-[#E6E8EC] bg-[#F8FAFF] animate-pulse" />
            )}
            {stores.map((st) => {
              const active = st.id === activeStoreId
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setActiveStoreId(st.id)
                    setCategory('All')
                    setPage(1)
                  }}
                  title={st.name}
                  className={`w-8 h-8 rounded-md text-[11px] font-semibold flex items-center justify-center overflow-hidden transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EEF2FF] text-[#36499B] border border-[#36499B]'
                      : 'bg-[#F8FAFF] text-[#5B6370] border border-[#E6E8EC] hover:border-[#36499B]/40'
                  }`}
                >
                  {st.avatar ? (
                    <img src={st.avatar} alt={st.name} className="w-full h-full object-cover" />
                  ) : (
                    st.short
                  )}
                </button>
              )
            })}
          </div>

          {/* Store Navigation Sidebar */}
          {sidebarOpen ? (
            <div className={`${isTablet ? 'w-[196px]' : 'w-[224px]'} flex flex-col justify-between bg-white`}>
              <div className="p-3 space-y-4">
                <div className="flex items-center justify-between gap-1.5">
                  <div className="text-[12px] font-semibold text-[#232323] truncate">
                    {currentStore.name}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="w-6 h-6 rounded border border-[#E6E8EC] flex items-center justify-center text-[#7D848F] hover:text-[#232323] cursor-pointer shrink-0"
                    title="Collapse sidebar"
                  >
                    <ChevronsLeft className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between px-1.5 pb-1 text-[11px] font-semibold text-[#5B6370]">
                    <span>Storefront</span>
                    <Store className="w-3.5 h-3.5 text-[#7D848F]" />
                  </div>
                  {[
                    { id: 'catalog', label: 'Product Catalog' },
                    { id: 'detail', label: 'Product Detail' },
                    { id: 'account', label: 'Account / Switch User' }
                  ].map((nav) => {
                    const active = activeNav === nav.id
                    return (
                      <button
                        key={nav.id}
                        type="button"
                        onClick={() => setActiveNav(nav.id as typeof activeNav)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-md text-[12px] flex items-center gap-2 transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#EEF2FF] text-[#36499B] font-medium'
                            : 'text-[#4B5563] hover:bg-[#F8FAFF]'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-sm shrink-0 ${
                            active ? 'bg-[#36499B]' : 'bg-transparent'
                          }`}
                        />
                        <span className="truncate">{nav.label}</span>
                      </button>
                    )
                  })}
                </div>

                <div className="pt-2 border-t border-[#E6E8EC] space-y-1">
                  <div className="px-1.5 pb-1 text-[11px] font-semibold text-[#5B6370]">
                    Categories
                  </div>
                  {categories.map((cat) => {
                    const active = category === cat
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setCategory(cat)
                          setPage(1)
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-md text-[12px] flex items-center justify-between transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#F8FAFF] text-[#36499B] font-medium'
                            : 'text-[#4B5563] hover:bg-[#F8FAFF]'
                        }`}
                      >
                        <span className="truncate">{cat === 'All' ? 'All Products' : cat}</span>
                        {active && <span className="w-1.5 h-1.5 rounded-sm bg-[#36499B] shrink-0" />}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="p-3 border-t border-[#E6E8EC] space-y-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-md bg-[#EEF2FF] text-[#36499B] text-[11px] font-semibold flex items-center justify-center shrink-0">
                    KS
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold text-[#232323] truncate">Kenji Sato</div>
                    <div className="text-[10px] text-[#7D848F] truncate">kenji.sato@scalably.com</div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] pt-1">
                  <span className="font-bold text-[#36499B] tracking-tight">Scalably</span>
                  <span className="text-[#7D848F]">Store</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-2 bg-white flex flex-col items-center">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="w-7 h-7 rounded border border-[#E6E8EC] flex items-center justify-center text-[#7D848F] hover:text-[#232323] cursor-pointer"
                title="Expand sidebar"
              >
                <ChevronsRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </aside>
      )}

      {/* Main Content */}
      <main className={`flex-1 min-w-0 ${isMobile ? 'px-2 py-2.5' : isTablet ? 'px-4 py-4' : 'px-6 py-5'}`}>
        {/* Mobile Compact Header */}
        {isMobile && (
          <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#E6E8EC] min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="px-1.5 py-0.5 rounded bg-[#EEF2FF] text-[#36499B] text-[10px] font-semibold shrink-0">
                {currentStore.short}
              </span>
              <span className="text-[12px] font-semibold text-[#232323] truncate">
                {currentStore.name}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[#E6E8EC] bg-white text-[11px] font-medium text-[#232323]">
                <ShoppingCart className="w-3.5 h-3.5 text-[#36499B]" />
                {totalCart}
              </span>
            </div>
          </div>
        )}

        {/* Header Row */}
        <div className={`flex ${isMobile ? 'flex-col gap-2.5' : 'items-end justify-between gap-4'} mb-3`}>
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="px-1.5 py-0.5 rounded bg-[#EEF2FF] text-[#36499B] text-[10px] font-semibold">
                {currentStore.badge}{isRealData ? ` · #${currentStore.id}` : ''}
              </span>
              <span className="text-[11px] text-[#7D848F] truncate">Kenji Sato</span>
              {!isMobile && totalCart > 0 && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#ECFDF5] text-[#059669] text-[10px] font-semibold">
                  <ShoppingCart className="w-3 h-3" /> {totalCart} in cart
                </span>
              )}
            </div>
            <h1 className={`${isMobile ? 'text-[18px]' : 'text-[22px]'} font-semibold text-[#232323] leading-tight`}>
              Store Catalog
            </h1>
            <p className="text-[12px] text-[#7D848F] mt-0.5">
              Select any item below to inspect full specs, choose variants, and order.
            </p>
          </div>

          <div className={`flex ${isMobile ? 'w-full' : 'items-end shrink-0'}`}>
            <div className={`relative ${isMobile ? 'w-full' : 'w-[220px]'}`}>
              <Search className="w-3.5 h-3.5 text-[#7D848F] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products or SKU..."
                className="w-full h-8 pl-8 pr-2.5 rounded-md border border-[#E6E8EC] bg-white text-[12px] text-[#232323] placeholder:text-[#9CA3AF] outline-none focus:border-[#36499B]"
              />
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className={`flex items-center flex-wrap ${isMobile ? 'gap-1.5 mb-2.5' : 'gap-5 border-b border-[#E6E8EC] mb-4'}`}>
          {categories.map((cat) => {
            const active = category === cat
            if (isMobile) {
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat)
                    setPage(1)
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium border cursor-pointer ${
                    active
                      ? 'bg-[#36499B] text-white border-[#36499B]'
                      : 'bg-white text-[#5B6370] border-[#E6E8EC]'
                  }`}
                >
                  {cat}
                </button>
              )
            }
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat)
                  setPage(1)
                }}
                className={`pb-2 text-[12px] font-medium border-b-2 -mb-px transition-colors cursor-pointer ${
                  active
                    ? 'border-[#36499B] text-[#36499B]'
                    : 'border-transparent text-[#7D848F] hover:text-[#232323]'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>

        {/* Product Grid */}
        {apiError && (
          <div className="mb-3 p-2.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] text-[12px]">
            {apiError}
          </div>
        )}
        {loadingProducts ? (
          <div
            className={`grid ${
              isMobile ? 'grid-cols-1 gap-2.5' : isTablet ? 'grid-cols-2 gap-3.5' : 'grid-cols-3 gap-4'
            }`}
          >
            {Array.from({ length: STORE_PAGE_SIZE }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#E6E8EC] rounded-lg overflow-hidden animate-pulse"
              >
                <div className={`${isMobile ? 'h-[190px]' : 'h-[230px]'} bg-[#EEF2FF]`} />
                <div className="p-3.5 space-y-2">
                  <div className="h-4 bg-[#E6E8EC] rounded w-3/4" />
                  <div className="h-3 bg-[#F1F5F9] rounded w-1/3" />
                  <div className="h-8 bg-[#EEF2FF] rounded mt-3" />
                </div>
              </div>
            ))}
          </div>
        ) : displayedProducts.length === 0 ? (
          <div className="bg-white border border-[#E6E8EC] rounded-lg p-8 text-center space-y-2">
            <div className="text-[13px] font-medium text-[#232323]">
              No products found {isRealData ? `in "${currentStore.name}" (#${currentStore.id})` : ''}
            </div>
            <p className="text-[12px] text-[#7D848F]">
              Try switching community on the left rail, clearing search, or resetting category filters.
            </p>
            {(search || category !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setCategory('All')
                  setPage(1)
                }}
                className="h-8 px-3 rounded-md border border-[#E6E8EC] text-[12px] font-medium text-[#36499B] hover:bg-[#F8FAFF] cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div
            className={`grid ${
              isMobile ? 'grid-cols-1 gap-2.5' : isTablet ? 'grid-cols-2 gap-3.5' : 'grid-cols-3 gap-4'
            }`}
          >
            {displayedProducts.map((item) => {
              const liked = !!likedIds[item.id]
              const qtyInCart = cartCounts[item.id] || 0
              return (
                <article
                  key={item.id}
                  className="bg-white border border-[#E6E8EC] rounded-lg overflow-hidden flex flex-col"
                >
                  <div className={`relative bg-[#F1F5F9] ${isMobile ? 'h-[190px]' : 'h-[230px]'}`}>
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => toggleLike(item.id)}
                      aria-label={`Like ${item.name}`}
                      className={`absolute top-2.5 right-2.5 w-7 h-7 rounded-md border flex items-center justify-center cursor-pointer transition-colors ${
                        liked
                          ? 'bg-[#36499B] text-white border-[#36499B]'
                          : 'bg-white/95 text-[#5B6370] border-[#E6E8EC] hover:text-[#36499B]'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className={`${isMobile ? 'px-2.5 py-2.5' : 'p-3.5'} flex-1 flex flex-col gap-2.5 min-w-0`}>
                    <div className="min-w-0">
                      <h2 className="text-[13px] font-semibold text-[#232323] truncate">
                        {item.name}
                      </h2>
                      <div className="flex items-baseline gap-1.5 mt-0.5">
                        <span className="text-[13px] font-semibold text-[#36499B]">
                          ¥{item.price.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-[#7D848F]">(Tax Inc.)</span>
                      </div>
                    </div>

                    <div className="border-t border-[#E6E8EC] pt-2 space-y-1 text-[11px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#7D848F]">Stock</span>
                        <span className="font-medium text-[#232323] tabular-nums">{item.stock}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#7D848F]">Category</span>
                        <span className="font-medium text-[#232323] truncate">{item.category}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#7D848F]">Rating</span>
                        <span className="inline-flex items-center gap-1 font-medium text-[#232323] tabular-nums">
                          <Star className="w-3 h-3 fill-[#232323] text-[#232323]" />
                          {item.rating} ({item.reviews})
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 pt-1 mt-auto">
                      <button
                        type="button"
                        onClick={() => openOrderModal(item)}
                        className="flex-1 h-8 rounded-md bg-[#36499B] hover:bg-[#2E3E84] text-white text-[12px] font-medium cursor-pointer transition-colors"
                      >
                        Get Now
                      </button>
                      <button
                        type="button"
                        onClick={() => addToCart(item.id)}
                        title="Add to cart"
                        className="relative w-8 h-8 rounded-md border border-[#E6E8EC] bg-white hover:bg-[#F8FAFF] text-[#232323] flex items-center justify-center cursor-pointer shrink-0"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        {qtyInCart > 0 && (
                          <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded bg-[#36499B] text-white text-[9px] font-semibold flex items-center justify-center">
                            {qtyInCart}
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className={`mt-4 pt-3 border-t border-[#E6E8EC] flex items-center justify-between gap-2 ${isMobile ? 'text-[11px]' : 'text-[12px]'}`}>
            <span className="text-[#7D848F]">
              Page <strong className="text-[#232323]">{page}</strong> / {totalPages}
              {isRealData && totalItems > 0 ? ` · ${totalItems} items` : ''}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1 || loadingProducts}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-7 px-2.5 rounded-md border border-[#E6E8EC] bg-white hover:bg-[#F8FAFF] text-[#232323] font-medium disabled:opacity-45 cursor-pointer"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages || loadingProducts}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="h-7 px-2.5 rounded-md border border-[#E6E8EC] bg-white hover:bg-[#F8FAFF] text-[#232323] font-medium disabled:opacity-45 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Quick Order Modal */}
      {orderItem && (
        <LabModal onClose={() => setOrderItem(null)}>
          <div className="bg-white border border-[#E6E8EC] rounded-lg w-full max-w-[420px] p-4 space-y-3 shadow-lg">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-[#36499B]">{orderItem.sku}</div>
                <h3 className="text-[15px] font-semibold text-[#232323] truncate">
                  {orderItem.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOrderItem(null)}
                className="text-[12px] text-[#7D848F] hover:text-[#232323] cursor-pointer"
              >
                Close
              </button>
            </div>

            <p className="text-[12px] text-[#5B6370]">{orderItem.description}</p>

            {orderDone ? (
              <div className="p-3 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-[12px] flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>
                  Order placed for {orderQty} × {orderItem.name} (¥
                  {(orderItem.price * orderQty).toLocaleString()}).
                </span>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between pt-1 border-t border-[#E6E8EC] text-[12px]">
                  <span className="text-[#7D848F]">Quantity</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setOrderQty((q) => Math.max(1, q - 1))}
                      className="w-7 h-7 rounded-md border border-[#E6E8EC] flex items-center justify-center cursor-pointer"
                    >
                      -
                    </button>
                    <span className="w-6 text-center font-semibold tabular-nums">{orderQty}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setOrderQty((q) =>
                          Math.min(typeof orderItem.stock === 'number' ? orderItem.stock : 99, q + 1)
                        )
                      }
                      className="w-7 h-7 rounded-md border border-[#E6E8EC] flex items-center justify-center cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[13px] font-semibold">
                  <span>Total (Tax Inc.)</span>
                  <span className="text-[#36499B]">
                    ¥{(orderItem.price * orderQty).toLocaleString()}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCartCounts((prev) => ({
                      ...prev,
                      [orderItem.id]: (prev[orderItem.id] || 0) + orderQty
                    }))
                    setOrderDone(true)
                  }}
                  className="w-full h-9 rounded-md bg-[#36499B] hover:bg-[#2E3E84] text-white text-[12px] font-medium cursor-pointer"
                >
                  Confirm Order
                </button>
              </>
            )}
          </div>
        </LabModal>
      )}
    </div>
  )
}
