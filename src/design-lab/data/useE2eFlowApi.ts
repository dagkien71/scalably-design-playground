import { useCallback, useEffect, useState } from 'react'
import { useScreenDataMode } from '../ScreenDataModeContext'
import { callTypedApi } from '../api/generated'
import { patchE2eFlowState, saveAuthTokenSession } from '../e2eFlowState'
import { MOCK_COMMUNITIES, MOCK_OFFERS, type ExplorerCommunity, type ExplorerOffer } from './useCommunityExplorerData'

export interface E2eReviewItem {
  id: number
  author: string
  score: number
  feedback: string
  createdAt: string
}

export interface E2eOrderRecord {
  id: number
  code: string
  itemName: string
  amount: number
  currency: 'JPY' | 'WAX'
  status: 'pending' | 'success' | 'cancel' | string
  shippingStatus: string
  createdAt: string
}

export interface E2eNftPass {
  id: number
  name: string
  communityName: string
  status: 'active' | 'unclaimed' | 'expired' | string
  kind: 'membership' | 'voucher' | string
  tokenSerial: string
}

export interface E2eNotificationItem {
  id: number
  title: string
  content: string
  type: string
  read: boolean
  createdAt: string
}

export interface E2eCreatorProduct {
  id: number
  code: string
  name: string
  price: number
  stock: number | '∞'
  status: 'onSale' | 'offering' | 'soldOut' | 'closed'
  salesCount: number
}

export const MOCK_REVIEWS: E2eReviewItem[] = [
  {
    id: 1,
    author: 'Mina Suzuki',
    score: 5,
    feedback: 'Heavyweight fabric feels structured and the Japan stitch quality is clean.',
    createdAt: '2026-11-24'
  },
  {
    id: 2,
    author: 'Takumi Ito',
    score: 5,
    feedback: 'Fast delivery from Lumaris Tokyo hub and instant pass verification.',
    createdAt: '2026-11-21'
  }
]

export const MOCK_ORDERS: E2eOrderRecord[] = [
  {
    id: 90421,
    code: 'ORD-2026-90421',
    itemName: 'Lumaris Heavyweight Tech Hoodie × 1',
    amount: 9720,
    currency: 'JPY',
    status: 'success',
    shippingStatus: 'delivered',
    createdAt: '2026-11-25 14:18'
  },
  {
    id: 90418,
    code: 'ORD-2026-90418',
    itemName: 'Pure Nature Single Origin Roast × 2',
    amount: 5800,
    currency: 'JPY',
    status: 'success',
    shippingStatus: 'delivering',
    createdAt: '2026-11-22 09:42'
  },
  {
    id: 90405,
    code: 'ORD-2026-90405',
    itemName: 'Ant Community Founder Pass × 1',
    amount: 4900,
    currency: 'JPY',
    status: 'pending',
    shippingStatus: 'paid',
    createdAt: '2026-11-19 19:05'
  }
]

export const MOCK_PASSES: E2eNftPass[] = [
  {
    id: 501,
    name: 'Lumaris Gold Member Pass',
    communityName: 'Lumaris',
    status: 'active',
    kind: 'membership',
    tokenSerial: '#LUM-0147'
  },
  {
    id: 502,
    name: 'Coffee Tasting Privilege Voucher',
    communityName: 'Ant Community',
    status: 'active',
    kind: 'voucher',
    tokenSerial: '#ANT-0082'
  }
]

export const MOCK_NOTIFICATIONS: E2eNotificationItem[] = [
  {
    id: 1,
    title: 'Order Delivered · ORD-2026-90421',
    content: 'Your Lumaris Heavyweight Tech Hoodie shipment arrived cleanly.',
    type: 'orderChangedToDelivered',
    read: false,
    createdAt: '2h ago'
  },
  {
    id: 2,
    title: 'New Member-Only Drop Published',
    content: 'Pure Nature Single Origin Roast is now open for Digital Card Holders.',
    type: 'productOfferMembersOnlyAdded',
    read: false,
    createdAt: '1d ago'
  },
  {
    id: 3,
    title: 'Community Membership Verified',
    content: 'You are verified inside Lumaris (@lumaris-hub12).',
    type: 'becomeCommunityMemberByBuyingMembership',
    read: true,
    createdAt: '4d ago'
  }
]

export const MOCK_CREATOR_PRODUCTS: E2eCreatorProduct[] = [
  {
    id: 642,
    code: 'PZH9PD52708R',
    name: 'Lumaris Heavyweight Tech Hoodie',
    price: 10800,
    stock: '∞',
    status: 'onSale',
    salesCount: 84
  },
  {
    id: 643,
    code: 'LUM-CF-2026',
    name: 'Pure Nature Single Origin Roast',
    price: 2900,
    stock: 29,
    status: 'onSale',
    salesCount: 51
  },
  {
    id: 644,
    code: 'ANT-PASS-01',
    name: 'Ant Community Founder Pass',
    price: 4900,
    stock: 15,
    status: 'offering',
    salesCount: 33
  }
]

export function recordApiTrace(
  endpoint: string,
  ok: boolean,
  status: number,
  elapsedMs: number,
  mode: 'mock' | 'live',
  note?: string
) {
  patchE2eFlowState((prev) => ({
    ...prev,
    lastApiTrace: { endpoint, ok, status, elapsedMs, mode, note }
  }))
}

export function extractList<T = Record<string, unknown>>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[]
  if (payload && typeof payload === 'object') {
    const obj = payload as { data?: unknown; items?: unknown }
    if (Array.isArray(obj.data)) return obj.data as T[]
    if (Array.isArray(obj.items)) return obj.items as T[]
  }
  return []
}

export function extractErrorMessage(res: { error?: string; status: number; data?: unknown }): string {
  const d = res.data as { message?: string | string[] } | undefined
  if (d?.message) {
    return Array.isArray(d.message) ? d.message.join(', ') : String(d.message)
  }
  return res.error || `HTTP ${res.status}`
}

/** Screen 1: Member Login via POST /auth/login + GET /auth/me */
export async function runLoginApi(isRealData: boolean, email: string, password: string) {
  if (!isRealData) {
    recordApiTrace('POST /auth/login', true, 200, 18, 'mock', 'Mock JWT issued')
    saveAuthTokenSession('mock-jwt-scalably-demo-token', email, email.split('@')[0] || 'Kenji Sato', 1042)
    return { ok: true, error: null as string | null }
  }
  const res = await callTypedApi<{
    accessToken?: string
    token?: string
    data?: { accessToken?: string; token?: string; user?: { id?: number; name?: string; displayName?: string } }
    user?: { id?: number; name?: string; displayName?: string }
  }>('POST /auth/login', { body: { email, password } })
  recordApiTrace('POST /auth/login', res.ok, res.status, res.elapsedMs, 'live')
  if (!res.ok || !res.data) {
    return { ok: false, error: extractErrorMessage(res) }
  }
  const token = res.data.accessToken || res.data.token || res.data.data?.accessToken || res.data.data?.token || ''
  const u = res.data.user || res.data.data?.user
  if (token) {
    saveAuthTokenSession(token, email, u?.displayName || u?.name, u?.id)
  }
  const me = await callTypedApi<{ id?: number; name?: string; displayName?: string; email?: string }>('GET /auth/me')
  if (me.ok && me.data) {
    saveAuthTokenSession(
      token || 'active-session',
      me.data.email || email,
      me.data.displayName || me.data.name,
      me.data.id
    )
  }
  return { ok: true, error: null as string | null }
}

/** Screen 2: Register & Send Email Code via POST /auth/check-email-have-account + POST /auth/send-code-email */
export async function runRegisterSendCodeApi(
  isRealData: boolean,
  email: string,
  password: string,
  language: string,
  communityId: number
) {
  if (!isRealData) {
    recordApiTrace('POST /auth/send-code-email', true, 200, 22, 'mock', 'Demo OTP: 123456')
    patchE2eFlowState((p) => ({ ...p, verifyCodeEmail: email }))
    return { ok: true, error: null as string | null }
  }
  await callTypedApi('POST /auth/check-email-have-account', { body: { email } })
  const res = await callTypedApi('POST /auth/register', {
    body: { email, password, param: 'e2e-studio', language, communityId }
  })
  recordApiTrace('POST /auth/register', res.ok, res.status, res.elapsedMs, 'live')
  if (!res.ok) return { ok: false, error: extractErrorMessage(res) }
  await callTypedApi('POST /auth/send-code-email', {
    body: { email, language, param: 'e2e-studio', communityId }
  })
  patchE2eFlowState((p) => ({ ...p, verifyCodeEmail: email }))
  return { ok: true, error: null as string | null }
}

/** Screen 3: Verify OTP via PATCH /auth/verify-code or POST /auth/verify-code-forgot-pass */
export async function runVerifyOtpApi(
  isRealData: boolean,
  mode: 'verify' | 'reset',
  email: string,
  code: string,
  newPassword: string,
  communityId: number
) {
  if (!isRealData) {
    const ep = mode === 'reset' ? 'POST /auth/verify-code-forgot-pass' : 'PATCH /auth/verify-code'
    recordApiTrace(ep, true, 200, 16, 'mock', 'Verified')
    return { ok: true, error: null as string | null }
  }
  const res =
    mode === 'reset'
      ? await callTypedApi('POST /auth/verify-code-forgot-pass', {
          body: { email, code, password: newPassword }
        })
      : await callTypedApi('PATCH /auth/verify-code', {
          body: { email, code, orderCode: '', param: 'e2e-studio', communityId }
        })
  recordApiTrace(
    mode === 'reset' ? 'POST /auth/verify-code-forgot-pass' : 'PATCH /auth/verify-code',
    res.ok,
    res.status,
    res.elapsedMs,
    'live'
  )
  return res.ok ? { ok: true, error: null } : { ok: false, error: extractErrorMessage(res) }
}

/** Screen 4: Communities directory */
export function useE2eCommunities(frameId: string, search: string, typeFilter: string) {
  const { isRealData } = useScreenDataMode(frameId)
  const [items, setItems] = useState<ExplorerCommunity[]>(MOCK_COMMUNITIES)
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!isRealData) {
      setItems(MOCK_COMMUNITIES)
      setApiError(null)
      return
    }
    setLoading(true)
    setApiError(null)
    try {
      const res = await callTypedApi<unknown>('GET /communities/beta')
      recordApiTrace('GET /communities/beta', res.ok, res.status, res.elapsedMs, 'live')
      if (!res.ok) {
        setApiError(extractErrorMessage(res))
        return
      }
      const list = extractList<Record<string, unknown>>(res.data).slice(0, 18).map((r) => {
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
      if (list.length) setItems(list)
    } finally {
      setLoading(false)
    }
  }, [isRealData])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const filtered = items.filter((c) => {
    if (typeFilter !== 'All' && c.type !== typeFilter) return false
    const q = search.trim().toLowerCase()
    if (!q) return true
    return c.name.toLowerCase().includes(q) || c.alias.toLowerCase().includes(q) || String(c.id).includes(q)
  })

  return { isRealData, communities: filtered, loading, apiError, refresh }
}

/** Screen 5: Community public info & membership check */
export function useE2eCommunityDetail(frameId: string, communityId: number) {
  const { isRealData } = useScreenDataMode(frameId)
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const [aboutText, setAboutText] = useState(
    'Verified Scalably community storefront offering member-only drops, event passes, and specialty physical goods.'
  )
  const [membersCount, setMembersCount] = useState(412)
  const [isMember, setIsMember] = useState(true)

  useEffect(() => {
    if (!isRealData) {
      setApiError(null)
      return
    }
    let cancelled = false
    setLoading(true)
    ;(async () => {
      try {
        const [pubRes, memRes] = await Promise.all([
          callTypedApi<Record<string, unknown>>('GET /communities/{id}/public-info', {
            params: { id: communityId }
          }),
          callTypedApi<{ isMember?: boolean; isMembership?: boolean }>('GET /communities/{id}/is-membership', {
            params: { id: communityId }
          })
        ])
        if (cancelled) return
        recordApiTrace('GET /communities/{id}/public-info', pubRes.ok, pubRes.status, pubRes.elapsedMs, 'live')
        if (pubRes.ok && pubRes.data) {
          const d = pubRes.data
          if (typeof d.introduction === 'string' && d.introduction.trim()) {
            setAboutText(d.introduction.replace(/<[^>]*>/g, ' ').trim())
          }
          const cnt = (d._count || {}) as Record<string, unknown>
          if (cnt.communityMembers) setMembersCount(Number(cnt.communityMembers))
        } else if (!pubRes.ok) {
          setApiError(extractErrorMessage(pubRes))
        }
        if (memRes.ok && memRes.data) {
          setIsMember(Boolean(memRes.data.isMember ?? memRes.data.isMembership))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [isRealData, communityId])

  const joinCommunity = async () => {
    if (!isRealData) {
      recordApiTrace('POST /communities/{id}/join-by-id', true, 200, 19, 'mock')
      setIsMember(true)
      return { ok: true, error: null as string | null }
    }
    const res = await callTypedApi('POST /communities/{id}/join-by-id', { params: { id: communityId } })
    recordApiTrace('POST /communities/{id}/join-by-id', res.ok, res.status, res.elapsedMs, 'live')
    if (res.ok) setIsMember(true)
    return { ok: res.ok, error: res.ok ? null : extractErrorMessage(res) }
  }

  return { isRealData, loading, apiError, aboutText, membersCount, isMember, joinCommunity }
}

/** Screen 6 & 7: Reviews helper for Product Detail */
export function useE2eProductReviews(frameId: string, offerId: number, communityId: number) {
  const { isRealData } = useScreenDataMode(frameId)
  const [reviews, setReviews] = useState<E2eReviewItem[]>(MOCK_REVIEWS)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isRealData) {
      setReviews(MOCK_REVIEWS)
      return
    }
    let cancelled = false
    callTypedApi<unknown>('GET /reviews', { query: { productOfferId: offerId, communityId, perPage: 10 } }).then(
      (res) => {
        if (cancelled) return
        recordApiTrace('GET /reviews', res.ok, res.status, res.elapsedMs, 'live')
        if (res.ok) {
          const rows = extractList<Record<string, unknown>>(res.data).map((r) => {
            const u = (r.user || {}) as Record<string, unknown>
            return {
              id: Number(r.id ?? 0),
              author: String(u.displayName ?? u.name ?? 'Member'),
              score: Number(r.overallPoint ?? 5),
              feedback: String(r.feedback ?? ''),
              createdAt: String(r.createdAt ?? '').slice(0, 10) || 'Recent'
            }
          })
          setReviews(rows)
        }
      }
    )
    return () => {
      cancelled = true
    }
  }, [isRealData, offerId, communityId])

  const submitReview = async (score: number, feedback: string) => {
    setSubmitting(true)
    try {
      if (!isRealData) {
        recordApiTrace('POST /reviews', true, 201, 24, 'mock')
        setReviews((prev) => [
          { id: Date.now(), author: 'Kenji Sato', score, feedback, createdAt: 'Just now' },
          ...prev
        ])
        return { ok: true, error: null as string | null }
      }
      const res = await callTypedApi('POST /reviews', {
        body: { overallPoint: score, feedback, productOfferId: offerId, communityId }
      })
      recordApiTrace('POST /reviews', res.ok, res.status, res.elapsedMs, 'live')
      if (res.ok) {
        setReviews((prev) => [
          { id: Date.now(), author: 'You', score, feedback, createdAt: 'Just now' },
          ...prev
        ])
      }
      return { ok: res.ok, error: res.ok ? null : extractErrorMessage(res) }
    } finally {
      setSubmitting(false)
    }
  }

  return { reviews, submitReview, submitting }
}

/** Screen 8: Preview Cart via POST /orders/preview-cart */
export async function previewCartWithApi(
  isRealData: boolean,
  cart: Array<{ offerId: number; qty: number; price: number }>,
  postalCode: string
) {
  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0)
  if (!isRealData) {
    recordApiTrace('POST /orders/preview-cart', true, 200, 18, 'mock')
    return {
      ok: true,
      shippingFee: subtotal > 0 ? 500 : 0,
      discount: subtotal >= 10000 ? 1080 : 0,
      total: Math.max(0, subtotal + (subtotal > 0 ? 500 : 0) - (subtotal >= 10000 ? 1080 : 0))
    }
  }
  const encodedOffers = cart.map((c) => JSON.stringify({ productOfferId: c.offerId, quantity: c.qty }))
  const res = await callTypedApi<Record<string, unknown>>('POST /orders/preview-cart', {
    body: {
      templatesOrder: [],
      productOffersOrder: encodedOffers,
      addressForShippingFee: { prefId: '13', cityId: '13113', countryId: 'JP', postalCode: postalCode || '150-0001' }
    }
  })
  recordApiTrace('POST /orders/preview-cart', res.ok, res.status, res.elapsedMs, 'live')
  const d = (res.data || {}) as Record<string, unknown>
  return {
    ok: res.ok,
    shippingFee: Number(d.shippingFee ?? (subtotal > 0 ? 500 : 0)),
    discount: Number(d.discountPrice ?? 0),
    total: Number(d.totalPrice ?? subtotal)
  }
}

/** Screen 11: Order History + Owned NFT Passes */
export function useE2eOrdersAndPasses(frameId: string) {
  const { isRealData } = useScreenDataMode(frameId)
  const [orders, setOrders] = useState<E2eOrderRecord[]>(MOCK_ORDERS)
  const [passes, setPasses] = useState<E2eNftPass[]>(MOCK_PASSES)
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  useEffect(() => {
    if (!isRealData) {
      setOrders(MOCK_ORDERS)
      setPasses(MOCK_PASSES)
      setApiError(null)
      return
    }
    let cancelled = false
    setLoading(true)
    ;(async () => {
      try {
        const [ordRes, nftRes] = await Promise.all([
          callTypedApi<unknown>('GET /orders', { query: { page: 1, perPage: 10, orderBy: 'desc' } }),
          callTypedApi<unknown>('GET /nfts', { query: { page: 1, perPage: 8 } })
        ])
        if (cancelled) return
        recordApiTrace('GET /orders', ordRes.ok, ordRes.status, ordRes.elapsedMs, 'live')
        if (!ordRes.ok) setApiError(extractErrorMessage(ordRes))
        else {
          const rows = extractList<Record<string, unknown>>(ordRes.data).map((o) => ({
            id: Number(o.id ?? 0),
            code: String(o.code ?? `ORD-${o.id}`),
            itemName: String(o.productName ?? o.name ?? `Order #${o.code || o.id}`),
            amount: Number(o.totalPrice ?? o.price ?? 0),
            currency: (o.currency === 'WAX' ? 'WAX' : 'JPY') as 'JPY' | 'WAX',
            status: String(o.status ?? 'pending'),
            shippingStatus: String(o.shippingStatus ?? 'paid'),
            createdAt: String(o.createdAt ?? '').slice(0, 16).replace('T', ' ')
          }))
          if (rows.length) setOrders(rows)
        }
        if (nftRes.ok) {
          const nftRows = extractList<Record<string, unknown>>(nftRes.data).map((n) => ({
            id: Number(n.id ?? 0),
            name: String(n.name ?? 'Member Pass'),
            communityName: String((n.community as { name?: string } | undefined)?.name ?? 'Scalably'),
            status: String(n.status ?? 'active'),
            kind: String(n.kind ?? 'membership'),
            tokenSerial: `#${n.id ?? '000'}`
          }))
          if (nftRows.length) setPasses(nftRows)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [isRealData])

  return { isRealData, orders, passes, loading, apiError }
}

export type { ExplorerOffer }
export { MOCK_OFFERS }
