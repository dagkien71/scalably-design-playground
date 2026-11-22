import React, { useState, useEffect } from 'react'
import {
  ScalablyUIProvider,
  Button,
  IconButton,
  Input,
  CheckBox,
  StatusBadge,
  LoadingSpinner
} from '@scalably/ui'
import {
  ArrowLeftIcon,
  CheckIcon,
  CloseIcon,
  PlusIcon,
  MinusIcon,
  StarIcon,
  LockIcon,
  ShieldIcon,
  FileTextIcon,
  FileUploadIcon,
  PercentIcon,
  DigitalCardIcon
} from '@scalably/ui'
import { useLabLocale } from '../labLocale'
import { LabModal } from '../labPortal'
import { useArtboardDevice } from '../useArtboardDevice'

export default function CheckoutV3Frame() {
  const { containerRef, isMobile, isTablet, isDesktop } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'

  // Interactive state
  const [quantity, setQuantity] = useState(1)
  const [promoCode, setPromoCode] = useState('')
  const [discountPercent, setDiscountPercent] = useState(0)
  const [promoMessage, setPromoMessage] = useState('')
  const [promoError, setPromoError] = useState(false)
  const [orderNote, setOrderNote] = useState('')
  const [boldActive, setBoldActive] = useState(false)
  const [italicActive, setItalicActive] = useState(false)
  const [userRating, setUserRating] = useState(5)
  const [agreed, setAgreed] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)

  // File upload state
  const [uploadedFiles, setUploadedFiles] = useState<Array<{ name: string; size: string }>>([])
  const [isDragOver, setIsDragOver] = useState(false)

  // Countdown reservation timer (15 minutes = 900 seconds)
  const [timeLeft, setTimeLeft] = useState(840) // 14m 00s remaining

  useEffect(() => {
    if (timeLeft <= 0) return
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [timeLeft])

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Pricing calculations
  const unitPrice = 5000 // ¥5,000 per pass
  const subtotal = unitPrice * quantity
  const discountAmount = Math.round(subtotal * (discountPercent / 100))
  const taxableAmount = subtotal - discountAmount
  const tax = Math.round(taxableAmount * 0.1) // 10% JCT
  const total = taxableAmount

  // Promo code validation
  const handleApplyPromo = () => {
    const clean = promoCode.trim().toUpperCase()
    if (!clean) {
      setPromoError(true)
      setPromoMessage(isJa ? 'コードを入力してください' : 'Please enter a code')
      setDiscountPercent(0)
      return
    }
    if (clean === 'SCALABLY' || clean === 'VIP20') {
      setDiscountPercent(20)
      setPromoError(false)
      setPromoMessage(isJa ? '20% 特別割引が適用されました！' : '20% special discount applied!')
    } else if (clean === 'LUMARIS10') {
      setDiscountPercent(10)
      setPromoError(false)
      setPromoMessage(isJa ? '10% コミュニティ割引が適用されました！' : '10% community discount applied!')
    } else {
      setPromoError(true)
      setPromoMessage(isJa ? '無効なクーポンコードです' : 'Invalid coupon code')
      setDiscountPercent(0)
    }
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

  const productTitle = isJa
    ? 'Lumaris Genesis VIP パス · 早期サポーター限定エディション'
    : 'Lumaris Genesis VIP Pass · Early Supporter Limited Edition'

  return (
    <ScalablyUIProvider>
      <div
        ref={containerRef}
        className={`w-full min-h-screen bg-[#F8FAFF] text-[#232323] antialiased ${
          isMobile ? 'px-2 py-2.5' : isTablet ? 'p-5' : 'p-6 sm:p-8'
        }`}
        style={{ fontFamily: "'Poppins', 'Noto Sans JP', sans-serif" }}
      >
        <div className="w-full max-w-5xl mx-auto space-y-3.5 sm:space-y-5">
          {/* Top Header & Breadcrumb Bar */}
          <div
            className={`flex ${
              isMobile ? 'flex-col items-stretch gap-2' : 'flex-row items-center justify-between gap-4'
            } pb-3 border-b border-[#E6E8EC]`}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-[10px] sm:text-[11px] font-medium tracking-wider uppercase text-[#36499B] bg-[#E1EAF8] px-1.5 py-0.5 rounded shrink-0">
                  {isJa ? 'チェックアウト' : 'Checkout'}
                </span>
                <span className="text-xs text-[#777E90] truncate">/ Lumaris Community (ID: 147)</span>
              </div>
              <h1 className="text-base sm:text-xl font-semibold tracking-tight text-[#232323] truncate">
                {isJa ? '注文確認・決済手続き' : 'Order Confirmation & Checkout'}
              </h1>
              <p className="text-xs text-[#777E90] mt-0.5 line-clamp-1">
                {isJa
                  ? 'メンバーシップパスの購入手続きを完了し、コミュニティ限定Perkをアンロックします。'
                  : 'Complete your membership pass order to unlock immediate community perks.'}
              </p>
            </div>

            <div
              className={`flex items-center gap-2 ${
                isMobile ? 'w-full justify-between pt-1 border-t border-[#E6E8EC]/70' : 'shrink-0'
              }`}
            >
              {/* Reservation Countdown Pill: Clean rounded-md, no bubble */}
              <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] animate-pulse" />
                <span>
                  {isJa ? '予約期限' : 'Reserved'}: {formatCountdown(timeLeft)}
                </span>
              </div>

              {/* Back button */}
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs flex items-center gap-1 px-2.5 rounded-md shrink-0"
                onClick={() => window.history.back?.()}
              >
                <ArrowLeftIcon className="w-3.5 h-3.5" />
                <span>{isJa ? '戻る' : 'Back'}</span>
              </Button>
            </div>
          </div>

          <form onSubmit={handleCheckoutSubmit}>
            {/*
              ZERO CONTAINER FATIGUE ARCHITECTURE:
              - On Desktop: Clean 2-column layout (7 cols left: unified form panel; 5 cols right: sticky summary panel)
              - On Mobile: SINGLE unified card (bg-white border rounded-lg divide-y) — ZERO stacked floating cards, ZERO card-in-card!
            */}
            <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-12 gap-5'} items-start`}>
              {/* Left Side: Unified Form Sections */}
              <div
                className={`${
                  isMobile ? 'w-full' : 'col-span-7'
                } bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] shadow-2xs overflow-hidden`}
              >
                {/* 1. Review Product Section: NO nested card-in-card! Flat, direct item row */}
                <div className={`${isMobile ? 'px-2.5 py-3 space-y-2.5' : 'p-5 space-y-3'}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-5 h-5 rounded-md bg-[#36499B] text-white text-[11px] font-medium flex items-center justify-center shrink-0">
                        1
                      </span>
                      <h2 className="text-xs sm:text-sm font-semibold text-[#232323] truncate">
                        {isJa ? '注文内容の確認' : 'Review Product'}
                      </h2>
                    </div>
                    <span className="text-[10px] font-medium text-[#22BC4D] bg-[#E8F8EE] border border-[#22BC4D]/30 px-1.5 py-0.5 rounded shrink-0">
                      {isJa ? '在庫あり' : 'In Stock'}
                    </span>
                  </div>

                  {/* Product direct row — clean hairline separation, no gray nested card */}
                  <div className={`flex ${isMobile ? 'flex-col gap-2.5' : 'flex-row items-center gap-3.5'}`}>
                    {/* Thumbnail & Title */}
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-12 h-12 rounded-md bg-gradient-to-br from-[#222E68] via-[#36499B] to-[#2772F0] flex items-center justify-center text-white shrink-0 relative overflow-hidden">
                        <DigitalCardIcon className="w-6 h-6 text-white/90" />
                        <span className="absolute bottom-0.5 right-1 text-[7px] font-mono font-semibold text-white/80">
                          NFT
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-xs sm:text-sm font-medium text-[#232323] truncate">
                          {productTitle}
                        </h3>
                        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#E1EAF8] text-[#36499B]">
                            Season 2026
                          </span>
                          <span className="text-[11px] text-[#777E90]">
                            {isJa ? 'デジタル会員証' : 'Digital Access Pass'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Quantity Stepper & Price */}
                    <div className={`flex items-center justify-between ${isMobile ? 'w-full pt-1.5 border-t border-[#E6E8EC]/60' : 'gap-4 shrink-0'}`}>
                      <div className="flex items-center border border-[#E6E8EC] rounded-md bg-white overflow-hidden">
                        <Button
                          variant="ghost"
                          size="sm"
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          disabled={quantity <= 1}
                          className="h-7 w-7 !p-0 text-[#777E90] hover:text-[#232323] disabled:opacity-30 rounded-none"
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
                          className="h-7 w-7 !p-0 text-[#777E90] hover:text-[#232323] rounded-none"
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

                  {/* Interactive Rating */}
                  <div className="pt-2 border-t border-[#E6E8EC]/60 flex items-center justify-between text-xs text-[#777E90]">
                    <span className="text-[11px] font-medium text-[#232323]">
                      {isJa ? 'コミュニティ評価:' : 'Community Rating:'}
                    </span>
                    <div className="flex items-center text-amber-500 gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <IconButton
                          key={star}
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setUserRating(star)}
                          aria-label={`Rate ${star} star`}
                          className="h-5 w-5 !p-0 text-amber-400 hover:text-amber-500"
                        >
                          <StarIcon
                            className={`w-3.5 h-3.5 ${star <= userRating ? 'fill-current' : 'text-slate-300'}`}
                          />
                        </IconButton>
                      ))}
                      <span className="ml-1 text-[11px] font-medium text-[#777E90]">
                        {userRating}.0 / 5.0
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. Promotion Code Section: Flat row, no separate card */}
                <div className={`${isMobile ? 'px-2.5 py-3 space-y-2' : 'p-5 space-y-2.5'}`}>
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
                        className="w-full text-xs rounded-md"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      onClick={handleApplyPromo}
                      className="h-8 px-3 text-xs bg-[#36499B] hover:bg-[#2E3E84] text-white shrink-0 rounded-md"
                    >
                      {isJa ? '適用' : 'Apply'}
                    </Button>
                  </div>

                  {promoMessage ? (
                    <div
                      className={`p-2 rounded-md text-xs flex items-center gap-2 ${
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

                {/* 3. BlockEditor: Rich Order Notes Section: Flat row */}
                <div className={`${isMobile ? 'px-2.5 py-3 space-y-2' : 'p-5 space-y-2'}`}>
                  <div className="flex items-center justify-between pb-1">
                    <div className="flex items-center gap-1.5">
                      <FileTextIcon className="w-4 h-4 text-[#36499B]" />
                      <label htmlFor="orderNote" className="text-xs sm:text-sm font-semibold text-[#232323]">
                        {isJa ? '注文備考・特記事項 (BlockEditor)' : 'Order Notes (BlockEditor)'}
                      </label>
                    </div>
                    <div className="flex items-center gap-1 border border-[#E6E8EC] rounded-md p-0.5 bg-white">
                      <Button
                        variant={boldActive ? 'default' : 'ghost'}
                        size="sm"
                        type="button"
                        onClick={() => setBoldActive(!boldActive)}
                        className={`h-6 px-1.5 text-xs font-semibold rounded-none ${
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
                        className={`h-6 px-1.5 text-xs italic rounded-none ${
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
                    className={`w-full text-xs rounded-md ${boldActive ? 'font-semibold' : ''} ${italicActive ? 'italic' : ''}`}
                  />
                </div>

                {/* 4. FileUpload (Optional Document) Section: Flat dropzone */}
                <div className={`${isMobile ? 'px-2.5 py-3 space-y-2' : 'p-5 space-y-2.5'}`}>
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
                    className={`border border-dashed rounded-md p-3 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                      isDragOver
                        ? 'border-[#36499B] bg-[#E1EAF8]/20'
                        : 'border-[#E6E8EC] hover:border-[#36499B]/40 bg-white'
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
                    <input
                      id="fileUpload"
                      type="file"
                      className="hidden"
                      multiple
                      onChange={(e) => {
                        if (e.target.files?.length) {
                          const newFiles = Array.from(e.target.files).map((f) => ({
                            name: f.name,
                            size: `${(f.size / 1024).toFixed(1)} KB`
                          }))
                          setUploadedFiles([...uploadedFiles, ...newFiles])
                        }
                      }}
                    />
                    <FileUploadIcon className="w-5 h-5 text-[#36499B] mb-1" />
                    <span className="text-xs font-medium text-[#36499B]">
                      {isJa ? 'ファイルをアップロード' : 'Click to Upload Slip'}
                    </span>
                    <span className="text-[10px] text-[#777E90] mt-0.5">
                      {isJa ? 'ドラッグ＆ドロップでも追加可能' : 'or drag and drop file here'}
                    </span>
                  </label>

                  {uploadedFiles.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {uploadedFiles.map((file, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between px-2.5 py-1.5 bg-[#F8FAFF] border border-[#E6E8EC] rounded-md text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <FileTextIcon className="w-3.5 h-3.5 text-[#36499B] shrink-0" />
                            <span className="truncate text-[#232323]">{file.name}</span>
                            <span className="text-[10px] text-[#777E90] shrink-0">({file.size})</span>
                          </div>
                          <IconButton
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setUploadedFiles(uploadedFiles.filter((_, i) => i !== idx))}
                            aria-label="Remove file"
                            className="h-5 w-5 text-[#777E90] hover:text-rose-600 rounded-md"
                          >
                            <CloseIcon className="w-3 h-3" />
                          </IconButton>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* ON MOBILE: Summary & CTA are seamlessly included at the bottom of the single unified sheet */}
                {isMobile && (
                  <>
                    <div className="px-2.5 py-3 space-y-2.5 bg-[#FCFDFF]">
                      <h2 className="text-xs font-semibold text-[#232323]">
                        {isJa ? 'お支払いサマリー' : 'Order Summary'}
                      </h2>

                      {/* Calculations breakdown */}
                      <div className="space-y-1.5 text-xs">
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

                        <div className="pt-2 border-t border-[#E6E8EC] flex justify-between items-baseline">
                          <span className="text-xs font-semibold text-[#232323]">
                            {isJa ? '合計金額 (税込)' : 'Total Amount'}
                          </span>
                          <span className="text-lg font-bold text-[#36499B]">
                            ¥{total.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Terms & Conditions CheckBox */}
                      <div className="pt-2 border-t border-[#E6E8EC]/80">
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
                      <div className="pt-1">
                        <Button
                          type="submit"
                          variant="default"
                          size="sm"
                          disabled={!agreed || submitting}
                          className="w-full h-10 bg-[#36499B] hover:bg-[#2E3E84] text-white font-medium text-xs flex items-center justify-center gap-2 rounded-md disabled:opacity-40"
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
                      <div className="pt-1 flex items-center justify-center gap-1.5 text-[10px] text-[#777E90]">
                        <ShieldIcon className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
                        <span className="truncate">
                          {isJa
                            ? '256-bit 暗号化通信 · 即時ウォレット付与'
                            : '256-bit encrypted checkout · Instant delivery'}
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Right Side: Order Summary & Checkout Action (DESKTOP / TABLET ONLY) */}
              {!isMobile && (
                <div className="col-span-5 sticky top-6">
                  <div className="bg-white border border-[#E6E8EC] rounded-lg p-5 space-y-4 shadow-2xs">
                    <div className="pb-2.5 border-b border-[#E6E8EC]">
                      <h2 className="text-base font-semibold text-[#232323]">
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
                        className="w-full h-10 bg-[#36499B] hover:bg-[#2E3E84] text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-2 rounded-md disabled:opacity-40"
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
              )}
            </div>
          </form>

          {/* Success Modal */}
          <LabModal
            isOpen={showSuccessModal}
            onClose={() => setShowSuccessModal(false)}
            title={isJa ? 'ご注文が完了しました！' : 'Order Completed Successfully!'}
          >
            <div className="p-4 sm:p-6 text-center space-y-3.5">
              <div className="w-10 h-10 rounded-md bg-[#E8F8EE] text-[#22BC4D] flex items-center justify-center mx-auto shadow-2xs">
                <CheckIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-[#232323]">
                  {isJa ? 'Lumaris へようこそ！' : 'Welcome to Lumaris!'}
                </h3>
                <p className="text-xs text-[#777E90] mt-1 max-w-sm mx-auto leading-relaxed">
                  {isJa
                    ? `注文ID #LMR-${Math.floor(100000 + Math.random() * 900000)} が確定しました。デジタルパスはお客様のScalablyウォレットに即座にミントされました。`
                    : `Order for ${productTitle} (×${quantity}) has been confirmed. The digital pass has been minted and delivered to your Scalably wallet.`}
                </p>
              </div>

              <div className="bg-[#F8FAFF] rounded-md p-3 border border-[#E6E8EC] text-xs text-[#232323] text-left space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#777E90]">{isJa ? '合計支払額:' : 'Order Total:'}</span>
                  <strong className="text-[#36499B]">¥{total.toLocaleString()}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#777E90]">{isJa ? '発行ステータス:' : 'Delivery Status:'}</span>
                  <span className="text-[#22BC4D] font-semibold">{isJa ? '即時アクセス付与完了' : 'Instant Access Granted'}</span>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="button"
                  variant="default"
                  size="sm"
                  onClick={() => setShowSuccessModal(false)}
                  className="w-full py-2 rounded-md bg-[#36499B] text-white text-xs font-semibold hover:bg-[#2E3E84]"
                >
                  {isJa ? 'マイウォレットでパスを確認' : 'View My Wallet'}
                </Button>
              </div>
            </div>
          </LabModal>
        </div>
      </div>
    </ScalablyUIProvider>
  )
}
