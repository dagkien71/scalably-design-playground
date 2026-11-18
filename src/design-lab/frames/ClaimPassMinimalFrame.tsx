import React, { useState } from 'react'
import { ScalablyUIProvider, Button } from '@scalably/ui'
import {
  CheckCircle2,
  ExternalLink,
  Copy,
  Check,
  RotateCcw,
  Layers,
  ShieldCheck,
  X
} from 'lucide-react'
import { useLabLocale } from '../labLocale'

export default function ClaimPassMinimalFrame() {
  const [isOpen, setIsOpen] = useState(true)
  const [copied, setCopied] = useState(false)
  const { locale } = useLabLocale()

  const t = {
    ja: {
      tag: 'デザイン案 2: ミニマル＆オンチェーン検証 (Clean & On-chain)',
      badge: 'オンチェーン発行完了',
      title: 'パスが付与されました',
      subtitle: 'トランザクションが承認され、ウォレットアドレスに安全に保管されました。',
      networkLabel: 'ネットワーク',
      contractLabel: 'スマートコントラクト',
      tokenIdLabel: 'トークンID',
      txHashLabel: 'トランザクションハッシュ',
      gasLabel: 'ガス代',
      gasFree: 'スポンサー提供 (無料)',
      explorerBtn: 'Explorer で確認',
      doneBtn: '完了',
      copied: 'コピーしました',
      reopen: 'ポップアップを開く'
    },
    en: {
      tag: 'Design 2: Minimal & On-chain Verification',
      badge: 'Mint Verified On-chain',
      title: 'Pass Issued Successfully',
      subtitle: 'Transaction confirmed and securely minted to your wallet address.',
      networkLabel: 'Network',
      contractLabel: 'Smart Contract',
      tokenIdLabel: 'Token ID',
      txHashLabel: 'Transaction Hash',
      gasLabel: 'Gas Fee',
      gasFree: 'Sponsored (Free)',
      explorerBtn: 'View on Explorer',
      doneBtn: 'Done',
      copied: 'Copied',
      reopen: 'Open Popup'
    }
  }[locale]

  return (
    <ScalablyUIProvider>
      <div className="relative min-h-[720px] bg-[#F8FAFF] flex flex-col font-sans select-none overflow-hidden items-center justify-center p-6">
        {/* Component Header Tag */}
        <div className="absolute top-4 inset-x-6 flex items-center justify-between pointer-events-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#22BC4D]/10 text-[#22BC4D] border border-[#22BC4D]/20">
            <Layers className="w-3.5 h-3.5" />
            {t.tag}
          </span>

          {!isOpen && (
            <Button
              variant="default"
              size="sm"
              onClick={() => setIsOpen(true)}
              className="gap-1.5 text-xs bg-[#36499B] text-white"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.reopen}
            </Button>
          )}
        </div>

        {/* Minimal Modal Popup */}
        {isOpen ? (
          <div className="w-full max-w-[440px] bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-[#E6E8EC] p-6 sm:p-7 relative animate-in fade-in zoom-in-95 duration-150">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Status indicator */}
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-emerald-50 text-[#22BC4D] flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold tracking-tight px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                {t.badge}
              </span>
            </div>

            {/* Title & Description */}
            <h3 className="text-lg font-bold text-[#232323] tracking-tight mb-1">
              {t.title}
            </h3>
            <p className="text-xs text-[#777E90] mb-5 leading-relaxed">
              {t.subtitle}
            </p>

            {/* Technical Verification Table */}
            <div className="rounded-xl border border-[#E6E8EC] bg-[#F8FAFF] divide-y divide-[#E6E8EC] text-xs mb-5">
              <div className="flex items-center justify-between p-2.5">
                <span className="text-[#777E90]">{t.networkLabel}</span>
                <span className="font-semibold text-[#232323] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-purple-500" />
                  Polygon POS
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5">
                <span className="text-[#777E90]">{t.tokenIdLabel}</span>
                <span className="font-mono font-semibold text-[#232323]">#8842 (ERC-721)</span>
              </div>
              <div className="flex items-center justify-between p-2.5">
                <span className="text-[#777E90]">{t.txHashLabel}</span>
                <button
                  type="button"
                  onClick={() => {
                    setCopied(true)
                    setTimeout(() => setCopied(false), 1500)
                  }}
                  className="font-mono text-[#2772F0] hover:underline flex items-center gap-1"
                >
                  <span>0x9a3e...821b</span>
                  {copied ? <Check className="w-3 h-3 text-[#22BC4D]" /> : <Copy className="w-3 h-3 text-slate-400" />}
                </button>
              </div>
              <div className="flex items-center justify-between p-2.5">
                <span className="text-[#777E90]">{t.gasLabel}</span>
                <span className="font-semibold text-[#22BC4D]">{t.gasFree}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="flex-1 justify-center gap-1.5 text-xs font-semibold py-2.5 border-[#E6E8EC] text-slate-700 hover:bg-slate-50 rounded-xl"
                onClick={() => window.open('https://polygonscan.com', '_blank')}
              >
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                <span>{t.explorerBtn}</span>
              </Button>
              <Button
                variant="default"
                className="flex-1 justify-center text-xs font-semibold py-2.5 bg-[#36499B] hover:bg-[#2E3E84] text-white rounded-xl shadow-2xs"
                onClick={() => setIsOpen(false)}
              >
                <span>{t.doneBtn}</span>
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </ScalablyUIProvider>
  )
}
