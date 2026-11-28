import { useEffect, useMemo, useState } from 'react'
import { useScreenDataMode } from '../ScreenDataModeContext'
import { callTypedApi } from '../api/generated'

export interface ProductItem {
  id: string
  sku: string
  name: string
  price: number
  stock: number | string
  category: string
  rating: number
  reviews: number
  imageUrl: string
  description: string
}

export interface StoreCommunity {
  id: string
  short: string
  name: string
  badge: string
  avatar?: string
}

export const MOCK_PRODUCTS: ProductItem[] = [
  {
    id: 'hoodie',
    sku: 'LUM-HD-01',
    name: 'Lumaris Heavyweight Tech Hoodie',
    price: 10800,
    stock: 28,
    category: 'Apparel',
    rating: 4.9,
    reviews: 42,
    imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=700&q=80',
    description: '480gsm Japanese loopback cotton-blend hoodie with water-repellent outer finish.'
  },
  {
    id: 'ethiopia-coffee',
    sku: 'LUM-CF-02',
    name: 'Pure Nature Ethiopia Single Origin',
    price: 2900,
    stock: 64,
    category: 'Specialty Coffee',
    rating: 4.8,
    reviews: 31,
    imageUrl: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=700&q=80',
    description: 'Washed Yirgacheffe roast with jasmine, bergamot, and white peach notes (250g).'
  },
  {
    id: 'tumbler',
    sku: 'LUM-DG-03',
    name: 'Vacuum Titanium Tumbler 480ml',
    price: 4900,
    stock: 15,
    category: 'Desk & Gear',
    rating: 4.9,
    reviews: 19,
    imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=700&q=80',
    description: 'Double-wall insulated grade-1 titanium tumbler crafted in Tsubame-Sanjo.'
  },
  {
    id: 'dripper',
    sku: 'LUM-CF-04',
    name: 'Mino Ware Ceramic Dripper V02',
    price: 5500,
    stock: 22,
    category: 'Specialty Coffee',
    rating: 4.7,
    reviews: 14,
    imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=80',
    description: 'Hand-glazed Mino porcelain pour-over dripper with precision spiral ribs.'
  },
  {
    id: 'cap',
    sku: 'LUM-AP-05',
    name: 'Lumaris 6-Panel Twill Cap',
    price: 3800,
    stock: 41,
    category: 'Apparel',
    rating: 4.8,
    reviews: 24,
    imageUrl: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=700&q=80',
    description: 'Structured organic cotton twill 6-panel cap with tonal metal clasp.'
  },
  {
    id: 'tote',
    sku: 'LUM-DG-06',
    name: 'Kurashiki Canvas Utility Tote',
    price: 7600,
    stock: 19,
    category: 'Desk & Gear',
    rating: 4.9,
    reviews: 37,
    imageUrl: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=700&q=80',
    description: 'No. 6 heavy-gauge Kurashiki sailcloth tote with padded 16" laptop sleeve.'
  }
]

export const MOCK_STORES: StoreCommunity[] = [
  { id: 'LU', short: 'LU', name: 'Lumaris Member Store', badge: 'Member Verified' },
  { id: 'PN', short: 'PN', name: 'Pure Nature Roastery', badge: 'Partner Store' },
  { id: 'GS', short: 'GS', name: 'General Supply Tokyo', badge: 'VIP Access' }
]

const MOCK_CATEGORIES = ['All', 'Apparel', 'Specialty Coffee', 'Desk & Gear']
const REAL_CATEGORIES = ['All', 'public', 'membersOnly', 'memberCardHolder']
export const STORE_PAGE_SIZE = 6

function toShortCode(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase() || 'CM'
}

export function useStoreCatalogData(params: {
  frameId: string
  activeStoreId: string
  onSelectStoreId: (id: string) => void
  category: string
  onResetCategory: () => void
  page: number
  onResetPage: () => void
  search: string
}) {
  const {
    frameId,
    activeStoreId,
    onSelectStoreId,
    category,
    onResetCategory,
    page,
    onResetPage,
    search
  } = params

  const { isRealData } = useScreenDataMode(frameId)
  const [liveStores, setLiveStores] = useState<StoreCommunity[] | null>(null)
  const [loadingStores, setLoadingStores] = useState(false)
  const [liveProducts, setLiveProducts] = useState<ProductItem[]>([])
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(MOCK_PRODUCTS.length)
  const [debouncedSearch, setDebouncedSearch] = useState('')

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedSearch(search.trim())
      onResetPage()
    }, 320)
    return () => window.clearTimeout(t)
  }, [search, onResetPage])

  useEffect(() => {
    onResetCategory()
    onResetPage()
    setApiError(null)
  }, [isRealData, onResetCategory, onResetPage])

  // 1. Load communities (my-communities -> fallback beta) when Real Data is active
  useEffect(() => {
    if (!isRealData) {
      setLiveStores(null)
      onSelectStoreId('LU')
      return
    }
    let cancelled = false
    setLoadingStores(true)
    ;(async () => {
      try {
        let res = await callTypedApi('GET /communities/my-communities', {
          query: { page: 1, perPage: 12 }
        })
        if (!res.ok) {
          res = await callTypedApi('GET /communities/beta')
        }
        if (cancelled || !res.ok || !res.data) return
        const rawList = Array.isArray(res.data)
          ? res.data
          : Array.isArray((res.data as { items?: unknown[] }).items)
            ? (res.data as { items: unknown[] }).items
            : Array.isArray((res.data as { data?: unknown[] }).data)
              ? (res.data as { data: unknown[] }).data
              : []
        const mapped: StoreCommunity[] = rawList.slice(0, 12).map((item) => {
          const raw = item as Record<string, unknown>
          const nested = (raw.community || raw) as {
            id?: number | string
            communityId?: number | string
            name?: string
            type?: string
            avatar?: string
          }
          const cid = nested.id ?? raw.communityId ?? raw.id
          const name = String(nested.name ?? raw.name ?? 'Community')
          return {
            id: String(cid ?? name),
            short: toShortCode(name),
            name,
            badge: nested.type ? `${nested.type} · Live API` : 'Live API',
            avatar: typeof nested.avatar === 'string' && nested.avatar ? nested.avatar : undefined
          }
        })
        if (!cancelled && mapped.length > 0) {
          setLiveStores(mapped)
          onSelectStoreId(mapped[0].id)
        }
      } finally {
        if (!cancelled) setLoadingStores(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [isRealData, onSelectStoreId])

  // 2. Load product offers for active communityId
  useEffect(() => {
    if (!isRealData) {
      setLiveProducts([])
      setApiError(null)
      setTotalPages(1)
      setTotalItems(MOCK_PRODUCTS.length)
      return
    }
    const numericCommunityId = Number(activeStoreId)
    if (!Number.isFinite(numericCommunityId) || numericCommunityId <= 0) return
    let cancelled = false
    setLoadingProducts(true)
    setApiError(null)
    ;(async () => {
      try {
        const res = await callTypedApi<{
          data?: unknown[]
          meta?: { total?: number; lastPage?: number; totalPages?: number }
          total?: number
          message?: string | string[]
        }>('GET /product-offers/on-sale', {
          query: {
            page,
            perPage: STORE_PAGE_SIZE,
            communityId: numericCommunityId,
            ...(debouncedSearch ? { name: debouncedSearch } : {}),
            ...(category !== 'All' && REAL_CATEGORIES.includes(category) ? { types: category } : {})
          }
        })
        if (cancelled) return
        if (!res.ok || !res.data) {
          const msg = Array.isArray(res.data?.message)
            ? res.data.message.join(', ')
            : res.data?.message || res.error || `HTTP ${res.status}`
          setApiError(`API Error (${res.status}): ${msg}`)
          setLiveProducts([])
          setTotalPages(1)
          setTotalItems(0)
          return
        }
        const rawArr = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data.data)
            ? res.data.data
            : []
        const mapped: ProductItem[] = rawArr.map((row) => {
          const r = row as Record<string, unknown>
          const prod = (r.product || {}) as Record<string, unknown>
          const firstItem = Array.isArray(r.productItems)
            ? (r.productItems[0] as Record<string, unknown>)
            : undefined
          const taxInc =
            prod.taxFeeType === 'include' && (prod.priceIncludesTax ?? r.priceIncludesTax) != null
          const priceVal =
            Number(
              (taxInc ? prod.priceIncludesTax ?? r.priceIncludesTax : undefined) ??
                r.price ??
                prod.price ??
                firstItem?.price ??
                0
            ) || 0
          const isUnlimited =
            r.listingNoLimit === true ||
            r.listingNoLimitByBrandMarketer === true ||
            Number(r.stockFromStore) === -1 ||
            Number(r.stock) === -1 ||
            Number(r.listing) === -1 ||
            Number(r.maxSupply) === 0
          const rawStock = Number(r.stockFromStore ?? r.stock ?? r.listing ?? r.supply ?? 0)
          return {
            id: String(r.id ?? prod.id ?? Math.random()),
            sku: String(r.code ?? prod.code ?? ''),
            name: String(prod.name ?? r.name ?? 'Untitled Product'),
            price: priceVal,
            stock: isUnlimited ? '∞' : Math.max(0, Number.isFinite(rawStock) ? rawStock : 0),
            category: String(prod.type ?? r.type ?? 'physical'),
            rating: Number(r.averageScore ?? 0) || 0,
            reviews: Number(r.countReview ?? 0) || 0,
            imageUrl: String(
              prod.coverImage ??
                prod.limitedAccessCoverImage ??
                'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=700&q=80'
            ),
            description: String(prod.description ?? r.memo ?? 'Live product from Scalably Membership API.')
          }
        })
        const meta = (!Array.isArray(res.data) && res.data.meta) || undefined
        const total = Number(
          meta?.total ?? (!Array.isArray(res.data) ? res.data.total : undefined) ?? mapped.length
        )
        const pages = Number(
          meta?.lastPage ?? meta?.totalPages ?? Math.max(1, Math.ceil(total / STORE_PAGE_SIZE))
        )
        if (!cancelled) {
          setLiveProducts(mapped)
          setTotalItems(total)
          setTotalPages(Math.max(1, pages))
        }
      } finally {
        if (!cancelled) setLoadingProducts(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [isRealData, activeStoreId, page, debouncedSearch, category])

  const stores = isRealData && liveStores && liveStores.length > 0 ? liveStores : MOCK_STORES
  const currentStore = stores.find((s) => s.id === activeStoreId) || stores[0]
  const categories = isRealData ? REAL_CATEGORIES : MOCK_CATEGORIES

  const displayedProducts = useMemo(() => {
    if (isRealData) return liveProducts
    const q = search.trim().toLowerCase()
    const list = MOCK_PRODUCTS.filter((p) => {
      if (category !== 'All' && p.category !== category) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      )
    })
    return list.slice((page - 1) * STORE_PAGE_SIZE, page * STORE_PAGE_SIZE)
  }, [isRealData, liveProducts, category, search, page])

  const effectiveTotalPages = isRealData
    ? totalPages
    : Math.max(1, Math.ceil(MOCK_PRODUCTS.length / STORE_PAGE_SIZE))

  return {
    isRealData,
    stores,
    currentStore,
    categories,
    displayedProducts,
    loadingStores,
    loadingProducts,
    apiError,
    totalPages: effectiveTotalPages,
    totalItems
  }
}
