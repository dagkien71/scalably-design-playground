import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  IconButton,
  Input,
  CheckBox,
  Badge,
  SparklesIcon,
  CheckIcon,
  FlagEnIcon,
  FlagJaIcon,
  WalletIcon,
  DigitalCardIcon,
  ArrowRightIcon,
  ShieldIcon
} from '@scalably/ui'
import { useLabLocale } from '../labLocale'
import { LabModal } from '../labPortal'
import { useArtboardDevice } from '../useArtboardDevice'

export default function ProjectCreatePassV2Frame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale, setLocale } = useLabLocale()
  const isJa = locale === 'ja'

  const [mobileTab, setMobileTab] = useState<'form' | 'preview'>('form')
  const [passTitle, setPassTitle] = useState('Genesis Founder Access Pass')
  const [tier, setTier] = useState<'VIP' | 'Gold' | 'Standard'>('VIP')
  const [supply, setSupply] = useState('500')
  const [priceJpy, setPriceJpy] = useState('15,000')
  const [priceCrypto, setPriceCrypto] = useState('65 MATIC')
  const [royalty, setRoyalty] = useState('5')
  const [transferable, setTransferable] = useState(true)
  const [successModalOpen, setSuccessModalOpen] = useState(false)

  return (
    <ScalablyUIProvider>
      <div
        ref={containerRef}
        className={`w-full min-h-screen bg-[#F8FAFF] text-[#232323] ${
          isMobile ? 'p-3' : isTablet ? 'p-4 sm:p-5' : 'p-6 sm:p-8'
        } font-sans`}
      >
        <div className="w-full max-w-6xl mx-auto space-y-4 sm:space-y-6">
          {/* Top Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-3 sm:pb-4 border-b border-[#E6E8EC]">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-[11px] font-semibold tracking-wider uppercase text-[#36499B] bg-[#36499B]/10 px-2 py-0.5 rounded-full">
                  {isJa ? 'パス発行スタジオ' : 'Digital Pass Studio'}
                </span>
                <span className="text-xs text-[#777E90]">/ NFT Membership</span>
              </div>
              <h1 className="text-lg sm:text-2xl font-semibold tracking-tight text-[#232323] truncate">
                {isJa ? 'デジタルパス・会員証の新規作成' : 'Create & Issue Digital Membership Pass'}
              </h1>
              <p className="text-xs text-[#777E90] mt-0.5 line-clamp-2">
                {isJa
                  ? 'コミュニティ限定アクセス、イベント特典、オンチェーン保有証明を付与するデジタルパスを設計'
                  : 'Design token-gated membership cards with on-chain verification, custom perks, and live preview.'}
              </p>
            </div>

            <div className={`flex items-center gap-2 shrink-0 ${isMobile ? 'w-full justify-between pt-1' : ''}`}>
              <div className="flex items-center bg-white border border-[#E6E8EC] rounded-lg p-0.5">
                <Button
                  variant={!isJa ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setLocale('en')}
                  className="text-xs h-7 px-2.5"
                >
                  <FlagEnIcon className="w-3.5 h-3.5 mr-1" />
                  EN
                </Button>
                <Button
                  variant={isJa ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setLocale('ja')}
                  className="text-xs h-7 px-2.5"
                >
                  <FlagJaIcon className="w-3.5 h-3.5 mr-1" />
                  JA
                </Button>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs"
                onClick={() => window.alert(isJa ? '下書きを保存しました' : 'Draft saved')}
              >
                {isJa ? '下書き' : 'Draft'}
              </Button>

              <Button
                variant="default"
                size="sm"
                className="h-8 text-xs bg-[#36499B] hover:bg-[#2E3E84] text-white flex items-center gap-1.5"
                onClick={() => setSuccessModalOpen(true)}
              >
                <SparklesIcon className="w-3.5 h-3.5" />
                <span>{isJa ? 'デプロイ' : 'Deploy'}</span>
              </Button>
            </div>
          </div>

          {/* Mobile Tab Switcher */}
          {isMobile && (
            <div className="flex items-center bg-white border border-[#E6E8EC] rounded-lg p-1 gap-1">
              <Button
                variant={mobileTab === 'form' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setMobileTab('form')}
                className={`flex-1 h-7 text-xs ${
                  mobileTab === 'form' ? 'bg-[#36499B] text-white' : 'text-[#777E90] border-transparent'
                }`}
              >
                {isJa ? '1. 仕様設定' : '1. Specifications'}
              </Button>
              <Button
                variant={mobileTab === 'preview' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setMobileTab('preview')}
                className={`flex-1 h-7 text-xs ${
                  mobileTab === 'preview' ? 'bg-[#36499B] text-white' : 'text-[#777E90] border-transparent'
                }`}
              >
                {isJa ? '2. カード確認' : '2. Live Preview'}
              </Button>
            </div>
          )}

          {/* 2-Column Studio Layout: Form on Left, Live Card on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            {/* Left Configuration Form (7 cols) */}
            <div
              className={`lg:col-span-7 bg-white border border-[#E6E8EC] rounded-xl sm:rounded-2xl ${
                isMobile ? 'p-3.5 space-y-4' : 'p-5 sm:p-6 space-y-5'
              } shadow-xs ${isMobile && mobileTab !== 'form' ? 'hidden' : 'block'}`}
            >
              <div className="flex items-center gap-2 pb-2.5 border-b border-[#E6E8EC]">
                <DigitalCardIcon className="w-4 h-4 text-[#36499B]" />
                <h2 className="text-sm font-semibold text-[#232323]">
                  {isJa ? '基本仕様 & トークン設定' : 'Pass Specifications & Mint Configuration'}
                </h2>
              </div>

              {/* Pass Title */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-medium text-[#232323]">
                  {isJa ? 'パス名称' : 'Pass Title'}
                </label>
                <Input
                  value={passTitle}
                  onChange={(e) => setPassTitle(e.target.value)}
                  placeholder="e.g. Genesis Founder Access Pass"
                  className="w-full text-xs"
                />
              </div>

              {/* Tier Selector */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-medium text-[#232323]">
                  {isJa ? '会員ランク・ティア' : 'Membership Tier'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['VIP', 'Gold', 'Standard'] as const).map((t) => (
                    <Button
                      key={t}
                      variant={tier === t ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTier(t)}
                      className={`h-8 text-xs font-semibold ${
                        tier === t
                          ? t === 'VIP'
                            ? 'bg-[#36499B] text-white'
                            : t === 'Gold'
                              ? 'bg-amber-600 text-white'
                              : 'bg-slate-700 text-white'
                          : 'text-[#232323]'
                      }`}
                    >
                      {t} Tier
                    </Button>
                  ))}
                </div>
              </div>

              {/* Supply Cap & Price Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-[#232323]">
                    {isJa ? '発行上限 (枚)' : 'Max Supply (Qty)'}
                  </label>
                  <Input
                    type="number"
                    value={supply}
                    onChange={(e) => setSupply(e.target.value)}
                    className="w-full text-xs font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-[#232323]">
                    {isJa ? '価格 (JPY)' : 'Price (JPY)'}
                  </label>
                  <Input
                    value={priceJpy}
                    onChange={(e) => setPriceJpy(e.target.value)}
                    className="w-full text-xs font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-[#232323]">
                    {isJa ? '暗号資産価格' : 'Price (Crypto)'}
                  </label>
                  <Input
                    value={priceCrypto}
                    onChange={(e) => setPriceCrypto(e.target.value)}
                    className="w-full text-xs font-mono"
                  />
                </div>
              </div>

              {/* Royalties & Transferability */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E6E8EC]">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-[#232323]">
                    {isJa ? '二次流通ロイヤリティ (%)' : 'Secondary Royalty (%)'}
                  </label>
                  <Input
                    type="number"
                    value={royalty}
                    onChange={(e) => setRoyalty(e.target.value)}
                    className="w-full text-xs font-mono"
                  />
                  <span className="text-[10px] text-[#777E90]">
                    {isJa ? '二次売買時に金庫へ還元' : 'Sent to treasury on resale'}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-[#232323]">
                    {isJa ? '二次譲渡・トレード設定' : 'Transferability Setting'}
                  </label>
                  <div className="pt-2">
                    <CheckBox
                      checked={transferable}
                      onChange={(checked) => setTransferable(!!checked)}
                      label={
                        isJa
                          ? '他ウォレットへの譲渡を許可'
                          : 'Allow marketplace trading'
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Included Benefits Overview */}
              <div className="bg-[#F8FAFF] border border-[#E6E8EC] rounded-xl p-3 space-y-2">
                <span className="text-[11px] font-semibold text-[#232323] block">
                  {isJa ? 'スマートコントラクト標準仕様' : 'Smart Contract Guarantee'}:
                </span>
                <div className="grid grid-cols-2 gap-2 text-[10px] sm:text-[11px] text-[#777E90]">
                  <div className="flex items-center gap-1.5">
                    <CheckIcon className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
                    <span className="truncate">ERC-721 Polygon</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckIcon className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
                    <span className="truncate">Metadata IPFS</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckIcon className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
                    <span className="truncate">Gasless Minting</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckIcon className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
                    <span className="truncate">Discord Sync</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Live Holographic Card Preview (5 cols) */}
            <div
              className={`lg:col-span-5 space-y-3 sm:space-y-4 ${
                isMobile && mobileTab !== 'preview' ? 'hidden' : 'block'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#232323]">
                  {isJa ? 'リアルタイムカードプレビュー' : 'Live Card Holographic Preview'}
                </span>
                <span className="text-[10px] text-[#777E90]">Scale: 100%</span>
              </div>

              {/* Card Container */}
              <div
                className={`w-full bg-white rounded-xl sm:rounded-2xl ${
                  isMobile ? 'p-4' : 'p-6'
                } text-[#232323] shadow-lg border-2 border-[#36499B]/20 relative overflow-hidden group hover:border-[#36499B]/50 transition-all`}
              >
                {/* Subtle Brand Ambient Sheen */}
                <div className="absolute -top-24 -right-24 w-56 h-56 rounded-full bg-[#E1EAF8]/70 blur-2xl pointer-events-none" />
                <div className="absolute -bottom-20 -left-20 w-48 h-48 rounded-full bg-[#2772F0]/10 blur-xl pointer-events-none" />

                {/* Card Top Row */}
                <div className="flex items-start justify-between relative z-10">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-[#36499B] flex items-center justify-center font-bold text-xs text-white shadow-xs">
                      SC
                    </div>
                    <div>
                      <span className="text-[9px] tracking-widest uppercase font-mono text-[#36499B] font-semibold block">
                        SCALABLY PASSPORT
                      </span>
                      <span className="text-[11px] font-medium text-[#777E90]">
                        {isJa ? '公式会員パス' : 'Verified Pass'}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-xs ${
                      tier === 'VIP'
                        ? 'bg-[#36499B] text-white ring-2 ring-[#36499B]/20'
                        : tier === 'Gold'
                          ? 'bg-amber-500 text-white font-medium'
                          : 'bg-[#F2F6FC] text-[#36499B] border border-[#E6E8EC]'
                    }`}
                  >
                    {tier} PASS
                  </span>
                </div>

                {/* Middle Content */}
                <div className="my-4 sm:my-6 relative z-10 space-y-1">
                  <div className="flex items-center gap-1.5 text-[9px] text-[#777E90] font-mono uppercase tracking-wider">
                    <DigitalCardIcon className="w-3 h-3 text-[#36499B]" />
                    <span>TOKEN SPECIFICATION · GENESIS</span>
                  </div>
                  <h3 className="text-base sm:text-[20px] font-semibold tracking-tight text-[#232323] leading-snug truncate">
                    {passTitle || (isJa ? 'パスのタイトル' : 'Genesis Founder Access Pass')}
                  </h3>
                  <div className="flex items-baseline gap-2 pt-1">
                    <span className="text-xl sm:text-[24px] font-bold text-[#36499B]">¥{priceJpy || '0'}</span>
                    <span className="text-xs text-[#777E90] font-mono">/ {priceCrypto || '0.00 ETH'}</span>
                  </div>
                </div>

                {/* Card Specs Bottom Matrix */}
                <div
                  className={`pt-3 border-t border-[#E6E8EC] grid grid-cols-3 gap-2 text-[10px] sm:text-[11px] relative z-10 bg-[#F8FAFF] ${
                    isMobile ? '-mx-4 -mb-4 px-4 py-3' : '-mx-6 -mb-6 px-6 py-4'
                  }`}
                >
                  <div>
                    <span className="text-[8px] sm:text-[9px] text-[#777E90] block uppercase font-mono font-medium">MAX SUPPLY</span>
                    <span className="font-semibold text-[#232323]">{supply || '0'} QTY</span>
                  </div>
                  <div>
                    <span className="text-[8px] sm:text-[9px] text-[#777E90] block uppercase font-mono font-medium">ROYALTY</span>
                    <span className="font-semibold text-[#232323]">{royalty}%</span>
                  </div>
                  <div>
                    <span className="text-[8px] sm:text-[9px] text-[#777E90] block uppercase font-mono font-medium">STATUS</span>
                    <span className="font-semibold text-[#22BC4D] flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#22BC4D] animate-pulse" />
                      READY
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Meta Helper */}
              <div className="bg-white border border-[#E6E8EC] rounded-xl p-3 text-xs text-[#777E90] space-y-1 shadow-xs">
                <span className="font-semibold text-[#232323] block text-[11px]">
                  {isJa ? 'カードの表示について' : 'Holder Presentation'}:
                </span>
                <p className="text-[11px]">
                  {isJa
                    ? '発行されたパスはApple Wallet、Google Wallet、Web3ウォレットに直接同期されます。'
                    : 'Deployed passes can be added to Apple Wallet, Google Wallet, or held in any EVM web3 wallet.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Deploy Success Modal */}
        <LabModal
          isOpen={successModalOpen}
          onClose={() => setSuccessModalOpen(false)}
          title={isJa ? 'パスのデプロイ準備完了' : 'Digital Pass Deployment'}
        >
          <div className="p-5 space-y-4 text-xs">
            <div className="text-center py-4 space-y-2">
              <div className="w-12 h-12 bg-blue-100 text-[#36499B] rounded-full flex items-center justify-center mx-auto">
                <SparklesIcon className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-[#232323]">
                {isJa ? 'スマートコントラクトをデプロイしますか？' : 'Ready to deploy contract?'}
              </h3>
              <p className="text-xs text-[#777E90] max-w-sm mx-auto">
                {isJa
                  ? `「${passTitle}」(${tier} ティア、上限 ${supply} 枚) を Polygon メインネットに発行します。`
                  : `Publishing "${passTitle}" (${tier} Tier, ${supply} max supply) to Polygon Mainnet.`}
              </p>
            </div>

            <div className="p-3 bg-[#F8FAFF] border border-[#E6E8EC] rounded-xl space-y-1 font-mono text-[11px]">
              <div className="flex justify-between">
                <span className="text-[#777E90]">Network:</span>
                <span className="font-semibold text-[#232323]">Polygon PoS</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#777E90]">Gas Fee:</span>
                <span className="font-semibold text-emerald-600">~0.012 MATIC (Sponsored)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#777E90]">Estimated Time:</span>
                <span className="font-semibold text-[#232323]">&lt; 15 seconds</span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E6E8EC] flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSuccessModalOpen(false)}
                className="h-8 text-xs"
              >
                {isJa ? '戻る' : 'Cancel'}
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={() => {
                  setSuccessModalOpen(false)
                  window.alert(isJa ? 'コントラクトをデプロイしました！' : 'Pass deployed successfully!')
                }}
                className="h-8 text-xs bg-[#36499B] text-white hover:bg-[#2E3E84]"
              >
                {isJa ? 'デプロイを実行' : 'Confirm & Deploy'}
              </Button>
            </div>
          </div>
        </LabModal>
      </div>
    </ScalablyUIProvider>
  )
}
