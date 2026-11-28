import React, { useState } from 'react'
import {
  Alert,
  ArrowLeftIcon,
  Button,
  Card,
  CheckIcon,
  Input,
  SearchInput,
  StatusBadge,
  StoreIcon
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'

export default function FigmaItemEditorFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'

  const [itemTitle, setItemTitle] = useState('Lumaris Tech Hoodie')
  const [itemPrice, setItemPrice] = useState('10800')
  const [skuCode, setSkuCode] = useState('LUM-HD-001')
  const [tagSearch, setTagSearch] = useState('')
  const [selectedTag, setSelectedTag] = useState('Apparel')
  const [savedNotice, setSavedNotice] = useState(false)

  const tags = ['Apparel', 'Specialty Coffee', 'Desk & Gear', 'VIP Limited'].filter((t) =>
    t.toLowerCase().includes(tagSearch.trim().toLowerCase())
  )

  const parsedPrice = Number(itemPrice.replace(/\D/g, '')) || 0

  const handleSave = () => {
    setSavedNotice(true)
    window.setTimeout(() => {
      setSavedNotice(false)
      navigateLabFlow('figma-sync-orders')
    }, 900)
  }

  return (
    <div
      ref={containerRef}
      className="w-full min-h-screen bg-[#F8FAFF] text-[#232323] flex flex-col min-w-0"
    >
      {/* Top Bar */}
      <header
        className={`bg-white border-b border-[#E6E8EC] flex items-center justify-between gap-2 min-w-0 ${
          isMobile ? 'px-2.5 py-2' : 'px-6 py-3'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigateLabFlow('figma-sync-catalog')}
            leftIcon={<ArrowLeftIcon className="w-3.5 h-3.5" />}
            style={{ minHeight: 30 }}
            className="!h-7.5 !px-2.5 !text-[12px] rounded-md border-[#E6E8EC] shrink-0"
          >
            {isJa ? '一覧へ' : 'Catalog'}
          </Button>
          <span className="text-[13px] font-medium text-[#232323] truncate">
            {isJa ? '商品エディタ' : 'Item Editor'}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            data-figma-component="Scalably / Badge / Status"
            data-figma-label="Draft Synced"
          >
            <StatusBadge status="info" variant="soft" size="sm">
              {isJa ? '同期準備完了' : 'Draft Synced'}
            </StatusBadge>
          </div>
          {!isMobile && (
            <Button
              variant="text"
              size="sm"
              onClick={() => navigateLabFlow('figma-sync-orders')}
              className="!h-8 !px-2.5 !text-[12px] text-[#36499B]"
            >
              {isJa ? '注文デスク →' : 'Orders Desk →'}
            </Button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`flex-1 min-w-0 max-w-5xl w-full mx-auto ${
          isMobile ? 'px-2 py-2.5 space-y-2.5' : 'p-5 space-y-4'
        }`}
      >
        {savedNotice && (
          <Alert status="success" variant="soft" size="sm">
            {isJa
              ? '保存しました。注文・パス管理画面へ移動します…'
              : 'Saved item changes. Opening Orders & Pass Desk…'}
          </Alert>
        )}

        <div
          className={`grid min-w-0 ${
            isMobile ? 'grid-cols-1 gap-2.5' : isTablet ? 'grid-cols-1 gap-4' : 'grid-cols-12 gap-5'
          }`}
        >
          {/* Left Form */}
          <div
            className={`bg-white border border-[#E6E8EC] rounded-lg min-w-0 ${
              isMobile ? 'px-2.5 py-2.5 space-y-3' : 'col-span-7 p-4 space-y-4'
            }`}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E6E8EC]">
              <h1 className="text-[15px] font-medium text-[#232323] truncate">
                {isJa ? '商品情報設定' : 'Product Specification'}
              </h1>
              <div
                data-figma-component="Scalably / Badge / Status"
                data-figma-label="Active"
              >
                <StatusBadge status="success" variant="soft" size="sm">
                  {isJa ? '有効' : 'Active'}
                </StatusBadge>
              </div>
            </div>

            <div className="space-y-3 min-w-0">
              <div className="space-y-1 min-w-0">
                <label className="block text-[12px] font-medium text-[#232323]">
                  {isJa ? '商品名' : 'Product Title'}
                </label>
                <div
                  data-figma-component="Scalably / Input / Text"
                  data-figma-label={itemTitle || 'Enter product name...'}
                  className="min-w-0"
                >
                  <Input
                    value={itemTitle}
                    onChange={(e) => setItemTitle(e.target.value)}
                    placeholder="Enter product name..."
                    className="!h-9 !text-[12.5px] !rounded-[6px]"
                  />
                </div>
              </div>

              <div className={`grid gap-2.5 min-w-0 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                <div className="space-y-1 min-w-0">
                  <label className="block text-[12px] font-medium text-[#232323]">
                    {isJa ? '販売価格 (税込)' : 'Member Price (JPY)'}
                  </label>
                  <div
                    data-figma-component="Scalably / Input / Text"
                    data-figma-label={itemPrice || '10800'}
                    className="min-w-0"
                  >
                    <Input
                      value={itemPrice}
                      onChange={(e) => setItemPrice(e.target.value)}
                      placeholder="10800"
                      className="!h-9 !text-[12.5px] !rounded-[6px]"
                    />
                  </div>
                </div>

                <div className="space-y-1 min-w-0">
                  <label className="block text-[12px] font-medium text-[#232323]">
                    {isJa ? 'SKU コード' : 'SKU Code'}
                  </label>
                  <div
                    data-figma-component="Scalably / Input / Text"
                    data-figma-label={skuCode || 'LUM-HD-001'}
                    className="min-w-0"
                  >
                    <Input
                      value={skuCode}
                      onChange={(e) => setSkuCode(e.target.value)}
                      placeholder="LUM-HD-001"
                      className="!h-9 !text-[12.5px] !rounded-[6px]"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 min-w-0">
                <label className="block text-[12px] font-medium text-[#232323]">
                  {isJa ? 'カテゴリ検索' : 'Category Lookup'}
                </label>
                <div
                  data-figma-component="Scalably / Search / Field"
                  data-figma-label="Search category..."
                  className="min-w-0"
                >
                  <SearchInput
                    variant="full"
                    value={tagSearch}
                    onChange={(e) => setTagSearch(e.target.value)}
                    onSearch={setTagSearch}
                    placeholder={isJa ? 'カテゴリを検索...' : 'Search category tags...'}
                    containerClassName="w-full min-w-0"
                    className="!h-9 !px-3 !py-0 !bg-white !border-[#E6E8EC] !rounded-[6px] !text-[12.5px]"
                    clearable
                  />
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {tags.map((tag) => {
                    const isAct = selectedTag === tag
                    return (
                      <Button
                        key={tag}
                        variant="text"
                        size="sm"
                        onClick={() => setSelectedTag(tag)}
                        style={{ minHeight: 28 }}
                        className={`!h-7 !px-2.5 !text-[11.5px] rounded-md !border ${
                          isAct
                            ? '!bg-[#36499B] !text-white !border-[#36499B] font-medium'
                            : '!bg-[#F8FAFF] !text-[#4A4A4A] !border-[#E6E8EC]'
                        }`}
                      >
                        {tag}
                      </Button>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#E6E8EC] flex items-center justify-end gap-2">
              <div
                data-figma-component="Scalably / Button / Primary"
                data-figma-label={isJa ? '保存して公開' : 'Save & Publish'}
                className={isMobile ? 'w-full' : ''}
              >
                <Button
                  variant="default"
                  size="sm"
                  leftIcon={<CheckIcon className="w-3.5 h-3.5 text-white" />}
                  onClick={handleSave}
                  style={{ minHeight: 36 }}
                  className={`!h-9 !px-4 !text-[12.5px] !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !rounded-[6px] font-medium ${
                    isMobile ? 'w-full' : ''
                  }`}
                >
                  {isJa ? '保存して公開' : 'Save & Publish'}
                </Button>
              </div>
            </div>
          </div>

          {/* Right Live Card Preview */}
          <div className={isMobile ? 'space-y-2 min-w-0' : 'col-span-5 space-y-2.5 min-w-0'}>
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[11px] font-medium uppercase tracking-wider text-[#777E90]">
                {isJa ? 'リアルタイムプレビュー' : 'Live Card Preview'}
              </span>
              <div
                data-figma-component="Scalably / Badge / Status"
                data-figma-label={selectedTag}
              >
                <StatusBadge status="info" variant="soft" size="sm">
                  {selectedTag}
                </StatusBadge>
              </div>
            </div>

            <div
              data-figma-component="Scalably / Card / Item"
              data-figma-label={itemTitle || 'Scalably Item Card'}
              className="min-w-0"
            >
              <Card
                padding="none"
                className="!bg-white !border !border-[#E6E8EC] !rounded-[6px] !p-0 overflow-hidden min-w-0"
              >
                <div className="h-36 bg-[#F2F6FC] border-b border-[#E6E8EC] flex items-center justify-center">
                  <StoreIcon className="w-8 h-8 text-[#36499B]/55" />
                </div>
                <div className="p-3 space-y-1.5">
                  <p className="text-[14px] font-medium text-[#232323] truncate">
                    {itemTitle || 'Untitled Item'}
                  </p>
                  <p className="text-[15px] font-medium text-[#36499B]">
                    ¥{parsedPrice.toLocaleString()}{' '}
                    <span className="text-[11px] font-normal text-[#777E90]">
                      {isJa ? '(税込)' : '(Tax Inc.)'}
                    </span>
                  </p>
                  <div className="pt-1 border-t border-[#E6E8EC] flex items-center justify-between text-[11px] text-[#777E90]">
                    <span>SKU: {skuCode || '—'}</span>
                    <span>{selectedTag}</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
