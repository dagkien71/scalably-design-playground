import { useEffect, useState } from 'react'
import { loadSwaggerConfig, saveSwaggerConfig } from './ScreenDataModeContext'

export type E2eFrameId =
  | 'flow-e2e-login'
  | 'flow-e2e-register'
  | 'flow-e2e-verify-otp'
  | 'flow-e2e-communities'
  | 'flow-e2e-community-home'
  | 'flow-e2e-store-catalog'
  | 'flow-e2e-product-detail'
  | 'flow-e2e-cart-preview'
  | 'flow-e2e-checkout'
  | 'flow-e2e-order-confirmation'
  | 'flow-e2e-order-history'
  | 'flow-e2e-account-profile'
  | 'flow-e2e-notifications'
  | 'flow-e2e-creator-shop'
  | 'flow-e2e-creator-orders'

export interface E2eCartItem {
  offerId: number
  code: string
  name: string
  price: number
  qty: number
  imageUrl: string
  type: string
}

export interface E2eShippingAddress {
  recipientName: string
  postalCode: string
  prefecture: string
  city: string
  addressLine: string
  phone: string
}

export interface E2eApiTrace {
  endpoint: string
  ok: boolean
  status: number
  elapsedMs: number
  mode: 'mock' | 'live'
  note?: string
}

export interface E2eFlowState {
  // Auth & Member Session
  email: string
  userName: string
  userId: number
  isAuthenticated: boolean
  authTokenPreview: string
  verifyCodeEmail: string
  // Selected Community
  communityId: number
  communityName: string
  communityAlias: string
  isCommunityMember: boolean
  // Selected Offer
  offerId: number
  offerCode: string
  offerTitle: string
  offerPrice: number
  offerImage: string
  offerType: string
  offerShopName: string
  // Cart & Checkout
  cart: E2eCartItem[]
  promoCode: string
  currency: 'JPY' | 'WAX'
  shippingAddress: E2eShippingAddress
  lastOrderId: number
  lastOrderCode: string
  lastOrderTotal: number
  lastOrderStatus: string
  // Live telemetry
  lastApiTrace: E2eApiTrace | null
}

const STORAGE_KEY = 'scalably-e2e-suite-v1'
const SYNC_EVENT = 'scalably-e2e-suite-sync'

const DEFAULT_IMG_HOODIE =
  'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=700&q=80'

const DEFAULT_STATE: E2eFlowState = {
  email: 'kenji.sato@scalably.com',
  userName: 'Kenji Sato',
  userId: 1042,
  isAuthenticated: false,
  authTokenPreview: '',
  verifyCodeEmail: 'kenji.sato@scalably.com',
  communityId: 147,
  communityName: 'Lumaris',
  communityAlias: 'lumaris-hub12',
  isCommunityMember: true,
  offerId: 642,
  offerCode: 'PZH9PD52708R',
  offerTitle: 'Lumaris Heavyweight Tech Hoodie',
  offerPrice: 10800,
  offerImage: DEFAULT_IMG_HOODIE,
  offerType: 'public',
  offerShopName: 'Lumaris Official Store',
  cart: [
    {
      offerId: 642,
      code: 'PZH9PD52708R',
      name: 'Lumaris Heavyweight Tech Hoodie',
      price: 10800,
      qty: 1,
      imageUrl: DEFAULT_IMG_HOODIE,
      type: 'public'
    }
  ],
  promoCode: 'SCALABLY',
  currency: 'JPY',
  shippingAddress: {
    recipientName: 'Kenji Sato',
    postalCode: '150-0001',
    prefecture: 'Tokyo',
    city: 'Shibuya-ku',
    addressLine: 'Jingumae 6-19-14',
    phone: '+81 90-1234-5678'
  },
  lastOrderId: 90421,
  lastOrderCode: 'ORD-2026-90421',
  lastOrderTotal: 9720,
  lastOrderStatus: 'paid',
  lastApiTrace: null
}

export function readE2eFlowState(): E2eFlowState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const rawToken = loadSwaggerConfig().authToken || ''
    const token = rawToken.startsWith('mock-') ? '' : rawToken
    if (rawToken.startsWith('mock-')) {
      saveSwaggerConfig({ authToken: '' })
    }
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<E2eFlowState>
      return {
        ...DEFAULT_STATE,
        ...parsed,
        shippingAddress: {
          ...DEFAULT_STATE.shippingAddress,
          ...(parsed.shippingAddress || {})
        },
        cart: Array.isArray(parsed.cart) ? parsed.cart : DEFAULT_STATE.cart,
        isAuthenticated: Boolean(token || parsed.isAuthenticated),
        authTokenPreview: token ? `${token.slice(0, 14)}…` : parsed.authTokenPreview || ''
      }
    }
    if (token) {
      return {
        ...DEFAULT_STATE,
        isAuthenticated: true,
        authTokenPreview: `${token.slice(0, 14)}…`
      }
    }
  } catch {
    /* ignore */
  }
  return DEFAULT_STATE
}

export function writeE2eFlowState(next: E2eFlowState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(SYNC_EVENT))
}

export function patchE2eFlowState(updater: (prev: E2eFlowState) => E2eFlowState) {
  const next = updater(readE2eFlowState())
  writeE2eFlowState(next)
  return next
}

export function saveAuthTokenSession(token: string, email?: string, userName?: string, userId?: number) {
  const isMockToken = token.startsWith('mock-')
  if (token && !isMockToken) {
    saveSwaggerConfig({ authToken: token })
  }
  patchE2eFlowState((prev) => ({
    ...prev,
    isAuthenticated: Boolean(token && !isMockToken),
    authTokenPreview: token && !isMockToken ? `${token.slice(0, 14)}…` : '',
    email: email || prev.email,
    userName: userName || prev.userName,
    userId: userId || prev.userId
  }))
}

/** Shared cross-screen store for all 15 screens in the E2E API Suite workspace. */
export function useE2eFlowState() {
  const [state, setState] = useState<E2eFlowState>(() => readE2eFlowState())

  useEffect(() => {
    const sync = () => setState(readE2eFlowState())
    window.addEventListener(SYNC_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(SYNC_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const update = (updater: (prev: E2eFlowState) => E2eFlowState) => {
    setState(patchE2eFlowState(updater))
  }

  const cartCount = state.cart.reduce((sum, item) => sum + item.qty, 0)
  const cartSubtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0)

  return { state, update, cartCount, cartSubtotal }
}
