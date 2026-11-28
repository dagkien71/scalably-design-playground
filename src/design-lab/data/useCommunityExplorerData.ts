import { useEffect, useMemo, useState } from 'react'
import { useScreenDataMode } from '../ScreenDataModeContext'
import { callTypedApi } from '../api/generated'

export interface ExplorerCommunity {
  id: number
  name: string
  alias: string
  type: 'public' | 'private' | string
  membersCount: number
  avatar?: string
}

export interface ExplorerOffer {
  id: number
  code: string
  communityId: number
  name: string
  type: string
  paymentType: string
  price: number
  stock: number | '∞'
  imageUrl: string
  description: string
  shopName: string
  rating: number
  reviews: number
}

export const MOCK_COMMUNITIES: ExplorerCommunity[] = [
  {
    id: 147,
    name: 'Lumaris',
    alias: 'lumaris-hub12',
    type: 'public',
    membersCount: 412,
    avatar: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=160&q=80'
  },
  {
    id: 6,
    name: 'Ant Community',
    alias: 'ant-community-1',
    type: 'public',
    membersCount: 33,
    avatar: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=160&q=80'
  },
  {
    id: 293,
    name: 'Innovative Tech Group',
    alias: 'innovative-tech',
    type: 'private',
    membersCount: 821,
    avatar: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=160&q=80'
  }
]

export const MOCK_OFFERS: ExplorerOffer[] = [
  {
    id: 642,
    code: 'PZH9PD52708R',
    communityId: 147,
    name: 'Lumaris Heavyweight Tech Hoodie',
    type: 'public',
    paymentType: 'oneTime',
    price: 1000,
    stock: '∞',
    imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=700&q=80',
    description: '480gsm Japanese loopback cotton-blend hoodie with member-ready finish.',
    shopName: 'Lumaris Official Store',
    rating: 4.9,
    reviews: 42
  },
  {
    id: 643,
    code: 'LUM-CF-2026',
    communityId: 147,
    name: 'Pure Nature Single Origin Roast',
    type: 'membersOnly',
    paymentType: 'oneTime',
    price: 2900,
    stock: 29,
    imageUrl: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=700&q=80',
    description: 'Washed Yirgacheffe roast with jasmine and bergamot notes.',
    shopName: 'Lumaris Official Store',
    rating: 4.8,
    reviews: 31
  },
  {
    id: 644,
    code: 'ANT-PASS-01',
    communityId: 6,
    name: 'Ant Community Founder Pass',
    type: 'memberCardHolder',
    paymentType: 'oneTime',
    price: 4900,
    stock: 15,
    imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=700&q=80',
    description: 'Priority access to community drops and supporter perks.',
    shopName: 'Ant Community',
    rating: 4.9,
    reviews: 19
  }
]

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=700&q=80'

function stripHtmlTags(raw: unknown): string {
  return String(raw ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function mapOfferRow(row: Record<string, unknown>, fallbackCommunityId: number): ExplorerOffer {
  const prod = (row.product || {}) as Record<string, unknown>
  const shop = (prod.shop || {}) as Record<string, unknown>
  const taxInc =
    prod.taxFeeType === 'include' && (prod.priceIncludesTax ?? row.priceIncludesTax) != null
  const priceVal =
    Number(
      (taxInc ? prod.priceIncludesTax ?? row.priceIncludesTax : undefined) ??
        row.price ??
        prod.price ??
        0
    ) || 0
  const isUnlimited =
    row.listingNoLimit === true ||
    row.listingNoLimitByBrandMarketer === true ||
    Number(row.stockFromStore) === -1 ||
    Number(row.stock) === -1 ||
    Number(row.listing) === -1 ||
    Number(row.maxSupply) === 0
  const rawStock = Number(row.stockFromStore ?? row.stock ?? row.listing ?? row.supply ?? 0)
  const cleanDescription =
    stripHtmlTags(prod.description) ||
    stripHtmlTags(row.memo) ||
    'Live product offer from Scalably Membership API.'

  return {
    id: Number(row.id ?? prod.id ?? 0),
    code: String(row.code ?? prod.code ?? ''),
    communityId: Number(row.communityId ?? fallbackCommunityId),
    name: String(prod.name ?? row.name ?? 'Untitled Offer').trim(),
    type: String(row.type ?? prod.type ?? 'public'),
    paymentType: String(prod.paymentType ?? 'oneTime'),
    price: priceVal,
    stock: isUnlimited ? '∞' : Math.max(0, Number.isFinite(rawStock) ? rawStock : 0),
    imageUrl: String(prod.coverImage ?? prod.limitedAccessCoverImage ?? FALLBACK_IMAGE),
    description: cleanDescription,
    shopName: String(shop.shopName ?? 'Scalably Store'),
    rating: Number(row.averageScore ?? prod.averageScore ?? 0) || 0,
    reviews: Number(row.countReview ?? prod.countReview ?? 0) || 0
  }
}

/** Screen 1 hook: loads public communities via GET /communities/beta when Real Data is enabled. */
export function useCommunitiesFeedData(frameId: string, search: string, typeFilter: string) {
  const { isRealData, toggleFrameRealData } = useScreenDataMode(frameId)
  const [liveItems, setLiveItems] = useState<ExplorerCommunity[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const [elapsedMs, setElapsedMs] = useState<number | null>(null)

  useEffect(() => {
    if (!isRealData) {
      setLiveItems(null)
      setApiError(null)
      setElapsedMs(null)
      return
    }
    let cancelled = false
    setLoading(true)
    setApiError(null)
    ;(async () => {
      try {
        const res = await callTypedApi<unknown[]>('GET /communities/beta')
        if (cancelled) return
        setElapsedMs(res.elapsedMs)
        if (!res.ok || !res.data) {
          setApiError(res.error || `API Error (HTTP ${res.status})`)
          setLiveItems([])
          return
        }
        const rawList = Array.isArray(res.data)
          ? res.data
          : Array.isArray((res.data as { data?: unknown[] }).data)
            ? (res.data as { data: unknown[] }).data
            : []
        const mapped: ExplorerCommunity[] = rawList.slice(0, 12).map((item) => {
          const r = item as Record<string, unknown>
          const cnt = (r._count || {}) as Record<string, unknown>
          return {
            id: Number(r.id ?? 0),
            name: String(r.name ?? 'Community').trim(),
            alias: String(r.alias ?? ''),
            type: String(r.type ?? 'public'),
            membersCount: Number(cnt.communityMembers ?? 0) || 0,
            avatar: typeof r.avatar === 'string' && r.avatar ? r.avatar : undefined
          }
        })
        setLiveItems(mapped)
      } catch (e) {
        if (!cancelled) setApiError(e instanceof Error ? e.message : String(e))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [isRealData])

  const communities = useMemo(() => {
    const base = isRealData && liveItems ? liveItems : MOCK_COMMUNITIES
    const q = search.trim().toLowerCase()
    return base.filter((c) => {
      if (typeFilter !== 'All' && c.type !== typeFilter) return false
      if (!q) return true
      return (
        c.name.toLowerCase().includes(q) ||
        c.alias.toLowerCase().includes(q) ||
        String(c.id).includes(q)
      )
    })
  }, [isRealData, liveItems, search, typeFilter])

  return {
    isRealData,
    toggleRealData: () => toggleFrameRealData(frameId),
    communities,
    loading,
    apiError,
    elapsedMs
  }
}

/** Screen 2 hook: loads on-sale product offers via GET /product-offers/on-sale when Real Data is enabled. */
export function useCommunityOffersData(params: {
  frameId: string
  communityId: number
  search: string
  offerType: string
  page: number
}) {
  const { frameId, communityId, search, offerType, page } = params
  const { isRealData, toggleFrameRealData } = useScreenDataMode(frameId)
  const [liveOffers, setLiveOffers] = useState<ExplorerOffer[] | null>(null)
  const [totalItems, setTotalItems] = useState(MOCK_OFFERS.length)
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const [elapsedMs, setElapsedMs] = useState<number | null>(null)

  useEffect(() => {
    if (!isRealData) {
      setLiveOffers(null)
      setApiError(null)
      setElapsedMs(null)
      return
    }
    const cid = Number(communityId)
    if (!Number.isFinite(cid) || cid <= 0) {
      setApiError('Invalid communityId (> 0 required)')
      return
    }
    let cancelled = false
    setLoading(true)
    setApiError(null)
    ;(async () => {
      try {
        const res = await callTypedApi<{
          data?: unknown[]
          total?: number
          message?: string | string[]
        }>('GET /product-offers/on-sale', {
          query: {
            communityId: cid,
            page,
            perPage: 6,
            ...(search.trim() ? { name: search.trim() } : {}),
            ...(offerType !== 'All' ? { types: offerType } : {})
          }
        })
        if (cancelled) return
        setElapsedMs(res.elapsedMs)
        if (!res.ok || !res.data) {
          const msg = Array.isArray(res.data?.message)
            ? res.data.message.join(', ')
            : res.data?.message || res.error || `HTTP ${res.status}`
          setApiError(`API Error (${res.status}): ${msg}`)
          setLiveOffers([])
          setTotalItems(0)
          return
        }
        const rawArr = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data.data)
            ? res.data.data
            : []
        const mapped = rawArr.map((row) => mapOfferRow(row as Record<string, unknown>, cid))
        setLiveOffers(mapped)
        setTotalItems(Number(res.data.total ?? mapped.length))
      } catch (e) {
        if (!cancelled) setApiError(e instanceof Error ? e.message : String(e))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [isRealData, communityId, search, offerType, page])

  const offers = useMemo(() => {
    if (isRealData && liveOffers) return liveOffers
    const q = search.trim().toLowerCase()
    const filtered = MOCK_OFFERS.filter((o) => {
      if (offerType !== 'All' && o.type !== offerType) return false
      if (!q) return true
      return o.name.toLowerCase().includes(q) || o.code.toLowerCase().includes(q)
    })
    return filtered
  }, [isRealData, liveOffers, search, offerType])

  return {
    isRealData,
    toggleRealData: () => toggleFrameRealData(frameId),
    offers,
    totalItems: isRealData ? totalItems : offers.length,
    loading,
    apiError,
    elapsedMs
  }
}

/** Screen 3 hook: loads single offer detail via GET /product-offers/{id} when Real Data is enabled. */
export function useOfferDetailData(frameId: string, offerId: number, communityId: number) {
  const { isRealData, toggleFrameRealData } = useScreenDataMode(frameId)
  const [liveOffer, setLiveOffer] = useState<ExplorerOffer | null>(null)
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const [elapsedMs, setElapsedMs] = useState<number | null>(null)

  useEffect(() => {
    if (!isRealData) {
      setLiveOffer(null)
      setApiError(null)
      setElapsedMs(null)
      return
    }
    const oid = Number(offerId)
    if (!Number.isFinite(oid) || oid <= 0) {
      setApiError('Invalid offerId')
      return
    }
    let cancelled = false
    setLoading(true)
    setApiError(null)
    ;(async () => {
      try {
        const res = await callTypedApi<Record<string, unknown>>('GET /product-offers/{id}', {
          params: { id: oid }
        })
        if (cancelled) return
        setElapsedMs(res.elapsedMs)
        if (!res.ok || !res.data) {
          setApiError(res.error || `API Error (HTTP ${res.status})`)
          return
        }
        setLiveOffer(mapOfferRow(res.data, communityId))
      } catch (e) {
        if (!cancelled) setApiError(e instanceof Error ? e.message : String(e))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [isRealData, offerId, communityId])

  const mockFallback = MOCK_OFFERS.find((o) => o.id === offerId) || MOCK_OFFERS[0]

  return {
    isRealData,
    toggleRealData: () => toggleFrameRealData(frameId),
    offer: isRealData && liveOffer ? liveOffer : mockFallback,
    loading,
    apiError,
    elapsedMs
  }
}
