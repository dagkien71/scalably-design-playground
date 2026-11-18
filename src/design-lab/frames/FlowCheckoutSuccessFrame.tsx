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
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Gift,
  HelpCircle,
  Home,
  PartyPopper,
  QrCode,
  Share2,
  ShieldCheck,
  Sparkles,
  Ticket,
  UserCheck
} from 'lucide-react'

const PRIMARY = '#36499B'
const INFO = '#2772F0'
const TEXT = '#232323'
const BORDER = '#E6E8EC'
const SUCCESS = '#10B981'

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
      <div className="min-h-screen bg-[#F8FAFC] text-[#232323] font-sans antialiased pb-16">
        {/* Top Header */}
        <header className="bg-white border-b border-[#E6E8EC] sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-[#36499B] text-white flex items-center justify-center text-[11px] font-bold">
                L
              </div>
              <span className="text-xs font-semibold text-slate-700">Lumaris Community</span>
              <span className="text-slate-400 text-xs">/</span>
              <span className="text-xs font-semibold text-[#10B981]">Order Confirmed</span>
            </div>

            <button
              type="button"
              onClick={() => alert('Navigating to community store top page')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Back to Store</span>
            </button>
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

              {/* Step 2: Payment (Done) */}
              <div className="flex items-center gap-2 text-[#10B981]">
                <div className="w-7 h-7 rounded-full bg-emerald-100 text-[#10B981] flex items-center justify-center text-xs font-bold">
                  <Check className="w-4 h-4 stroke-[2.5]" />
                </div>
                <span className="text-xs font-semibold">2. Payment</span>
              </div>

              <div className="flex-1 h-0.5 mx-3 bg-[#10B981]" />

              {/* Step 3: Success (Active) */}
              <div className="flex items-center gap-2 text-[#36499B]">
                <div className="w-7 h-7 rounded-full bg-[#36499B] text-white flex items-center justify-center text-xs font-bold ring-4 ring-[#36499B]/10">
                  <Check className="w-4 h-4 stroke-[2.5]" />
                </div>
                <span className="text-xs font-bold tracking-tight">3. Success</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Layout */}
        <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-10">
          <div className="bg-white rounded-3xl border border-[#E6E8EC] p-8 md:p-12 shadow-sm space-y-8 text-center">
            {/* Celebration Icon */}
            <div className="relative inline-block">
              <div className="w-20 h-20 rounded-full bg-emerald-50 text-[#10B981] flex items-center justify-center mx-auto shadow-inner ring-8 ring-emerald-50/50">
                <CheckCircle2 className="w-12 h-12 stroke-[2.2]" />
              </div>
              <Sparkles className="w-6 h-6 text-[#F59E0B] absolute -top-1 -right-1 animate-bounce" />
            </div>

            {/* Heading & Subtitle */}
            <div className="space-y-2 max-w-lg mx-auto">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#232323] tracking-tight">
                Order Completed Successfully!
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Thank you for your purchase. Your digital membership pass has been minted and linked to your Lumaris profile.
              </p>
            </div>

            {/* Order Meta Pill */}
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-xl bg-slate-50 border border-[#E6E8EC] text-xs text-slate-600">
              <span>Order Number: <strong className="text-[#232323] font-mono">{orderId}</strong></span>
              <button
                type="button"
                onClick={handleCopy}
                className="text-[#2772F0] hover:text-[#36499B] font-semibold flex items-center gap-1"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>

            {/* Minted Pass Showcase Card */}
            <div className="max-w-md mx-auto bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white text-left shadow-xl relative overflow-hidden border border-slate-700/60">
              <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-[#36499B]/30 blur-2xl" />

              <div className="flex items-center justify-between pb-4 border-b border-white/10 relative z-10">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-bold">
                    L
                  </div>
                  <span className="text-xs font-semibold text-white/80">Lumaris Pass Network</span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#10B981] text-white">
                  VERIFIED HOLDER
                </span>
              </div>

              <div className="py-6 flex items-center gap-5 relative z-10">
                <img
                  src="https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/template/%C3%A2%C2%80%C2%94Pngtree%C3%A2%C2%80%C2%94coffee+preparation+with+an+espresso_19835817-dcffeb6dfec3b264e54764b031a040a1.png"
                  alt="Pass artwork"
                  className="w-20 h-28 object-cover rounded-xl border border-white/20 shadow-md"
                />
                <div className="space-y-1.5 flex-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400">
                    SEASON 2026 PASS
                  </span>
                  <h3 className="text-base font-bold text-white leading-tight">
                    Coffee Lover Pass 05
                  </h3>
                  <div className="text-[11px] text-white/70">
                    Holder: <span className="font-mono text-white font-semibold">Takahashi Ren</span>
                  </div>
                  <div className="text-[10px] font-mono text-white/50">
                    Token ID: {tokenId}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-white/60 relative z-10">
                <span>Issued: 18 Nov 2026</span>
                <span className="text-emerald-400 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Active Membership
                </span>
              </div>
            </div>

            {/* Holder Benefits Unlocked */}
            <div className="max-w-md mx-auto text-left bg-slate-50 border border-[#E6E8EC] rounded-2xl p-5 space-y-3">
              <h4 className="text-xs font-bold text-[#232323] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#F59E0B]" />
                <span>Holder Benefits Automatically Activated:</span>
              </h4>
              <ul className="text-xs text-slate-600 space-y-2">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>VIP Coffee Tasting & Masterclass access</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>Discord role <strong className="text-[#36499B]">@CoffeeLover</strong> assigned</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>Early access to limited merchandise drops</span>
                </li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => alert('Opening member wallet & pass barcode...')}
                className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs text-white bg-[#36499B] hover:bg-[#2c3d80] transition-colors shadow-md shadow-[#36499B]/20 flex items-center justify-center gap-2"
              >
                <Ticket className="w-4 h-4" />
                <span>View Pass in My Wallet</span>
              </button>

              <button
                type="button"
                onClick={() => alert('Downloading official receipt PDF...')}
                className="w-full sm:w-auto px-5 py-3 rounded-xl font-semibold text-xs text-slate-700 bg-white border border-[#E6E8EC] hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download Invoice</span>
              </button>

              <button
                type="button"
                onClick={() => alert('Shared membership pass card to community feed!')}
                className="w-full sm:w-auto px-5 py-3 rounded-xl font-semibold text-xs text-slate-700 bg-white border border-[#E6E8EC] hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </button>
            </div>
          </div>
        </main>
      </div>
    </ScalablyUIProvider>
  )
}
