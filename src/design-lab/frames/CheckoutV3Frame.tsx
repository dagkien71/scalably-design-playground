import React, { useMemo, useState, useEffect } from 'react'
import {
  ScalablyUIProvider,
  Button,
  IconButton,
  Input,
  CheckBox,
  Badge,
  StatusBadge,
  LoadingSpinner,
  ArrowLeftIcon,
  CheckIcon,
  CloseIcon,
  PlusIcon,
  MinusIcon,
  StarIcon,
  LockIcon,
  ShieldIcon,
  SparklesIcon,
  FileTextIcon,
  FileUploadIcon,
  PercentIcon,
  WalletIcon,
  DigitalCardIcon
} from '@scalably/ui'
import { LabModal } from '../labPortal'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'

export default function CheckoutV3Frame() {
  const { containerRef, isMobile, isTablet, isDesktop } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'

  // Product state
  const productTitle = isJa
    ? 'Coffee Lover Pass 05 · 2026シーズンパス'
    : 'Coffee Lover Pass 05 · Season Pass'
  const [unitPrice] = useState(4800)
  const [quantity, setQuantity] = useState(1)

  // Promo code
  const [promoCode, setPromoCode] = useState('SCALABLY')
  const [discountPercent, setDiscountPercent] = useState(20)
  const [promoMessage, setPromoMessage] = useState<string | null>(
    isJa ? 'プロモコード適用済み: 20%割引' : 'Promo code applied: 20% discount'
  )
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
  const [orderNote, setOrderNote] = useState(
    isJa
      ? 'NFTミント時はメインのScalablyウォレットへ直接付与をお願いします。'
      : 'Please assign the NFT token to primary Scalably wallet on mint.'
  )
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
      setPromoMessage(isJa ? 'プロモコード適用済み: 20%割引' : 'Promo code applied: 20% discount')
      setPromoError(false)
    } else if (code === 'FREE') {
      setDiscountPercent(100)
      setPromoMessage(isJa ? 'プロモコード適用済み: 100%無料パス' : 'Promo code applied: 100% complimentary pass')
      setPromoError(false)
    } else {
      setPromoError(true)
      setPromoMessage(isJa ? '無効または期限切れのプロモーションコードです' : 'Invalid or expired promotion code')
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
    }, 900)
  }

  return (
    <ScalablyUIProvider>
      <div
        ref={containerRef}
        className={`w-full min-h-screen bg-[#F8FAFF] text-[#232323] ${
          isMobile ? 'p-3' : isTablet ? 'p-4 sm:p-5' : 'p-6 sm:p-8'
        } font-sans`}
      >
        <div className="w-full max-w-5xl mx-auto space-y-4 sm:space-y-6">
          {/* Top Header & Breadcrumb Bar */}
          <div
            className={`flex ${
              isMobile ? 'flex-col items-stretch gap-2.5' : 'flex-row items-center justify-between gap-4'
            } pb-3 sm:pb-4 border-b border-[#E6E8EC]`}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase text-[#36499B] bg-[#36499B]/10 px-2 py-0.5 rounded-full shrink-0">
                  {isJa ? 'チェックアウト' : 'Checkout'}
                </span>
                <span className="text-xs text-[#777E90] truncate">/ Lumaris Community (ID: 147)</span>
              </div>
              <h1 className="text-lg sm:text-2xl font-semibold tracking-tight text-[#232323] truncate">
                {isJa ? '注文確認・決済手続き' : 'Order Confirmation & Checkout'}
              </h1>
              <p className="text-xs text-[#777E90] mt-0.5 line-clamp-1">
                {isJa
                  ? 'メンバーシップパスの購入手続きを完了し、コミュニティ限定Perkをアンロックします。'
                  : 'Complete your membership pass order to unlock immediate community perks.'}
              </p>
            </div>

            <div
              className={`flex items-center gap-2.5 ${
                isMobile ? 'w-full justify-between pt-1 border-t border-[#E6E8EC]/70' : 'shrink-0'
              }`}
            >
              {/* Reservation Countdown Pill */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] animate-pulse" />
                <span>
                  {isJa ? '予約期限' : 'Reserved'}: {formatCountdown(timeLeft)}
                </span>
                {!isMobile && (
                  <div className="w-10 h-1.5 bg-[#FDE68A] rounded-full overflow-hidden ml-1">
                    <div
                      className="h-full bg-[#D97706] rounded-full transition-all duration-1000"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Back button */}
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs flex items-center gap-1 px-2.5 shrink-0"
                onClick={() => window.history.back?.()}
              >
                <ArrowLeftIcon className="w-3.5 h-3.5" />
                <span>{isJa ? '戻る' : 'Back'}</span>
              </Button>
            </div>
          </div>

          <form onSubmit={handleCheckoutSubmit}>
            {/* Main Layout Grid: Desktop 2 Columns, Mobile 1 Column Stacked */}
            <div className={`grid ${isMobile ? 'grid-cols-1 gap-4' : 'grid-cols-12 gap-5 sm:gap-6'} items-start`}>
              {/* Left Column: Product & Details (7 cols on desktop) */}
              <div className={`${isMobile ? 'w-full' : 'col-span-7'} space-y-4`}>
                {/* 1. Review Product Card */}
                <div className={`bg-white rounded-xl border border-[#E6E8EC] ${isMobile ? 'p-3.5 space-y-3' : 'p-5 space-y-4'} shadow-xs`}>
                  <div className="flex items-center justify-between pb-2.5 border-b border-[#E6E8EC]">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-5 h-5 rounded-full bg-[#36499B] text-white text-[11px] font-medium flex items-center justify-center shrink-0">
                        1
                      </span>
                      <h2 className="text-sm sm:text-base font-semibold text-[#232323] truncate">
                        {isJa ? '注文内容の確認' : 'Review Product'}
                      </h2>
                    </div>
                    <span className="text-[10px] sm:text-[11px] font-medium text-[#22BC4D] bg-[#E8F8EE] border border-[#22BC4D]/30 px-2 py-0.5 rounded-full shrink-0">
                      {isJa ? '在庫あり' : 'In Stock'}
                    </span>
                  </div>

                  <div className={`flex ${isMobile ? 'flex-col gap-3' : 'flex-row items-center gap-3.5'} p-3 rounded-lg bg-[#F8FAFF] border border-[#E6E8EC]`}>
                    {/* Thumbnail */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-[#222E68] via-[#36499B] to-[#2772F0] flex items-center justify-center text-white shrink-0 shadow-xs relative overflow-hidden">
                        <DigitalCardIcon className="w-7 h-7 text-white/90" />
                        <span className="absolute bottom-0.5 right-1 text-[8px] font-mono font-semibold text-white/80">
                          NFT
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-xs sm:text-sm font-semibold text-[#232323] truncate">
                          {productTitle}
                        </h3>
                        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                          <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-medium bg-[#E1EAF8] text-[#36499B]">
                            Season 2026
                          </span>
                          <span className="text-[11px] text-[#777E90]">
                            {isJa ? 'デジタル会員証' : 'Digital Access Pass'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Quantity & Unit Price */}
                    <div className={`flex items-center justify-between ${isMobile ? 'w-full pt-2 border-t border-[#E6E8EC]/80' : 'ml-auto gap-4 shrink-0'}`}>
                      <div className="flex items-center border border-[#E6E8EC] rounded-md bg-white overflow-hidden shadow-2xs">
                        <Button
                          variant="ghost"
                          size="sm"
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          disabled={quantity <= 1}
                          className="h-7 w-7 !p-0 text-[#777E90] hover:text-[#232323] disabled:opacity-30"
                        >
                          <MinusIcon className="w-3 h-3" />
                        </Button>
                        <span className="px-2 text-xs font-semibold text-[#232323] min-w-5 text-center">
                          {quantity}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          type="button"
                          onClick={() => setQuantity((q) => q + 1)}
                          className="h-7 w-7 !p-0 text-[#777E90] hover:text-[#232323]"
                        >
                          <PlusIcon className="w-3 h-3" />
                        </Button>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-xs sm:text-sm font-semibold text-[#36499B] block">
                          ¥{(unitPrice * quantity).toLocaleString()}
                        </span>
                        <span className="text-[10px] text-[#777E90] block">
                          (¥{unitPrice.toLocaleString()} × {quantity})
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Rating Component */}
                  <div className="pt-2 border-t border-[#E6E8EC]/80 flex items-center justify-between text-xs text-[#777E90]">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-medium text-[#232323]">
                        {isJa ? 'コミュニティ評価:' : 'Community Rating:'}
                      </span>
                      <div className="flex items-center text-amber-500">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <StarIcon
                            key={star}
                            className={`w-3.5 h-3.5 cursor-pointer transition-transform hover:scale-125 ${
                              star <= (ratingHover || userRating) ? 'text-amber-500' : 'text-[#E6E8EC]'
                            }`}
                            onMouseEnter={() => setRatingHover(star)}
                            onMouseLeave={() => setRatingHover(0)}
                            onClick={() => setUserRating(star)}
                          />
                        ))}
                      </div>
                      <span className="font-semibold text-[#232323] text-[11px]">{userRating}.0</span>
                    </div>
                    <span className="text-[10px] text-[#777E90]">
                      {isJa ? '142名が評価済み' : '142 Verified Reviews'}
                    </span>
                  </div>
                </div>

                {/* 2. Promotion Code Card */}
                <div className={`bg-white rounded-xl border border-[#E6E8EC] ${isMobile ? 'p-3.5 space-y-2.5' : 'p-5 space-y-3'} shadow-xs`}>
                  <div className="flex items-center gap-1.5">
                    <PercentIcon className="w-4 h-4 text-[#36499B]" />
                    <label htmlFor="promoCodeInput" className="text-xs sm:text-sm font-semibold text-[#232323]">
                      {isJa ? 'プロモーションコード / クーポン' : 'Promotion Code / Coupon'}
                    </label>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex-1 min-w-0">
                      <Input
                        id="promoCodeInput"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        placeholder={isJa ? '例: SCALABLY または VIP20' : 'e.g. SCALABLY or VIP20'}
                        className="w-full text-xs"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      onClick={handleApplyPromo}
                      className="h-8 px-3 text-xs bg-[#36499B] hover:bg-[#2E3E84] text-white shrink-0"
                    >
                      {isJa ? '適用' : 'Apply'}
                    </Button>
                  </div>

                  {promoMessage ? (
                    <div
                      className={`p-2 rounded-lg text-xs flex items-center gap-2 ${
                        promoError
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {promoError ? (
                        <CloseIcon className="w-3.5 h-3.5 shrink-0 text-rose-600" />
                      ) : (
                        <CheckIcon className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                      )}
                      <span className="truncate">{promoMessage}</span>
                    </div>
                  ) : null}
                </div>

                {/* 3. BlockEditor: Rich Order Notes */}
                <div className={`bg-white rounded-xl border border-[#E6E8EC] ${isMobile ? 'p-3.5 space-y-2' : 'p-5 space-y-2.5'} shadow-xs`}>
                  <div className="flex items-center justify-between pb-1">
                    <div className="flex items-center gap-1.5">
                      <FileTextIcon className="w-4 h-4 text-[#36499B]" />
                      <label htmlFor="orderNote" className="text-xs sm:text-sm font-semibold text-[#232323]">
                        {isJa ? '注文備考・特記事項 (BlockEditor)' : 'Order Notes (BlockEditor)'}
                      </label>
                    </div>
                    <div className="flex items-center gap-1 border border-[#E6E8EC] rounded-md p-0.5 bg-[#F8FAFF]">
                      <Button
                        variant={boldActive ? 'default' : 'ghost'}
                        size="sm"
                        type="button"
                        onClick={() => setBoldActive(!boldActive)}
                        className={`h-6 px-1.5 text-xs font-semibold ${
                          boldActive ? 'bg-[#36499B] text-white' : 'text-[#777E90]'
                        }`}
                        title="Bold"
                      >
                        B
                      </Button>
                      <Button
                        variant={italicActive ? 'default' : 'ghost'}
                        size="sm"
                        type="button"
                        onClick={() => setItalicActive(!italicActive)}
                        className={`h-6 px-1.5 text-xs italic ${
                          italicActive ? 'bg-[#36499B] text-white' : 'text-[#777E90]'
                        }`}
                        title="Italic"
                      >
                        I
                      </Button>
                    </div>
                  </div>
                  <Input
                    id="orderNote"
                    value={orderNote}
                    onChange={(e) => setOrderNote(e.target.value)}
                    placeholder={
                      isJa
                        ? 'ウォレットアドレスへの付与や配送に関する特記事項を入力…'
                        : 'Add special notes or wallet delivery preferences...'
                    }
                    className={`w-full text-xs ${boldActive ? 'font-semibold' : ''} ${italicActive ? 'italic' : ''}`}
                  />
                </div>

                {/* 4. FileUpload (Optional Document) */}
                <div className={`bg-white rounded-xl border border-[#E6E8EC] ${isMobile ? 'p-3.5 space-y-2.5' : 'p-5 space-y-3'} shadow-xs`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <FileUploadIcon className="w-4 h-4 text-[#36499B]" />
                      <label className="text-xs sm:text-sm font-semibold text-[#232323]">
                        {isJa ? '振込明細・本人確認添付 (FileUpload)' : 'Payment Slip / Document Attachment'}
                      </label>
                    </div>
                    <span className="text-[10px] text-[#777E90]">PNG, JPG, PDF &lt; 5MB</span>
                  </div>

                  <label
                    htmlFor="fileUpload"
                    className={`border-2 border-dashed rounded-lg p-3.5 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                      isDragOver
                        ? 'border-[#36499B] bg-[#E1EAF8]/20'
                        : 'border-[#E6E8EC] hover:border-[#36499B]/40 bg-[#F8FAFF]'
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
                    <FileUploadIcon className="w-5 h-5 text-[#777E90] mb-1" />
                    <span className="text-xs font-medium text-[#36499B]">
                      {isJa ? 'クリックしてファイル選択 または ドロップ' : 'Click to upload or drag and drop'}
                    </span>
                    <input
                      id="fileUpload"
                      type="file"
                      className="hidden"
                      onChange={handleFileUpload}
                      multiple
                    />
                  </label>

                  {uploadedFiles.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {uploadedFiles.map((file, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between px-2.5 py-1.5 bg-[#F8FAFF] border border-[#E6E8EC] rounded-md text-xs"
                        >
                          <span className="text-[#232323] truncate max-w-[240px] text-[11px]">
                            {file.name} ({file.size})
                          </span>
                          <IconButton
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => handleRemoveFile(idx)}
                            aria-label="Remove file"
                            className="h-5 w-5 text-[#777E90] hover:text-rose-600"
                          >
                            <CloseIcon className="w-3 h-3" />
                          </IconButton>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Order Summary & Checkout Action (5 cols on desktop) */}
              <div className={`${isMobile ? 'w-full' : 'col-span-5 sticky top-6'} space-y-4`}>
                <div className={`bg-white border border-[#E6E8EC] rounded-xl ${isMobile ? 'p-3.5 space-y-3.5' : 'p-5 space-y-4'} shadow-xs`}>
                  <div className="pb-2.5 border-b border-[#E6E8EC]">
                    <h2 className="text-sm sm:text-base font-semibold text-[#232323]">
                      {isJa ? 'お支払いサマリー' : 'Order Summary'}
                    </h2>
                    <p className="text-[11px] text-[#777E90] mt-0.5">
                      {isJa ? '内税表記・オンチェーン発行保証' : 'Including 10% tax with on-chain guarantee'}
                    </p>
                  </div>

                  {/* Calculations breakdown */}
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between text-[#777E90]">
                      <span>
                        {isJa ? `小計 (${quantity}点)` : `Subtotal (${quantity} item${quantity > 1 ? 's' : ''})`}
                      </span>
                      <span className="font-semibold text-[#232323]">
                        ¥{subtotal.toLocaleString()}
                      </span>
                    </div>

                    {discountPercent > 0 && (
                      <div className="flex justify-between text-[#22BC4D]">
                        <span>{isJa ? `特別割引 (${discountPercent}%)` : `Discount (${discountPercent}%)`}</span>
                        <span className="font-semibold">-¥{discountAmount.toLocaleString()}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-[#777E90]">
                      <span>{isJa ? '消費税 (10% 内税)' : 'Tax (10% Included)'}</span>
                      <span className="font-semibold text-[#232323]">
                        ¥{tax.toLocaleString()}
                      </span>
                    </div>

                    <div className="pt-2.5 border-t border-[#E6E8EC] flex justify-between items-baseline">
                      <span className="text-sm font-semibold text-[#232323]">
                        {isJa ? '合計金額 (税込)' : 'Total Amount'}
                      </span>
                      <span className="text-xl font-bold text-[#36499B]">
                        ¥{total.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Terms & Conditions CheckBox */}
                  <div className="pt-2 border-t border-[#E6E8EC]">
                    <CheckBox
                      checked={agreed}
                      onChange={(checked) => setAgreed(!!checked)}
                      label={
                        <span className="text-[11px] text-[#777E90] leading-snug">
                          {isJa
                            ? 'Scalablyの利用規約およびプライバシーポリシーに同意します。'
                            : "I have read and agree to Scalably's Terms of Use & Privacy Policy."}
                        </span>
                      }
                    />
                  </div>

                  {/* Submit CTA */}
                  <div className="pt-2">
                    <Button
                      type="submit"
                      variant="default"
                      size="sm"
                      disabled={!agreed || submitting}
                      className="w-full h-10 bg-[#36499B] hover:bg-[#2E3E84] text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-2 rounded-lg disabled:opacity-40"
                    >
                      {submitting ? (
                        <>
                          <LoadingSpinner className="w-4 h-4 text-white" />
                          <span>{isJa ? '注文を処理中…' : 'Processing Order...'}</span>
                        </>
                      ) : (
                        <>
                          <LockIcon className="w-4 h-4" />
                          <span>
                            {isJa
                              ? `¥${total.toLocaleString()} で注文を確定する`
                              : `Complete Order · ¥${total.toLocaleString()}`}
                          </span>
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Trust Badge */}
                  <div className="pt-2 border-t border-[#E6E8EC]/80 flex items-center gap-1.5 text-[10px] sm:text-[11px] text-[#777E90]">
                    <ShieldIcon className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
                    <span className="truncate">
                      {isJa
                        ? '256-bit 暗号化通信 · 購入後ウォレットへ即時付与'
                        : '256-bit encrypted checkout · Instant delivery to wallet'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </form>

          {/* Success Modal */}
          <LabModal
            isOpen={showSuccessModal}
            onClose={() => setShowSuccessModal(false)}
            title={isJa ? 'ご注文が完了しました！' : 'Order Completed Successfully!'}
          >
            <div className="p-4 sm:p-5 text-center space-y-3.5 text-xs font-sans">
              <div className="w-12 h-12 rounded-full bg-[#E8F8EE] text-[#22BC4D] flex items-center justify-center mx-auto shadow-2xs">
                <CheckIcon className="w-6 h-6 text-[#22BC4D]" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-[#232323]">
                  {isJa ? 'ご購入ありがとうございます！' : 'Welcome to Lumaris!'}
                </h3>
                <p className="text-[11px] text-[#777E90] mt-1 max-w-sm mx-auto leading-relaxed">
                  {isJa
                    ? `「${productTitle}」(×${quantity}) の購入が完了しました。デジタル会員パスがウォレットへ即時ミントされました。`
                    : `Your order for "${productTitle}" (×${quantity}) has been confirmed. The digital pass has been minted directly to your Scalably wallet.`}
                </p>
              </div>

              <div className="bg-[#F8FAFF] rounded-lg p-3 border border-[#E6E8EC] text-xs text-left space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#777E90]">{isJa ? '決済合計:' : 'Order Total:'}</span>
                  <span className="font-semibold text-[#36499B]">¥{total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#777E90]">{isJa ? '付与状態:' : 'Delivery Status:'}</span>
                  <span className="text-[#22BC4D] font-medium">{isJa ? '即時アクセス有効' : 'Instant Access Granted'}</span>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="button"
                  variant="default"
                  size="sm"
                  onClick={() => setShowSuccessModal(false)}
                  className="w-full h-8 text-xs bg-[#36499B] hover:bg-[#2E3E84] text-white"
                >
                  {isJa ? 'ウォレットで確認する' : 'View in My Wallet'}
                </Button>
              </div>
            </div>
          </LabModal>
        </div>
      </div>
    </ScalablyUIProvider>
  )
}
