import React, { useState } from 'react'
import {
  ArrowLeftIcon,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CheckBox,
  CheckIcon,
  DigitalCardIcon,
  InfoIcon,
  Input,
  LockIcon,
  ScalablyUIProvider,
  ShieldIcon,
  SparklesIcon,
  WalletIcon
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import {
  CHECKOUT_FLOW_FRAMES,
  checkoutTotal,
  loadCheckoutFlowState,
  saveCheckoutFlowState
} from '../checkoutFlowState'
import { navigateLabFlow } from '../labFlowNav'

export default function FlowCheckoutPaymentFrame() {
  const { containerRef, isMobile, isTablet, isDesktop } = useArtboardDevice()
  const cart = loadCheckoutFlowState()

  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple' | 'wallet'>(cart.paymentMethod)
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242')
  const [cardExpiry, setCardExpiry] = useState('12/28')
  const [cardCvc, setCardCvc] = useState('888')
  const [cardName, setCardName] = useState('TAKAHASHI REN')
  const [saveCard, setSaveCard] = useState(true)
  const [isProcessing, setIsProcessing] = useState(false)
  const [summaryExpanded, setSummaryExpanded] = useState(false)

  const amount = checkoutTotal(cart)

  const goBackToCart = () => navigateLabFlow(CHECKOUT_FLOW_FRAMES.cart)

  const handlePay = () => {
    if (isProcessing) return
    setIsProcessing(true)
    saveCheckoutFlowState({ paymentMethod })
    window.setTimeout(() => {
      setIsProcessing(false)
      navigateLabFlow(CHECKOUT_FLOW_FRAMES.success)
    }, 1200)
  }

  return (
    <ScalablyUIProvider>
      <div
        ref={containerRef}
        className={`min-h-screen bg-[#F8FAFC] text-[#232323] font-sans antialiased overflow-x-hidden select-none ${
          isMobile ? 'pb-28' : 'pb-16'
        }`}
      >
        {/* Top Header */}
        <header className="bg-white border-b border-[#E6E8EC] sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-3 sm:px-6 h-12 sm:h-14 flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <Button
                variant="outline"
                size="sm"
                data-demo="checkout-back-cart"
                onClick={goBackToCart}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-600 rounded-md border-slate-200"
              >
                <ArrowLeftIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Back to Cart</span>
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
                  {isMobile ? 'Payment' : 'Payment Processing'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-[#22BC4D] shrink-0">
              <ShieldIcon className="w-3.5 h-3.5" />
              <span className="font-medium text-[11px] sm:text-xs">
                {isMobile ? 'PCI-DSS' : 'PCI-DSS Level 1'}
              </span>
            </div>
          </div>
        </header>

        {/* Stepper Navigation */}
        <div className="bg-white border-b border-[#E6E8EC] py-2 sm:py-3 shadow-2xs">
          <div className="max-w-6xl mx-auto px-3 sm:px-6">
            {isMobile ? (
              /* Mobile Stepper: 66.6% progress line + Step label */
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#36499B] flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full bg-[#36499B] text-white flex items-center justify-center text-[10px]">
                      2
                    </span>
                    <span>2. Payment Details</span>
                  </span>
                  <span className="text-[11px] font-medium text-slate-400">Step 2 of 3</span>
                </div>
                <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[#36499B] rounded-full" style={{ width: '66.6%' }} />
                </div>
              </div>
            ) : (
              /* Desktop & Tablet Stepper */
              <div className="flex items-center justify-center max-w-xl mx-auto">
                {/* Step 1: Cart (Done) */}
                <div className="flex items-center gap-2 text-[#22BC4D]">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 text-[#22BC4D] flex items-center justify-center text-xs font-bold">
                    <CheckIcon className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span className="text-xs font-medium">1. Cart & Review</span>
                </div>

                <div className="flex-1 h-0.5 mx-3 bg-[#22BC4D]" />

                {/* Step 2: Payment (Active) */}
                <div className="flex items-center gap-2 text-[#36499B]">
                  <div className="w-6 h-6 rounded-full bg-[#36499B] text-white flex items-center justify-center text-xs font-bold ring-4 ring-[#36499B]/10">
                    2
                  </div>
                  <span className="text-xs font-semibold tracking-tight">2. Payment</span>
                </div>

                <div className="flex-1 h-0.5 mx-3 bg-[#E6E8EC]" />

                {/* Step 3: Success */}
                <div className="flex items-center gap-2 text-slate-400">
                  <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-xs font-medium">
                    3
                  </div>
                  <span className="text-xs font-medium">3. Success</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Content Layout */}
        <main className={`max-w-6xl mx-auto ${isMobile ? 'p-3 space-y-4' : 'px-4 sm:px-6 pt-6'}`}>
          {/* Mobile Order Summary Collapsible (Saves vertical space) */}
          {isMobile && (
            <div className="bg-white rounded-xl border border-[#E6E8EC] p-3 shadow-2xs">
              <div
                className="flex items-center justify-between cursor-pointer"
                onClick={() => setSummaryExpanded(!summaryExpanded)}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-700">Order Summary</span>
                  <span className="text-[11px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-mono">
                    1 item
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-[#36499B]">¥{amount.toLocaleString()}</span>
                  <span className="text-xs text-slate-400">{summaryExpanded ? '▲' : '▼'}</span>
                </div>
              </div>

              {summaryExpanded && (
                <div className="mt-3 pt-3 border-t border-[#E6E8EC] space-y-2 text-xs">
                  <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
                    <img
                      src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/template/%C3%A2%C2%80%C2%94Pngtree%C3%A2%C2%80%C2%94coffee+preparation+with+an+espresso_19835817-dcffeb6dfec3b264e54764b031a040a1.png"
                      alt="Coffee Lover Pass"
                      className="w-10 h-12 object-cover rounded border border-[#E6E8EC]"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-[#232323]">Coffee Lover Pass 05</div>
                      <div className="text-[11px] text-slate-500">Qty: 1 · Season Pass</div>
                    </div>
                    <div className="font-semibold text-slate-800">¥4,800</div>
                  </div>
                  <div className="flex justify-between text-slate-600 text-[11px]">
                    <span>Item Subtotal</span>
                    <span>¥4,800</span>
                  </div>
                  <div className="flex justify-between text-[#22BC4D] text-[11px]">
                    <span>Discount (WELCOME2026)</span>
                    <span>-¥480</span>
                  </div>
                  <div className="flex justify-between text-slate-600 text-[11px]">
                    <span>Processing Fee</span>
                    <span className="text-[#22BC4D] font-medium">Free</span>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className={isMobile ? 'space-y-4' : 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-start'}>
            {/* Payment Method Selector & Inputs */}
            <div className={isMobile ? 'space-y-4' : 'lg:col-span-7 space-y-6'}>
              <div className="bg-white rounded-xl border border-[#E6E8EC] p-4 sm:p-6 shadow-2xs space-y-4">
                <h2 className="text-sm sm:text-base font-semibold text-[#232323] flex items-center gap-2">
                  <DigitalCardIcon className="w-4 h-4 text-[#36499B]" />
                  <span>Choose Payment Method</span>
                </h2>

                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  <Button
                    variant={paymentMethod === 'card' ? 'default' : 'outline'}
                    data-demo="checkout-pay-card"
                    onClick={() => setPaymentMethod('card')}
                    className={`h-auto py-2.5 sm:py-3.5 px-2 flex flex-col items-center gap-1 rounded-lg text-center transition-all ${
                      paymentMethod === 'card'
                        ? 'bg-[#36499B] text-white shadow-xs'
                        : 'border-[#E6E8EC] text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <DigitalCardIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="text-[11px] sm:text-xs font-medium">Card</span>
                  </Button>

                  <Button
                    variant={paymentMethod === 'apple' ? 'default' : 'outline'}
                    data-demo="checkout-pay-apple"
                    onClick={() => setPaymentMethod('apple')}
                    className={`h-auto py-2.5 sm:py-3.5 px-2 flex flex-col items-center gap-1 rounded-lg text-center transition-all ${
                      paymentMethod === 'apple'
                        ? 'bg-[#36499B] text-white shadow-xs'
                        : 'border-[#E6E8EC] text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-sm sm:text-base font-bold leading-none"></span>
                    <span className="text-[11px] sm:text-xs font-medium">Apple Pay</span>
                  </Button>

                  <Button
                    variant={paymentMethod === 'wallet' ? 'default' : 'outline'}
                    onClick={() => setPaymentMethod('wallet')}
                    className={`h-auto py-2.5 sm:py-3.5 px-2 flex flex-col items-center gap-1 rounded-lg text-center transition-all ${
                      paymentMethod === 'wallet'
                        ? 'bg-[#36499B] text-white shadow-xs'
                        : 'border-[#E6E8EC] text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <WalletIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="text-[11px] sm:text-xs font-medium">Web3</span>
                  </Button>
                </div>

                {/* Card Inputs */}
                {paymentMethod === 'card' && (
                  <div className="pt-3 space-y-3.5 border-t border-[#E6E8EC]">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Card Number
                      </label>
                      <div className="relative">
                        <Input
                          type="text"
                          value={cardNumber}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCardNumber(e.target.value)}
                          className="font-mono text-xs pr-16 h-9"
                        />
                        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
                          <span className="px-1 py-0.2 rounded bg-blue-100 text-[#36499B] font-bold text-[9px]">
                            VISA
                          </span>
                          <span className="px-1 py-0.2 rounded bg-red-100 text-red-600 font-bold text-[9px]">
                            MC
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Expiry (MM/YY)
                        </label>
                        <Input
                          type="text"
                          value={cardExpiry}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCardExpiry(e.target.value)}
                          placeholder="MM/YY"
                          className="font-mono text-xs h-9"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Security CVC
                        </label>
                        <Input
                          type="password"
                          maxLength={4}
                          value={cardCvc}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCardCvc(e.target.value)}
                          placeholder="•••"
                          className="font-mono text-xs h-9"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Name on Card
                      </label>
                      <Input
                        type="text"
                        value={cardName}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCardName(e.target.value)}
                        className="uppercase text-xs h-9"
                      />
                    </div>

                    <div className="pt-1">
                      <CheckBox
                        checked={saveCard}
                        onChange={(e) => setSaveCard(e.target.checked)}
                        label="Save card securely for 1-click checkout"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod !== 'card' && (
                  <div className="p-6 text-center bg-slate-50 rounded-lg border border-dashed border-[#E6E8EC] space-y-1.5">
                    <p className="text-xs font-medium text-slate-700">
                      Redirecting to {paymentMethod === 'apple' ? 'Apple Pay authentication' : 'MetaMask / WalletConnect'}
                    </p>
                    <p className="text-[11px] text-slate-400">Total payable: ¥{amount.toLocaleString()}</p>
                  </div>
                )}
              </div>

              {/* Security Banner */}
              <div className="p-3 sm:p-4 rounded-xl bg-blue-50/60 border border-blue-100 flex items-start gap-2.5 text-xs text-blue-900">
                <ShieldIcon className="w-4 h-4 text-[#2772F0] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Guaranteed Authentic Membership Pass</span>
                  <p className="text-blue-700/80 text-[11px] mt-0.5">
                    Upon payment completion, your pass token is instantly assigned to your Lumaris profile.
                  </p>
                </div>
              </div>
            </div>

            {/* Desktop / Tablet Right Column: Order Summary */}
            {!isMobile && (
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white rounded-xl border border-[#E6E8EC] p-5 sm:p-6 shadow-2xs space-y-5 sticky top-20">
                  <h3 className="text-sm sm:text-base font-semibold text-[#232323] border-b border-[#E6E8EC] pb-3">
                    Payment Summary
                  </h3>

                  <div className="flex items-center gap-3 pb-3 border-b border-[#E6E8EC]">
                    <img
                      src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/template/%C3%A2%C2%80%C2%94Pngtree%C3%A2%C2%80%C2%94coffee+preparation+with+an+espresso_19835817-dcffeb6dfec3b264e54764b031a040a1.png"
                      alt="Coffee Lover Pass"
                      className="w-12 h-16 object-cover rounded-lg border border-[#E6E8EC]"
                    />
                    <div className="flex-1">
                      <h4 className="text-xs font-semibold text-[#232323]">Coffee Lover Pass 05</h4>
                      <span className="text-[11px] text-slate-500">Qty: 1 · Season Pass</span>
                      <div className="text-xs font-semibold text-[#36499B] mt-1">¥4,320</div>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs text-slate-600">
                    <div className="flex justify-between">
                      <span>Item Subtotal</span>
                      <span className="font-medium text-[#232323]">¥4,800</span>
                    </div>
                    <div className="flex justify-between text-[#22BC4D]">
                      <span>Discount (WELCOME2026)</span>
                      <span className="font-medium">-¥480</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Processing Fee</span>
                      <span className="font-medium text-[#22BC4D]">Free</span>
                    </div>
                    <div className="h-px bg-[#E6E8EC] my-2" />
                    <div className="flex justify-between text-sm sm:text-base font-semibold text-[#232323]">
                      <span>Total Charged</span>
                      <span className="text-lg text-[#36499B]">¥{amount.toLocaleString()}</span>
                    </div>
                  </div>

                  <Button
                    variant="default"
                    data-demo="checkout-pay"
                    disabled={isProcessing}
                    onClick={handlePay}
                    className="w-full py-3 h-auto font-medium text-sm text-white bg-[#36499B] hover:bg-[#2c3d80] disabled:bg-slate-300 transition-all shadow-xs flex items-center justify-center gap-2 rounded-lg"
                  >
                    {isProcessing ? (
                      <span>Authorizing Payment...</span>
                    ) : (
                      <>
                        <LockIcon className="w-3.5 h-3.5" />
                        <span>Pay ¥{amount.toLocaleString()} Now</span>
                      </>
                    )}
                  </Button>

                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                    <LockIcon className="w-3 h-3 text-[#22BC4D]" />
                    <span>256-Bit SSL Encrypted Checkout</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>

        {/* Mobile Sticky Bottom Action Dock */}
        {isMobile && (
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#E6E8EC] p-3 shadow-lg z-30">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] text-slate-500 block leading-tight">Total to Pay</span>
                <span className="text-base font-bold text-[#36499B]">¥{amount.toLocaleString()}</span>
              </div>
              <Button
                variant="default"
                data-demo="checkout-pay"
                disabled={isProcessing}
                onClick={handlePay}
                className="flex-1 py-2.5 h-auto text-xs font-semibold bg-[#36499B] text-white rounded-lg flex items-center justify-center gap-1.5 shadow-xs"
              >
                {isProcessing ? (
                  <span>Authorizing...</span>
                ) : (
                  <>
                    <LockIcon className="w-3.5 h-3.5" />
                    <span>Pay ¥{amount.toLocaleString()}</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </ScalablyUIProvider>
  )
}
