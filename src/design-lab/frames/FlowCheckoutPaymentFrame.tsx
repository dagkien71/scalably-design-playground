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
  CreditCard,
  Globe,
  HelpCircle,
  Info,
  Lock,
  Shield,
  ShieldCheck,
  Sparkles,
  Wallet
} from 'lucide-react'

const PRIMARY = '#36499B'
const INFO = '#2772F0'
const TEXT = '#232323'
const BORDER = '#E6E8EC'
const SUCCESS = '#10B981'

export default function FlowCheckoutPaymentFrame() {
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple' | 'wallet'>('card')
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242')
  const [cardExpiry, setCardExpiry] = useState('12/28')
  const [cardCvc, setCardCvc] = useState('888')
  const [cardName, setCardName] = useState('TAKAHASHI REN')
  const [saveCard, setSaveCard] = useState(true)
  const [isProcessing, setIsProcessing] = useState(false)

  const amount = 4320

  const handlePay = () => {
    setIsProcessing(true)
    setTimeout(() => {
      setIsProcessing(false)
      alert('Payment authorized! Proceeding to Confirmation...')
    }, 1200)
  }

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
                <span>Back to Cart</span>
              </button>
              <div className="h-4 w-px bg-slate-200" />
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-[#36499B] text-white flex items-center justify-center text-[11px] font-bold">
                  L
                </div>
                <span className="text-xs font-semibold text-slate-700">Lumaris Community</span>
                <span className="text-slate-400 text-xs">/</span>
                <span className="text-xs font-semibold text-[#36499B]">Payment Processing</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#10B981]">
              <ShieldCheck className="w-4 h-4" />
              <span className="font-semibold">PCI-DSS Level 1 Compliant</span>
            </div>
          </div>
        </header>

        {/* Stepper Navigation */}
        <div className="bg-white border-b border-[#E6E8EC] py-3 shadow-2xs">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-center max-w-xl mx-auto">
              {/* Step 1: Cart (Done) */}
              <div className="flex items-center gap-2 text-[#10B981]">
                <div className="w-7 h-7 rounded-full bg-emerald-100 text-[#10B981] flex items-center justify-center text-xs font-bold">
                  <Check className="w-4 h-4 stroke-[2.5]" />
                </div>
                <span className="text-xs font-semibold">1. Cart & Review</span>
              </div>

              <div className="flex-1 h-0.5 mx-3 bg-[#10B981]" />

              {/* Step 2: Payment (Active) */}
              <div className="flex items-center gap-2 text-[#36499B]">
                <div className="w-7 h-7 rounded-full bg-[#36499B] text-white flex items-center justify-center text-xs font-bold ring-4 ring-[#36499B]/10">
                  2
                </div>
                <span className="text-xs font-bold tracking-tight">2. Payment</span>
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
            {/* Left Column: Payment Form (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Payment Method Selector */}
              <div className="bg-white rounded-2xl border border-[#E6E8EC] p-6 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-[#232323] flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-[#36499B]" />
                  <span>Choose Payment Method</span>
                </h2>

                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-4 rounded-xl border text-center transition-all flex flex-col items-center gap-2 ${
                      paymentMethod === 'card'
                        ? 'border-[#36499B] bg-[#36499B]/5 text-[#36499B] ring-2 ring-[#36499B]/20 font-bold'
                        : 'border-[#E6E8EC] hover:bg-slate-50 text-slate-700 font-medium'
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                    <span className="text-xs">Credit Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('apple')}
                    className={`p-4 rounded-xl border text-center transition-all flex flex-col items-center gap-2 ${
                      paymentMethod === 'apple'
                        ? 'border-[#36499B] bg-[#36499B]/5 text-[#36499B] ring-2 ring-[#36499B]/20 font-bold'
                        : 'border-[#E6E8EC] hover:bg-slate-50 text-slate-700 font-medium'
                    }`}
                  >
                    <div className="w-5 h-5 flex items-center justify-center font-bold text-sm"></div>
                    <span className="text-xs">Apple Pay</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('wallet')}
                    className={`p-4 rounded-xl border text-center transition-all flex flex-col items-center gap-2 ${
                      paymentMethod === 'wallet'
                        ? 'border-[#36499B] bg-[#36499B]/5 text-[#36499B] ring-2 ring-[#36499B]/20 font-bold'
                        : 'border-[#E6E8EC] hover:bg-slate-50 text-slate-700 font-medium'
                    }`}
                  >
                    <Wallet className="w-5 h-5" />
                    <span className="text-xs">Web3 Wallet</span>
                  </button>
                </div>

                {/* Card Inputs */}
                {paymentMethod === 'card' && (
                  <div className="pt-4 space-y-4 border-t border-[#E6E8EC]">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Card Number
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={e => setCardNumber(e.target.value)}
                          className="w-full text-xs font-mono px-3.5 py-2.5 rounded-xl border border-[#E6E8EC] focus:outline-none focus:ring-2 focus:ring-[#36499B]/20 focus:border-[#36499B]"
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                          <span className="px-1.5 py-0.5 rounded bg-blue-100 text-[#36499B] font-bold text-[10px]">
                            VISA
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-600 font-bold text-[10px]">
                            MC
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Expiry Date (MM/YY)
                        </label>
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={e => setCardExpiry(e.target.value)}
                          placeholder="MM/YY"
                          className="w-full text-xs font-mono px-3.5 py-2.5 rounded-xl border border-[#E6E8EC] focus:outline-none focus:ring-2 focus:ring-[#36499B]/20 focus:border-[#36499B]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Security Code (CVC)
                        </label>
                        <input
                          type="password"
                          maxLength={4}
                          value={cardCvc}
                          onChange={e => setCardCvc(e.target.value)}
                          placeholder="•••"
                          className="w-full text-xs font-mono px-3.5 py-2.5 rounded-xl border border-[#E6E8EC] focus:outline-none focus:ring-2 focus:ring-[#36499B]/20 focus:border-[#36499B]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Name on Card
                      </label>
                      <input
                        type="text"
                        value={cardName}
                        onChange={e => setCardName(e.target.value)}
                        className="w-full text-xs uppercase px-3.5 py-2.5 rounded-xl border border-[#E6E8EC] focus:outline-none focus:ring-2 focus:ring-[#36499B]/20 focus:border-[#36499B]"
                      />
                    </div>

                    <label className="flex items-center gap-2 pt-1 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={saveCard}
                        onChange={e => setSaveCard(e.target.checked)}
                        className="rounded text-[#36499B] focus:ring-[#36499B]"
                      />
                      <span>Save card securely for future 1-click checkout</span>
                    </label>
                  </div>
                )}

                {paymentMethod !== 'card' && (
                  <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-[#E6E8EC] space-y-2">
                    <p className="text-xs font-semibold text-slate-700">
                      You will be redirected to {paymentMethod === 'apple' ? 'Apple Pay biometric authorization' : 'MetaMask / WalletConnect'}
                    </p>
                    <p className="text-[11px] text-slate-400">Total payable: ¥{amount.toLocaleString()}</p>
                  </div>
                )}
              </div>

              {/* Security Banner */}
              <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100 flex items-start gap-3 text-xs text-blue-900">
                <Shield className="w-5 h-5 text-[#2772F0] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Guaranteed Authentic Membership Pass</span>
                  <p className="text-blue-700/80 text-[11px] mt-0.5">
                    Upon payment completion, your pass token is instantly assigned to your Lumaris profile.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Order Recap & Pay Button (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-2xl border border-[#E6E8EC] p-6 shadow-sm space-y-5 sticky top-20">
                <h3 className="text-base font-bold text-[#232323] border-b border-[#E6E8EC] pb-3">
                  Payment Summary
                </h3>

                <div className="flex items-center gap-3 pb-3 border-b border-[#E6E8EC]">
                  <img
                    src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/template/%C3%A2%C2%80%C2%94Pngtree%C3%A2%C2%80%C2%94coffee+preparation+with+an+espresso_19835817-dcffeb6dfec3b264e54764b031a040a1.png"
                    alt="Coffee Lover Pass"
                    className="w-12 h-16 object-cover rounded-lg border border-[#E6E8EC]"
                  />
                  <div className="flex-1">
                    <h4 className="text-xs font-bold text-[#232323]">Coffee Lover Pass 05</h4>
                    <span className="text-[11px] text-slate-500">Qty: 1 · Season Pass</span>
                    <div className="text-xs font-bold text-[#36499B] mt-1">¥4,320</div>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Item Subtotal</span>
                    <span className="font-semibold text-[#232323]">¥4,800</span>
                  </div>
                  <div className="flex justify-between text-[#10B981]">
                    <span>Discount (WELCOME2026)</span>
                    <span className="font-semibold">-¥480</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Processing Fee</span>
                    <span className="font-semibold text-[#10B981]">Free</span>
                  </div>
                  <div className="h-px bg-[#E6E8EC] my-2" />
                  <div className="flex justify-between text-base font-bold text-[#232323]">
                    <span>Total Charged</span>
                    <span className="text-xl text-[#36499B]">¥{amount.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  type="button"
                  id="btn-pay-now"
                  disabled={isProcessing}
                  onClick={handlePay}
                  className="w-full py-3.5 px-4 rounded-xl font-bold text-sm text-white bg-[#36499B] hover:bg-[#2c3d80] disabled:bg-slate-300 transition-all shadow-md shadow-[#36499B]/20 flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <span>Authorizing Payment...</span>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Pay ¥{amount.toLocaleString()} Now</span>
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400">
                  <Lock className="w-3 h-3 text-[#10B981]" />
                  <span>256-Bit SSL Encrypted Checkout</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ScalablyUIProvider>
  )
}
