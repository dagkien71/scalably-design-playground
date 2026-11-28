import React from 'react'
import {
  Alert,
  AlertDescription,
  AlertTitle,
  ArrowRightIcon,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Card,
  LoadingSpinner,
  SearchInput,
  UsersIcon
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useCommonLocale } from '../commonLocale'
import { navigateLabFlow } from '../labFlowNav'
import { useCommunityExplorerState } from '../communityExplorerState'
import { useCommunitiesFeedData } from '../data/useCommunityExplorerData'

const FRAME_ID = 'flow-community-list'

export default function FlowCommunityListFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { isJa, tc } = useCommonLocale()
  const { state, update } = useCommunityExplorerState()
  const { communities, loading, apiError } = useCommunitiesFeedData(
    FRAME_ID,
    state.communitySearch,
    state.communityType
  )

  const formatCommunityType = (type: string) => {
    if (type === 'public') return tc('label.public')
    if (type === 'private') return tc('label.private')
    return type
  }

  const handleSelectCommunity = (id: number, name: string, alias: string) => {
    update((prev) => ({
      ...prev,
      selectedCommunityId: id,
      selectedCommunityName: name,
      selectedCommunityAlias: alias,
      offerType: 'All',
      offerPage: 1
    }))
    navigateLabFlow('flow-community-offers')
  }

  return (
    <div
      ref={containerRef}
      className={`w-full max-w-none min-h-screen bg-white text-[#232323] ${
        isJa ? "font-['Noto_Sans_JP',sans-serif]" : "font-['Poppins',sans-serif]"
      } ${isMobile ? 'px-2.5 py-3' : isTablet ? 'p-5' : 'px-8 py-6'}`}
    >
      <div className="w-full max-w-5xl mx-auto space-y-4 min-w-0">
        {/* Header block inside content */}
        <div className="pb-3 border-b border-[#E5E7EB] min-w-0">
          <h1
            className={`font-medium tracking-[-0.02em] text-[#232323] ${
              isMobile ? 'text-[18px]' : 'text-[20px]'
            }`}
          >
            {tc('label.chooseCommunity')}
          </h1>
          <p className="text-xs text-[#777E90] mt-0.5 leading-relaxed">
            {tc('label.exploreGroupStore')}
          </p>
        </div>

        {/* Search & Type Filter */}
        <div
          className={`flex gap-2.5 min-w-0 ${
            isMobile ? 'flex-col' : 'items-center justify-between'
          }`}
        >
          <div className="flex-1 min-w-0">
            <SearchInput
              placeholder={tc('label.search')}
              value={state.communitySearch}
              onChange={(e) =>
                update((prev) => ({ ...prev, communitySearch: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'public', 'private'] as const).map((tKey) => {
              const active = state.communityType === tKey
              const label = tKey === 'All' ? tc('label.all') : formatCommunityType(tKey)
              return (
                <Button
                  key={tKey}
                  variant={active ? 'default' : 'outline'}
                  size="md"
                  className="rounded-md"
                  onClick={() => update((prev) => ({ ...prev, communityType: tKey }))}
                >
                  {label}
                </Button>
              )
            })}
          </div>
        </div>

        {apiError && (
          <Alert status="error">
            <AlertTitle>{tc('label.noResultsFound')}</AlertTitle>
            <AlertDescription>{apiError}</AlertDescription>
          </Alert>
        )}

        {/* Loading / Empty / List */}
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center border border-[#E5E7EB] rounded-lg bg-white">
            <LoadingSpinner size={24} message={tc('label.loading')} />
          </div>
        ) : communities.length === 0 ? (
          <div className="p-6 text-center border border-[#E5E7EB] rounded-lg bg-white">
            <p className="text-[13px] text-[#777E90]">{tc('label.noResultsFound')}</p>
          </div>
        ) : isMobile ? (
          <div className="bg-white border border-[#E5E7EB] rounded-lg divide-y divide-[#E5E7EB] min-w-0">
            {communities.map((c) => {
              const selected = c.id === state.selectedCommunityId
              return (
                <div
                  key={c.id}
                  onClick={() => handleSelectCommunity(c.id, c.name, c.alias)}
                  className="p-3 flex items-center justify-between gap-2.5 cursor-pointer hover:bg-[#FAFAFA] min-w-0"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <Avatar size="sm">
                      {c.avatar && <AvatarImage src={c.avatar} alt={c.name} />}
                      <AvatarFallback>{c.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`text-[13px] font-medium truncate ${
                            selected ? 'text-[#36499B]' : 'text-[#232323]'
                          }`}
                        >
                          {c.name}
                        </span>
                        <span className="text-[11px] text-[#777E90] shrink-0">#{c.id}</span>
                      </div>
                      <div className="text-[11px] text-[#777E90] truncate">
                        @{c.alias || 'community'} · {c.membersCount} {tc('label.members')}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="md"
                    className="rounded-md shrink-0"
                    rightIcon={<ArrowRightIcon size={13} />}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleSelectCommunity(c.id, c.name, c.alias)
                    }}
                  >
                    {tc('management.viewStore')}
                  </Button>
                </div>
              )
            })}
          </div>
        ) : (
          <div
            className={`grid gap-3 min-w-0 ${
              isTablet ? 'grid-cols-2' : 'grid-cols-3'
            }`}
          >
            {communities.map((c) => {
              const selected = c.id === state.selectedCommunityId
              return (
                <Card
                  key={c.id}
                  variant="interactive"
                  padding="none"
                  onClick={() => handleSelectCommunity(c.id, c.name, c.alias)}
                  className={`p-4 bg-white border rounded-lg shadow-xs flex flex-col justify-between gap-3 cursor-pointer transition ${
                    selected ? 'border-[#36499B]' : 'border-[#E5E7EB] hover:border-[#777E90]/50'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <Avatar size="md">
                      {c.avatar && <AvatarImage src={c.avatar} alt={c.name} />}
                      <AvatarFallback>{c.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 min-w-0">
                        <h2 className="text-[14px] font-medium text-[#232323] truncate">
                          {c.name}
                        </h2>
                        <span className="text-[11px] text-[#777E90] font-mono shrink-0">
                          #{c.id}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#777E90] truncate mt-0.5">
                        @{c.alias || 'community'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#E5E7EB]">
                    <div className="flex items-center gap-1.5 text-[12px] text-[#777E90] min-w-0">
                      <UsersIcon size={13} />
                      <span className="truncate">
                        {c.membersCount} {tc('label.members')} · {formatCommunityType(c.type)}
                      </span>
                    </div>
                    <Button
                      variant={selected ? 'default' : 'outline'}
                      size="md"
                      className="rounded-md shrink-0"
                      rightIcon={<ArrowRightIcon size={13} />}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleSelectCommunity(c.id, c.name, c.alias)
                      }}
                    >
                      {tc('management.viewStore')}
                    </Button>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
