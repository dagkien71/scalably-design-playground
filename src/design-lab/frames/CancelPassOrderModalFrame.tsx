import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  Badge,
  CloseIcon,
  RotateLeftIcon,
  DigitalCardIcon,
  WalletIcon,
  HelpCircleIcon,
  CheckIcon,
  CopyIcon,
  InfoIcon,
  ErrorIcon
} from '@scalably/ui'
import { useLabLocale, type LabLocale } from '../labLocale'

type Locale = LabLocale

const I18N = {
  ja: {
    badge: 'キャンセル完了',
    title: 'パス購入のキャンセルが完了しました',
    subtitle: 'ご注文のキャンセルおよび返金手続きを正常に受け付けました。',
    orderNumber: '注文番号',
    orderDate: '注文日時',
    cancelledAt: 'キャンセル日時',
    refundSummary: '返金内容の概要',
    passItemLabel: '対象商品',
    passItemName: 'Scalably Genesis VIP Pass',
    passTier: 'Tier 1 プレミアムアクセス',
    priceOriginal: '¥15,000 (100 MATIC)',
    refundAmountLabel: '返金予定総額',
    refundAmount: '¥15,000',
    refundFull: '全額返金',
    refundDestinationLabel: '返金先',
    refundDestWallet: '接続ウォレット (Polygon · 0x71C4...39F2)',
    refundDestCard: 'クレジットカード (Visa •••• 4242)',
    timelineLabel: '着金予定',
    timelineCrypto: 'オンチェーンで自動返金 (通常 5〜15分以内)',
    timelineCard: '1〜3営業日以内にカード会社より相殺処理',
    refIdLabel: '返金参照ID',
    noticeHeader: 'ご案内事項',
    noticeText: '登録メールアドレス宛にキャンセル確認メールを送信しました。オンチェーンの処理状況はエクスプローラーからもご確認いただけます。',
    primaryBtn: 'パス一覧へ戻る',
    secondaryBtn: '注文履歴を確認',
    supportLink: 'ご不明な点がありますか？ サポートに問い合わせる',
    copiedText: '注文番号をコピーしました',
    reopenTitle: 'キャンセル確認モーダルが閉じられています',
    reopenDesc: '下のボタンを押すとキャンセル完了ポップアップを再度表示します。',
    reopenBtn: 'モーダルを再表示',
    refundMethod: '返金方法切替',
    methodCrypto: '暗号資産ウォレット',
    methodCard: 'クレジットカード'
  },
  en: {
    badge: 'Order Cancelled',
    title: 'Your Pass Order Has Been Cancelled',
    subtitle: 'We have processed your cancellation and queued your full refund.',
    orderNumber: 'Order Number',
    orderDate: 'Order Placed',
    cancelledAt: 'Cancelled At',
    refundSummary: 'Refund Summary',
    passItemLabel: 'Product',
    passItemName: 'Scalably Genesis VIP Pass',
    passTier: 'Tier 1 Premium Membership',
    priceOriginal: '¥15,000 (100 MATIC)',
    refundAmountLabel: 'Total Refund Amount',
    refundAmount: '¥15,000',
    refundFull: '100% Refund',
    refundDestinationLabel: 'Refund Destination',
    refundDestWallet: 'Connected Wallet (Polygon · 0x71C4...39F2)',
    refundDestCard: 'Credit Card (Visa •••• 4242)',
    timelineLabel: 'Estimated Arrival',
    timelineCrypto: 'Automatic on-chain payout (usually 5–15 mins)',
    timelineCard: 'Processed by card issuer within 1–3 business days',
    refIdLabel: 'Refund Reference ID',
    noticeHeader: 'Important Notice',
    noticeText: 'A cancellation confirmation has been dispatched to your verified email address. You can verify transaction finality via blockchain explorer.',
    primaryBtn: 'Return to Passes',
    secondaryBtn: 'View Order History',
    supportLink: 'Need help? Contact our Concierge Support',
    copiedText: 'Order ID copied to clipboard',
    reopenTitle: 'Modal is currently dismissed',
    reopenDesc: 'Click the button below to re-open the cancellation confirmation dialog.',
    reopenBtn: 'Re-open Modal',
    refundMethod: 'Refund Method Switch',
    methodCrypto: 'Crypto Wallet',
    methodCard: 'Credit Card'
  }
}

export function CancelPassOrderModalFrame() {
  const { locale } = useLabLocale()
  const t = I18N[locale === "ja" ? "ja" : "en"]

  const [isOpen, setIsOpen] = useState(true)
  const [copied, setCopied] = useState(false)
  const [refundMethod, setRefundMethod] = useState<'crypto' | 'card'>('crypto')

  const handleCopyOrder = () => {
    navigator.clipboard?.writeText('ORD-8842-SCB')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <ScalablyUIProvider>
      <div className="w-full min-h-[640px] bg-[#F8FAFF] flex flex-col items-center justify-center p-4 sm:p-8 font-sans selection:bg-[#E1EAF8] selection:text-[#36499B]">
        {/* Component Sandbox Toolbar */}
        <div className="w-full max-w-[540px] mb-4 flex items-center justify-between text-xs text-[#777E90] px-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-[#232323]">Component Test:</span>
            <div className="inline-flex rounded-lg border border-[#E6E8EC] bg-white p-0.5 shadow-xs">
              <Button
                variant={refundMethod === 'crypto' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setRefundMethod('crypto')}
                className={`h-7 px-2.5 text-xs font-medium ${
                  refundMethod === 'crypto' ? 'bg-[#36499B] text-white' : 'text-[#777E90]'
                }`}
              >
                {t.methodCrypto}
              </Button>
              <Button
                variant={refundMethod === 'card' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setRefundMethod('card')}
                className={`h-7 px-2.5 text-xs font-medium ${
                  refundMethod === 'card' ? 'bg-[#36499B] text-white' : 'text-[#777E90]'
                }`}
              >
                {t.methodCard}
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isOpen && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(true)}
                className="text-xs font-medium text-[#2772F0] hover:bg-[#E1EAF8] flex items-center gap-1 h-7"
              >
                <RotateLeftIcon className="w-3.5 h-3.5" />
                {t.reopenBtn}
              </Button>
            )}
          </div>
        </div>

        {/* Modal Container */}
        {isOpen ? (
          <div className="w-full max-w-[520px] bg-white rounded-xl border border-[#E6E8EC] shadow-[0_12px_36px_rgba(3,7,18,0.08)] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Top Bar */}
            <div className="px-6 pt-5 pb-3.5 flex items-start justify-between border-b border-[#F4F5F7]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#FFF1F2] border border-[#FFE4E6] flex items-center justify-center text-[#EA3540] shrink-0 shadow-xs">
                  <ErrorIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#FFF1F2] text-[#EA3540] text-[11px] font-medium tracking-wide uppercase mb-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#EA3540]" />
                    {t.badge}
                  </div>
                  <h2 className="text-[16px] sm:text-[17px] font-medium text-[#232323] leading-snug tracking-tight">
                    {t.title}
                  </h2>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 p-0 rounded-lg text-[#777E90] hover:text-[#232323] hover:bg-[#F2F4F8] flex items-center justify-center -mr-1 -mt-1"
                aria-label="Close modal"
              >
                <CloseIcon className="w-4 h-4" />
              </Button>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-4 space-y-3.5">
              <p className="text-xs text-[#777E90] leading-relaxed">
                {t.subtitle}
              </p>

              {/* Order & Refund Item Summary Card */}
              <div className="rounded-lg border border-[#E6E8EC] bg-[#F8FAFF] p-4 space-y-3.5">
                {/* Product row */}
                <div className="flex items-center justify-between pb-3 border-b border-[#E6E8EC]/80">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-md bg-gradient-to-br from-[#36499B] to-[#2772F0] flex items-center justify-center text-white text-xs font-bold shadow-xs">
                      PASS
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#232323]">
                        {t.passItemName}
                      </div>
                      <div className="text-xs text-[#777E90]">
                        {t.passTier}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-[#777E90] line-through block">
                      {t.priceOriginal}
                    </span>
                    <Badge variant="standard" className="px-2 py-0.5 text-[11px]">
                      {t.refundFull}
                    </Badge>
                  </div>
                </div>

                {/* Key metadata grid */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[#777E90] block mb-0.5">{t.orderNumber}</span>
                    <div className="flex items-center gap-1.5 font-mono font-medium text-[#232323]">
                      <span>#ORD-8842-SCB</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCopyOrder}
                        className="h-5 w-5 p-0 text-[#777E90] hover:text-[#2772F0]"
                        title={t.copiedText}
                      >
                        {copied ? <CheckIcon className="w-3.5 h-3.5 text-[#22BC4D]" /> : <CopyIcon className="w-3.5 h-3.5" />}
                      </Button>
                    </div>
                  </div>
                  <div>
                    <span className="text-[#777E90] block mb-0.5">{t.refIdLabel}</span>
                    <span className="font-mono font-medium text-[#232323] block truncate">
                      RFD-20261118-09A
                    </span>
                  </div>
                </div>

                {/* Refund destination and amount */}
                <div className="pt-2 border-t border-[#E6E8EC]/80 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-[#777E90] block mb-0.5">
                      {t.refundAmountLabel}
                    </span>
                    <span className="text-xl font-medium text-[#232323] tracking-tight">
                      {t.refundAmount}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-[#777E90] block mb-0.5">
                      {t.refundDestinationLabel}
                    </span>
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#36499B] bg-[#E1EAF8]/70 px-2.5 py-1 rounded-md">
                      {refundMethod === 'crypto' ? (
                        <>
                          <WalletIcon className="w-3.5 h-3.5 text-[#2772F0]" />
                          <span>Polygon · 0x71C4...39F2</span>
                        </>
                      ) : (
                        <>
                          <DigitalCardIcon className="w-3.5 h-3.5 text-[#2772F0]" />
                          <span>Visa •••• 4242</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Timeline Info Box */}
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#F2F6FC] border border-[#DCE4F2] text-xs text-[#36499B]">
                <InfoIcon className="w-4 h-4 shrink-0 text-[#2772F0] mt-0.5" />
                <div className="space-y-0.5 leading-relaxed">
                  <span className="font-medium">{t.timelineLabel}: </span>
                  <span>{refundMethod === 'crypto' ? t.timelineCrypto : t.timelineCard}</span>
                </div>
              </div>

              {/* Informative footnote */}
              <p className="text-[11px] text-[#777E90] leading-normal pt-1">
                {t.noticeText}
              </p>
            </div>

            {/* Modal Actions Footer */}
            <div className="px-6 py-4 bg-[#F8FAFF] border-t border-[#E6E8EC] flex flex-col sm:flex-row items-center gap-2.5 justify-between">
              <a
                href="#support"
                onClick={(e) => e.preventDefault()}
                className="text-xs text-[#777E90] hover:text-[#2772F0] transition-colors order-2 sm:order-1 flex items-center gap-1"
              >
                <HelpCircleIcon className="w-3.5 h-3.5" />
                <span>{t.supportLink}</span>
              </a>

              <div className="flex items-center gap-2 w-full sm:w-auto order-1 sm:order-2">
                <Button
                  variant="outline"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 sm:flex-initial text-xs h-9 px-3.5 border-[#E6E8EC] text-[#232323] hover:bg-white"
                >
                  {t.secondaryBtn}
                </Button>
                <Button
                  variant="default"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 sm:flex-initial text-xs h-9 px-4 bg-[#36499B] hover:bg-[#2E3E84] text-white font-medium shadow-xs"
                >
                  {t.primaryBtn}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          /* Closed State Preview with Reopen CTA */
          <div className="w-full max-w-[420px] bg-white rounded-xl border border-dashed border-[#E6E8EC] p-8 text-center space-y-4 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-[#F2F6FC] text-[#36499B] mx-auto flex items-center justify-center">
              <RotateLeftIcon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-medium text-[#232323] mb-1">
                {t.reopenTitle}
              </h3>
              <p className="text-xs text-[#777E90] max-w-xs mx-auto">
                {t.reopenDesc}
              </p>
            </div>
            <Button
              variant="default"
              onClick={() => setIsOpen(true)}
              className="bg-[#36499B] hover:bg-[#2E3E84] text-white text-xs px-4 h-9"
            >
              {t.reopenBtn}
            </Button>
          </div>
        )}
      </div>
    </ScalablyUIProvider>
  )
}
export default CancelPassOrderModalFrame
