import React, { useMemo, useState, useEffect } from 'react'
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  LoadingSpinner,
  ScalablyUIProvider
} from '@scalably/ui'
import {
  AlertCircle,
  ArrowLeft,
  Bold,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  CreditCard,
  FileText,
  Gift,
  HelpCircle,
  Italic,
  Link as LinkIcon,
  Lock,
  Minus,
  Percent,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Upload,
  X
} from 'lucide-react'
import { LabModal } from '../labPortal'

const PRIMARY = '#36499B'
const INFO = '#2772F0'
const SUCCESS = '#10B981'
const WARNING = '#F59E0B'
const ERROR = '#EF4444'
const PURPLE = '#7C3AED'

export default function CheckoutV3Frame() {
  // Product state
  const [productTitle] = useState('Coffee Lover Pass 05 · Season Pass')
  const [unitPrice, setUnitPrice] = useState(4800)
  const [quantity, setQuantity] = useState(1)

  // Promo code
  const [promoCode, setPromoCode] = useState('SCALABLY')
  const [discountPercent, setDiscountPercent] = useState(20)
  const [promoMessage, setPromoMessage] = useState<string | null>('Promo code applied: 20% discount')
  const [promoError, setPromoError] = useState(false)

  // Agreement
  const [agreed, setAgreed] = useState(true)

  // Rating & Review (Interactive star rating)
  const [userRating, setUserRating] = useState(5)
  const [ratingHover, setRatingHover] = useState(0)

  // Countdown timer (15 minutes offer reservation with progress)
  const [timeLeft, setTimeLeft] = useState(872)
  const totalDuration = 900 // 15 mins

  useEffect(() => {
    if (timeLeft <= 0) return
    const timer = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000)
    return () => clearInterval(timer)
  }, [timeLeft])

  const formatCountdown = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const progressPercent = Math.round((timeLeft / totalDuration) * 100)

  // File upload state (payment slip / verification)
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; size: string }[]>([
    { name: 'payment_slip_bank_transfer.png', size: '142.4 KB' }
  ])
  const [isDragOver, setIsDragOver] = useState(false)

  // Order state
  const [submitting, setSubmitting] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)

  // BlockEditor rich notes
  const [orderNote, setOrderNote] = useState('Please assign the NFT token to primary Scalably wallet on mint.')
  const [boldActive, setBoldActive] = useState(false)
  const [italicActive, setItalicActive] = useState(false)

  // Calculations
  const subtotal = unitPrice * quantity
  const discountAmount = Math.round((subtotal * discountPercent) / 100)
  const taxableAmount = Math.max(0, subtotal - discountAmount)
  const tax = Math.round(taxableAmount * 0.1) // 10% consumption tax
  const total = taxableAmount + tax

  const handleApplyPromo = () => {
    const code = promoCode.trim().toUpperCase()
    if (!code) return
    if (code === 'SCALABLY' || code === 'VIP20' || code === 'WELCOME') {
      setDiscountPercent(20)
      setPromoMessage('Promo code applied: 20% discount')
      setPromoError(false)
    } else if (code === 'FREE') {
      setDiscountPercent(100)
      setPromoMessage('Promo code applied: 100% complimentary pass')
      setPromoError(false)
    } else {
      setPromoError(true)
      setPromoMessage('Invalid or expired promotion code')
      setDiscountPercent(0)
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || !files.length) return
    const newItems = Array.from(files).map((f) => ({
      name: f.name,
      size: `${(f.size / 1024).toFixed(1)} KB`
    }))
    setUploadedFiles([...uploadedFiles, ...newItems])
  }

  const handleRemoveFile = (index: number) => {
    setUploadedFiles(uploadedFiles.filter((_, i) => i !== index))
  }

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!agreed) return
    setSubmitting(true)
    setTimeout(() => {
      setSubmitting(false)
      setShowSuccessModal(true)
    }, 1000)
  }

  return (
    <ScalablyUIProvider>
      <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] font-sans antialiased flex flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-[#E2E8F0] px-4 md:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              id="goBack"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A] px-2.5 py-1.5 rounded-lg hover:bg-[#F1F5F9] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <div className="h-4 w-[1px] bg-[#CBD5E1]" />
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#36499B]/10 flex items-center justify-center text-[#36499B] font-semibold text-xs">
                L
              </div>
              <span className="text-sm font-semibold text-[#0F172A]">Lumaris Community</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#E0E7FF] text-[#36499B] font-medium hidden sm:inline-block">
                Secure Checkout v3
              </span>
            </div>
          </div>

          {/* Reservation Countdown Pill with mini bar */}
          <div className="flex items-center gap-2.5 bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] px-3.5 py-1.5 rounded-full text-xs font-semibold shadow-xs">
            <Clock className="w-3.5 h-3.5 animate-pulse text-[#D97706]" />
            <span>Reserved: {formatCountdown(timeLeft)}</span>
            <div className="w-12 h-1.5 bg-[#FDE68A] rounded-full overflow-hidden hidden sm:block">
              <div
                className="h-full bg-[#D97706] rounded-full transition-all duration-1000"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl md:text-2xl font-bold text-[#0F172A] tracking-tight">
                  Order Confirmation
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#7C3AED] text-xs font-semibold">
                  v3 Redesign
                </span>
              </div>
              <p className="text-sm text-[#64748B] mt-1">
                Complete your membership pass order to unlock immediate community perks.
              </p>
            </div>
          </div>

          <form onSubmit={handleCheckoutSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* Left Column: Product & Details (7 Cols) */}
              <div className="lg:col-span-7 space-y-6">
                {/* 1. Review Product Card */}
                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 md:p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#F1F5F9]">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#36499B] text-white text-xs font-bold">
                        1
                      </span>
                      <h2 className="text-base font-bold text-[#0F172A]">Review Product</h2>
                    </div>
                    <span className="text-xs text-[#059669] font-semibold bg-[#ECFDF5] px-2.5 py-0.5 rounded-full">
                      In Stock
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                    {/* Product Image preview */}
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-gradient-to-br from-[#36499B] via-[#7C3AED] to-[#2772F0] flex items-center justify-center text-white shrink-0 shadow-sm relative">
                      <Gift className="w-9 h-9 opacity-90" />
                      <span className="absolute bottom-1 right-1 bg-black/50 text-[9px] px-1 rounded font-mono font-bold">
                        PASS
                      </span>
                    </div>

                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-[#0F172A] truncate">
                            {productTitle}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-[#ECFDF5] text-[#059669]">
                              Official Pass
                            </span>
                            <span className="text-xs text-[#64748B]">Digital Access Card</span>
                          </div>
                        </div>

                        {/* Quantity Counter */}
                        <div className="flex items-center border border-[#CBD5E1] rounded-lg bg-white overflow-hidden shrink-0 shadow-xs">
                          <button
                            type="button"
                            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                            disabled={quantity <= 1}
                            className="px-2.5 py-1.5 text-xs text-[#64748B] hover:bg-[#F1F5F9] disabled:opacity-40"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-3 text-xs font-bold text-[#0F172A]">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => setQuantity((q) => q + 1)}
                            className="px-2.5 py-1.5 text-xs text-[#64748B] hover:bg-[#F1F5F9]"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Pricing Row */}
                      <div className="mt-3 pt-3 border-t border-[#E2E8F0] flex items-baseline justify-between">
                        <div className="text-xs text-[#64748B]">
                          Unit Price: <span className="font-semibold text-[#0F172A]">¥{unitPrice.toLocaleString()}</span>{' '}
                          <span className="text-[10px] text-[#94A3B8]">(Tax Excluded)</span>
                        </div>
                        <div className="text-sm font-bold text-[#36499B]">
                          ¥{(unitPrice * quantity).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Rating Component */}
                  <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs text-[#64748B]">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-[#0F172A]">Community Rating:</span>
                      <div className="flex items-center text-[#F59E0B]">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-4 h-4 cursor-pointer transition-transform hover:scale-125 ${
                              star <= (ratingHover || userRating)
                                ? 'fill-current text-[#F59E0B]'
                                : 'text-[#CBD5E1]'
                            }`}
                            onMouseEnter={() => setRatingHover(star)}
                            onMouseLeave={() => setRatingHover(0)}
                            onClick={() => setUserRating(star)}
                          />
                        ))}
                      </div>
                      <span className="font-bold text-[#0F172A]">{userRating}.0 / 5.0</span>
                    </div>
                    <span className="text-[#94A3B8]">142 Verified Members</span>
                  </div>
                </div>

                {/* 2. Promotion Code Section */}
                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 md:p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <Tag className="w-4 h-4 text-[#36499B]" />
                    <label htmlFor="promoCodeInput" className="text-sm font-bold text-[#0F172A]">
                      Promotion Code
                    </label>
                  </div>
                  <div className="flex gap-2">
                    <input
                      id="promoCodeInput"
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="e.g. SCALABLY or VIP20"
                      className="flex-1 px-4 py-2.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#36499B]/20 focus:border-[#36499B]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="px-5 py-2.5 rounded-xl bg-[#36499B] hover:bg-[#2B397B] text-white font-semibold text-xs transition-colors shadow-sm"
                    >
                      Apply
                    </button>
                  </div>

                  {promoMessage ? (
                    <div
                      className={`mt-2.5 p-2.5 rounded-lg text-xs flex items-center gap-2 ${
                        promoError
                          ? 'bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]'
                          : 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]'
                      }`}
                    >
                      {promoError ? (
                        <AlertCircle className="w-4 h-4 shrink-0" />
                      ) : (
                        <Check className="w-4 h-4 shrink-0" />
                      )}
                      <span>{promoMessage}</span>
                    </div>
                  ) : null}
                </div>

                {/* 3. BlockEditor: Rich Notes */}
                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 md:p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#36499B]" />
                      <label htmlFor="orderNote" className="text-sm font-bold text-[#0F172A]">
                        Order Notes (BlockEditor)
                      </label>
                    </div>
                    <div className="flex items-center gap-1 border border-[#E2E8F0] rounded-lg p-0.5 bg-[#F8FAFC]">
                      <button
                        type="button"
                        onClick={() => setBoldActive(!boldActive)}
                        className={`p-1 rounded text-xs ${
                          boldActive ? 'bg-[#36499B] text-white' : 'text-[#64748B] hover:bg-[#E2E8F0]'
                        }`}
                        title="Bold"
                      >
                        <Bold className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setItalicActive(!italicActive)}
                        className={`p-1 rounded text-xs ${
                          italicActive ? 'bg-[#36499B] text-white' : 'text-[#64748B] hover:bg-[#E2E8F0]'
                        }`}
                        title="Italic"
                      >
                        <Italic className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <textarea
                    id="orderNote"
                    rows={2}
                    value={orderNote}
                    onChange={(e) => setOrderNote(e.target.value)}
                    placeholder="Add special notes or wallet delivery preferences..."
                    className={`w-full px-4 py-2.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#36499B]/20 focus:border-[#36499B] ${
                      boldActive ? 'font-bold' : ''
                    } ${italicActive ? 'italic' : ''}`}
                  />
                </div>

                {/* 4. FileUpload (Optional Document) */}
                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 md:p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Upload className="w-4 h-4 text-[#36499B]" />
                      <label className="text-sm font-bold text-[#0F172A]">
                        Payment Slip / Attachment (FileUpload)
                      </label>
                    </div>
                    <span className="text-[11px] text-[#94A3B8]">PNG, JPG, PDF up to 5MB</span>
                  </div>

                  <label
                    htmlFor="fileUpload"
                    className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                      isDragOver
                        ? 'border-[#36499B] bg-[#EEF2FF]'
                        : 'border-[#CBD5E1] hover:border-[#94A3B8] bg-[#F8FAFC]'
                    }`}
                    onDragOver={(e) => {
                      e.preventDefault()
                      setIsDragOver(true)
                    }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault()
                      setIsDragOver(false)
                      if (e.dataTransfer.files?.length) {
                        const newFiles = Array.from(e.dataTransfer.files).map((f) => ({
                          name: f.name,
                          size: `${(f.size / 1024).toFixed(1)} KB`
                        }))
                        setUploadedFiles([...uploadedFiles, ...newFiles])
                      }
                    }}
                  >
                    <Upload className="w-6 h-6 text-[#94A3B8] mb-1" />
                    <span className="text-xs font-semibold text-[#36499B]">
                      Click to upload or drag and drop
                    </span>
                    <input
                      id="fileUpload"
                      type="file"
                      className="hidden"
                      onChange={handleFileUpload}
                      multiple
                    />
                  </label>

                  {uploadedFiles.length > 0 ? (
                    <div className="mt-3 space-y-1.5">
                      {uploadedFiles.map((file, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between px-3 py-1.5 bg-[#F1F5F9] rounded-lg text-xs"
                        >
                          <span className="text-[#0F172A] font-medium truncate max-w-xs">
                            {file.name} ({file.size})
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveFile(idx)}
                            className="text-[#94A3B8] hover:text-[#DC2626]"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Right Column: Order Summary & Checkout Action (5 Cols) */}
              <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
                <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-2xl p-5 md:p-6 shadow-sm">
                  {/* Terms & Conditions CheckBox */}
                  <div className="mb-5 pb-4 border-b border-[#E2E8F0]">
                    <label className="flex items-start gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={agreed}
                        onChange={(e) => setAgreed(e.target.checked)}
                        className="mt-0.5 rounded text-[#36499B] focus:ring-[#36499B] w-4 h-4 cursor-pointer"
                      />
                      <span className="text-xs text-[#475569] leading-relaxed">
                        I have read and agree with Scalably's{' '}
                        <a
                          href="#terms"
                          onClick={(e) => e.preventDefault()}
                          className="text-[#2772F0] hover:underline font-semibold"
                        >
                          Privacy Policy
                        </a>{' '}
                        and{' '}
                        <a
                          href="#privacy"
                          onClick={(e) => e.preventDefault()}
                          className="text-[#2772F0] hover:underline font-semibold"
                        >
                          Terms of Use
                        </a>
                        .
                      </span>
                    </label>
                  </div>

                  {/* Primary Submit CTA */}
                  <button
                    type="submit"
                    id="getNow"
                    disabled={!agreed || submitting}
                    className="w-full py-3.5 px-6 rounded-xl bg-[#36499B] hover:bg-[#2B397B] text-white font-bold text-sm shadow-md hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 mb-6"
                  >
                    {submitting ? (
                      <>
                        <LoadingSpinner className="w-4 h-4 text-white" />
                        <span>Processing Order...</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>Get Now · ¥{total.toLocaleString()}</span>
                      </>
                    )}
                  </button>

                  {/* Order Summary Breakdowns */}
                  <div>
                    <h2 className="text-base font-bold text-[#0F172A] mb-3">Order Summary</h2>
                    <div className="space-y-2.5 text-xs">
                      <div className="flex justify-between text-[#64748B]">
                        <span>Subtotal ({quantity} item{quantity > 1 ? 's' : ''})</span>
                        <span className="font-semibold text-[#0F172A]">
                          ¥{subtotal.toLocaleString()}
                        </span>
                      </div>

                      {discountPercent > 0 ? (
                        <div className="flex justify-between text-[#059669]">
                          <span>Discount ({discountPercent}%)</span>
                          <span className="font-semibold">-¥{discountAmount.toLocaleString()}</span>
                        </div>
                      ) : null}

                      <div className="flex justify-between text-[#64748B]">
                        <span>Tax (10%)</span>
                        <span className="font-semibold text-[#0F172A]">
                          ¥{tax.toLocaleString()}
                        </span>
                      </div>

                      <div className="pt-3 border-t border-[#E2E8F0] flex justify-between items-baseline">
                        <span className="text-sm font-bold text-[#0F172A]">Total</span>
                        <span className="text-xl font-extrabold text-[#36499B]">
                          ¥{total.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Trust Badge */}
                  <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex items-center gap-2 text-[11px] text-[#64748B]">
                    <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
                    <span>256-bit encrypted checkout · Instant pass delivery to wallet</span>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </main>

        {/* Success Modal */}
        {showSuccessModal ? (
          <LabModal
            open={showSuccessModal}
            onClose={() => setShowSuccessModal(false)}
            title="Order Completed Successfully!"
          >
            <div className="p-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#ECFDF5] text-[#059669] flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Welcome to Lumaris!</h3>
                <p className="text-xs text-[#64748B] mt-1.5 max-w-sm mx-auto">
                  Your order for <strong>{productTitle}</strong> (×{quantity}) has been confirmed.
                  The digital pass has been minted and delivered to your Scalably wallet.
                </p>
              </div>

              <div className="bg-[#F8FAFC] rounded-xl p-3 border border-[#E2E8F0] text-xs text-[#334155] text-left space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Order Total:</span>
                  <strong className="text-[#36499B]">¥{total.toLocaleString()}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Delivery Status:</span>
                  <span className="text-[#059669] font-semibold">Instant Access Granted</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowSuccessModal(false)}
                  className="w-full py-2.5 rounded-xl bg-[#36499B] text-white text-xs font-semibold hover:bg-[#2B397B]"
                >
                  View My Wallet
                </button>
              </div>
            </div>
          </LabModal>
        ) : null}
      </div>
    </ScalablyUIProvider>
  )
}
