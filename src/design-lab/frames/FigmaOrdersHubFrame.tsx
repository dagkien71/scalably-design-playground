import React, { useMemo, useState } from 'react'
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

const ORDER_ROWS = [
  {
    id: 'ORD-2409',
    buyer: 'Kenji Sato',
    item: 'Lumaris Tech Hoodie',
    amount: 10800,
    status: 'success' as const,
    labelEn: 'Verified',
    labelJa: '認証済'
  },
  {
    id: 'ORD-2410',
    buyer: 'Mina Suzuki',
    item: 'Ethiopia Single Origin',
    amount: 2900,
    status: 'info' as const,
    labelEn: 'Ready',
    labelJa: '発送準備'
  },
  {
    id: 'ORD-2411',
    buyer: 'Takumi Ito',
    item: 'Titanium Tumbler 480ml',
    amount: 4900,
    status: 'warning' as const,
    labelEn: 'Pending',
    labelJa: '保留中'
  }
]

export default function FigmaOrdersHubFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'

  const [orderSearch, setOrderSearch] = useState('')
  const [trackingNo, setTrackingNo] = useState('JP-8824-9910')
  const [dispatchedId, setDispatchedId] = useState<string | null>(null)

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase()
    if (!q) return ORDER_ROWS
    return ORDER_ROWS.filter(
      (r) =>
        r.id.toLowerCase().includes(q) ||
        r.buyer.toLowerCase().includes(q) ||
        r.item.toLowerCase().includes(q)
    )
  }, [orderSearch])

  return (
    <div
      ref={containerRef}
      className="w-full min-h-screen bg-[#F8FAFF] text-[#232323] flex flex-col min-w-0"
    >
      {/* Top Bar */}
      <header
        className={`bg-white border-b border-[#E6E8EC] flex items-center justify-between gap-2 min-w-0 ${
          isMobile ? 'px-2.5 py-2' : 'px-5 py-3'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigateLabFlow('figma-sync-editor')}
            leftIcon={<ArrowLeftIcon className="w-3.5 h-3.5" />}
            style={{ minHeight: 30 }}
            className="!h-7.5 !px-2.5 !text-[12px] rounded-md border-[#E6E8EC] shrink-0"
          >
            {isJa ? '編集へ' : 'Editor'}
          </Button>
          <span className="text-[13px] font-medium text-[#232323] truncate">
            {isJa ? '注文・パス管理' : 'Orders & Pass Desk'}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            data-figma-component="Scalably / Badge / Status"
            data-figma-label="Live Queue"
          >
            <StatusBadge status="success" variant="soft" size="sm">
              {isJa ? '稼働中' : 'Live Queue'}
            </StatusBadge>
          </div>
          <Button
            variant="text"
            size="sm"
            onClick={() => navigateLabFlow('figma-sync-catalog')}
            style={{ minHeight: 28 }}
            className="!h-7 !px-2 !text-[12px] text-[#36499B]"
          >
            {isJa ? 'カタログ' : 'Catalog'}
          </Button>
        </div>
      </header>

      <main
        className={`flex-1 min-w-0 max-w-5xl w-full mx-auto ${
          isMobile ? 'px-2 py-2.5 space-y-2.5' : 'p-5 space-y-4'
        }`}
      >
        {dispatchedId && (
          <Alert status="success" variant="soft" size="sm">
            {isJa
              ? `注文 ${dispatchedId} の発送処理を確定しました (${trackingNo})`
              : `Confirmed dispatch for ${dispatchedId} (Tracking: ${trackingNo})`}
          </Alert>
        )}

        <div
          className={`grid min-w-0 ${
            isMobile ? 'grid-cols-1 gap-2.5' : isTablet ? 'grid-cols-1 gap-4' : 'grid-cols-12 gap-5'
          }`}
        >
          {/* Left Orders List */}
          <div
            className={`bg-white border border-[#E6E8EC] rounded-lg min-w-0 ${
              isMobile ? 'px-2.5 py-2.5 space-y-2.5' : 'col-span-8 p-4 space-y-3'
            }`}
          >
            <div
              className={`flex gap-2 min-w-0 ${
                isMobile ? 'flex-col' : 'items-center justify-between'
              }`}
            >
              <h1 className="text-[15px] font-medium text-[#232323] truncate">
                {isJa ? '最近の注文一覧' : 'Recent Member Orders'}
              </h1>
              <div
                data-figma-component="Scalably / Search / Field"
                data-figma-label="Search orders..."
                className={isMobile ? 'w-full min-w-0' : 'w-60 shrink-0'}
              >
                <SearchInput
                  variant="full"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  onSearch={setOrderSearch}
                  placeholder={isJa ? '注文ID・購入者を検索...' : 'Search orders...'}
                  containerClassName="w-full min-w-0"
                  className="!h-9 !px-3 !py-0 !bg-white !border-[#E6E8EC] !rounded-[6px] !text-[12.5px]"
                  clearable
                />
              </div>
            </div>

            <div className="divide-y divide-[#E6E8EC] border-t border-[#E6E8EC] min-w-0">
              {filteredOrders.map((row) => (
                <div
                  key={row.id}
                  className="py-2.5 flex items-center justify-between gap-2 min-w-0"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-[11px] font-medium text-[#36499B] shrink-0">
                        {row.id}
                      </span>
                      <span className="text-[13px] font-medium text-[#232323] truncate">
                        {row.buyer}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#777E90] truncate mt-0.5">
                      {row.item} · ¥{row.amount.toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div
                      data-figma-component="Scalably / Badge / Status"
                      data-figma-label={isJa ? row.labelJa : row.labelEn}
                    >
                      <StatusBadge status={row.status} variant="soft" size="sm">
                        {isJa ? row.labelJa : row.labelEn}
                      </StatusBadge>
                    </div>
                    <div
                      data-figma-component="Scalably / Button / Primary"
                      data-figma-label={isJa ? '出荷確定' : 'Dispatch'}
                    >
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => setDispatchedId(row.id)}
                        style={{ minHeight: 28 }}
                        className="!h-7 !px-2.5 !text-[11.5px] !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !rounded-[6px] font-medium"
                      >
                        {isJa ? '出荷確定' : 'Dispatch'}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Featured Item Card + Tracking Input */}
          <div className={isMobile ? 'space-y-2.5 min-w-0' : 'col-span-4 space-y-3 min-w-0'}>
            <div
              data-figma-component="Scalably / Card / Item"
              data-figma-label="Lumaris Tech Hoodie"
              className="min-w-0"
            >
              <Card
                padding="none"
                className="!bg-white !border !border-[#E6E8EC] !rounded-[6px] !p-0 overflow-hidden min-w-0"
              >
                <div className="h-24 bg-[#F2F6FC] border-b border-[#E6E8EC] flex items-center justify-center">
                  <StoreIcon className="w-6 h-6 text-[#36499B]/55" />
                </div>
                <div className="p-3 space-y-1">
                  <p className="text-[13px] font-medium text-[#232323] truncate">
                    Lumaris Tech Hoodie
                  </p>
                  <p className="text-[13px] font-medium text-[#36499B]">
                    ¥10,800 (Tax Inc.)
                  </p>
                </div>
              </Card>
            </div>

            <div
              className={`bg-white border border-[#E6E8EC] rounded-lg space-y-2.5 min-w-0 ${
                isMobile ? 'px-2.5 py-2.5' : 'p-3.5'
              }`}
            >
              <div className="space-y-1 min-w-0">
                <label className="block text-[12px] font-medium text-[#232323]">
                  {isJa ? '配送伝票番号' : 'Tracking Number'}
                </label>
                <div
                  data-figma-component="Scalably / Input / Text"
                  data-figma-label={trackingNo || 'JP-8824-9910'}
                  className="min-w-0"
                >
                  <Input
                    value={trackingNo}
                    onChange={(e) => setTrackingNo(e.target.value)}
                    placeholder="JP-8824-9910"
                    className="!h-9 !text-[12.5px] !rounded-[6px]"
                  />
                </div>
              </div>

              <div
                data-figma-component="Scalably / Button / Primary"
                data-figma-label={isJa ? '一括出荷を実行' : 'Confirm Dispatch'}
                className="min-w-0"
              >
                <Button
                  variant="default"
                  size="sm"
                  leftIcon={<CheckIcon className="w-3.5 h-3.5 text-white" />}
                  onClick={() => setDispatchedId(filteredOrders[0]?.id || 'ORD-2409')}
                  style={{ minHeight: 36 }}
                  className="w-full !h-9 !text-[12.5px] !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !rounded-[6px] font-medium"
                >
                  {isJa ? '一括出荷を実行' : 'Confirm Dispatch'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
