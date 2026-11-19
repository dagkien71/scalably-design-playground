import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  IconButton,
  Input,
  CheckBox,
  Badge,
  CartIcon,
  CheckIcon,
  CloseIcon,
  DeleteIcon,
  FlagEnIcon,
  FlagJaIcon,
  ShoppingBagIcon,
  WalletIcon,
  SparklesIcon,
  ArrowRightIcon,
  ShieldIcon
} from '@scalably/ui'
import { useLabLocale } from '../labLocale'
import { LabModal } from '../labPortal'

interface CartItem {
  id: string
  name: string
  spec: string
  unitPrice: number
  quantity: number
  imageUrl?: string
}

const INITIAL_ITEMS: CartItem[] = [
  {
    id: 'prod-001',
    name: 'Lumaris 2026 Official Esports Team Jersey',
    spec: 'Size: L · White & Royal Blue Edition',
    unitPrice: 12800,
    quantity: 1
  },
  {
    id: 'prod-002',
    name: 'Genesis Supporter Metallic Pin Badge Set',
    spec: 'Set of 3 · Limited Collector Edition',
    unitPrice: 3200,
    quantity: 1
  },
  {
    id: 'prod-003',
    name: 'Scalably Digital Arena VIP Pass Voucher',
    spec: 'Tier 1 Digital Pass · Instant On-chain Drop',
    unitPrice: 5000,
    quantity: 1
  }
]

export default function CartCheckoutV2Frame() {
  const { locale, setLocale } = useLabLocale()
  const isJa = locale === 'ja'

  const [items, setItems] = useState<CartItem[]>(INITIAL_ITEMS)
  const [promoCode, setPromoCode] = useState('SCALABLY2026')
  const [promoApplied, setPromoApplied] = useState(true)
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard')
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'crypto' | 'line'>('card')
  const [agreeTerms, setAgreeTerms] = useState(true)
  const [orderSuccessModalOpen, setOrderSuccessModalOpen] = useState(false)

  const handleQtyChange = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const nextQty = item.quantity + delta
            return nextQty > 0 ? { ...item, quantity: nextQty } : null
          }
          return item
        })
        .filter((item): item is CartItem => item !== null)
    )
  }

  const handleRemove = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  const discount = promoApplied ? 1500 : 0
  const shippingFee = shippingMethod === 'standard' ? 800 : 1500
  const tax = Math.round(subtotal * 0.1)
  const grandTotal = Math.max(0, subtotal - discount + shippingFee + tax)

  return (
    <ScalablyUIProvider>
      <div className="w-full min-h-screen bg-[#F8FAFF] text-[#232323] p-6 sm:p-8 font-sans">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E6E8EC]">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] font-semibold tracking-wider uppercase text-[#36499B] bg-[#36499B]/10 px-2 py-0.5 rounded-full">
                  {isJa ? 'ご注文手続き' : 'Order & Checkout'}
                </span>
                <span className="text-xs text-[#777E90]">/ Scalably Official Store</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#232323]">
                {isJa ? 'ショッピングカート & お支払い' : 'Cart Review & Order Confirmation'}
              </h1>
              <p className="text-xs text-[#777E90] mt-0.5">
                {isJa
                  ? 'ご注文内容をご確認の上、お届け先とお支払い方法を選択してください。'
                  : 'Review order items, apply promotional discount voucher, and complete payment.'}
              </p>
            </div>

            <div className="flex items-center bg-white border border-[#E6E8EC] rounded-lg p-0.5 shrink-0">
              <Button
                variant={!isJa ? 'default' : 'outline'}
                size="sm"
                onClick={() => setLocale('en')}
                className="text-xs h-7 px-2.5"
              >
                <FlagEnIcon className="w-3.5 h-3.5 mr-1" />
                EN
              </Button>
              <Button
                variant={isJa ? 'default' : 'outline'}
                size="sm"
                onClick={() => setLocale('ja')}
                className="text-xs h-7 px-2.5"
              >
                <FlagJaIcon className="w-3.5 h-3.5 mr-1" />
                JA
              </Button>
            </div>
          </div>

          {/* 2-Column Checkout Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Cart Items & Options (7 cols) */}
            <div className="lg:col-span-7 space-y-5">
              {/* Cart Items List */}
              <div className="bg-white border border-[#E6E8EC] rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E6E8EC]">
                  <div className="flex items-center gap-2">
                    <CartIcon className="w-4 h-4 text-[#36499B]" />
                    <h2 className="text-sm font-semibold text-[#232323]">
                      {isJa ? 'カート内の商品' : 'Items in Cart'} ({items.length})
                    </h2>
                  </div>
                  <span className="text-xs text-[#777E90] font-mono">
                    {items.reduce((acc, i) => acc + i.quantity, 0)} {isJa ? '点' : 'items'}
                  </span>
                </div>

                {items.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#777E90]">
                    {isJa ? 'カートは空です' : 'Your cart is empty.'}
                  </div>
                ) : (
                  <div className="divide-y divide-[#E6E8EC]">
                    {items.map((item) => (
                      <div key={item.id} className="py-3.5 flex items-start justify-between gap-3 first:pt-0 last:pb-0">
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 rounded-lg bg-[#F2F6FC] border border-[#E1EAF8] flex items-center justify-center shrink-0 text-[#36499B] font-bold text-xs">
                            SC
                          </div>
                          <div className="space-y-0.5">
                            <span className="font-semibold text-[13px] text-[#232323] block leading-tight">
                              {item.name}
                            </span>
                            <span className="text-[11px] text-[#777E90] block">{item.spec}</span>
                            <span className="text-xs font-semibold text-[#36499B] block pt-1">
                              ¥{item.unitPrice.toLocaleString()}
                            </span>
                          </div>
                        </div>

                        {/* Quantity Counter */}
                        <div className="flex items-center gap-2 shrink-0">
                          <div className="flex items-center border border-[#E6E8EC] rounded-lg overflow-hidden bg-[#F8FAFF]">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 w-7 p-0 flex items-center justify-center border-none text-xs"
                              onClick={() => handleQtyChange(item.id, -1)}
                            >
                              −
                            </Button>
                            <span className="px-2 text-xs font-semibold min-w-[24px] text-center">
                              {item.quantity}
                            </span>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 w-7 p-0 flex items-center justify-center border-none text-xs"
                              onClick={() => handleQtyChange(item.id, 1)}
                            >
                              +
                            </Button>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 w-7 p-0 text-red-500 hover:bg-red-50 border-[#E6E8EC]"
                            onClick={() => handleRemove(item.id)}
                            title="Remove item"
                          >
                            ×
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Promo Code Box */}
              <div className="bg-white border border-[#E6E8EC] rounded-2xl p-4 shadow-xs space-y-2">
                <span className="text-xs font-semibold text-[#232323] block">
                  {isJa ? 'プロモーションコード / クーポン' : 'Promo Code & Discount Voucher'}
                </span>
                <div className="flex items-center gap-2">
                  <Input
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="e.g. SCALABLY2026"
                    className="flex-1 text-xs font-mono uppercase"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 px-4 text-xs font-semibold"
                    onClick={() => {
                      if (promoCode.trim()) {
                        setPromoApplied(true)
                        window.alert(isJa ? 'クーポン「SCALABLY2026」が適用されました！' : 'Coupon SCALABLY2026 applied (-¥1,500)')
                      }
                    }}
                  >
                    {isJa ? '適用' : 'Apply'}
                  </Button>
                </div>
                {promoApplied && (
                  <div className="flex items-center gap-1.5 text-[11px] text-[#22BC4D] pt-0.5 font-medium">
                    <CheckIcon className="w-3.5 h-3.5" />
                    <span>{isJa ? 'クーポン適用中: -¥1,500 割引' : 'Voucher applied: -¥1,500 Discount'}</span>
                  </div>
                )}
              </div>

              {/* Shipping & Payment Method Selection */}
              <div className="bg-white border border-[#E6E8EC] rounded-2xl p-5 shadow-xs space-y-4">
                <span className="text-xs font-semibold text-[#232323] block">
                  {isJa ? 'お支払い方法' : 'Payment Method'}
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(['card', 'crypto', 'line'] as const).map((method) => {
                    const active = paymentMethod === method
                    const label =
                      method === 'card'
                        ? 'Credit Card'
                        : method === 'crypto'
                          ? 'Web3 Wallet'
                          : 'LINE Pay'
                    return (
                      <Button
                        key={method}
                        variant={active ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setPaymentMethod(method)}
                        className={`h-9 text-xs font-semibold ${
                          active ? 'bg-[#36499B] text-white' : 'text-[#232323]'
                        }`}
                      >
                        {label}
                      </Button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Order Summary & Place Order (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white border border-[#E6E8EC] rounded-2xl p-5 shadow-xs space-y-4">
                <h3 className="text-sm font-semibold text-[#232323] pb-3 border-b border-[#E6E8EC]">
                  {isJa ? 'ご請求額の内訳' : 'Order Cost Breakdown'}
                </h3>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-[#777E90]">
                    <span>{isJa ? '小計' : 'Subtotal'}</span>
                    <span className="text-[#232323] font-medium">¥{subtotal.toLocaleString()}</span>
                  </div>

                  {promoApplied && (
                    <div className="flex justify-between text-[#22BC4D]">
                      <span>{isJa ? 'クーポン割引' : 'Voucher Discount'}</span>
                      <span className="font-semibold">-¥{discount.toLocaleString()}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-[#777E90]">
                    <span>{isJa ? '配送料' : 'Shipping'}</span>
                    <span className="text-[#232323] font-medium">¥{shippingFee.toLocaleString()}</span>
                  </div>

                  <div className="flex justify-between text-[#777E90]">
                    <span>{isJa ? '消費税 (10%)' : 'Tax (10%)'}</span>
                    <span className="text-[#232323] font-medium">¥{tax.toLocaleString()}</span>
                  </div>

                  <div className="pt-3 border-t border-[#E6E8EC] flex justify-between items-baseline">
                    <span className="text-sm font-bold text-[#232323]">{isJa ? '合計金額' : 'Total Amount'}</span>
                    <span className="text-2xl font-extrabold text-[#36499B]">
                      ¥{grandTotal.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="pt-2">
                  <CheckBox
                    checked={agreeTerms}
                    onChange={(checked) => setAgreeTerms(!!checked)}
                    label={
                      isJa
                        ? 'Scalably の利用規約および返金規定に同意します'
                        : 'I accept Scalably Community Purchase Terms & Refund Policy'
                    }
                  />
                </div>

                <Button
                  variant="default"
                  size="sm"
                  disabled={!agreeTerms || items.length === 0}
                  onClick={() => setOrderSuccessModalOpen(true)}
                  className="w-full h-10 text-xs font-semibold bg-[#36499B] hover:bg-[#2E3E84] text-white flex items-center justify-center gap-2 shadow-xs"
                >
                  <ShieldIcon className="w-4 h-4" />
                  <span>{isJa ? `¥${grandTotal.toLocaleString()} で注文を確定` : `Place Order · ¥${grandTotal.toLocaleString()}`}</span>
                </Button>
              </div>

              {/* Security Badge Helper */}
              <div className="bg-[#F8FAFF] border border-[#E6E8EC] rounded-xl p-3.5 flex items-center gap-2.5 text-xs text-[#777E90]">
                <ShieldIcon className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  {isJa
                    ? '256ビット暗号化およびオンチェーン決済セキュリティで保護されています。'
                    : 'Secured with 256-bit encryption & smart contract escrow compliance.'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Order Success Modal */}
        <LabModal
          isOpen={orderSuccessModalOpen}
          onClose={() => setOrderSuccessModalOpen(false)}
          title={isJa ? 'ご注文完了' : 'Order Placed Successfully'}
        >
          <div className="p-6 text-center space-y-4 text-xs">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-xs">
              <CheckIcon className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-bold text-[#232323]">
                {isJa ? 'ご注文ありがとうございます！' : 'Thank You for Your Order!'}
              </h3>
              <p className="text-xs text-[#777E90] max-w-sm mx-auto">
                {isJa
                  ? `注文番号 #ORD-2026-8819 の決済が完了しました。領収書をメールでお送りしました。`
                  : `Order #ORD-2026-8819 has been processed. A confirmation email and digital voucher have been dispatched.`}
              </p>
            </div>

            <div className="p-3.5 bg-[#F8FAFF] border border-[#E6E8EC] rounded-xl space-y-1 text-left font-mono text-[11px]">
              <div className="flex justify-between">
                <span className="text-[#777E90]">Order ID:</span>
                <span className="font-semibold text-[#232323]">#ORD-2026-8819</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#777E90]">Payment Method:</span>
                <span className="font-semibold text-[#232323]">{paymentMethod.toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#777E90]">Amount Paid:</span>
                <span className="font-semibold text-[#36499B]">¥{grandTotal.toLocaleString()}</span>
              </div>
            </div>

            <Button
              variant="default"
              size="sm"
              onClick={() => setOrderSuccessModalOpen(false)}
              className="mt-2 h-8 px-6 text-xs bg-[#36499B] text-white hover:bg-[#2E3E84]"
            >
              {isJa ? 'マイページへ' : 'Done'}
            </Button>
          </div>
        </LabModal>
      </div>
    </ScalablyUIProvider>
  )
}
