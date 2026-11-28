import { useCallback, useEffect, useState } from 'react'
import { useScreenDataMode } from '../ScreenDataModeContext'
import { callTypedApi } from '../api/generated'
import { patchE2eFlowState } from '../e2eFlowState'
import {
  MOCK_CREATOR_PRODUCTS,
  MOCK_NOTIFICATIONS,
  MOCK_ORDERS,
  extractErrorMessage,
  extractList,
  recordApiTrace,
  type E2eCreatorProduct,
  type E2eNotificationItem,
  type E2eOrderRecord
} from './useE2eFlowApi'

/** Screen 12: Account profile & change password hooks */
export function useE2eProfileData(frameId: string) {
  const { isRealData } = useScreenDataMode(frameId)
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const [languages, setLanguages] = useState<Array<{ id: string; name: string }>>([
    { id: 'en', name: 'English' },
    { id: 'ja', name: '日本語' }
  ])

  useEffect(() => {
    if (!isRealData) {
      setApiError(null)
      return
    }
    let cancelled = false
    setLoading(true)
    ;(async () => {
      try {
        const [meRes, langRes] = await Promise.all([
          callTypedApi<Record<string, unknown>>('GET /auth/me'),
          callTypedApi<unknown>('GET /scalably-app/users/get-language-list')
        ])
        if (cancelled) return
        recordApiTrace('GET /auth/me', meRes.ok, meRes.status, meRes.elapsedMs, 'live')
        if (meRes.ok && meRes.data) {
          patchE2eFlowState((prev) => ({
            ...prev,
            userName: String(meRes.data?.displayName || meRes.data?.name || prev.userName),
            email: String(meRes.data?.email || prev.email),
            userId: Number(meRes.data?.id || prev.userId),
            isAuthenticated: true
          }))
        } else if (!meRes.ok) {
          setApiError(extractErrorMessage(meRes))
        }
        if (langRes.ok) {
          const langs = extractList<Record<string, unknown>>(langRes.data).map((l) => ({
            id: String(l.id ?? l.code ?? 'en'),
            name: String(l.name ?? l.label ?? 'English')
          }))
          if (langs.length) setLanguages(langs)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [isRealData])

  const saveProfile = async (payload: {
    displayName: string
    email: string
    phone: string
    postcode: string
    address: string
    language: string
  }) => {
    if (!isRealData) {
      recordApiTrace('PATCH /auth/me', true, 200, 18, 'mock')
      patchE2eFlowState((p) => ({
        ...p,
        userName: payload.displayName,
        email: payload.email,
        shippingAddress: {
          ...p.shippingAddress,
          phone: payload.phone,
          postalCode: payload.postcode,
          addressLine: payload.address
        }
      }))
      return { ok: true, error: null as string | null }
    }
    const res = await callTypedApi('PATCH /auth/me', {
      body: {
        displayName: payload.displayName,
        email: payload.email,
        phone: payload.phone,
        postcode: payload.postcode,
        address: payload.address,
        language: payload.language,
        avatar: '',
        coverAvatar: '',
        showProfileNeedUpdate: false,
        receiveEmail: true,
        exclusiveOfferAndNew: true
      }
    })
    recordApiTrace('PATCH /auth/me', res.ok, res.status, res.elapsedMs, 'live')
    if (res.ok) {
      patchE2eFlowState((p) => ({ ...p, userName: payload.displayName, email: payload.email }))
    }
    return { ok: res.ok, error: res.ok ? null : extractErrorMessage(res) }
  }

  const updatePassword = async (oldPassword: string, newPassword: string) => {
    if (!isRealData) {
      recordApiTrace('PATCH /auth/change-password', true, 200, 20, 'mock')
      return { ok: true, error: null as string | null }
    }
    const res = await callTypedApi('PATCH /auth/change-password', {
      body: { oldPassword, newPassword }
    })
    recordApiTrace('PATCH /auth/change-password', res.ok, res.status, res.elapsedMs, 'live')
    return { ok: res.ok, error: res.ok ? null : extractErrorMessage(res) }
  }

  return { isRealData, loading, apiError, languages, saveProfile, updatePassword }
}

/** Screen 13: Notifications & Unread Counter */
export function useE2eNotificationsData(frameId: string) {
  const { isRealData } = useScreenDataMode(frameId)
  const [items, setItems] = useState<E2eNotificationItem[]>(MOCK_NOTIFICATIONS)
  const [unreadCount, setUnreadCount] = useState(
    MOCK_NOTIFICATIONS.filter((n) => !n.read).length
  )
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!isRealData) {
      setItems(MOCK_NOTIFICATIONS)
      setUnreadCount(MOCK_NOTIFICATIONS.filter((n) => !n.read).length)
      setApiError(null)
      return
    }
    setLoading(true)
    setApiError(null)
    try {
      const [listRes, countRes] = await Promise.all([
        callTypedApi<unknown>('GET /notifications', { query: { page: 1, perPage: 15, orderBy: 'desc' } }),
        callTypedApi<{ count?: number; unreadCount?: number }>('GET /notifications/unread-count')
      ])
      recordApiTrace('GET /notifications', listRes.ok, listRes.status, listRes.elapsedMs, 'live')
      if (!listRes.ok) {
        setApiError(extractErrorMessage(listRes))
      } else {
        const mapped = extractList<Record<string, unknown>>(listRes.data).map((n) => ({
          id: Number(n.id ?? 0),
          title: String(n.title ?? 'Notification'),
          content: String(n.content ?? n.message ?? ''),
          type: String(n.type ?? 'system'),
          read: Boolean(n.isRead ?? n.read),
          createdAt: String(n.createdAt ?? '').slice(0, 10) || 'Today'
        }))
        setItems(mapped)
      }
      if (countRes.ok && countRes.data) {
        setUnreadCount(Number(countRes.data.unreadCount ?? countRes.data.count ?? 0))
      }
    } finally {
      setLoading(false)
    }
  }, [isRealData])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const markRead = async (id: number) => {
    if (isRealData) {
      const res = await callTypedApi('PATCH /notifications/read/{id}', { params: { id } })
      recordApiTrace('PATCH /notifications/read/{id}', res.ok, res.status, res.elapsedMs, 'live')
    } else {
      recordApiTrace('PATCH /notifications/read/{id}', true, 200, 12, 'mock')
    }
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, read: true } : it)))
    setUnreadCount((c) => Math.max(0, c - 1))
  }

  const markAllRead = async () => {
    if (isRealData) {
      const res = await callTypedApi('PATCH /notifications/read-all')
      recordApiTrace('PATCH /notifications/read-all', res.ok, res.status, res.elapsedMs, 'live')
    } else {
      recordApiTrace('PATCH /notifications/read-all', true, 200, 14, 'mock')
    }
    setItems((prev) => prev.map((it) => ({ ...it, read: true })))
    setUnreadCount(0)
  }

  return { isRealData, items, unreadCount, loading, apiError, markRead, markAllRead, refresh }
}

/** Screen 14: Creator Shop & My Offers Ops */
export function useE2eCreatorShopData(frameId: string) {
  const { isRealData } = useScreenDataMode(frameId)
  const [shopName, setShopName] = useState('Lumaris Official Store')
  const [shopAbout, setShopAbout] = useState(
    'Verified Scalably creator storefront for limited member apparel, coffee beans, and event passes.'
  )
  const [products, setProducts] = useState<E2eCreatorProduct[]>(MOCK_CREATOR_PRODUCTS)
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  useEffect(() => {
    if (!isRealData) {
      setProducts(MOCK_CREATOR_PRODUCTS)
      setApiError(null)
      return
    }
    let cancelled = false
    setLoading(true)
    ;(async () => {
      try {
        const [shopRes, offersRes] = await Promise.all([
          callTypedApi<Record<string, unknown>>('GET /brand-marketer/shops/my-shop'),
          callTypedApi<unknown>('GET /product-offers/my-offers', { query: { page: 1, perPage: 10 } })
        ])
        if (cancelled) return
        recordApiTrace('GET /product-offers/my-offers', offersRes.ok, offersRes.status, offersRes.elapsedMs, 'live')
        if (shopRes.ok && shopRes.data) {
          setShopName(String(shopRes.data.shopName || 'Creator Store'))
          if (shopRes.data.shopAbout) setShopAbout(String(shopRes.data.shopAbout))
        }
        if (!offersRes.ok) {
          setApiError(extractErrorMessage(offersRes))
        } else {
          const rows = extractList<Record<string, unknown>>(offersRes.data).map((r) => {
            const p = (r.product || {}) as Record<string, unknown>
            return {
              id: Number(r.id ?? 0),
              code: String(r.code ?? p.code ?? ''),
              name: String(p.name ?? r.name ?? 'Offer'),
              price: Number(r.price ?? p.price ?? 0),
              stock: r.listingNoLimit ? ('∞' as const) : Number(r.listing ?? r.stock ?? 0),
              status: (String(r.status || 'onSale') as E2eCreatorProduct['status']),
              salesCount: Number(r.soldCount ?? 0)
            }
          })
          if (rows.length) setProducts(rows)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [isRealData])

  const updateOfferStatus = async (id: number, status: 'onSale' | 'closed') => {
    if (isRealData) {
      const res = await callTypedApi('PATCH /product-offers/{id}/status', {
        params: { id },
        body: { status }
      })
      recordApiTrace('PATCH /product-offers/{id}/status', res.ok, res.status, res.elapsedMs, 'live')
      if (!res.ok) return { ok: false, error: extractErrorMessage(res) }
    } else {
      recordApiTrace('PATCH /product-offers/{id}/status', true, 200, 15, 'mock')
    }
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)))
    return { ok: true, error: null as string | null }
  }

  return { isRealData, shopName, shopAbout, products, loading, apiError, updateOfferStatus }
}

/** Screen 15: Creator Community Orders & Review Summary */
export function useE2eCreatorOrdersData(frameId: string, communityId: number) {
  const { isRealData } = useScreenDataMode(frameId)
  const [orders, setOrders] = useState<E2eOrderRecord[]>(MOCK_ORDERS)
  const [avgRating, setAvgRating] = useState(4.9)
  const [reviewCount, setReviewCount] = useState(96)
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  useEffect(() => {
    if (!isRealData) {
      setOrders(MOCK_ORDERS)
      setAvgRating(4.9)
      setReviewCount(96)
      setApiError(null)
      return
    }
    let cancelled = false
    setLoading(true)
    ;(async () => {
      try {
        const [ordRes, revRes] = await Promise.all([
          callTypedApi<unknown>('GET /orders/for-community', {
            query: { communityId, page: 1, perPage: 10 }
          }),
          callTypedApi<Record<string, unknown>>('GET /reviews/summary', {
            query: { communityId }
          })
        ])
        if (cancelled) return
        recordApiTrace('GET /orders/for-community', ordRes.ok, ordRes.status, ordRes.elapsedMs, 'live')
        if (!ordRes.ok) {
          setApiError(extractErrorMessage(ordRes))
        } else {
          const rows = extractList<Record<string, unknown>>(ordRes.data).map((o) => ({
            id: Number(o.id ?? 0),
            code: String(o.code ?? `ORD-${o.id}`),
            itemName: String(o.productName ?? o.name ?? `Order #${o.id}`),
            amount: Number(o.totalPrice ?? o.price ?? 0),
            currency: (o.currency === 'WAX' ? 'WAX' : 'JPY') as 'JPY' | 'WAX',
            status: String(o.status ?? 'success'),
            shippingStatus: String(o.shippingStatus ?? 'paid'),
            createdAt: String(o.createdAt ?? '').slice(0, 16).replace('T', ' ')
          }))
          if (rows.length) setOrders(rows)
        }
        if (revRes.ok && revRes.data) {
          if (revRes.data.averageScore != null) setAvgRating(Number(revRes.data.averageScore))
          if (revRes.data.total != null) setReviewCount(Number(revRes.data.total))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [isRealData, communityId])

  const createQuickDraftProduct = async (name: string, price: number) => {
    if (!isRealData) {
      recordApiTrace('POST /brand-marketer/products', true, 201, 22, 'mock')
      return { ok: true, error: null as string | null }
    }
    const res = await callTypedApi('POST /brand-marketer/products', {
      body: {
        name,
        maxSupply: 100,
        price,
        productMedias: [],
        type: 'physical',
        taxFeeType: 'include',
        taxFee: 10,
        paymentType: 'oneTime',
        draft: true,
        productTags: ['scalably-e2e'],
        shippingFee: 500,
        shippingFeeType: 'once'
      }
    })
    recordApiTrace('POST /brand-marketer/products', res.ok, res.status, res.elapsedMs, 'live')
    return { ok: res.ok, error: res.ok ? null : extractErrorMessage(res) }
  }

  return { isRealData, orders, avgRating, reviewCount, loading, apiError, createQuickDraftProduct }
}
