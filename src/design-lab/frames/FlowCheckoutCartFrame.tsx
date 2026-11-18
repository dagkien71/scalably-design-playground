import React, { useState } from 'react'
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ScalablyUIProvider
} from '@scalably/ui'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  CreditCard,
  FileText,
  HelpCircle,
  Info,
  Lock,
  Minus,
  Percent,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  X
} from 'lucide-react'

const PRIMARY = '#36499B'
const INFO = '#2772F0'
const TEXT = '#232323'
const BORDER = '#E6E8EC'
const SUCCESS = '#10B981'
const WARNING = '#F59E0B'

export default function FlowCheckoutCartFrame() {
  const [quantity, setQuantity] = useState(1)
  const [promoCode, setPromoCode] = useState('')
  const [appliedPromo, setAppliedPromo] = useState<string | null>('WELCOME2026')
  const [discountAmount, setDiscountAmount] = useState(480)
  const [orderNotes, setOrderNotes] = useState('Please issue pass directly to my primary Lumaris membership wallet.')
  const [termsAgreed, setTermsAgreed] = useState(true)

  const unitPrice = 4800
  const subtotal = unitPrice * quantity
  const total = Math.max(0, subtotal - (appliedPromo ? discountAmount : 0))

  return (
    <ScalablyUIProvider>
      <div className="min-h-screen bg-[#F8FAFC] text-[#232323] font-sans antialiased pb-16">
        {/* Top Header */}
        <header className="bg-white border-b border-[#E6E8EC] sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Store</span>
              </button>
              <div className="h-4 w-px bg-slate-200" />
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-[#36499B] text-white flex items-center justify-center text-[11px] font-bold">
                  L
                </div>
                <span className="text-xs font-semibold text-slate-700">Lumaris Community</span>
                <span className="text-slate-400 text-xs">/</span>
                <span className="text-xs font-semibold text-[#36499B]">Checkout Flow</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Lock className="w-3.5 h-3.5 text-[#10B981]" />
              <span className="font-medium text-[#10B981]">256-Bit Encrypted</span>
            </div>
          </div>
        </header>

        {/* Stepper Navigation */}
        <div className="bg-white border-b border-[#E6E8EC] py-3 shadow-2xs">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-center max-w-xl mx-auto">
              {/* Step 1: Cart (Active) */}
              <div className="flex items-center gap-2 text-[#36499B]">
                <div className="w-7 h-7 rounded-full bg-[#36499B] text-white flex items-center justify-center text-xs font-bold ring-4 ring-[#36499B]/10">
                  1
                </div>
                <span className="text-xs font-bold tracking-tight">1. Cart & Review</span>
              </div>

              <div className="flex-1 h-0.5 mx-3 bg-[#E6E8EC]" />

              {/* Step 2: Payment */}
              <div className="flex items-center gap-2 text-slate-400">
                <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-xs font-semibold">
                  2
                </div>
                <span className="text-xs font-medium">2. Payment</span>
              </div>

              <div className="flex-1 h-0.5 mx-3 bg-[#E6E8EC]" />

              {/* Step 3: Success */}
              <div className="flex items-center gap-2 text-slate-400">
                <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-xs font-semibold">
                  3
                </div>
                <span className="text-xs font-medium">3. Success</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Layout */}
        <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Cart Items & Order Form (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Product Card */}
              <div className="bg-white rounded-2xl border border-[#E6E8EC] p-6 shadow-sm">
                <div className="flex items-center justify-between pb-4 border-b border-[#E6E8EC]">
                  <h2 className="text-base font-bold text-[#232323] flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-[#36499B]" />
                    <span>Cart Items (1)</span>
                  </h2>
                  <span className="text-xs text-[#10B981] font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                    Instant Delivery
                  </span>
                </div>

                <div className="pt-5 flex flex-col sm:flex-row gap-5">
                  {/* Artwork Preview */}
                  <div className="w-28 h-36 rounded-xl overflow-hidden border border-[#E6E8EC] shrink-0 bg-slate-900 relative">
                    <img
                      src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/template/%C3%A2%C2%80%C2%94Pngtree%C3%A2%C2%80%C2%94coffee+preparation+with+an+espresso_19835817-dcffeb6dfec3b264e54764b031a040a1.png"
                      alt="Coffee Lover Pass"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2 right-2 text-[10px] bg-black/60 text-white px-2 py-0.5 rounded font-medium">
                      PASS
                    </span>
                  </div>

                  {/* Item Details */}
                  <div className="flex-1 space-y-3">
                    <div>
                      <span className="text-[11px] font-semibold text-[#2772F0] uppercase tracking-wider">
                        Season Membership 2026
                      </span>
                      <h3 className="text-base font-bold text-[#232323] leading-snug">
                        Coffee Lover Pass 05 · Season Pass
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Grants VIP coffee tasting access, early merchandise drops, and community voting rights.
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="text-base font-bold text-[#36499B]">
                        ¥{unitPrice.toLocaleString()}{' '}
                        <span className="text-xs font-normal text-slate-400">/ pass</span>
                      </div>

                      {/* QuantityInput Component */}
                      <div className="flex items-center border border-[#E6E8EC] rounded-lg bg-slate-50 p-1">
                        <button
                          type="button"
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          className="w-7 h-7 flex items-center justify-center rounded bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors shadow-2xs"
                          disabled={quantity <= 1}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-10 text-center text-xs font-bold text-[#232323]">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity(quantity + 1)}
                          className="w-7 h-7 flex items-center justify-center rounded bg-white text-slate-700 hover:bg-slate-100 transition-colors shadow-2xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* TextField: Order Notes / Beneficiary Address */}
              <div className="bg-white rounded-2xl border border-[#E6E8EC] p-6 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#232323] flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#36499B]" />
                    <span>Order Notes & Membership Handle</span>
                  </label>
                  <span className="text-[11px] text-slate-400">Optional</span>
                </div>
                <textarea
                  rows={3}
                  value={orderNotes}
                  onChange={e => setOrderNotes(e.target.value)}
                  placeholder="Enter community handle or specific delivery instructions..."
                  className="w-full text-xs p-3 border border-[#E6E8EC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#36499B]/20 focus:border-[#36499B] bg-slate-50/50"
                />
              </div>

              {/* Promo Code Input */}
              <div className="bg-white rounded-2xl border border-[#E6E8EC] p-6 shadow-sm space-y-3">
                <label className="text-xs font-bold text-[#232323] flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#2772F0]" />
                  <span>Promo Code & Discounts</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={e => setPromoCode(e.target.value)}
                    placeholder="Enter code (e.g. WELCOME2026)"
                    className="flex-1 text-xs px-3.5 py-2.5 border border-[#E6E8EC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#36499B]/20 uppercase font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (promoCode.trim()) {
                        setAppliedPromo(promoCode.trim().toUpperCase())
                        setDiscountAmount(480)
                        setPromoCode('')
                      }
                    }}
                    className="px-4 py-2.5 text-xs font-bold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                  >
                    Apply
                  </button>
                </div>

                {appliedPromo && (
                  <div className="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      <span className="font-semibold">{appliedPromo}</span>
                      <span className="text-emerald-600 font-normal">(-¥480 applied)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedPromo(null)
                        setDiscountAmount(0)
                      }}
                      className="text-emerald-700 hover:text-emerald-900"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Order Summary & Action (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-2xl border border-[#E6E8EC] p-6 shadow-sm space-y-5 sticky top-20">
                <h3 className="text-base font-bold text-[#232323] border-b border-[#E6E8EC] pb-3">
                  Order Summary
                </h3>

                <div className="space-y-3 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Subtotal ({quantity} items)</span>
                    <span className="font-semibold text-[#232323]">¥{subtotal.toLocaleString()}</span>
                  </div>
                  {appliedPromo && (
                    <div className="flex justify-between text-[#10B981]">
                      <span>Discount ({appliedPromo})</span>
                      <span className="font-semibold">-¥{discountAmount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Estimated Tax (10%)</span>
                    <span className="font-semibold text-[#232323]">Included</span>
                  </div>
                  <div className="h-px bg-[#E6E8EC] my-2" />
                  <div className="flex justify-between text-base font-bold text-[#232323]">
                    <span>Total Amount</span>
                    <span className="text-xl text-[#36499B]">¥{total.toLocaleString()}</span>
                  </div>
                </div>

                {/* CheckBox: Terms Agreement */}
                <div className="pt-2">
                  <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={termsAgreed}
                      onChange={e => setTermsAgreed(e.target.checked)}
                      className="mt-0.5 rounded text-[#36499B] focus:ring-[#36499B] cursor-pointer"
                    />
                    <span>
                      I agree to the <a href="#" className="text-[#2772F0] underline">Terms of Service</a> and{' '}
                      <a href="#" className="text-[#2772F0] underline">Community Membership Guidelines</a>.
                    </span>
                  </label>
                </div>

                {/* Action Button */}
                <button
                  type="button"
                  id="btn-to-payment"
                  onClick={() => alert('Navigating to Step 2: Payment screen')}
                  className="w-full py-3 px-4 rounded-xl font-bold text-sm text-white bg-[#36499B] hover:bg-[#2c3d80] transition-all shadow-md shadow-[#36499B]/20 flex items-center justify-center gap-2 group"
                >
                  <span>Continue to Payment</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <div className="text-center">
                  <span className="text-[11px] text-slate-400">
                    You won't be charged until the final confirmation step.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ScalablyUIProvider>
  )
}
