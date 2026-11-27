import React, { useState } from 'react'
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  DashboardIcon,
  DigitalCardIcon,
  Logo,
  ScalablyIcon,
  UsersIcon
} from '@scalably/ui'
import { LabModal } from './labPortal'
import { navigateLabFlow } from './labFlowNav'
import { useLabLocale } from './labLocale'
import { useFrlhiGateState, type FrlhiFrameId, type GateLaneId } from './frlhiGateState'

const RAIL_COMMUNITIES = [
  { id: 'lumaris', abbr: 'LU', titleEn: 'Lumaris Arena Finals 2026', titleJa: 'Lumaris アリーナ決勝大会 2026' },
  { id: 'ascension', abbr: 'AS', titleEn: 'Ascension VIP Summit', titleJa: 'Ascension VIP サミット' },
  { id: 'expo', abbr: 'EX', titleEn: 'Tokyo Web3 Expo', titleJa: '東京 Web3 エキスポ' }
]

const DESK_SCREENS: Array<{
  id: FrlhiFrameId
  labelEn: string
  labelJa: string
}> = [
  { id: 'flow-checkin-scan-frlhi', labelEn: 'Scan & Lookup', labelJa: 'スキャン・検索' },
  { id: 'flow-checkin-confirm-frlhi', labelEn: 'Guest Verification', labelJa: '本人確認・承認' },
  { id: 'flow-checkin-done-frlhi', labelEn: 'Issued Gate Pass', labelJa: 'ゲートパス発行' }
]

const LANE_ITEMS: Array<{
  id: GateLaneId
  labelEn: string
  labelJa: string
}> = [
  { id: 'all', labelEn: 'All Gate Lanes', labelJa: '全ゲートレーン' },
  { id: 'north-vip', labelEn: 'North VIP', labelJa: '北口 VIP' },
  { id: 'main-plaza', labelEn: 'Main Plaza', labelJa: 'メイン広場' },
  { id: 'media-desk', labelEn: 'Media Desk', labelJa: 'メディア受付' }
]

interface Props {
  activeFrame: FrlhiFrameId
  isMobile: boolean
  isTablet: boolean
  children: React.ReactNode
}

/**
 * Fresh sidebar-first gate operations shell matching Scalably root dashboard architecture.
 * Zero sticky page header chrome; Logo lives cleanly at the bottom of the left sidebar.
 */
export function FrlhiGateShell({ activeFrame, isMobile, isTablet, children }: Props) {
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, update } = useFrlhiGateState()
  const [collapsed, setCollapsed] = useState(isTablet)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const activeCommunity =
    RAIL_COMMUNITIES.find((c) => c.id === state.communityId) || RAIL_COMMUNITIES[0]

  const renderMenuContent = (inModal: boolean) => (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Community title + Collapse button */}
      {!inModal && (
        <div className="border-b border-[#E6E8EC] py-2.5 px-2 flex items-center justify-between gap-1.5">
          <div className="px-2 py-1.5 bg-[#F8FAFF] border border-[#E6E8EC] rounded-md flex-1 min-w-0">
            <p className="text-[12px] font-medium text-[#232323] truncate">
              {isJa ? activeCommunity.titleJa : activeCommunity.titleEn}
            </p>
          </div>
          <Button
            variant="text"
            size="icon"
            aria-label={isJa ? 'サイドバーを閉じる' : 'Collapse sidebar'}
            onClick={() => setCollapsed(true)}
            className="!h-7 !w-7 !p-0 !border-0 shrink-0 hover:!bg-[#F2F6FC]"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#232323" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="m11 17-5-5 5-5" />
              <path d="m18 17-5-5 5-5" />
            </svg>
          </Button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-2 py-2.5 space-y-3">
        {/* Check-in Screens */}
        <div className="pb-2 border-b border-[#E6E8EC] space-y-0.5">
          <div className="flex items-center justify-between px-2 py-1">
            <span className="text-[12px] font-medium text-[#232323]">
              {isJa ? 'ゲート受付' : 'Gate Check-in'}
            </span>
            <DigitalCardIcon className="w-3.5 h-3.5 text-[#777E90]" />
          </div>
          {DESK_SCREENS.map((item) => {
            const isAct = item.id === activeFrame
            return (
              <Button
                key={item.id}
                variant="text"
                onClick={() => {
                  if (inModal) setMobileMenuOpen(false)
                  navigateLabFlow(item.id)
                }}
                className={`w-full !justify-start !h-8 !px-2 !text-[12px] !rounded-md !border-0 gap-2 ${
                  isAct
                    ? '!bg-[#E1EAF8] !text-[#36499B] !font-medium'
                    : '!bg-transparent !text-[#4A4A4A] hover:!bg-[#F2F6FC] hover:!text-[#232323] !font-normal'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    isAct ? 'bg-[#36499B]' : 'bg-transparent'
                  }`}
                />
                <span className="truncate">{isJa ? item.labelJa : item.labelEn}</span>
              </Button>
            )
          })}
        </div>

        {/* Active Lanes */}
        <div className="space-y-0.5">
          <div className="flex items-center justify-between px-2 py-1">
            <span className="text-[12px] font-medium text-[#232323]">
              {isJa ? 'レーン切替' : 'Desk Lanes'}
            </span>
            <UsersIcon className="w-3.5 h-3.5 text-[#777E90]" />
          </div>
          {LANE_ITEMS.map((lane) => {
            const isAct = state.activeLane === lane.id
            return (
              <Button
                key={lane.id}
                variant="text"
                onClick={() => {
                  update((prev) => ({ ...prev, activeLane: lane.id }))
                  if (inModal) setMobileMenuOpen(false)
                }}
                className={`w-full !justify-between !h-8 !px-2 !text-[12px] !rounded-md !border-0 ${
                  isAct
                    ? '!bg-[#F2F6FC] !text-[#36499B] !font-medium'
                    : '!bg-transparent !text-[#777E90] hover:!bg-[#F8FAFF] hover:!text-[#232323] !font-normal'
                }`}
              >
                <span className="truncate">{isJa ? lane.labelJa : lane.labelEn}</span>
                {isAct && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22BC4D] shrink-0" />
                )}
              </Button>
            )
          })}
        </div>
      </div>

      {/* Bottom Operator Profile */}
      <div className="px-2.5 py-2.5 border-t border-[#E6E8EC] flex items-center gap-2">
        <Avatar className="h-7 w-7 shrink-0">
          <AvatarFallback className="bg-[#36499B] text-white text-[10px] font-medium">
            OP
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-medium text-[#232323] truncate">
            {isJa ? '受付担当 #04' : 'Operator #04'}
          </p>
          <p className="text-[10px] text-[#777E90] truncate">Tokyo Gate Ops</p>
        </div>
        <Badge className="rounded text-[10px] bg-[#E1EAF8] text-[#36499B] border-0 shrink-0 px-1.5 py-0">
          Live
        </Badge>
      </div>
    </div>
  )

  return (
    <div
      className="w-full max-w-full min-w-0 min-h-screen bg-[#F8FAFF] text-[#232323] flex"
      style={{ fontFamily: 'Poppins, "Noto Sans JP", sans-serif' }}
    >
      {/* Desktop / Tablet Sidebar-First Shell */}
      {!isMobile && (
        <aside
          className={`shrink-0 bg-white border-r border-[#E6E8EC] flex transition-all duration-200 ${
            collapsed ? 'w-[64px]' : isTablet ? 'w-[252px]' : 'w-[280px]'
          }`}
        >
          {/* Community Icon Rail + Scalably Logo at Bottom */}
          <div className="w-[64px] shrink-0 border-r border-[#E6E8EC] py-3 flex flex-col items-center justify-between bg-white">
            <div className="flex flex-col items-center gap-2.5 w-full">
              {collapsed && (
                <Button
                  variant="text"
                  size="icon"
                  aria-label={isJa ? 'サイドバーを開く' : 'Expand sidebar'}
                  onClick={() => setCollapsed(false)}
                  className="!h-8 !w-8 !p-0 !border-0 hover:!bg-[#F2F6FC] mb-1"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#232323" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m13 17 5-5-5-5" />
                    <path d="m6 17 5-5-5-5" />
                  </svg>
                </Button>
              )}

              {RAIL_COMMUNITIES.map((comm) => {
                const isSelected = comm.id === state.communityId
                return (
                  <Button
                    key={comm.id}
                    variant="text"
                    onClick={() => {
                      update((prev) => ({ ...prev, communityId: comm.id }))
                      if (collapsed) setCollapsed(false)
                    }}
                    title={isJa ? comm.titleJa : comm.titleEn}
                    className={`!h-10 !w-10 !p-0 !rounded-full !border ${
                      isSelected
                        ? '!border-[#36499B] !bg-[#E1EAF8] !text-[#36499B]'
                        : '!border-[#E6E8EC] !bg-[#F8FAFF] !text-[#777E90] hover:!border-[#36499B]/40'
                    }`}
                  >
                    <span className="text-[11px] font-medium">{comm.abbr}</span>
                  </Button>
                )
              })}
            </div>

            {/* Brand mark placed cleanly at bottom of collapsed rail only (expanded panel shows full Logo) */}
            {collapsed && (
              <div className="pt-2 flex flex-col items-center gap-1" title="Scalably">
                <ScalablyIcon className="w-5 h-5" />
              </div>
            )}
          </div>

          {/* Expandable Navigation Menu Column */}
          {!collapsed && (
            <div className="flex-1 min-w-0 flex flex-col bg-white">
              {renderMenuContent(false)}
              <div className="px-3 py-1.5 border-t border-[#E6E8EC] flex items-center justify-between bg-[#F8FAFF]">
                <div className="scale-75 origin-left">
                  <Logo variant="app" />
                </div>
                <span className="text-[10px] text-[#777E90]">v2.4</span>
              </div>
            </div>
          )}
        </aside>
      )}

      {/* Main Content Workspace (No Sticky Top Bar!) */}
      <main className="flex-1 min-w-0 max-w-full flex flex-col">
        <div
          className={`w-full max-w-full min-w-0 flex-1 ${
            isMobile ? 'px-2 py-2' : isTablet ? 'px-4 py-4' : 'px-6 py-5 max-w-6xl'
          }`}
        >
          {/* Compact Mobile Utility Strip (Drawer toggle only — no sticky bar, no fake logo/desk chrome) */}
          {isMobile && activeFrame === 'flow-checkin-scan-frlhi' && (
            <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#E6E8EC]">
              <Button
                variant="text"
                onClick={() => setMobileMenuOpen(true)}
                className="!h-8 !px-1.5 !border-0 !bg-transparent !text-[#232323] text-[12px] font-medium gap-1.5"
              >
                <DashboardIcon className="w-3.5 h-3.5 text-[#36499B]" />
                <span className="truncate">
                  {isJa ? activeCommunity.titleJa : activeCommunity.titleEn}
                </span>
              </Button>
              <span className="text-[11px] text-[#777E90] shrink-0">
                {LANE_ITEMS.find((l) => l.id === state.activeLane)?.[isJa ? 'labelJa' : 'labelEn']}
              </span>
            </div>
          )}

          {children}
        </div>
      </main>

      {/* Mobile Navigation Drawer Modal */}
      <LabModal
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title={isJa ? '受付メニュー・レーン切替' : 'Gate Navigation & Lanes'}
      >
        <div className="p-2">{renderMenuContent(true)}</div>
      </LabModal>
    </div>
  )
}
