import React, { useState } from 'react'
import { Alert, ArrowRightIcon, Button, LoadingSpinner, StatusBadge } from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { useE2eCreatorShopData } from '../data/useE2eOpsApi'
import { E2eFlowShell, FigmaSlot } from '../e2eFlowShell'

const FRAME_ID = 'flow-e2e-creator-shop'

export default function FlowE2eCreatorShopFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'

  const { shopName, shopAbout, products, loading, apiError, updateOfferStatus } =
    useE2eCreatorShopData(FRAME_ID)
  const [notice, setNotice] = useState<string | null>(null)

  const handleToggleStatus = async (id: number, current: string) => {
    const next = current === 'onSale' ? 'closed' : 'onSale'
    const res = await updateOfferStatus(id, next)
    setNotice(res.ok ? `Offer #${id} → ${next}` : res.error || 'Failed')
  }

  return (
    <div ref={containerRef} className="w-full max-w-none min-w-0">
      <E2eFlowShell
        frameId={FRAME_ID}
        layout="sidebar"
        title={isJa ? `クリエイター管理 · ${shopName}` : `Creator Shop · ${shopName}`}
        subtitle={shopAbout}
        endpointLabel="GET /brand-marketer/shops/my-shop · GET /product-offers/my-offers · PATCH /product-offers/{id}/status"
        isMobile={isMobile}
        isTablet={isTablet}
        rightAction={
          <FigmaSlot name="Scalably / Button / Primary" label={isJa ? '売上・新規出品' : 'Creator Orders & Draft'}>
            <Button
              variant="default"
              size="sm"
              onClick={() => navigateLabFlow('flow-e2e-creator-orders')}
              rightIcon={<ArrowRightIcon size={13} />}
            >
              {isJa ? '売上・新規出品' : 'Creator Orders & Draft'}
            </Button>
          </FigmaSlot>
        }
      >
        {notice && (
          <Alert status="info">
            <span>{notice}</span>
          </Alert>
        )}
        {apiError && (
          <Alert status="error">
            <span>{apiError}</span>
          </Alert>
        )}

        {loading ? (
          <div className="py-10 flex justify-center bg-white border border-[#E6E8EC] rounded-lg">
            <LoadingSpinner size={24} />
          </div>
        ) : (
          <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
            {products.map((p) => (
              <div
                key={p.id}
                className={`p-3.5 sm:p-4 flex gap-3 min-w-0 ${
                  isMobile ? 'flex-col' : 'items-center justify-between'
                }`}
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[14px] font-medium text-[#232323]">{p.name}</span>
                    <StatusBadge
                      status={p.status === 'onSale' ? 'success' : p.status === 'closed' ? 'error' : 'info'}
                      variant="soft"
                      size="sm"
                    >
                      {p.status}
                    </StatusBadge>
                  </div>
                  <div className="text-[12px] text-[#777E90] tabular-nums">
                    #{p.code || p.id} · ¥{p.price.toLocaleString()} · {isJa ? '在庫' : 'Stock'}: {p.stock} ·{' '}
                    {p.salesCount} {isJa ? '販売' : 'sold'}
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void handleToggleStatus(p.id, p.status)}
                  className="shrink-0"
                >
                  {p.status === 'onSale'
                    ? isJa
                      ? '販売停止にする'
                      : 'Close Sale'
                    : isJa
                      ? '販売再開にする'
                      : 'Set On Sale'}
                </Button>
              </div>
            ))}
          </div>
        )}
      </E2eFlowShell>
    </div>
  )
}
