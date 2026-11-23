import React, { useState } from 'react'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  Button,
  CheckBox,
  CheckIcon,
  CloseIcon,
  FileTextIcon,
  Input,
  LockIcon,
  MinusIcon,
  PlusIcon,
  ScalablyUIProvider,
  ShoppingBagIcon,
  SparklesIcon,
  Tag
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { CHECKOUT_FLOW_FRAMES, loadCheckoutFlowState, saveCheckoutFlowState } from '../checkoutFlowState'
import { navigateLabFlow } from '../labFlowNav'

export default function FlowCheckoutCartFrame() {
  const { containerRef, isMobile, isTablet, isDesktop } = useArtboardDevice()
  const initial = loadCheckoutFlowState()

  const [quantity, setQuantity] = useState(initial.quantity)
  const [promoCode, setPromoCode] = useState('')
  const [appliedPromo, setAppliedPromo] = useState<string | null>(initial.promoCode)
  const [discountAmount, setDiscountAmount] = useState(initial.discount)
  const [orderNotes, setOrderNotes] = useState(initial.orderNotes)
  const [termsAgreed, setTermsAgreed] = useState(true)

  const unitPrice = initial.unitPrice
  const subtotal = unitPrice * quantity
  const total = Math.max(0, subtotal - (appliedPromo ? discountAmount : 0))

  const goToPayment = () => {
    if (!termsAgreed) return
    saveCheckoutFlowState({
      quantity,
      discount: discountAmount,
      promoCode: appliedPromo,
      orderNotes,
      unitPrice
    })
    navigateLabFlow(CHECKOUT_FLOW_FRAMES.payment)
  }

  return (
    <ScalablyUIProvider>
      <div
        ref={containerRef}
        className={`min-h-screen bg-[#F8FAFC] text-[#232323] font-sans antialiased overflow-x-hidden select-none ${
          isMobile ? 'pb-24' : 'pb-16'
        }`}
      >
        {/* Top Header */}
        <header className="bg-white border-b border-[#E6E8EC] sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-3 sm:px-6 h-12 sm:h-14 flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <Button
                variant="outline"
                size="sm"
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-600 rounded-md border-slate-200"
              >
                <ArrowLeftIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Store</span>
              </Button>
              <div className="h-3.5 w-px bg-slate-200 shrink-0" />
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#36499B] text-white flex items-center justify-center text-[10px] sm:text-[11px] font-bold shrink-0">
                  L
                </div>
                <span className="text-xs font-semibold text-slate-700 truncate max-w-[90px] sm:max-w-none">
                  Lumaris
                </span>
                <span className="text-slate-400 text-xs">/</span>
                <span className="text-xs font-semibold text-[#36499B] truncate">
                  {isMobile ? 'Cart' : 'Checkout Flow'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-500 shrink-0">
              <LockIcon className="w-3.5 h-3.5 text-[#10B981]" />
              <span className="font-medium text-[#10B981] text-[11px] sm:text-xs">
                {isMobile ? 'Secure' : '256-Bit Encrypted'}
              </span>
            </div>
          </div>
        </header>

        {/* Stepper Navigation */}
        <div className="bg-white border-b border-[#E6E8EC] py-2 sm:py-3 shadow-2xs">
          <div className="max-w-6xl mx-auto px-3 sm:px-6">
            {isMobile ? (
              /* Mobile Stepper: Sleek 33% progress line + Step label */
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#36499B] flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full bg-[#36499B] text-white flex items-center justify-center text-[10px]">
                      1
                    </span>
                    <span>1. Cart & Review</span>
                  </span>
                  <span className="text-[11px] font-medium text-slate-400">Step 1 of 3</span>
                </div>
                <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[#36499B] rounded-full" style={{ width: '33.3%' }} />
                </div>
              </div>
            ) : (
              /* Tablet & Desktop Stepper */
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
            )}
          </div>
        </div>

        {/* Main Content Layout */}
        <main className="max-w-6xl mx-auto px-3 sm:px-6 pt-3 sm:pt-6">
          <div
            className={`grid gap-4 sm:gap-8 items-start ${
              isDesktop ? 'grid-cols-12' : 'grid-cols-1'
            }`}
          >
            {/* Left Column: Cart Items & Order Form */}
            <div className={`${isDesktop ? 'col-span-7' : 'w-full'} space-y-3.5 sm:space-y-6`}>
              {/* Product Card */}
              <div className="bg-white rounded-xl sm:rounded-2xl border border-[#E6E8EC] p-3.5 sm:p-6 shadow-xs">
                <div className="flex items-center justify-between pb-2.5 sm:pb-4 border-b border-[#E6E8EC]">
                  <h2 className="text-sm sm:text-base font-bold text-[#232323] flex items-center gap-1.5 sm:gap-2">
                    <ShoppingBagIcon className="w-4 h-4 text-[#36499B]" />
                    <span>Cart Items ({quantity})</span>
                  </h2>
                  <span className="text-[10px] sm:text-xs text-[#10B981] font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Instant Delivery
                  </span>
                </div>

                {isMobile ? (
                  /* Mobile Compact Item Layout (side-by-side artwork + details) */
                  <div className="pt-3 flex gap-3">
                    <div className="w-20 h-24 rounded-lg overflow-hidden border border-[#E6E8EC] shrink-0 bg-slate-900 relative">
                      <img
                        src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/template/%C3%A2%C2%80%C2%94Pngtree%C3%A2%C2%80%C2%94coffee+preparation+with+an+espresso_19835817-dcffeb6dfec3b264e54764b031a040a1.png"
                        alt="Coffee Lover Pass"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 right-1 text-[9px] bg-black/60 text-white px-1.5 py-0.2 rounded font-medium">
                        PASS
                      </span>
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] font-semibold text-[#2772F0] uppercase tracking-wider block">
                          Season 2026
                        </span>
                        <h3 className="text-xs font-bold text-[#232323] leading-snug line-clamp-2">
                          Coffee Lover Pass 05 · Season Pass
                        </h3>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs font-bold text-[#36499B]">
                          ¥{unitPrice.toLocaleString()}
                        </span>

                        {/* Quantity Stepper */}
                        <div className="flex items-center border border-[#E6E8EC] rounded bg-slate-50 p-0.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                            className="w-6 h-6 p-0 flex items-center justify-center rounded bg-white text-slate-700 disabled:opacity-40 border-slate-200"
                            disabled={quantity <= 1}
                          >
                            <MinusIcon className="w-2.5 h-2.5" />
                          </Button>
                          <span className="w-7 text-center text-xs font-bold text-[#232323]">{quantity}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            data-demo="checkout-qty-plus"
                            onClick={() => setQuantity(quantity + 1)}
                            className="w-6 h-6 p-0 flex items-center justify-center rounded bg-white text-slate-700 border-slate-200"
                          >
                            <PlusIcon className="w-2.5 h-2.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Tablet & Desktop Layout */
                  <div className="pt-5 flex flex-row gap-5">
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

                        <div className="flex items-center border border-[#E6E8EC] rounded-md bg-slate-50 p-0.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                            className="w-7 h-7 p-0 flex items-center justify-center rounded bg-white text-slate-700 disabled:opacity-40 border-slate-200"
                            disabled={quantity <= 1}
                          >
                            <MinusIcon className="w-3 h-3" />
                          </Button>
                          <span className="w-9 text-center text-xs font-bold text-[#232323]">{quantity}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            data-demo="checkout-qty-plus"
                            onClick={() => setQuantity(quantity + 1)}
                            className="w-7 h-7 p-0 flex items-center justify-center rounded bg-white text-slate-700 border-slate-200"
                          >
                            <PlusIcon className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Order Notes / Beneficiary Address */}
              <div className="bg-white rounded-xl sm:rounded-2xl border border-[#E6E8EC] p-3.5 sm:p-6 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#232323] flex items-center gap-1.5">
                    <FileTextIcon className="w-3.5 h-3.5 text-[#36499B]" />
                    <span>Order Notes & Handle</span>
                  </label>
                  <span className="text-[11px] text-slate-400">Optional</span>
                </div>
                <Input
                  value={orderNotes}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setOrderNotes(e.target.value)}
                  placeholder="Enter community handle or specific instructions..."
                  className="w-full text-xs"
                />
              </div>

              {/* Promo Code Input */}
              <div className="bg-white rounded-xl sm:rounded-2xl border border-[#E6E8EC] p-3.5 sm:p-6 shadow-xs space-y-2.5">
                <label className="text-xs font-bold text-[#232323] flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#2772F0]" />
                  <span>Promo Code & Discounts</span>
                </label>
                <div className="flex gap-2">
                  <Input
                    value={promoCode}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPromoCode(e.target.value)}
                    placeholder="e.g. WELCOME2026"
                    className="flex-1 text-xs uppercase font-mono"
                  />
                  <Button
                    variant="outline"
                    onClick={() => {
                      if (promoCode.trim()) {
                        setAppliedPromo(promoCode.trim().toUpperCase())
                        setDiscountAmount(480)
                        setPromoCode('')
                      }
                    }}
                    className="px-3 text-xs font-bold shrink-0"
                  >
                    Apply
                  </Button>
                </div>

                {appliedPromo && (
                  <div className="flex items-center justify-between p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <SparklesIcon className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="font-semibold truncate text-[11px] sm:text-xs">{appliedPromo}</span>
                      <span className="text-emerald-600 font-normal shrink-0 text-[11px]">(-¥480)</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setAppliedPromo(null)
                        setDiscountAmount(0)
                      }}
                      className="p-1 h-auto text-emerald-700 hover:text-emerald-900 border-transparent bg-transparent"
                    >
                      <CloseIcon className="w-3 h-3" />
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Order Summary & Action */}
            <div className={`${isDesktop ? 'col-span-5' : 'w-full'} space-y-3.5 sm:space-y-6`}>
              <div className="bg-white rounded-xl sm:rounded-2xl border border-[#E6E8EC] p-3.5 sm:p-6 shadow-xs space-y-3.5 sm:space-y-5 sticky top-20">
                <h3 className="text-sm sm:text-base font-bold text-[#232323] border-b border-[#E6E8EC] pb-2.5 sm:pb-3">
                  Order Summary
                </h3>

                <div className="space-y-2 text-xs text-slate-600">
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
                  <div className="h-px bg-[#E6E8EC] my-1.5" />
                  <div className="flex justify-between items-baseline text-sm sm:text-base font-bold text-[#232323]">
                    <span>Total Amount</span>
                    <span className="text-lg sm:text-2xl text-[#36499B]">¥{total.toLocaleString()}</span>
                  </div>
                </div>

                {/* CheckBox: Terms Agreement */}
                <div className="pt-1">
                  <CheckBox
                    checked={termsAgreed}
                    onChange={(e) => setTermsAgreed(e.target.checked)}
                    label={
                      <span className="text-[11px] sm:text-xs text-slate-600 leading-tight">
                        I agree to the <span className="text-[#2772F0] underline">Terms of Service</span> and{' '}
                        <span className="text-[#2772F0] underline">Guidelines</span>.
                      </span>
                    }
                  />
                </div>

                {/* Action Button (Hidden on mobile if bottom dock is active) */}
                {!isMobile && (
                  <Button
                    id="btn-to-payment"
                    data-demo="checkout-continue"
                    disabled={!termsAgreed}
                    onClick={goToPayment}
                    className="w-full py-3 px-4 rounded-lg font-medium text-sm text-white bg-[#36499B] hover:bg-[#2c3d80] shadow-sm flex items-center justify-center gap-2"
                  >
                    <span>Continue to Payment</span>
                    <ArrowRightIcon className="w-4 h-4" />
                  </Button>
                )}

                <div className="text-center">
                  <span className="text-[10px] sm:text-[11px] text-slate-400">
                    You won't be charged until the final confirmation step.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Mobile Sticky Action Dock */}
        {isMobile && (
          <div className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-[#E6E8EC] p-3 shadow-lg z-30 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Total Amount</span>
              <span className="text-base font-bold text-[#36499B] leading-none">
                ¥{total.toLocaleString()}
              </span>
            </div>
            <Button
              id="mobile-btn-to-payment"
              data-demo="checkout-continue"
              disabled={!termsAgreed}
              onClick={goToPayment}
              className="py-2.5 px-5 rounded-lg font-medium text-xs text-white bg-[#36499B] hover:bg-[#2c3d80] shadow-sm flex items-center justify-center gap-1.5 shrink-0"
            >
              <span>Continue</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </Button>
          </div>
        )}
      </div>
    </ScalablyUIProvider>
  )
}
