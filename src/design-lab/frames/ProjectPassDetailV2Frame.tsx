import React, { useState } from 'react'
import {
  Button,
  Badge,
  StatusBadge,
  Card,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  FlagEnIcon,
  FlagJaIcon,
  ArrowLeftIcon,
  ArrowRightIcon
} from '@scalably/ui'
import { LabModal } from '../labPortal'
import { useArtboardDevice } from '../useArtboardDevice'

interface PassImage {
  id: string
  titleEn: string
  titleJa: string
  roleEn: string
  roleJa: string
  isCover: boolean
  url: string
}

const PASS_IMAGES: PassImage[] = [
  {
    id: 'img-cover',
    titleEn: 'Coffee Preparation Espresso',
    titleJa: 'エスプレッソ抽出シーン (カバー画像)',
    roleEn: 'Listing Cover Image',
    roleJa: 'リスティング表紙',
    isCover: true,
    url: 'https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/template/%C3%A2%C2%80%C2%94Pngtree%C3%A2%C2%80%C2%94coffee+preparation+with+an+espresso_19835817-dcffeb6dfec3b264e54764b031a040a1.png'
  },
  {
    id: 'img-card',
    titleEn: 'Digital Membership Card Frame',
    titleJa: 'デジタルメンバーシップ カードアート',
    roleEn: 'Pass Card Artboard',
    roleJa: 'パス券面デザイン',
    isCover: false,
    url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800&auto=format&fit=crop'
  }
]

export default function ProjectPassDetailV2Frame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const [lang, setLang] = useState<'en' | 'ja'>('en')
  const [activeImageId, setActiveImageId] = useState<string>('img-cover')
  const [modalOpen, setModalOpen] = useState(false)
  const [modalTitle, setModalTitle] = useState('')
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const activeImage = PASS_IMAGES.find((img) => img.id === activeImageId) || PASS_IMAGES[0]

  const handleCopy = (key: string, text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text)
    }
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 1800)
  }

  const openHistoryModal = (title: string) => {
    setModalTitle(title)
    setModalOpen(true)
  }

  const t = {
    en: {
      breadcrumbs: 'Projects / Lumaris Community / Passes',
      back: 'Back to Pass List',
      title: 'Coffee Lover Pass 05',
      passBadge: 'Season 2026 Pass',
      activeStatus: 'Active & In Store',
      galleryTitle: 'Pass Media Assets',
      gallerySubtitle: 'High-resolution artwork & display images used across mobile app and pass marketplace.',
      coverBadge: 'Primary Cover',
      cardBadge: 'Pass Visual',
      aspectRatio: 'Aspect Ratio: 16:9 • Optimized for Scalably App & Wallet',
      descriptionTitle: 'Pass Guidelines & Benefits',
      guideline1: 'Free specialty coffee tasting workshop monthly at partnered Tokyo roasteries.',
      guideline2: '15% instant cashback token rewards on all ecosystem store merchandise.',
      guideline3: 'VIP Discord badge, private community voting rights & early access to Perk Drops.',
      listingTitle: 'Listing Details & Specs',
      listingSubtitle: 'Current on-chain supply quotas and store parameters.',
      priceLabel: 'Price',
      priceValue: 'Free (Claimable)',
      taxLabel: 'Tax Rate',
      taxValue: '10% (Included)',
      supplyLabel: 'Max Supply',
      supplyValue: 'Unlimited (No Limit)',
      storeLabel: 'Available in Store',
      storeValue: 'Open for Claim',
      metricsTitle: 'Distribution & Issuance Activity',
      issuedLabel: 'Total Issued',
      giftedLabel: 'Gifted Directly',
      crowdfundLabel: 'Linked Crowdfunding',
      historyBtn: 'Issuance History',
      giftHistoryBtn: 'Gift History',
      detailsBtn: 'View Campaign',
      actionGift: 'Gift Pass to Member',
      actionEdit: 'Edit Listing Specs',
      close: 'Close',
      noHistory: 'No issuance transactions recorded in this period yet.'
    },
    ja: {
      breadcrumbs: 'プロジェクト / Lumarisコミュニティ / パス一覧',
      back: 'パス一覧に戻る',
      title: 'Coffee Lover Pass 05',
      passBadge: '2026シーズン限定パス',
      activeStatus: 'ストア販売・配布中',
      galleryTitle: 'パスビジュアルアセット',
      gallerySubtitle: 'アプリおよびマーケットプレイスで表示される高解像度メディア画像。',
      coverBadge: 'メインカバー',
      cardBadge: 'パス券面',
      aspectRatio: 'アスペクト比: 16:9 • Scalablyアプリ＆ウォレット最適化済み',
      descriptionTitle: 'パス概要と保有者特典',
      guideline1: '提携する都内ロースタリーでの月1回スペシャルティコーヒー試飲ワークショップ無料。',
      guideline2: 'コミュニティストアの全グッズ購入時に15%のトークンキャッシュバック還元。',
      guideline3: 'VIP専用Discordロール、限定Perk Drop先行参加権およびコミュニティ投票権。',
      listingTitle: 'リスティング詳細・スペック',
      listingSubtitle: 'オンチェーン発行上限および現在のストア設定パラメータ。',
      priceLabel: '価格',
      priceValue: '無料 (フリークレーム)',
      taxLabel: '税率',
      taxValue: '10% (内税)',
      supplyLabel: '最大発行数',
      supplyValue: '無制限 (No Limit)',
      storeLabel: 'ストア提供状態',
      storeValue: '受付中',
      metricsTitle: '発行および配布アクティビティ',
      issuedLabel: '発行済み総数',
      giftedLabel: '直接ギフト数',
      crowdfundLabel: '連携クラファン',
      historyBtn: '発行履歴',
      giftHistoryBtn: 'ギフト履歴',
      detailsBtn: '詳細を見る',
      actionGift: 'メンバーへギフト配布',
      actionEdit: 'リスティング設定を編集',
      close: '閉じる',
      noHistory: 'この期間の発行トランザクションはまだありません。'
    }
  }[lang]

  return (
    <div
      ref={containerRef}
      className={`w-full min-h-screen bg-[#F8FAFF] text-[#232323] ${
        isMobile ? 'p-3' : isTablet ? 'p-4 sm:p-5' : 'p-4 sm:p-6 lg:p-8'
      } font-sans`}
    >
      <div className="w-full max-w-[1240px] mx-auto space-y-4 sm:space-y-6">
        {/* Top Header & Breadcrumb Bar */}
        <div className={`flex ${isMobile ? 'flex-col items-stretch gap-2.5' : 'flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4'} pb-3 sm:pb-4 border-b border-[#E6E8EC]`}>
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[11px] sm:text-[12px] text-[#777E90] truncate">
              <span>{t.breadcrumbs}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-2xl font-medium tracking-tight text-[#232323] truncate">
                {t.title}
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium bg-[#E1EAF8] text-[#36499B] border border-[#36499B]/20">
                {t.passBadge}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium bg-[#E8F8EE] text-[#22BC4D] border border-[#22BC4D]/30">
                <span className="w-1.5 h-1.5 rounded-full bg-[#22BC4D]" />
                {t.activeStatus}
              </span>
            </div>
          </div>

          {/* Bilingual Toggle & Back button */}
          <div className={`flex items-center gap-2 shrink-0 ${isMobile ? 'w-full justify-between pt-1' : ''}`}>
            <div className="inline-flex items-center rounded-lg border border-[#E6E8EC] bg-white p-0.5">
              <Button
                variant={lang === 'en' ? 'default' : 'secondary'}
                size="sm"
                onClick={() => setLang('en')}
                className={`!h-7 !px-2.5 !py-0 !text-[12px] !font-medium ${
                  lang === 'en'
                    ? '!bg-[#36499B] !text-white'
                    : '!bg-transparent !text-[#777E90] hover:!text-[#232323]'
                }`}
              >
                <FlagEnIcon className="w-3.5 h-3.5 mr-1" />
                <span>EN</span>
              </Button>
              <Button
                variant={lang === 'ja' ? 'default' : 'secondary'}
                size="sm"
                onClick={() => setLang('ja')}
                className={`!h-7 !px-2.5 !py-0 !text-[12px] !font-medium ${
                  lang === 'ja'
                    ? '!bg-[#36499B] !text-white'
                    : '!bg-transparent !text-[#777E90] hover:!text-[#232323]'
                }`}
              >
                <FlagJaIcon className="w-3.5 h-3.5 mr-1" />
                <span>日本語</span>
              </Button>
            </div>

            <Button
              variant="outline"
              size="sm"
              className="text-[12px] border-[#E6E8EC] text-[#232323] hover:border-[#36499B] hover:text-[#36499B] h-8"
            >
              <ArrowLeftIcon className="w-3.5 h-3.5 mr-1" />
              <span>{t.back}</span>
            </Button>
          </div>
        </div>

        {/* Main Redesigned Layout Grid (60% Media Gallery & Guidelines / 40% Specs & Metrics) */}
        <div className={`grid ${isMobile ? 'grid-cols-1 gap-4' : 'grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6'} items-start`}>
          {/* Left Column: Visual Media Gallery & Benefits */}
          <div className={`${isMobile ? 'w-full' : 'lg:col-span-7'} space-y-4 sm:space-y-6`}>
            {/* Visual Media Gallery Card */}
            <div className={`bg-white rounded-xl border border-[#E6E8EC] ${isMobile ? 'p-3.5 space-y-3' : 'p-5 space-y-4'} shadow-xs`}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[14px] sm:text-base font-medium text-[#232323]">
                    {t.galleryTitle}
                  </h2>
                  <p className="text-[11px] sm:text-[12px] text-[#777E90] mt-0.5">{t.gallerySubtitle}</p>
                </div>
                <span className="text-[10px] sm:text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#F2F6FC] text-[#36499B] border border-[#36499B]/15 shrink-0">
                  {PASS_IMAGES.length} Assets
                </span>
              </div>

              {/* Large Active Preview Window */}
              <div className="relative rounded-xl overflow-hidden bg-[#F2F6FC] border border-[#E6E8EC] aspect-video flex items-center justify-center group">
                <img
                  src={activeImage.url}
                  alt={lang === 'ja' ? activeImage.titleJa : activeImage.titleEn}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.01]"
                />
                {/* Floating pill badge */}
                <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 flex items-center gap-1.5">
                  {activeImage.isCover ? (
                    <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md text-[10px] sm:text-[11px] font-medium bg-[#36499B] text-white shadow-xs">
                      {t.coverBadge}
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md text-[10px] sm:text-[11px] font-medium bg-black/60 text-white backdrop-blur-xs">
                      {t.cardBadge}
                    </span>
                  )}
                </div>

                <div className="absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleCopy('img-url', activeImage.url)}
                    className="!h-7 !px-2.5 !py-0 !text-[11px] !font-medium !bg-white/95 !text-[#232323] !border !border-[#E6E8EC] shadow-xs hover:!bg-white"
                  >
                    {copiedKey === 'img-url' ? (
                      <>
                        <CheckIcon className="w-3 h-3 text-[#22BC4D] mr-1" />
                        <span className="text-[#22BC4D]">Copied</span>
                      </>
                    ) : (
                      <>
                        <CopyIcon className="w-3 h-3 text-[#777E90] mr-1" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Thumbnails Row */}
              <div className="space-y-1.5">
                <p className="text-[11px] sm:text-[12px] font-medium text-[#777E90]">Other Pass Images ({PASS_IMAGES.length})</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                  {PASS_IMAGES.map((img) => {
                    const isSelected = img.id === activeImageId
                    return (
                      <div
                        key={img.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setActiveImageId(img.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            setActiveImageId(img.id)
                          }
                        }}
                        className={`text-left p-2 rounded-lg border transition-all cursor-pointer flex items-center gap-2 ${
                          isSelected
                            ? 'border-[#36499B] bg-[#E1EAF8]/20 ring-1 ring-[#36499B]'
                            : 'border-[#E6E8EC] bg-white hover:border-[#36499B]/40 hover:bg-[#F8FAFF]'
                        }`}
                      >
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-md overflow-hidden bg-slate-100 shrink-0 border border-[#E6E8EC]">
                          <img
                            src={img.url}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] sm:text-[12px] font-medium text-[#232323] truncate">
                            {lang === 'ja' ? img.titleJa : img.titleEn}
                          </p>
                          <p className="text-[10px] text-[#777E90]">
                            {img.isCover ? t.coverBadge : t.cardBadge}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="pt-2 text-[10px] sm:text-[11px] text-[#777E90] flex items-center gap-2 border-t border-[#E6E8EC]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2772F0]" />
                <span className="truncate">{t.aspectRatio}</span>
              </div>
            </div>

            {/* Pass Guidelines & Benefits Section */}
            <div className={`bg-white rounded-xl border border-[#E6E8EC] ${isMobile ? 'p-3.5 space-y-2.5' : 'p-5 space-y-3'} shadow-xs`}>
              <h2 className="text-[14px] sm:text-[15px] font-medium text-[#232323]">
                {t.descriptionTitle}
              </h2>
              <div className="space-y-2 text-[12px] sm:text-[13px] text-[#232323] leading-relaxed">
                <div className="flex items-start gap-2 p-2.5 rounded-lg bg-[#F8FAFF] border border-[#E6E8EC]">
                  <span className="w-5 h-5 rounded-full bg-[#E1EAF8] text-[#36499B] flex items-center justify-center text-[10px] sm:text-[11px] font-medium shrink-0 mt-0.5">
                    1
                  </span>
                  <p>{t.guideline1}</p>
                </div>
                <div className="flex items-start gap-2 p-2.5 rounded-lg bg-[#F8FAFF] border border-[#E6E8EC]">
                  <span className="w-5 h-5 rounded-full bg-[#E1EAF8] text-[#36499B] flex items-center justify-center text-[10px] sm:text-[11px] font-medium shrink-0 mt-0.5">
                    2
                  </span>
                  <p>{t.guideline2}</p>
                </div>
                <div className="flex items-start gap-2 p-2.5 rounded-lg bg-[#F8FAFF] border border-[#E6E8EC]">
                  <span className="w-5 h-5 rounded-full bg-[#E1EAF8] text-[#36499B] flex items-center justify-center text-[10px] sm:text-[11px] font-medium shrink-0 mt-0.5">
                    3
                  </span>
                  <p>{t.guideline3}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Listing Details & Operations Dock */}
          <div className={`${isMobile ? 'w-full' : 'lg:col-span-5'} space-y-4 sm:space-y-6`}>
            {/* Listing Details Specs Card */}
            <div className={`bg-white rounded-xl border border-[#E6E8EC] ${isMobile ? 'p-3.5 space-y-3' : 'p-5 space-y-4'} shadow-xs`}>
              <div className="flex items-center justify-between pb-2.5 border-b border-[#E6E8EC]">
                <div>
                  <h2 className="text-[14px] sm:text-base font-medium text-[#232323]">
                    {t.listingTitle}
                  </h2>
                  <p className="text-[11px] sm:text-[12px] text-[#777E90] mt-0.5">{t.listingSubtitle}</p>
                </div>
                <span className="w-2 h-2 rounded-full bg-[#22BC4D]" title="Status OK" />
              </div>

              {/* 2x2 Clean Parameters Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-2.5 rounded-lg bg-[#F8FAFF] border border-[#E6E8EC]">
                  <span className="text-[10px] sm:text-[11px] text-[#777E90] font-medium block">{t.priceLabel}</span>
                  <span className="text-[13px] sm:text-[14px] font-medium text-[#36499B] mt-0.5 block truncate">
                    {t.priceValue}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F8FAFF] border border-[#E6E8EC]">
                  <span className="text-[10px] sm:text-[11px] text-[#777E90] font-medium block">{t.taxLabel}</span>
                  <span className="text-[13px] sm:text-[14px] font-medium text-[#232323] mt-0.5 block truncate">
                    {t.taxValue}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F8FAFF] border border-[#E6E8EC]">
                  <span className="text-[10px] sm:text-[11px] text-[#777E90] font-medium block">{t.supplyLabel}</span>
                  <span className="text-[13px] sm:text-[14px] font-medium text-[#232323] mt-0.5 block truncate">
                    {t.supplyValue}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F8FAFF] border border-[#E6E8EC]">
                  <span className="text-[10px] sm:text-[11px] text-[#777E90] font-medium block">{t.storeLabel}</span>
                  <span className="text-[13px] sm:text-[14px] font-medium text-[#22BC4D] mt-0.5 block truncate">
                    {t.storeValue}
                  </span>
                </div>
              </div>

              {/* Distribution & Activity Rows */}
              <div className="space-y-2 pt-1.5">
                <p className="text-[11px] sm:text-[12px] font-medium text-[#777E90]">{t.metricsTitle}</p>
                <div className="space-y-2">
                  {/* Row: Issued */}
                  <div className="flex items-center justify-between p-2 rounded-lg border border-[#E6E8EC] bg-white hover:bg-[#F8FAFF] transition-colors">
                    <div className="flex items-center gap-2">
                      <span className="text-[12px] sm:text-[13px] text-[#232323] font-medium">{t.issuedLabel}</span>
                      <span className="text-[11px] font-medium px-1.5 py-0.2 rounded-md bg-[#F2F6FC] text-[#36499B]">
                        0
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openHistoryModal(t.historyBtn)}
                      className="text-[11px] h-6 px-2 border-[#E6E8EC] text-[#36499B] hover:bg-[#E1EAF8]/50"
                    >
                      {t.historyBtn}
                    </Button>
                  </div>

                  {/* Row: Gifted */}
                  <div className="flex items-center justify-between p-2 rounded-lg border border-[#E6E8EC] bg-white hover:bg-[#F8FAFF] transition-colors">
                    <div className="flex items-center gap-2">
                      <span className="text-[12px] sm:text-[13px] text-[#232323] font-medium">{t.giftedLabel}</span>
                      <span className="text-[11px] font-medium px-1.5 py-0.2 rounded-md bg-[#F2F6FC] text-[#36499B]">
                        0
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openHistoryModal(t.giftHistoryBtn)}
                      className="text-[11px] h-6 px-2 border-[#E6E8EC] text-[#36499B] hover:bg-[#E1EAF8]/50"
                    >
                      {t.giftHistoryBtn}
                    </Button>
                  </div>

                  {/* Row: Linked Crowdfunding */}
                  <div className="flex items-center justify-between p-2 rounded-lg border border-[#E6E8EC] bg-white hover:bg-[#F8FAFF] transition-colors">
                    <div className="flex items-center gap-2">
                      <span className="text-[12px] sm:text-[13px] text-[#232323] font-medium">{t.crowdfundLabel}</span>
                      <span className="text-[11px] font-medium px-1.5 py-0.2 rounded-md bg-[#F2F6FC] text-[#36499B]">
                        0
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openHistoryModal(t.detailsBtn)}
                      className="text-[11px] h-6 px-2 border-[#E6E8EC] text-[#36499B] hover:bg-[#E1EAF8]/50"
                    >
                      {t.detailsBtn}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Action Buttons Dock */}
              <div className="pt-2.5 border-t border-[#E6E8EC] space-y-2">
                <Button
                  variant="default"
                  className="w-full justify-center bg-[#36499B] hover:bg-[#2E3E84] text-white text-[12px] sm:text-[13px] font-medium h-9 rounded-lg"
                  onClick={() => openHistoryModal(t.actionGift)}
                >
                  {t.actionGift}
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-center border-[#E6E8EC] text-[#232323] hover:border-[#36499B] hover:text-[#36499B] text-[12px] sm:text-[13px] font-medium h-9 rounded-lg"
                  onClick={() => openHistoryModal(t.actionEdit)}
                >
                  {t.actionEdit}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LabModal for Interactive History / Actions */}
      <LabModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalTitle}
      >
        <div className="space-y-4 text-[13px] text-[#232323]">
          <div className="p-4 rounded-lg bg-[#F8FAFF] border border-[#E6E8EC] text-center space-y-1.5">
            <p className="text-[13px] font-medium text-[#232323]">{modalTitle}</p>
            <p className="text-[12px] text-[#777E90]">{t.noHistory}</p>
          </div>
          <div className="flex justify-end pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setModalOpen(false)}
              className="text-[12px] border-[#E6E8EC]"
            >
              {t.close}
            </Button>
          </div>
        </div>
      </LabModal>
    </div>
  )
}
