import React, { useState } from 'react'
import {
  Alert,
  ArrowRightIcon,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Card,
  Input,
  LoadingSpinner,
  SearchInput,
  UsersIcon
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { useE2eFlowState } from '../e2eFlowState'
import { extractErrorMessage, recordApiTrace, useE2eCommunities } from '../data/useE2eFlowApi'
import { callTypedApi } from '../api/generated'
import { E2eFlowShell, FigmaSlot } from '../e2eFlowShell'

const FRAME_ID = 'flow-e2e-communities'

export default function FlowE2eCommunitiesFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, update } = useE2eFlowState()

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<'All' | 'public' | 'private'>('All')
  const [inviteCode, setInviteCode] = useState('')
  const [joinNotice, setJoinNotice] = useState<string | null>(null)

  const { isRealData, communities, loading, apiError } = useE2eCommunities(
    FRAME_ID,
    search,
    typeFilter
  )

  const selectHub = (id: number, name: string, alias: string, goCatalog = false) => {
    update((p) => ({
      ...p,
      communityId: id,
      communityName: name,
      communityAlias: alias
    }))
    navigateLabFlow(goCatalog ? 'flow-e2e-store-catalog' : 'flow-e2e-community-home')
  }

  const handleJoinCode = async () => {
    const clean = inviteCode.trim()
    if (!clean) return
    if (!isRealData) {
      recordApiTrace('POST /communities/join-by-code/{code}', true, 200, 17, 'mock')
      setJoinNotice(isJa ? `招待コード ${clean} で参加しました（Mock）` : `Joined community via code ${clean} (Mock).`)
      return
    }
    const res = await callTypedApi('POST /communities/join-by-code/{code}', { params: { code: clean } })
    recordApiTrace('POST /communities/join-by-code/{code}', res.ok, res.status, res.elapsedMs, 'live')
    setJoinNotice(res.ok ? `Joined via invite code ${clean}` : extractErrorMessage(res))
  }

  return (
    <div ref={containerRef} className="w-full max-w-none min-w-0">
      <E2eFlowShell
        frameId={FRAME_ID}
        layout="sidebar"
        title={isJa ? 'コミュニティ選択' : 'Choose a Community'}
        subtitle={
          isJa
            ? '公開コミュニティを検索、または招待コードを入力して参加・ストアへ移動します。'
            : 'Browse public communities or join by invite code before entering the storefront.'
        }
        endpointLabel="GET /communities/beta · POST /communities/join-by-code/{code}"
        isMobile={isMobile}
        isTablet={isTablet}
      >
        <div
          className={`bg-white border border-[#E6E8EC] rounded-lg p-3 flex gap-2 min-w-0 ${
            isMobile ? 'flex-col' : 'items-center justify-between'
          }`}
        >
          <div className="flex-1 min-w-0">
            <FigmaSlot name="Scalably / Search / Field" label={isJa ? 'コミュニティを検索...' : 'Search communities...'}>
              <SearchInput
                placeholder={isJa ? 'コミュニティを検索...' : 'Search communities...'}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </FigmaSlot>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'public', 'private'] as const).map((t) => (
              <Button
                key={t}
                variant={typeFilter === t ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTypeFilter(t)}
                className="rounded-md"
              >
                {t === 'All' ? (isJa ? 'すべて' : 'All') : t}
              </Button>
            ))}
          </div>
        </div>

        <div
          className={`bg-white border border-[#E6E8EC] rounded-lg p-3 flex gap-2 min-w-0 ${
            isMobile ? 'flex-col' : 'items-center'
          }`}
        >
          <div className="flex-1 min-w-0">
            <FigmaSlot name="Scalably / Input / Text" label="Invite code">
              <Input
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder={isJa ? '招待コード (例: LUMARIS2026)' : 'Invite code (e.g. LUMARIS2026)'}
              />
            </FigmaSlot>
          </div>
          <FigmaSlot name="Scalably / Button / Secondary" label={isJa ? 'コードで参加' : 'Join by Code'}>
            <Button variant="outline" size="md" onClick={handleJoinCode} className="rounded-md shrink-0">
              {isJa ? 'コードで参加' : 'Join by Code'}
            </Button>
          </FigmaSlot>
        </div>

        {joinNotice && (
          <Alert status="info">
            <span>{joinNotice}</span>
          </Alert>
        )}
        {apiError && (
          <Alert status="error">
            <span>{apiError}</span>
          </Alert>
        )}

        {loading ? (
          <div className="py-10 flex justify-center bg-white border border-[#E6E8EC] rounded-lg">
            <LoadingSpinner size={24} message={isJa ? '読み込み中...' : 'Loading communities...'} />
          </div>
        ) : (
          <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : isTablet ? 'grid-cols-2' : 'grid-cols-3'}`}>
            {communities.map((c) => {
              const selected = c.id === state.communityId
              return (
                <FigmaSlot key={c.id} name="Scalably / Card / Item" label={c.name}>
                <Card
                  variant="interactive"
                  padding="none"
                  onClick={() => selectHub(c.id, c.name, c.alias)}
                  className={`p-4 bg-white border rounded-lg flex flex-col justify-between gap-3 cursor-pointer ${
                    selected ? 'border-[#36499B]' : 'border-[#E6E8EC]'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <Avatar size="md">
                      {c.avatar && <AvatarImage src={c.avatar} alt={c.name} />}
                      <AvatarFallback>{c.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[14px] font-medium text-[#232323] truncate">{c.name}</span>
                        <span className="text-[11px] font-mono text-[#777E90] shrink-0">#{c.id}</span>
                      </div>
                      <div className="text-[11px] text-[#777E90] truncate">@{c.alias || 'community'}</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#E6E8EC]">
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#777E90]">
                      <UsersIcon size={13} />
                      {c.membersCount}
                    </span>
                    <Button
                      variant={selected ? 'default' : 'outline'}
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        selectHub(c.id, c.name, c.alias, true)
                      }}
                      rightIcon={<ArrowRightIcon size={12} />}
                      className="rounded-md"
                    >
                      {isJa ? 'ストア' : 'Store'}
                    </Button>
                  </div>
                </Card>
                </FigmaSlot>
              )
            })}
          </div>
        )}
      </E2eFlowShell>
    </div>
  )
}
