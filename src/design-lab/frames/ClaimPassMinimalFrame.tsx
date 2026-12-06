import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  Badge,
  CheckIcon,
  CloseIcon,
  RotateLeftIcon,
  CopyIcon,
  ShieldIcon,
  ExternalLinkIcon
} from '@scalably/ui'
import { LabComponentStage } from '../LabComponentStage'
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
  }[locale === "ja" ? "ja" : "en"]

  return (
    <ScalablyUIProvider>
      <LabComponentStage width={{ mobile: 360, tablet: 560, desktop: 620 }} className="font-sans select-none">
        <div className="relative w-full flex flex-col items-stretch gap-3">
        {/* Component Header Tag */}
        <div className="flex items-center justify-between gap-2 pointer-events-auto min-w-0">
          <Badge variant="standard" className="px-2.5 py-1 text-[11px] font-medium gap-1.5 max-w-[70%] truncate">
            <ShieldIcon className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
            <span className="truncate">{t.tag}</span>
          </Badge>

          {!isOpen && (
            <Button
              variant="default"
              size="sm"
              onClick={() => setIsOpen(true)}
              className="gap-1.5 text-xs bg-[#36499B] text-white shrink-0"
            >
              <RotateLeftIcon className="w-3.5 h-3.5" />
              {t.reopen}
            </Button>
          )}
        </div>

        {/* Horizontal Split Modal Popup */}
        {isOpen ? (
          <div className="w-full bg-white rounded-lg shadow-[0_12px_36px_rgb(0,0,0,0.08)] border border-[#E6E8EC] overflow-hidden flex flex-col relative animate-in fade-in zoom-in-95 duration-150">
            {/* Close button top right */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="absolute top-3.5 right-3.5 w-7 h-7 p-0 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors z-10"
              aria-label="Close"
            >
              <CloseIcon className="w-4 h-4" />
            </Button>

            {/* Left Column: Visual Asset & Verification Seal */}
            <div className="w-full sm:w-[210px] bg-[#F2F6FC] border-b sm:border-b-0 sm:border-r border-[#E6E8EC] p-6 flex flex-col items-center justify-center text-center">
              <div className="w-14 h-14 rounded-xl bg-white shadow-xs border border-emerald-100 flex items-center justify-center text-[#22BC4D] mb-3">
                <ShieldIcon className="w-8 h-8 text-[#22BC4D]" />
              </div>
              <Badge variant="standard" className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 mb-2">
                {t.badge}
              </Badge>
              <div className="text-xs font-mono font-medium text-slate-800">
                #PASS-8842
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                ERC-721 Token
              </div>
            </div>

            {/* Right Column: Detailed Specs & Right-aligned Action Bar */}
            <div className="flex-1 p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-medium text-[#232323] tracking-tight mb-1">
                  {t.title}
                </h3>
                <p className="text-xs text-[#777E90] mb-4 leading-relaxed">
                  {t.subtitle}
                </p>

                {/* Technical data table */}
                <div className="rounded-lg border border-[#E6E8EC] bg-slate-50/70 divide-y divide-[#E6E8EC] text-xs mb-5">
                  <div className="flex items-center justify-between px-3 py-2">
                    <span className="text-[#777E90] text-[11px]">{t.networkLabel}</span>
                    <span className="font-medium text-[#232323] flex items-center gap-1.5 text-[11px]">
                      <span className="w-2 h-2 rounded-full bg-[#36499B]" />
                      Polygon Mainnet
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2">
                    <span className="text-[#777E90] text-[11px]">{t.txHashLabel}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setCopied(true)
                        setTimeout(() => setCopied(false), 1500)
                      }}
                      className="font-mono text-[#2772F0] hover:underline flex items-center gap-1 text-[11px] h-6 px-1.5"
                    >
                      <span>0x9a3e...821b</span>
                      {copied ? <CheckIcon className="w-3 h-3 text-[#22BC4D]" /> : <CopyIcon className="w-3 h-3 text-slate-400" />}
                    </Button>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2">
                    <span className="text-[#777E90] text-[11px]">{t.gasLabel}</span>
                    <span className="font-medium text-emerald-600 text-[11px]">
                      {t.gasFree}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right-aligned Action Bar */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E6E8EC]/80">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 text-xs font-medium text-[#232323] border-[#E6E8EC] hover:bg-slate-50 rounded-md"
                >
                  <ExternalLinkIcon className="w-3.5 h-3.5" />
                  <span>{t.explorerBtn}</span>
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  className="bg-[#36499B] hover:bg-[#2E3E84] text-white text-xs font-medium rounded-md shadow-xs px-4"
                >
                  {t.doneBtn}
                </Button>
              </div>
            </div>
          </div>
        ) : null}
        </div>
      </LabComponentStage>
    </ScalablyUIProvider>
  )
}
