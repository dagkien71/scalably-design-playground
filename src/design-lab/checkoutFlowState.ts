/**
 * Shared state cho flow Checkout (Cart → Payment → Success).
 * Frames đọc/ghi cùng sessionStorage để simulation đi liền mạch như app thật.
 */

export const CHECKOUT_FLOW_FRAMES = {
  cart: 'flow-checkout-cart',
  payment: 'flow-checkout-payment',
  success: 'flow-checkout-success'
} as const

export type CheckoutStep = keyof typeof CHECKOUT_FLOW_FRAMES

export interface CheckoutFlowState {
  quantity: number
  unitPrice: number
  discount: number
  promoCode: string | null
  orderNotes: string
  orderId: string
  tokenId: string
  paymentMethod: 'card' | 'apple' | 'wallet'
}

const STORAGE_KEY = 'scalably-checkout-flow-state'

const DEFAULT_STATE: CheckoutFlowState = {
  quantity: 1,
  unitPrice: 4800,
  discount: 480,
  promoCode: 'WELCOME2026',
  orderNotes: 'Please issue pass directly to my primary Lumaris membership wallet.',
  orderId: 'ORD-2026-98412',
  tokenId: 'PASS-05-9921',
  paymentMethod: 'card'
}

export function loadCheckoutFlowState(): CheckoutFlowState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_STATE }
    return { ...DEFAULT_STATE, ...(JSON.parse(raw) as Partial<CheckoutFlowState>) }
  } catch {
    return { ...DEFAULT_STATE }
  }
}

export function saveCheckoutFlowState(patch: Partial<CheckoutFlowState>) {
  const next = { ...loadCheckoutFlowState(), ...patch }
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    /* ignore */
  }
  return next
}

export function checkoutTotal(state: CheckoutFlowState = loadCheckoutFlowState()) {
  return Math.max(0, state.unitPrice * state.quantity - (state.promoCode ? state.discount : 0))
}

export function resetCheckoutFlowState() {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignore */
  }
}
