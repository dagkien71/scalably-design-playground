import React, { useState } from 'react'
import {
  ArrowRightIcon,
  Button,
  CheckIcon,
  CopyIcon,
  DigitalCardIcon,
  DownloadIcon,
  HomeIcon,
  ScalablyUIProvider,
  ShareIcon,
  ShieldIcon,
  SparklesIcon,
  StatusBadge,
  Tag
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { loadCheckoutFlowState } from '../checkoutFlowState'
import { navigateLabFlow } from '../labFlowNav'

export default function FlowCheckoutSuccessFrame() {
  const { containerRef, isMobile, isTablet, isDesktop } = useArtboardDevice()
  const cart = loadCheckoutFlowState()

  const [copied, setCopied] = useState(false)
  const orderId = cart.orderId
  const tokenId = cart.tokenId

  const handleCopy = () => {
    navigator.clipboard?.writeText(orderId)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const openPass = () => navigateLabFlow('claim-pass-celebration')
  const backToStore = () => navigateLabFlow('flow-checkout-cart', { focus: true })

  return (
    <ScalablyUIProvider>
      <div
        ref={containerRef}
        className={`min-h-screen bg-[#F8FAFC] text-[#232323] font-sans antialiased overflow-x-hidden select-none ${
          isMobile ? 'pb-16' : 'pb-16'
        }`}
      >
        {/* Top Header */}
        <header className="bg-white border-b border-[#E6E8EC] sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-3 sm:px-6 h-12 sm:h-14 flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#36499B] text-white flex items-center justify-center text-[10px] sm:text-[11px] font-bold shrink-0">
                L
              </div>
              <span className="text-xs font-semibold text-slate-700 truncate max-w-[100px] sm:max-w-none">
                Lumaris
              </span>
              <span className="text-slate-400 text-xs">/</span>
              <span className="text-xs font-semibold text-[#22BC4D] truncate">
                Order Confirmed
              </span>
            </div>

            <Button
              variant="outline"
              size="sm"
              data-demo="checkout-store"
              onClick={backToStore}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-600 rounded-md border-slate-200"
            >
              <HomeIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Store</span>
            </Button>
          </div>
        </header>

        {/* Stepper Navigation */}
        <div className="bg-white border-b border-[#E6E8EC] py-2 sm:py-3 shadow-2xs">
          <div className="max-w-6xl mx-auto px-3 sm:px-6">
            {isMobile ? (
              /* Mobile Stepper: 100% progress line + Step label */
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#22BC4D] flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full bg-[#22BC4D] text-white flex items-center justify-center text-[10px]">
                      ✓
                    </span>
                    <span>3. Order Confirmed</span>
                  </span>
                  <span className="text-[11px] font-medium text-[#22BC4D]">Completed</span>
                </div>
                <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[#22BC4D] rounded-full" style={{ width: '100%' }} />
                </div>
              </div>
            ) : (
              /* Desktop & Tablet Stepper */
              <div className="flex items-center justify-center max-w-xl mx-auto">
                {/* Step 1: Cart (Done) */}
                <div className="flex items-center gap-2 text-[#22BC4D]">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 text-[#22BC4D] flex items-center justify-center text-xs font-medium">
                    <CheckIcon className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-xs font-medium">1. Cart & Review</span>
                </div>

                <div className="flex-1 h-0.5 mx-3 bg-[#22BC4D]" />

                {/* Step 2: Payment (Done) */}
                <div className="flex items-center gap-2 text-[#22BC4D]">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 text-[#22BC4D] flex items-center justify-center text-xs font-medium">
                    <CheckIcon className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-xs font-medium">2. Payment</span>
                </div>

                <div className="flex-1 h-0.5 mx-3 bg-[#22BC4D]" />

                {/* Step 3: Success (Active) */}
                <div className="flex items-center gap-2 text-[#22BC4D]">
                  <div className="w-6 h-6 rounded-full bg-[#22BC4D] text-white flex items-center justify-center text-xs font-medium ring-4 ring-[#22BC4D]/20">
                    <CheckIcon className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-xs font-semibold tracking-tight text-[#22BC4D]">3. Success</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Content Layout */}
        <main className={`max-w-4xl mx-auto ${isMobile ? 'p-3 space-y-4' : 'px-4 sm:px-6 pt-8'}`}>
          <div className={`bg-white rounded-xl sm:rounded-2xl border border-[#E6E8EC] shadow-2xs text-center ${
            isMobile ? 'p-4 space-y-4' : 'p-8 md:p-10 space-y-6'
          }`}>
            {/* Celebration Icon */}
            <div className="relative inline-block">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center mx-auto ring-6 ring-[#DCFCE7]/50">
                <CheckIcon className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.5]" />
              </div>
              <SparklesIcon className="w-4 h-4 text-amber-500 absolute -top-1 -right-1" />
            </div>

            {/* Heading & Subtitle */}
            <div className="space-y-1 max-w-lg mx-auto">
              <h1 className="text-lg sm:text-2xl font-semibold text-[#232323] tracking-tight">
                {isMobile ? 'Payment Successful!' : 'Order Completed Successfully!'}
              </h1>
              <p className="text-xs sm:text-[13px] text-[#777E90] leading-relaxed">
                {isMobile
                  ? 'Your digital pass is minted and ready in your wallet.'
                  : 'Thank you for your purchase. Your digital membership pass has been minted and linked to your Lumaris profile.'}
              </p>
            </div>

            {/* Order Meta Pill */}
            <div className="inline-flex items-center gap-2 sm:gap-3 px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E6E8EC] text-xs text-[#777E90]">
              <span>Order: <strong className="text-[#232323] font-mono font-medium">{orderId}</strong></span>
              <Button
                variant="outline"
                size="sm"
                data-demo="checkout-copy-order"
                onClick={handleCopy}
                className="h-6 px-2 text-[11px] border-slate-200"
              >
                <CopyIcon className="w-3 h-3 mr-1 text-[#2772F0]" />
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </Button>
            </div>

            {/* Minted Pass Showcase Card */}
            {isMobile ? (
              /* Mobile Pass Showcase: Compact Horizontal Card */
              <div className="bg-[#F8FAFC] rounded-xl border border-[#36499B]/20 p-3.5 text-left space-y-3">
                <div className="flex items-center justify-between pb-2.5 border-b border-[#E6E8EC]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded bg-[#36499B] text-white flex items-center justify-center text-[9px] font-bold">
                      SC
                    </span>
                    <span className="text-[11px] font-semibold text-[#232323]">Lumaris Pass</span>
                    <Tag>POLYGON</Tag>
                  </div>
                  <StatusBadge status="success">Active</StatusBadge>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-16 h-20 rounded-lg overflow-hidden border border-[#E6E8EC] shrink-0 bg-white shadow-2xs relative">
                    <img
                      src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/template/%C3%A2%C2%80%C2%94Pngtree%C3%A2%C2%80%C2%94coffee+preparation+with+an+espresso_19835817-dcffeb6dfec3b264e54764b031a040a1.png"
                      alt="Pass artwork"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-1 left-1">
                      <span className="text-[8px] font-mono px-1 py-0.2 rounded bg-white/90 text-[#36499B] font-bold">
                        #05
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <span className="text-[10px] font-medium uppercase text-[#36499B] block font-mono">
                      SEASON 2026
                    </span>
                    <h3 className="text-xs font-semibold text-[#232323] truncate">
                      Coffee Lover Pass 05
                    </h3>
                    <div className="text-[11px] text-slate-500 font-mono">
                      ID: {tokenId}
                    </div>
                    <div className="text-[11px] text-slate-600">
                      Holder: <span className="font-medium text-slate-800">Takahashi Ren</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E6E8EC] flex items-center justify-between text-[10px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <ShieldIcon className="w-3 h-3 text-[#22BC4D]" />
                    Verified on Polygon Mainnet
                  </span>
                  <span className="font-mono text-[#36499B]">ERC-721</span>
                </div>
              </div>
            ) : (
              /* Desktop Pass Showcase: 2 Columns */
              <div className="max-w-2xl mx-auto bg-white rounded-xl border-2 border-[#36499B]/20 p-6 text-left shadow-2xs relative overflow-hidden">
                <div className="flex items-center justify-between pb-4 border-b border-[#E6E8EC]">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-[#36499B] text-white flex items-center justify-center text-[10px] font-medium">
                      SC
                    </div>
                    <span className="text-xs font-semibold text-[#232323]">Lumaris Pass Network</span>
                    <Tag>POLYGON</Tag>
                  </div>
                  <StatusBadge status="success">Active Membership</StatusBadge>
                </div>

                <div className="py-5 grid grid-cols-12 gap-6 items-center">
                  <div className="col-span-5 flex flex-col items-center justify-center">
                    <div className="w-full max-w-[180px] aspect-[3/4] rounded-lg overflow-hidden border border-[#E6E8EC] shadow-2xs bg-[#F8FAFC]">
                      <img
                        src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/template/%C3%A2%C2%80%C2%94Pngtree%C3%A2%C2%80%C2%94coffee+preparation+with+an+espresso_19835817-dcffeb6dfec3b264e54764b031a040a1.png"
                        alt="Pass artwork"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="text-[11px] text-[#777E90] mt-2 font-mono">
                      Token ID: {tokenId}
                    </span>
                  </div>

                  <div className="col-span-7 space-y-3">
                    <div>
                      <span className="text-[11px] font-medium tracking-wider uppercase text-[#36499B] block font-mono">
                        SEASON 2026 OFFICIAL PASS
                      </span>
                      <h3 className="text-lg font-semibold text-[#232323] tracking-tight mt-0.5">
                        Coffee Lover Pass 05
                      </h3>
                    </div>

                    <div className="space-y-1.5 p-3 bg-[#F8FAFC] rounded-lg border border-[#E6E8EC] text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[#777E90]">Pass Holder:</span>
                        <span className="font-medium text-[#232323]">Takahashi Ren</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#777E90]">Issue Date:</span>
                        <span className="font-medium text-[#232323]">18 Nov 2026</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#777E90]">Smart Contract:</span>
                        <span className="font-mono text-[11px] text-[#2772F0]">ERC-721 Verified</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E6E8EC] flex items-center justify-between text-[11px] text-[#777E90]">
                  <span className="flex items-center gap-1">
                    <ShieldIcon className="w-3.5 h-3.5 text-[#22BC4D]" />
                    Verified on-chain via Polygon Mainnet
                  </span>
                  <span className="font-mono text-[#36499B]">Scalably Protocol</span>
                </div>
              </div>
            )}

            {/* Holder Benefits Unlocked */}
            <div className={`text-left bg-[#F8FAFC] border border-[#E6E8EC] rounded-xl p-3.5 sm:p-4 space-y-2.5 ${
              isMobile ? 'text-xs' : 'max-w-2xl mx-auto text-xs'
            }`}>
              <h4 className="text-xs font-semibold text-[#232323] flex items-center gap-1.5">
                <SparklesIcon className="w-3.5 h-3.5 text-amber-500" />
                <span>Holder Benefits Activated:</span>
              </h4>
              <ul className="text-[11px] sm:text-xs text-slate-600 space-y-1.5">
                <li className="flex items-center gap-2">
                  <CheckIcon className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
                  <span>VIP Coffee Tasting &amp; Masterclass access</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckIcon className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
                  <span>Discord role <strong className="text-[#36499B] font-medium">@CoffeeLover</strong> assigned</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckIcon className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
                  <span>Early access to limited merchandise drops</span>
                </li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className={isMobile ? 'space-y-2 pt-1' : 'flex items-center justify-center gap-3 pt-2'}>
              <Button
                variant="default"
                data-demo="checkout-view-pass"
                onClick={openPass}
                className={isMobile ? 'w-full py-2.5 h-auto text-xs font-medium rounded-lg' : 'h-9 px-4 text-xs font-medium rounded-lg'}
              >
                <DigitalCardIcon className="w-3.5 h-3.5 mr-1.5" />
                <span>View Pass in My Wallet</span>
              </Button>

              <div className={isMobile ? 'grid grid-cols-2 gap-2' : 'flex items-center gap-2'}>
                <Button
                  variant="outline"
                  onClick={() => alert('Downloading official receipt PDF...')}
                  className={isMobile ? 'w-full py-2 h-auto text-xs font-medium rounded-lg border-slate-200' : 'h-9 px-4 text-xs font-medium rounded-lg border-slate-200'}
                >
                  <DownloadIcon className="w-3.5 h-3.5 mr-1" />
                  <span>Invoice</span>
                </Button>

                <Button
                  variant="outline"
                  onClick={() => alert('Shared membership pass card to community feed!')}
                  className={isMobile ? 'w-full py-2 h-auto text-xs font-medium rounded-lg border-slate-200' : 'h-9 px-4 text-xs font-medium rounded-lg border-slate-200'}
                >
                  <ShareIcon className="w-3.5 h-3.5 mr-1" />
                  <span>Share</span>
                </Button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ScalablyUIProvider>
  )
}
