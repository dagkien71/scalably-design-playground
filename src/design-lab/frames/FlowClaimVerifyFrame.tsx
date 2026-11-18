import React, { useState } from 'react'
import { ScalablyUIProvider, Button } from '@scalably/ui'
import {
  Ticket,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Zap,
  Wallet,
  Loader2,
  Check,
  AlertCircle
} from 'lucide-react'
import { useLabLocale } from '../labLocale'

export default function FlowClaimVerifyFrame() {
  const { locale } = useLabLocale()
  const [agreed, setAgreed] = useState(true)
  const [signingState, setSigningState] = useState<'idle' | 'signing' | 'confirmed'>('idle')

  const t = {
    ja: {
      stepBadge: 'ステップ 2 / 3',
      headerTitle: 'Claim内容の確認と署名',
      headerDesc: '以下の発行情報およびトランザクション内容を確認し、ウォレットで署名を行ってください。',
      summaryTitle: '選択中のパス',
      passName: 'Scalably Genesis VIP Pass',
      passTier: 'VIP TIER 1',
      passSerial: '#VIP-8842-JP',
      validLabel: '有効期間: 2026.11.18 〜 2027.11.17',
      txDetailsHeader: 'オンチェーントランザクション詳細',
      networkLabel: 'ネットワーク',
      contractLabel: 'コントラクト',
      gasLabel: 'ガス代',
      gasFree: '0 MATIC (Scalably スポンサー提供)',
      walletLabel: '受け取りウォレット',
      agreementText: 'コミュニティ規約およびパス保有者利用ポリシーに同意します。',
      backBtn: '戻る',
      signBtn: '署名してClaimを実行する',
      signingBtn: 'ウォレットで署名中...',
      confirmedBtn: '署名完了 · 発行中'
    },
    en: {
      stepBadge: 'STEP 2 / 3',
      headerTitle: 'Review & Sign Transaction',
      headerDesc: 'Review the mint parameters below and sign with your connected wallet.',
      summaryTitle: 'Selected Pass',
      passName: 'Scalably Genesis VIP Pass',
      passTier: 'VIP TIER 1',
      passSerial: '#VIP-8842-JP',
      validLabel: 'Valid: 2026.11.18 — 2027.11.17',
      txDetailsHeader: 'On-chain Transaction Specs',
      networkLabel: 'Network',
      contractLabel: 'Contract',
      gasLabel: 'Gas Fee',
      gasFree: '0 MATIC (Sponsored by Scalably)',
      walletLabel: 'Recipient Wallet',
      agreementText: 'I agree to the Community Guidelines and Pass Holder Terms.',
      backBtn: 'Back',
      signBtn: 'Sign & Claim Pass',
      signingBtn: 'Signing in Wallet...',
      confirmedBtn: 'Signed · Minting NFT'
    }
  }[locale]

  const handleSign = () => {
    setSigningState('signing')
    setTimeout(() => {
      setSigningState('confirmed')
      setTimeout(() => {
        alert('Transaction Confirmed! Redirecting to Step 3: Success Screen.')
      }, 800)
    }, 1500)
  }

  return (
    <ScalablyUIProvider>
      <div className="min-h-screen bg-[#F8FAFF] text-slate-800 pb-16 font-sans">
        {/* Top Header / Progress Stepper */}
        <header className="bg-white border-b border-[#E6E8EC] sticky top-0 z-20">
          <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-[#36499B] text-white flex items-center justify-center font-bold text-xs">
                S
              </div>
              <span className="text-xs font-bold text-slate-900">Scalably Pass Portal</span>
              <span className="text-slate-300">/</span>
              <span className="text-xs text-[#36499B] font-semibold">{t.stepBadge}</span>
            </div>

            {/* Step Indicators */}
            <div className="flex items-center gap-2 text-xs">
              <span className="w-5 h-5 rounded-full bg-[#22BC4D] text-white flex items-center justify-center font-bold text-[10px]">
                <Check className="w-3 h-3 stroke-[3]" />
              </span>
              <span className="text-xs font-semibold text-slate-500 hidden sm:inline">Select</span>
              <div className="w-6 h-0.5 bg-[#22BC4D]" />
              <span className="w-5 h-5 rounded-full bg-[#36499B] text-white flex items-center justify-center font-bold text-[10px]">
                2
              </span>
              <span className="text-xs font-bold text-slate-900 hidden sm:inline">Confirm</span>
              <div className="w-6 h-0.5 bg-slate-200" />
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-[10px]">
                3
              </span>
              <span className="text-xs text-slate-400 hidden sm:inline">Success</span>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="max-w-2xl mx-auto px-6 pt-8">
          {/* Title Block */}
          <div className="text-center max-w-xl mx-auto mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#36499B]/10 text-[#36499B] text-xs font-bold mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t.stepBadge}</span>
            </div>
            <h1 className="text-2xl font-bold text-[#232323] tracking-tight mb-2">
              {t.headerTitle}
            </h1>
            <p className="text-xs text-[#777E90] leading-relaxed">
              {t.headerDesc}
            </p>
          </div>

          {/* Pass Summary Card */}
          <div className="rounded-2xl bg-white border border-[#E6E8EC] p-5 mb-5 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-[#777E90] uppercase tracking-wider">
                {t.summaryTitle}
              </span>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                {t.passTier}
              </span>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-slate-900 via-[#1b254b] to-[#36499B] text-white">
              <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-amber-300">
                <Ticket className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold truncate">{t.passName}</div>
                <div className="text-xs text-amber-200 font-mono mt-0.5">{t.passSerial}</div>
              </div>
              <div className="text-right text-[11px] text-slate-300 hidden sm:block">
                {t.validLabel}
              </div>
            </div>
          </div>

          {/* Transaction Parameters Table */}
          <div className="rounded-2xl bg-white border border-[#E6E8EC] p-5 mb-6 shadow-2xs">
            <div className="text-xs font-bold text-slate-800 mb-3 flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#36499B]" />
              <span>{t.txDetailsHeader}</span>
            </div>

            <div className="divide-y divide-[#E6E8EC] text-xs">
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#777E90]">{t.networkLabel}</span>
                <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-purple-500" />
                  Polygon Mainnet
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#777E90]">{t.contractLabel}</span>
                <span className="font-mono font-semibold text-slate-800">0x71C842...39F2</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#777E90]">{t.walletLabel}</span>
                <span className="font-mono font-semibold text-[#36499B] flex items-center gap-1">
                  <Wallet className="w-3.5 h-3.5" />
                  0x71C...39F2
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#777E90]">{t.gasLabel}</span>
                <span className="font-bold text-[#22BC4D]">{t.gasFree}</span>
              </div>
            </div>
          </div>

          {/* Agreement Checkbox */}
          <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer mb-6 px-1">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 rounded text-[#36499B] focus:ring-[#36499B]"
            />
            <span className="leading-tight">{t.agreementText}</span>
          </label>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-[#E6E8EC]">
            <Button
              variant="outline"
              className="gap-1.5 text-xs font-semibold py-2.5 px-4 border-[#E6E8EC] text-slate-700 hover:bg-slate-50 rounded-xl"
              onClick={() => alert('Going back to Step 1: Pass Selection')}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.backBtn}</span>
            </Button>

            <Button
              variant="default"
              disabled={!agreed || signingState !== 'idle'}
              onClick={handleSign}
              className="gap-2 text-xs font-semibold px-6 py-2.5 bg-[#36499B] hover:bg-[#2E3E84] text-white rounded-xl shadow-xs disabled:opacity-50"
            >
              {signingState === 'signing' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t.signingBtn}</span>
                </>
              ) : signingState === 'confirmed' ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>{t.confirmedBtn}</span>
                </>
              ) : (
                <>
                  <span>{t.signBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </main>
      </div>
    </ScalablyUIProvider>
  )
}
