import React, { useState } from 'react'
import {
  Alert,
  AlertDescription,
  AlertTitle,
  ArrowLeftIcon,
  Button,
  CheckIcon,
  LoadingSpinner,
  QuantityInput,
  StoreIcon
} from '@scalably/ui'
import { LabModal } from '../labPortal'
import { useArtboardDevice } from '../useArtboardDevice'
import { useCommonLocale } from '../commonLocale'
import { navigateLabFlow } from '../labFlowNav'
import { useCommunityExplorerState } from '../communityExplorerState'
import { useOfferDetailData } from '../data/useCommunityExplorerData'

const FRAME_ID = 'flow-community-offer-detail'

export default function FlowCommunityOfferDetailFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { isJa, tc } = useCommonLocale()
  const { state, update } = useCommunityExplorerState()
  const { offer, loading, apiError } = useOfferDetailData(
    FRAME_ID,
    state.selectedOfferId,
    state.selectedCommunityId
  )
  const [confirmOpen, setConfirmOpen] = useState(false)

  const formatOfferType = (type: string) => {
    if (type === 'public') return tc('label.public')
    if (type === 'membersOnly') return tc('label.membersOnly')
    if (type === 'memberCardHolder') return tc('label.memberCardHolder')
    return type
  }

  const maxQty = typeof offer.stock === 'number' ? Math.max(1, offer.stock) : 10
  const totalAmount = offer.price * state.quantity

  return (
    <div
      ref={containerRef}
      className={`w-full max-w-none min-h-screen bg-white text-[#232323] ${
        isJa ? "font-['Noto_Sans_JP',sans-serif]" : "font-['Poppins',sans-serif]"
      } ${isMobile ? 'px-2.5 py-3' : isTablet ? 'p-5' : 'px-8 py-6'}`}
    >
      <div className="w-full max-w-4xl mx-auto space-y-4 min-w-0">
        {/* Top-left black borderless Back */}
        <div className="pb-3 border-b border-[#E5E7EB] min-w-0">
          <Button
            variant="text"
            size="md"
            className="!border-0 !bg-transparent !text-[#232323] !px-0 !h-auto text-[13px] font-medium"
            leftIcon={<ArrowLeftIcon size={14} className="text-[#232323]" />}
            onClick={() => navigateLabFlow('flow-community-offers')}
          >
            {tc('label.back')}
          </Button>
        </div>

        {apiError && (
          <Alert status="error">
            <AlertTitle>{tc('label.noResultsFound')}</AlertTitle>
            <AlertDescription>{apiError}</AlertDescription>
          </Alert>
        )}

        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center border border-[#E5E7EB] rounded-lg bg-white">
            <LoadingSpinner size={24} message={tc('label.loading')} />
          </div>
        ) : (
          <div
            className={`bg-white border border-[#E5E7EB] rounded-lg shadow-xs flex min-w-0 ${
              isMobile ? 'flex-col divide-y divide-[#E5E7EB]' : 'flex-row divide-x divide-[#E5E7EB]'
            }`}
          >
            <div
              className={`${
                isMobile ? 'w-full h-48 rounded-t-lg' : 'w-80 shrink-0 rounded-l-lg'
              } bg-[#FAFAFA] overflow-hidden`}
            >
              <img
                src={offer.imageUrl}
                alt={offer.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 flex flex-col divide-y divide-[#E5E7EB] min-w-0">
              <div className={`${isMobile ? 'p-3' : 'p-5'} space-y-2.5 min-w-0`}>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#777E90]">
                  <span>{formatOfferType(offer.type)}</span>
                  <span>·</span>
                  <span className="font-mono">#{offer.code || offer.id}</span>
                </div>

                <div>
                  <h1
                    className={`font-medium tracking-[-0.02em] text-[#232323] break-words ${
                      isMobile ? 'text-[18px]' : 'text-[20px]'
                    }`}
                  >
                    {offer.name}
                  </h1>
                  <p className="text-xs text-[#777E90] mt-1 flex items-center gap-1.5">
                    <StoreIcon size={13} />
                    <span className="truncate">{offer.shopName}</span>
                  </p>
                </div>

                <p className="text-[13px] text-[#232323] leading-relaxed break-words">
                  {offer.description}
                </p>
              </div>

              <div className={`${isMobile ? 'p-3' : 'px-5 py-3.5'} grid grid-cols-2 gap-3 min-w-0`}>
                <div className="min-w-0">
                  <div className="text-[11px] text-[#777E90]">
                    {tc('nav.price')} ({tc('memberCard.taxIncluded')})
                  </div>
                  <div className="text-[16px] font-medium text-[#232323] mt-0.5">
                    ¥{offer.price.toLocaleString()}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] text-[#777E90]">{tc('label.stock')}</div>
                  <div className="text-[16px] font-medium text-[#232323] mt-0.5">
                    {offer.stock}
                  </div>
                </div>
              </div>

              <div
                className={`${isMobile ? 'p-3' : 'p-5'} flex gap-3 min-w-0 ${
                  isMobile ? 'flex-col' : 'items-end justify-between'
                }`}
              >
                <QuantityInput
                  label={tc('label.quantity')}
                  value={state.quantity}
                  min={1}
                  max={maxQty}
                  onChange={(val) => update((prev) => ({ ...prev, quantity: val }))}
                />

                <Button
                  variant="default"
                  size="lg"
                  className="rounded-md"
                  leftIcon={<CheckIcon size={15} />}
                  onClick={() => setConfirmOpen(true)}
                >
                  {tc('label.confirm')} · ¥{totalAmount.toLocaleString()}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      <LabModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={tc('label.orderSummary')}
      >
        <div className="space-y-3 text-[13px] text-[#232323]">
          <div className="border border-[#E5E7EB] rounded-lg divide-y divide-[#E5E7EB]">
            <div className="px-3 py-2 flex items-center justify-between gap-2">
              <span className="text-[#777E90]">{tc('label.community')}</span>
              <span className="font-medium truncate">
                {state.selectedCommunityName} (#{state.selectedCommunityId})
              </span>
            </div>
            <div className="px-3 py-2 flex items-center justify-between gap-2">
              <span className="text-[#777E90]">{tc('label.detail')}</span>
              <span className="font-medium truncate">
                {offer.name} (#{offer.id})
              </span>
            </div>
            <div className="px-3 py-2 flex items-center justify-between gap-2">
              <span className="text-[#777E90]">{tc('label.total')}</span>
              <span className="font-medium text-[#36499B]">
                {state.quantity} × ¥{offer.price.toLocaleString()} = ¥{totalAmount.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="pt-1 flex justify-end gap-2">
            <Button
              variant="outline"
              size="md"
              className="rounded-md"
              onClick={() => setConfirmOpen(false)}
            >
              {tc('label.close')}
            </Button>
            <Button
              variant="default"
              size="md"
              className="rounded-md"
              onClick={() => {
                setConfirmOpen(false)
                navigateLabFlow('flow-community-list')
              }}
            >
              {tc('label.backToStore')}
            </Button>
          </div>
        </div>
      </LabModal>
    </div>
  )
}
