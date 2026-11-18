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
  Cpu,
  X
} from 'lucide-react'
import { useLabLocale } from '../labLocale'

export default function ClaimPassMinimalFrame() {
  const [isOpen, setIsOpen] = useState(true)
  const [copied, setCopied] = useState(false)
  const { locale } = useLabLocale()

  const t = {
    ja: {
      tag: 'デザイン案 2: 横型スプリット＆オンチェーン検証 (Horizontal Split)',
      badge: 'オンチェーン検証済み',
      title: 'パスの発行が完了しました',
      subtitle: 'Polygonネットワーク上で承認され、ウォレットに安全に記録されました。',
      networkLabel: 'ネットワーク',
      contractLabel: 'スマートコントラクト',
      tokenIdLabel: 'トークンID',
      txHashLabel: 'Tx Hash',
      gasLabel: 'ガス代',
      gasFree: 'スポンサー提供 (0 MATIC)',
      explorerBtn: 'Explorerで確認',
      doneBtn: '完了して閉じる',
      copied: 'コピー完了',
      reopen: 'ポップアップを開く'
    },
    en: {
      tag: 'Design 2: Horizontal Split & On-chain Verification',
      badge: 'Verified On-chain',
      title: 'Pass Mint Confirmed',
      subtitle: 'Transaction finalized and permanently registered on Polygon.',
      networkLabel: 'Network',
      contractLabel: 'Smart Contract',
      tokenIdLabel: 'Token ID',
      txHashLabel: 'Tx Hash',
      gasLabel: 'Gas Fee',
      gasFree: 'Sponsored (0 MATIC)',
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

        {/* Horizontal Split Modal Popup (Wide form factor, fundamentally different from vertical cards) */}
        {isOpen ? (
          <div className="w-full max-w-[620px] bg-white rounded-2xl shadow-[0_12px_36px_rgb(0,0,0,0.08)] border border-[#E6E8EC] overflow-hidden flex flex-col sm:flex-row relative animate-in fade-in zoom-in-95 duration-150">
            {/* Close button top right */}
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="absolute top-3.5 right-3.5 w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors z-10"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Left Column: Visual Asset & Verification Seal */}
            <div className="w-full sm:w-[210px] bg-[#F2F6FC] border-b sm:border-b-0 sm:border-r border-[#E6E8EC] p-6 flex flex-col items-center justify-center text-center">
              <div className="w-14 h-14 rounded-2xl bg-white shadow-xs border border-emerald-100 flex items-center justify-center text-[#22BC4D] mb-3">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <span className="text-[10px] font-bold tracking-tight px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 mb-2">
                {t.badge}
              </span>
              <div className="text-xs font-mono font-bold text-slate-800">
                #PASS-8842
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                ERC-721 Token
              </div>
            </div>

            {/* Right Column: Detailed Specs & Right-aligned Action Bar */}
            <div className="flex-1 p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-[#232323] tracking-tight mb-1">
                  {t.title}
                </h3>
                <p className="text-xs text-[#777E90] mb-4 leading-relaxed">
                  {t.subtitle}
                </p>

                {/* Technical data table */}
                <div className="rounded-xl border border-[#E6E8EC] bg-slate-50/70 divide-y divide-[#E6E8EC] text-xs mb-5">
                  <div className="flex items-center justify-between px-3 py-2">
                    <span className="text-[#777E90] text-[11px]">{t.networkLabel}</span>
                    <span className="font-semibold text-[#232323] flex items-center gap-1.5 text-[11px]">
                      <span className="w-2 h-2 rounded-full bg-purple-500" />
                      Polygon Mainnet
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2">
                    <span className="text-[#777E90] text-[11px]">{t.txHashLabel}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setCopied(true)
                        setTimeout(() => setCopied(false), 1500)
                      }}
                      className="font-mono text-[#2772F0] hover:underline flex items-center gap-1 text-[11px]"
                    >
                      <span>0x9a3e...821b</span>
                      {copied ? <Check className="w-3 h-3 text-[#22BC4D]" /> : <Copy className="w-3 h-3 text-slate-400" />}
                    </button>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2">
                    <span className="text-[#777E90] text-[11px]">{t.gasLabel}</span>
                    <span className="font-semibold text-[#22BC4D] text-[11px]">{t.gasFree}</span>
                  </div>
                </div>
              </div>

              {/* Right-aligned Button Group */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  variant="outline"
                  className="gap-1.5 text-xs font-semibold py-2 px-3 border-[#E6E8EC] text-slate-700 hover:bg-slate-50 rounded-xl"
                  onClick={() => window.open('https://polygonscan.com', '_blank')}
                >
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  <span>{t.explorerBtn}</span>
                </Button>
                <Button
                  variant="default"
                  className="text-xs font-semibold py-2 px-4 bg-[#36499B] hover:bg-[#2E3E84] text-white rounded-xl shadow-2xs"
                  onClick={() => setIsOpen(false)}
                >
                  <span>{t.doneBtn}</span>
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </ScalablyUIProvider>
  )
}
