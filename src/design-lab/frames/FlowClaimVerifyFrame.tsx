import React, { useState } from 'react'
import {
  Badge,
  Button,
  CheckBox,
  CheckIcon,
  DigitalCardIcon,
  ScalablyUIProvider,
  StatusBadge,
  Tag,
  WalletIcon
} from '@scalably/ui'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Zap
} from 'lucide-react'
import { useLabLocale } from '../labLocale'

const PRIMARY = '#36499B'
const INFO = '#2772F0'
const SUCCESS = '#22BC4D'
const TEXT = '#232323'
const MUTED = '#777E90'
const BORDER = '#E6E8EC'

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
      <div className="min-h-screen bg-[#F8FAFF] text-[#232323] pb-16 font-sans select-none">
        {/* Top Header / Progress Stepper */}
        <header className="bg-white border-b border-[#E6E8EC] sticky top-0 z-20">
          <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-[#36499B] text-white flex items-center justify-center font-medium text-xs">
                S
              </div>
              <span className="text-xs font-semibold text-[#232323]">Scalably Pass Portal</span>
              <span className="text-[#777E90] text-xs">/</span>
              <span className="text-xs text-[#36499B] font-medium">{t.stepBadge}</span>
            </div>

            {/* Step Indicators */}
            <div className="flex items-center gap-2 text-xs">
              <span className="w-5 h-5 rounded-full bg-[#22BC4D] text-white flex items-center justify-center font-medium text-[10px]">
                <CheckIcon className="w-3 h-3" />
              </span>
              <span className="text-xs font-medium text-[#777E90] hidden sm:inline">Select</span>
              <div className="w-6 h-0.5 bg-[#22BC4D]" />
              <span className="w-5 h-5 rounded-full bg-[#36499B] text-white flex items-center justify-center font-medium text-[10px]">
                2
              </span>
              <span className="text-xs font-semibold text-[#232323] hidden sm:inline">Confirm</span>
              <div className="w-6 h-0.5 bg-[#E6E8EC]" />
              <span className="w-5 h-5 rounded-full bg-[#E6E8EC] text-[#777E90] flex items-center justify-center font-medium text-[10px]">
                3
              </span>
              <span className="text-xs text-[#777E90] hidden sm:inline">Success</span>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="max-w-2xl mx-auto px-6 pt-8">
          {/* Title Block */}
          <div className="text-center max-w-xl mx-auto mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E1EAF8] text-[#36499B] text-xs font-medium mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t.stepBadge}</span>
            </div>
            <h1 className="text-2xl font-semibold text-[#232323] tracking-tight mb-2">
              {t.headerTitle}
            </h1>
            <p className="text-xs text-[#777E90] leading-relaxed">
              {t.headerDesc}
            </p>
          </div>

          {/* Pass Summary Card — Redesigned with Scalably Light Tokens (No Dark Colors) */}
          <div className="rounded-2xl bg-white border border-[#E6E8EC] p-5 mb-5 shadow-xs">
            <div className="flex items-center justify-between mb-3.5">
              <span className="text-[11px] font-semibold text-[#777E90] uppercase tracking-wider font-mono">
                {t.summaryTitle}
              </span>
              <StatusBadge status="info">
                {t.passTier}
              </StatusBadge>
            </div>

            {/* Redesigned Pass Row: Crisp White Card with Scalably Royal Blue Accent */}
            <div className="flex items-center gap-4 p-4 rounded-xl bg-[#F8FAFF] border-2 border-[#36499B]/20 text-[#232323] relative overflow-hidden group hover:border-[#36499B]/45 transition-all">
              {/* Monogram Icon */}
              <div className="w-12 h-12 rounded-xl bg-[#E1EAF8] border border-[#36499B]/20 flex items-center justify-center text-[#36499B] shrink-0 shadow-xs">
                <DigitalCardIcon className="w-6 h-6" />
              </div>

              {/* Pass Titles */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[15px] font-semibold text-[#232323] truncate">
                    {t.passName}
                  </span>
                  <Tag>ERC-721</Tag>
                </div>
                <div className="text-xs text-[#36499B] font-mono font-medium mt-0.5">
                  {t.passSerial}
                </div>
              </div>

              {/* Validity Badge */}
              <div className="text-right text-[11px] text-[#777E90] hidden sm:block shrink-0">
                <span className="px-2.5 py-1 rounded-md bg-white border border-[#E6E8EC] font-mono">
                  {t.validLabel}
                </span>
              </div>
            </div>
          </div>

          {/* Transaction Parameters Table */}
          <div className="rounded-2xl bg-white border border-[#E6E8EC] p-5 mb-6 shadow-xs">
            <div className="text-xs font-semibold text-[#232323] mb-3 flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#36499B]" />
              <span>{t.txDetailsHeader}</span>
            </div>

            <div className="divide-y divide-[#E6E8EC] text-xs">
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#777E90]">{t.networkLabel}</span>
                <span className="font-medium text-[#232323] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-purple-500" />
                  Polygon Mainnet
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#777E90]">{t.contractLabel}</span>
                <span className="font-mono font-medium text-[#232323]">0x71C842...39F2</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#777E90]">{t.walletLabel}</span>
                <span className="font-mono font-medium text-[#36499B] flex items-center gap-1">
                  <WalletIcon className="w-3.5 h-3.5" />
                  0x71C...39F2
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#777E90]">{t.gasLabel}</span>
                <span className="font-semibold text-[#22BC4D]">{t.gasFree}</span>
              </div>
            </div>
          </div>

          {/* Agreement Checkbox with @scalably/ui */}
          <div className="mb-6 px-1">
            <CheckBox
              checked={agreed}
              onChange={(checked) => setAgreed(!!checked)}
              label={t.agreementText}
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-[#E6E8EC]">
            <Button
              variant="outline"
              size="sm"
              onClick={() => alert('Going back to Step 1: Pass Selection')}
            >
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              <span>{t.backBtn}</span>
            </Button>

            <Button
              variant="default"
              disabled={!agreed || signingState !== 'idle'}
              onClick={handleSign}
            >
              {signingState === 'signing' ? (
                <>
                  <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                  <span>{t.signingBtn}</span>
                </>
              ) : signingState === 'confirmed' ? (
                <>
                  <CheckIcon className="w-4 h-4 mr-1.5 text-emerald-300" />
                  <span>{t.confirmedBtn}</span>
                </>
              ) : (
                <>
                  <span>{t.signBtn}</span>
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </>
              )}
            </Button>
          </div>
        </main>
      </div>
    </ScalablyUIProvider>
  )
}
