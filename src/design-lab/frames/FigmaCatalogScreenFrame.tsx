import React, { useMemo, useState } from 'react'
import {
  ArrowRightIcon,
  Button,
  Card,
  Input,
  PlusIcon,
  SearchInput,
  StarIcon,
  StatusBadge,
  StoreIcon
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'

const CATALOG_ITEMS = [
  {
    id: 'item-1',
    nameEn: 'Lumaris Tech Hoodie',
    nameJa: 'Lumaris テックフーディ',
    categoryEn: 'Apparel',
    categoryJa: 'アパレル',
    price: 10800,
    stock: 28,
    rating: 4.9,
    status: 'success' as const,
    badgeEn: 'Verified',
    badgeJa: '認証済'
  },
  {
    id: 'item-2',
    nameEn: 'Ethiopia Single Origin',
    nameJa: 'エチオピア シングルオリジン',
    categoryEn: 'Coffee',
    categoryJa: 'コーヒー',
    price: 2900,
    stock: 64,
    rating: 4.8,
    status: 'info' as const,
    badgeEn: 'In Stock',
    badgeJa: '在庫あり'
  },
  {
    id: 'item-3',
    nameEn: 'Titanium Tumbler 480ml',
    nameJa: 'チタニウムタンブラー 480ml',
    categoryEn: 'Desk & Gear',
    categoryJa: 'ギア・雑貨',
    price: 4900,
    stock: 15,
    rating: 4.9,
    status: 'warning' as const,
    badgeEn: 'Low Stock',
    badgeJa: '残りわずか'
  },
  {
    id: 'item-4',
    nameEn: 'Mino Ceramic Dripper V02',
    nameJa: '美濃焼ドリッパー V02',
    categoryEn: 'Coffee',
    categoryJa: 'コーヒー',
    price: 5500,
    stock: 22,
    rating: 4.7,
    status: 'success' as const,
    badgeEn: 'Verified',
    badgeJa: '認証済'
  }
]

export default function FigmaCatalogScreenFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'

  const [query, setQuery] = useState('')
  const [quickTag, setQuickTag] = useState('')
  const [activeNav, setActiveNav] = useState<'catalog' | 'editor' | 'orders'>('catalog')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return CATALOG_ITEMS
    return CATALOG_ITEMS.filter(
      (it) =>
        it.nameEn.toLowerCase().includes(q) ||
        it.nameJa.toLowerCase().includes(q) ||
        it.categoryEn.toLowerCase().includes(q)
    )
  }, [query])

  const goScreen = (target: 'figma-sync-catalog' | 'figma-sync-editor' | 'figma-sync-orders') => {
    if (target === 'figma-sync-editor') setActiveNav('editor')
    else if (target === 'figma-sync-orders') setActiveNav('orders')
    else setActiveNav('catalog')
    navigateLabFlow(target)
  }

  return (
    <div
      ref={containerRef}
      className="w-full min-h-screen bg-[#F8FAFF] text-[#232323] flex min-w-0"
    >
      {/* Sidebar on Tablet & Desktop */}
      {!isMobile && (
        <aside
          className={`bg-white border-r border-[#E6E8EC] shrink-0 flex flex-col justify-between ${
            isTablet ? 'w-[210px] p-3' : 'w-[248px] p-4'
          }`}
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2 px-1">
              <div className="w-7 h-7 rounded-md bg-[#36499B] text-white flex items-center justify-center shrink-0">
                <StoreIcon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-[#232323] truncate">
                  Scalably Commerce
                </p>
                <p className="text-[11px] text-[#777E90] truncate">Figma Component Flow</p>
              </div>
            </div>

            <nav className="space-y-1">
              {[
                { id: 'figma-sync-catalog' as const, key: 'catalog' as const, en: '1. Item Catalog', ja: '1. 商品カタログ' },
                { id: 'figma-sync-editor' as const, key: 'editor' as const, en: '2. Item Editor', ja: '2. 商品編集' },
                { id: 'figma-sync-orders' as const, key: 'orders' as const, en: '3. Orders & Pass', ja: '3. 注文・パス' }
              ].map((nav) => {
                const isAct = activeNav === nav.key
                return (
                  <Button
                    key={nav.id}
                    variant="text"
                    size="sm"
                    onClick={() => goScreen(nav.id)}
                    className={`w-full !justify-start !px-2.5 !h-9 !text-[12.5px] rounded-md ${
                      isAct
                        ? '!bg-[#E1EAF8]/70 !text-[#36499B] font-medium'
                        : '!text-[#4A4A4A] hover:!bg-[#F8FAFF]'
                    }`}
                  >
                    {isJa ? nav.ja : nav.en}
                  </Button>
                )
              })}
            </nav>
          </div>

          <div className="pt-3 border-t border-[#E6E8EC]">
            <div
              data-figma-component="Scalably / Badge / Status"
              data-figma-label="5 Mains Synced"
              className="inline-block"
            >
              <StatusBadge status="info" variant="soft" size="sm">
                5 Mains Synced
              </StatusBadge>
            </div>
          </div>
        </aside>
      )}

      {/* Main Content */}
      <main
        className={`flex-1 min-w-0 ${
          isMobile ? 'px-2 py-2.5 space-y-2.5' : 'p-5 space-y-4'
        }`}
      >
        {/* Mobile compact top navigation */}
        {isMobile && (
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E6E8EC] min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <StoreIcon className="w-4 h-4 text-[#36499B] shrink-0" />
              <span className="text-[13px] font-medium text-[#232323] truncate">
                {isJa ? '商品カタログ' : 'Item Catalog'}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => goScreen('figma-sync-editor')}
                style={{ minHeight: 28 }}
                className="!h-7 !px-2 !text-[11px] rounded-md border-[#E6E8EC]"
              >
                {isJa ? '編集へ' : 'Editor'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => goScreen('figma-sync-orders')}
                style={{ minHeight: 28 }}
                className="!h-7 !px-2 !text-[11px] rounded-md border-[#E6E8EC]"
              >
                {isJa ? '注文へ' : 'Orders'}
              </Button>
            </div>
          </div>
        )}

        {/* Header + Primary Button Component */}
        <div
          className={`flex gap-2 min-w-0 ${
            isMobile ? 'flex-col' : 'items-center justify-between'
          }`}
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 min-w-0">
              <h1
                className={`font-medium text-[#232323] truncate ${
                  isMobile ? 'text-[17px]' : 'text-[20px]'
                }`}
              >
                {isJa ? 'ストア商品管理' : 'Storefront Catalog'}
              </h1>
              <div
                data-figma-component="Scalably / Badge / Status"
                data-figma-label="Verified"
                className="shrink-0"
              >
                <StatusBadge status="info" variant="soft" size="sm">
                  {isJa ? '公開中' : 'Verified'}
                </StatusBadge>
              </div>
            </div>
            <p className="text-[12px] text-[#777E90] mt-0.5">
              {isJa
                ? '5つのFigmaコンポーネントで構成されたカタログ画面です。'
                : 'Catalog screen built with all 5 synced Figma Main components.'}
            </p>
          </div>

          <div
            data-figma-component="Scalably / Button / Primary"
            data-figma-label={isJa ? '新規作成' : 'New Item'}
            className="shrink-0"
          >
            <Button
              variant="default"
              size="sm"
              leftIcon={<PlusIcon className="w-3.5 h-3.5 text-white" />}
              onClick={() => goScreen('figma-sync-editor')}
              style={{ minHeight: 36 }}
              className={`!h-9 !px-3.5 !text-[12.5px] !bg-[#36499B] hover:!bg-[#2E3E84] !text-white rounded-md font-medium ${
                isMobile ? 'w-full' : ''
              }`}
            >
              {isJa ? '新規商品を作成' : 'Create New Item'}
            </Button>
          </div>
        </div>

        {/* Search Field + Text Input Filter Strip */}
        <div
          className={`bg-white border border-[#E6E8EC] rounded-lg min-w-0 ${
            isMobile ? 'px-2.5 py-2.5 space-y-2' : 'p-3.5 grid grid-cols-2 gap-3'
          }`}
        >
          <div
            data-figma-component="Scalably / Search / Field"
            data-figma-label="Search items..."
            className="min-w-0"
          >
            <SearchInput
              variant="full"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onSearch={setQuery}
              placeholder={isJa ? '商品名・カテゴリを検索...' : 'Search items...'}
              containerClassName="w-full min-w-0"
              className="!h-9 !px-3 !py-0 !bg-white !border-[#E6E8EC] !rounded-[6px] !text-[12.5px]"
              clearable
            />
          </div>

          <div
            data-figma-component="Scalably / Input / Text"
            data-figma-label="Quick SKU Filter"
            className="min-w-0"
          >
            <Input
              value={quickTag}
              onChange={(e) => setQuickTag(e.target.value)}
              placeholder={isJa ? 'SKU・メモを入力...' : 'Quick note or SKU tag...'}
              className="!h-9 !text-[12.5px] !rounded-[6px]"
            />
          </div>
        </div>

        {/* Product Card Grid */}
        <div
          className={`grid min-w-0 ${
            isMobile
              ? 'grid-cols-2 gap-2.5'
              : isTablet
                ? 'grid-cols-2 gap-3.5'
                : 'grid-cols-4 gap-3.5'
          }`}
        >
          {filtered.map((item) => (
            <div key={item.id} className="flex flex-col gap-2 min-w-0">
              <div
                data-figma-component="Scalably / Card / Item"
                data-figma-label={isJa ? item.nameJa : item.nameEn}
                className="min-w-0"
              >
                <Card
                  padding="none"
                  onClick={() => goScreen('figma-sync-editor')}
                  className="!bg-white !border !border-[#E6E8EC] hover:!border-[#36499B]/45 !rounded-[6px] !p-0 overflow-hidden cursor-pointer min-w-0 transition-all"
                >
                  <div className="h-24 bg-[#F2F6FC] border-b border-[#E6E8EC] flex items-center justify-center relative">
                    <StoreIcon className="w-6 h-6 text-[#36499B]/55" />
                    <div
                      data-figma-component="Scalably / Badge / Status"
                      data-figma-label={isJa ? item.badgeJa : item.badgeEn}
                      className="absolute top-2 left-2"
                    >
                      <StatusBadge status={item.status} variant="soft" size="sm">
                        {isJa ? item.badgeJa : item.badgeEn}
                      </StatusBadge>
                    </div>
                  </div>
                  <div className={isMobile ? 'px-2.5 py-2 space-y-1' : 'p-3 space-y-1'}>
                    <h2 className="text-[13px] font-medium text-[#232323] truncate">
                      {isJa ? item.nameJa : item.nameEn}
                    </h2>
                    <div className="flex items-center justify-between gap-1 text-[12px]">
                      <span className="font-medium text-[#36499B]">
                        ¥{item.price.toLocaleString()}
                      </span>
                      <span className="flex items-center gap-0.5 text-[11px] text-[#777E90]">
                        <StarIcon className="w-3 h-3 text-[#F59E0B]" />
                        {item.rating}
                      </span>
                    </div>
                  </div>
                </Card>
              </div>

              <div
                data-figma-component="Scalably / Button / Primary"
                data-figma-label={isJa ? '編集する' : 'Edit Item'}
                className="min-w-0"
              >
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => goScreen('figma-sync-editor')}
                  rightIcon={<ArrowRightIcon className="w-3.5 h-3.5 text-white" />}
                  style={{ minHeight: 32 }}
                  className="w-full !h-8 !text-[12px] !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !rounded-[6px] font-medium"
                >
                  {isJa ? '編集する' : 'Edit Item'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
