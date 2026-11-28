import React from 'react'
import {
  Alert,
  AlertDescription,
  AlertTitle,
  ArrowLeftIcon,
  ArrowRightIcon,
  Button,
  Card,
  LoadingSpinner,
  SearchInput,
  StoreIcon
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useCommonLocale } from '../commonLocale'
import { navigateLabFlow } from '../labFlowNav'
import { useCommunityExplorerState } from '../communityExplorerState'
import { useCommunityOffersData } from '../data/useCommunityExplorerData'

const FRAME_ID = 'flow-community-offers'

export default function FlowCommunityOffersFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { isJa, tc } = useCommonLocale()
  const { state, update } = useCommunityExplorerState()
  const { offers, totalItems, loading, apiError } = useCommunityOffersData({
    frameId: FRAME_ID,
    communityId: state.selectedCommunityId,
    search: state.offerSearch,
    offerType: state.offerType,
    page: state.offerPage
  })

  const formatOfferType = (type: string) => {
    if (type === 'All') return tc('label.all')
    if (type === 'public') return tc('label.public')
    if (type === 'membersOnly') return tc('label.membersOnly')
    if (type === 'memberCardHolder') return tc('label.memberCardHolder')
    return type
  }

  const openDetail = (id: number, title: string) => {
    update((prev) => ({
      ...prev,
      selectedOfferId: id,
      selectedOfferTitle: title,
      quantity: 1
    }))
    navigateLabFlow('flow-community-offer-detail')
  }

  return (
    <div
      ref={containerRef}
      className={`w-full max-w-none min-h-screen bg-white text-[#232323] ${
        isJa ? "font-['Noto_Sans_JP',sans-serif]" : "font-['Poppins',sans-serif]"
      } ${isMobile ? 'px-2.5 py-3' : isTablet ? 'p-5' : 'px-8 py-6'}`}
    >
      <div className="w-full max-w-5xl mx-auto space-y-4 min-w-0">
        {/* Top-left black borderless Back + Title Block */}
        <div className="pb-3 border-b border-[#E5E7EB] space-y-2 min-w-0">
          <div>
            <Button
              variant="text"
              size="md"
              className="!border-0 !bg-transparent !text-[#232323] !px-0 !h-auto text-[13px] font-medium"
              leftIcon={<ArrowLeftIcon size={14} className="text-[#232323]" />}
              onClick={() => navigateLabFlow('flow-community-list')}
            >
              {tc('label.back')}
            </Button>
          </div>

          <div className="min-w-0">
            <h1
              className={`font-medium tracking-[-0.02em] text-[#232323] truncate ${
                isMobile ? 'text-[18px]' : 'text-[20px]'
              }`}
            >
              {state.selectedCommunityName} · {tc('nav.store')} ({totalItems})
            </h1>
            <p className="text-xs text-[#777E90] mt-0.5">
              {tc('label.exploreGroupStore')}
            </p>
          </div>
        </div>

        {/* Search & Offer Type Filter */}
        <div
          className={`flex gap-2.5 min-w-0 ${
            isMobile ? 'flex-col' : 'items-center justify-between'
          }`}
        >
          <div className="flex-1 min-w-0">
            <SearchInput
              placeholder={tc('label.search')}
              value={state.offerSearch}
              onChange={(e) =>
                update((prev) => ({ ...prev, offerSearch: e.target.value, offerPage: 1 }))
              }
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'public', 'membersOnly', 'memberCardHolder'] as const).map((typeKey) => (
              <Button
                key={typeKey}
                variant={state.offerType === typeKey ? 'default' : 'outline'}
                size="md"
                className="rounded-md"
                onClick={() => update((prev) => ({ ...prev, offerType: typeKey, offerPage: 1 }))}
              >
                {formatOfferType(typeKey)}
              </Button>
            ))}
          </div>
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
        ) : offers.length === 0 ? (
          <div className="p-6 text-center border border-[#E5E7EB] rounded-lg bg-white">
            <p className="text-[13px] text-[#777E90]">{tc('message.nothingOnSale')}</p>
          </div>
        ) : isMobile ? (
          <div className="bg-white border border-[#E5E7EB] rounded-lg divide-y divide-[#E5E7EB] min-w-0">
            {offers.map((offer) => (
              <div
                key={offer.id}
                onClick={() => openDetail(offer.id, offer.name)}
                className="p-3 flex items-center gap-3 cursor-pointer hover:bg-[#FAFAFA] min-w-0"
              >
                <img
                  src={offer.imageUrl}
                  alt={offer.name}
                  className="w-14 h-14 rounded-md object-cover border border-[#E5E7EB] shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-medium text-[#232323] truncate">
                    {offer.name}
                  </div>
                  <div className="text-[11px] text-[#777E90] truncate mt-0.5">
                    {formatOfferType(offer.type)} · {tc('label.stock')}: {offer.stock}
                  </div>
                  <div className="text-[13px] font-medium text-[#232323] mt-0.5">
                    ¥{offer.price.toLocaleString()}
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="md"
                  className="rounded-md shrink-0"
                  rightIcon={<ArrowRightIcon size={13} />}
                  onClick={(e) => {
                    e.stopPropagation()
                    openDetail(offer.id, offer.name)
                  }}
                >
                  {tc('label.detail')}
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div
            className={`grid gap-3 min-w-0 ${
              isTablet ? 'grid-cols-2' : 'grid-cols-3'
            }`}
          >
            {offers.map((offer) => (
              <Card
                key={offer.id}
                variant="interactive"
                padding="none"
                onClick={() => openDetail(offer.id, offer.name)}
                className="bg-white border border-[#E5E7EB] rounded-lg shadow-xs flex flex-col cursor-pointer hover:border-[#777E90]/50 transition"
              >
                <div className="h-36 w-full bg-[#FAFAFA] border-b border-[#E5E7EB] rounded-t-lg overflow-hidden">
                  <img
                    src={offer.imageUrl}
                    alt={offer.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-3 min-w-0">
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#777E90] mb-1">
                      <span className="truncate">{formatOfferType(offer.type)}</span>
                      <span className="font-mono shrink-0">#{offer.id}</span>
                    </div>
                    <h2 className="text-[14px] font-medium text-[#232323] truncate">
                      {offer.name}
                    </h2>
                    <p className="text-[12px] text-[#777E90] truncate mt-0.5">{offer.shopName}</p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#E5E7EB]">
                    <div className="min-w-0">
                      <div className="text-[14px] font-medium text-[#232323]">
                        ¥{offer.price.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-[#777E90] flex items-center gap-1">
                        <StoreIcon size={12} />
                        <span>
                          {tc('label.stock')}: {offer.stock}
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="default"
                      size="md"
                      className="rounded-md shrink-0"
                      rightIcon={<ArrowRightIcon size={13} />}
                      onClick={(e) => {
                        e.stopPropagation()
                        openDetail(offer.id, offer.name)
                      }}
                    >
                      {tc('label.detail')}
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
