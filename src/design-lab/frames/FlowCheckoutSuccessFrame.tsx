import React, { useState } from 'react'
import {
  Badge,
  Button,
  CheckIcon,
  DigitalCardIcon,
  ScalablyUIProvider,
  StatusBadge,
  Tag
} from '@scalably/ui'
import {
  ArrowRight,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Home,
  QrCode,
  Share2,
  ShieldCheck,
  Sparkles,
  Ticket
} from 'lucide-react'

const PRIMARY = '#36499B'
const INFO = '#2772F0'
const TEXT = '#232323'
const MUTED = '#777E90'
const BORDER = '#E6E8EC'
const SUCCESS = '#22BC4D'

export default function FlowCheckoutSuccessFrame() {
  const [copied, setCopied] = useState(false)
  const orderId = 'ORD-2026-98412'
  const tokenId = 'PASS-05-9921'

  const handleCopy = () => {
    navigator.clipboard?.writeText(orderId)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <ScalablyUIProvider>
      <div className="min-h-screen bg-[#F8FAFF] text-[#232323] font-sans antialiased pb-16 select-none">
        {/* Top Header */}
        <header className="bg-white border-b border-[#E6E8EC] sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-[#36499B] text-white flex items-center justify-center text-[11px] font-medium">
                L
              </div>
              <span className="text-xs font-medium text-[#232323]">Lumaris Community</span>
              <span className="text-[#777E90] text-xs">/</span>
              <span className="text-xs font-medium text-[#22BC4D]">Order Confirmed</span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => alert('Navigating to community store top page')}
            >
              <Home className="w-3.5 h-3.5 mr-1 text-[#777E90]" />
              <span>Back to Store</span>
            </Button>
          </div>
        </header>

        {/* Stepper Navigation */}
        <div className="bg-white border-b border-[#E6E8EC] py-3 shadow-2xs">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-center max-w-xl mx-auto">
              {/* Step 1: Cart (Done) */}
              <div className="flex items-center gap-2 text-[#22BC4D]">
                <div className="w-7 h-7 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center text-xs font-medium">
                  <CheckIcon className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-medium">1. Cart & Review</span>
              </div>

              <div className="flex-1 h-0.5 mx-3 bg-[#22BC4D]" />

              {/* Step 2: Payment (Done) */}
              <div className="flex items-center gap-2 text-[#22BC4D]">
                <div className="w-7 h-7 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center text-xs font-medium">
                  <CheckIcon className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-medium">2. Payment</span>
              </div>

              <div className="flex-1 h-0.5 mx-3 bg-[#36499B]" />

              {/* Step 3: Success (Active) */}
              <div className="flex items-center gap-2 text-[#36499B]">
                <div className="w-7 h-7 rounded-full bg-[#36499B] text-white flex items-center justify-center text-xs font-medium ring-4 ring-[#36499B]/15">
                  <CheckIcon className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-semibold tracking-tight text-[#36499B]">3. Success</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Layout */}
        <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-10">
          <div className="bg-white rounded-3xl border border-[#E6E8EC] p-8 md:p-12 shadow-sm space-y-8 text-center">
            {/* Celebration Icon */}
            <div className="relative inline-block">
              <div className="w-16 h-16 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center mx-auto shadow-inner ring-8 ring-[#DCFCE7]/40">
                <CheckCircle2 className="w-9 h-9 stroke-[2]" />
              </div>
              <Sparkles className="w-5 h-5 text-amber-500 absolute -top-1 -right-1 animate-bounce" />
            </div>

            {/* Heading & Subtitle */}
            <div className="space-y-1.5 max-w-lg mx-auto">
              <h1 className="text-2xl sm:text-[26px] font-semibold text-[#232323] tracking-tight">
                Order Completed Successfully!
              </h1>
              <p className="text-xs sm:text-[13px] text-[#777E90] leading-relaxed">
                Thank you for your purchase. Your digital membership pass has been minted and linked to your Lumaris profile.
              </p>
            </div>

            {/* Order Meta Pill */}
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-xl bg-[#F8FAFF] border border-[#E6E8EC] text-xs text-[#777E90]">
              <span>Order Number: <strong className="text-[#232323] font-mono font-medium">{orderId}</strong></span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                style={{ height: 26, padding: '0 8px', fontSize: 11 }}
              >
                <Copy className="w-3 h-3 mr-1 text-[#2772F0]" />
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </Button>
            </div>

            {/* Redesigned Minted Pass Showcase Card: 2 Columns (Image on Left, Info on Right, Light Theme) */}
            <div className="max-w-2xl mx-auto bg-white rounded-2xl border-2 border-[#36499B]/20 p-6 text-left shadow-md hover:border-[#36499B]/40 transition-all relative overflow-hidden group">
              {/* Subtle Ambient Brand Sheen */}
              <div className="absolute -top-24 -right-24 w-52 h-52 rounded-full bg-[#E1EAF8]/60 blur-2xl pointer-events-none" />

              {/* Card Top Header */}
              <div className="flex items-center justify-between pb-4 border-b border-[#E6E8EC] relative z-10">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-[#36499B] text-white flex items-center justify-center text-[10px] font-medium shadow-xs">
                    SC
                  </div>
                  <span className="text-xs font-semibold text-[#232323]">Lumaris Pass Network</span>
                  <Tag>POLYGON</Tag>
                </div>
                <StatusBadge status="success">
                  Active Membership
                </StatusBadge>
              </div>

              {/* 2-Column Split: Image on Left, Info on Right */}
              <div className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center relative z-10">
                {/* Column 1: Pass Artwork Visual (Left) */}
                <div className="sm:col-span-5 flex flex-col items-center justify-center">
                  <div className="w-full max-w-[200px] aspect-[3/4] rounded-xl overflow-hidden border border-[#E6E8EC] shadow-sm relative group/img bg-[#F8FAFF]">
                    <img
                      src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/template/%C3%A2%C2%80%C2%94Pngtree%C3%A2%C2%80%C2%94coffee+preparation+with+an+espresso_19835817-dcffeb6dfec3b264e54764b031a040a1.png"
                      alt="Pass artwork"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover/img:scale-105"
                    />
                    <div className="absolute top-2.5 left-2.5">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/90 text-[#36499B] font-medium shadow-xs backdrop-blur-xs">
                        #05/100
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] text-[#777E90] mt-2 font-mono">
                    Token ID: {tokenId}
                  </span>
                </div>

                {/* Column 2: Detailed Information (Right) */}
                <div className="sm:col-span-7 space-y-3.5">
                  <div>
                    <span className="text-[11px] font-medium tracking-wider uppercase text-[#36499B] block font-mono">
                      SEASON 2026 OFFICIAL PASS
                    </span>
                    <h3 className="text-[19px] font-semibold text-[#232323] tracking-tight mt-0.5">
                      Coffee Lover Pass 05
                    </h3>
                  </div>

                  {/* Metadata Specs Table */}
                  <div className="space-y-2 p-3 bg-[#F8FAFF] rounded-xl border border-[#E6E8EC] text-xs">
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
                    <div className="flex items-center justify-between">
                      <span className="text-[#777E90]">Wallet Sync:</span>
                      <span className="text-[#22BC4D] font-medium flex items-center gap-1">
                        <CheckIcon className="w-3 h-3" />
                        Apple &amp; Web3 Ready
                      </span>
                    </div>
                  </div>

                  <p className="text-[12px] text-[#777E90] leading-relaxed">
                    This digital collectible pass grants verified token-gated access to Lumaris community perks and coffee drops.
                  </p>
                </div>
              </div>

              {/* Card Footer Guarantee */}
              <div className="pt-3 border-t border-[#E6E8EC] flex items-center justify-between text-[11px] text-[#777E90] relative z-10 bg-[#F8FAFF] -mx-6 -mb-6 px-6 py-3">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#22BC4D]" />
                  Verified on-chain via Polygon Mainnet
                </span>
                <span className="font-mono text-[#36499B]">Scalably Protocol</span>
              </div>
            </div>

            {/* Holder Benefits Unlocked */}
            <div className="max-w-2xl mx-auto text-left bg-[#F8FAFF] border border-[#E6E8EC] rounded-2xl p-5 space-y-3">
              <h4 className="text-xs font-semibold text-[#232323] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Holder Benefits Automatically Activated:</span>
              </h4>
              <ul className="text-xs text-[#555] space-y-2">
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
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button
                variant="default"
                onClick={() => alert('Opening member wallet & pass barcode...')}
              >
                <Ticket className="w-4 h-4 mr-1.5" />
                <span>View Pass in My Wallet</span>
              </Button>

              <Button
                variant="outline"
                onClick={() => alert('Downloading official receipt PDF...')}
              >
                <Download className="w-4 h-4 mr-1.5" />
                <span>Download Invoice</span>
              </Button>

              <Button
                variant="outline"
                onClick={() => alert('Shared membership pass card to community feed!')}
              >
                <Share2 className="w-4 h-4 mr-1.5" />
                <span>Share</span>
              </Button>
            </div>
          </div>
        </main>
      </div>
    </ScalablyUIProvider>
  )
}
