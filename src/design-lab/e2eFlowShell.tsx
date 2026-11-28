import React, { useState } from 'react'
import {
  AppLogo,
  ArrowLeftIcon,
  Avatar,
  AvatarFallback,
  BellIcon,
  Button,
  CartIcon,
  DashboardIcon,
  FileTextIcon,
  HomeIcon,
  LockIcon,
  ScalablyIcon,
  ScalablyUIProvider,
  SettingsIcon,
  ShieldLockIcon,
  StatusBadge,
  StoreIcon,
  UserIcon,
  UsersIcon
} from '@scalably/ui'
import { LabModal } from './labPortal'
import { navigateLabFlow } from './labFlowNav'
import { useLabLocale } from './labLocale'
import { useScreenDataMode } from './ScreenDataModeContext'
import { useE2eFlowState, type E2eFrameId } from './e2eFlowState'

interface NavItem {
  id: E2eFrameId
  en: string
  ja: string
  icon: 'home' | 'store' | 'cart' | 'orders' | 'user' | 'bell' | 'shop' | 'ops' | 'auth'
}

const PORTAL_NAV: NavItem[] = [
  { id: 'flow-e2e-communities', en: 'Communities', ja: 'コミュニティ', icon: 'home' },
  { id: 'flow-e2e-community-home', en: 'Hub Overview', ja: 'コミュニティ概要', icon: 'store' },
  { id: 'flow-e2e-store-catalog', en: 'Store Catalog', ja: 'ストア一覧', icon: 'store' },
  { id: 'flow-e2e-cart-preview', en: 'Cart & Preview', ja: 'カート試算', icon: 'cart' },
  { id: 'flow-e2e-order-history', en: 'Orders & Passes', ja: '注文・パス', icon: 'orders' },
  { id: 'flow-e2e-account-profile', en: 'Profile & Security', ja: 'プロフィール', icon: 'user' },
  { id: 'flow-e2e-notifications', en: 'Notifications', ja: '通知センター', icon: 'bell' },
  { id: 'flow-e2e-creator-shop', en: 'Creator Shop', ja: 'クリエイター店', icon: 'shop' },
  { id: 'flow-e2e-creator-orders', en: 'Creator Ops', ja: '売上・運用管理', icon: 'ops' },
  { id: 'flow-e2e-login', en: 'Auth Session', ja: 'ログイン切替', icon: 'auth' }
]

function NavIcon({ kind, active }: { kind: NavItem['icon']; active: boolean }) {
  const cls = `w-4 h-4 shrink-0 ${active ? 'text-[#36499B]' : 'text-[#777E90]'}`
  if (kind === 'home') return <HomeIcon className={cls} />
  if (kind === 'store') return <StoreIcon className={cls} />
  if (kind === 'cart') return <CartIcon className={cls} />
  if (kind === 'orders') return <FileTextIcon className={cls} />
  if (kind === 'user') return <UserIcon className={cls} />
  if (kind === 'bell') return <BellIcon className={cls} />
  if (kind === 'shop') return <SettingsIcon className={cls} />
  if (kind === 'ops') return <DashboardIcon className={cls} />
  return <ShieldLockIcon className={cls} />
}

export type FigmaCompName =
  | 'Scalably / Button / Primary'
  | 'Scalably / Button / Secondary'
  | 'Scalably / Input / Text'
  | 'Scalably / Search / Field'
  | 'Scalably / Badge / Status'
  | 'Scalably / Card / Item'

/** Marks DOM subtrees that map to linked Figma Main Component Instances on Push to Figma. */
export function FigmaSlot({
  name,
  label,
  className,
  children
}: {
  name: FigmaCompName
  label?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div data-figma-component={name} data-figma-label={label} className={className}>
      {children}
    </div>
  )
}

interface E2eShellProps {
  frameId: E2eFrameId
  layout: 'focused' | 'sidebar'
  title: string
  subtitle?: string
  backTarget?: E2eFrameId
  backLabel?: string
  endpointLabel: string
  isMobile: boolean
  isTablet: boolean
  rightAction?: React.ReactNode
  children: React.ReactNode
}

/**
 * Unified chrome for the 15-screen E2E API Suite.
 * Follows Scalably UI parity: sidebar-first app portal + clean ghost black Back for focused flows.
 */
export function E2eFlowShell({
  frameId,
  layout,
  title,
  subtitle,
  backTarget,
  backLabel,
  endpointLabel,
  isMobile,
  isTablet,
  rightAction,
  children
}: E2eShellProps) {
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, cartCount } = useE2eFlowState()
  const { isRealData, toggleFrameRealData } = useScreenDataMode(frameId)
  const [collapsed, setCollapsed] = useState(isTablet)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const initials =
    state.userName
      .split(/\s+/)
      .filter(Boolean)
      .map((s) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'KS'

  const apiStrip = (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-md border border-[#E6E8EC] bg-[#F8FAFF] text-[11px] min-w-0`}
    >
      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
        <FigmaSlot name="Scalably / Badge / Status" label={isRealData ? 'Live Swagger' : 'Mock Demo'}>
          <StatusBadge status={isRealData ? 'success' : 'info'} variant="soft" size="sm">
            {isRealData ? 'Live Swagger' : 'Mock Demo'}
          </StatusBadge>
        </FigmaSlot>
        <span className="font-mono text-[#232323] truncate">{endpointLabel}</span>
        {state.lastApiTrace && state.lastApiTrace.endpoint && (
          <span className="text-[#777E90] hidden sm:inline">
            · HTTP {state.lastApiTrace.status} ({state.lastApiTrace.elapsedMs}ms)
          </span>
        )}
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        {state.isAuthenticated ? (
          <StatusBadge status="success" variant="soft" size="sm">
            {isJa ? 'JWT済' : 'Auth Ready'}
          </StatusBadge>
        ) : (
          <LockIcon className="w-3 h-3 text-[#777E90]" />
        )}
        <FigmaSlot
          name="Scalably / Button / Secondary"
          label={isRealData ? (isJa ? 'Mockへ' : 'Use Mock') : 'Live API'}
        >
          <Button
            variant="outline"
            size="sm"
            onClick={() => toggleFrameRealData(frameId)}
            className="!h-6 !px-2 !text-[11px] rounded-md"
          >
            {isRealData ? (isJa ? 'Mockへ' : 'Use Mock') : isJa ? 'Live API' : 'Live API'}
          </Button>
        </FigmaSlot>
      </div>
    </div>
  )

  if (layout === 'focused') {
    return (
      <ScalablyUIProvider>
        <div
          className={`w-full max-w-none min-h-screen bg-[#F8FAFF] text-[#232323] ${
            isJa ? "font-['Noto_Sans_JP',sans-serif]" : "font-['Poppins',sans-serif]"
          } ${isMobile ? 'px-2.5 py-3' : isTablet ? 'p-5' : 'px-8 py-6'}`}
        >
          <div className="w-full max-w-5xl mx-auto space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              {backTarget ? (
                <Button
                  variant="text"
                  size="sm"
                  onClick={() => navigateLabFlow(backTarget)}
                  leftIcon={<ArrowLeftIcon className="w-4 h-4 text-[#232323]" />}
                  className="!border-0 !bg-transparent !text-[#232323] !px-0 !h-7 text-[13px] font-medium"
                >
                  {backLabel || (isJa ? '戻る' : 'Back')}
                </Button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <ScalablyIcon className="w-4 h-4 text-[#36499B]" />
                  <span className="text-[12px] font-medium text-[#777E90]">
                    Scalably E2E Suite
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2 shrink-0">{rightAction}</div>
            </div>

            {apiStrip}

            <div className="min-w-0">
              <h1
                className={`font-medium tracking-tight text-[#232323] ${
                  isMobile ? 'text-[18px]' : 'text-[20px]'
                }`}
              >
                {title}
              </h1>
              {subtitle && (
                <p className="text-[12px] text-[#777E90] mt-0.5 leading-relaxed">{subtitle}</p>
              )}
            </div>

            {children}
          </div>
        </div>
      </ScalablyUIProvider>
    )
  }

  const renderSidebarNav = (inModal: boolean) => (
    <div className="flex flex-col flex-1 min-h-0">
      {!inModal && (
        <div className="px-3 py-2.5 border-b border-[#E6E8EC] flex items-center justify-between gap-2">
          <div className="min-w-0 flex items-center gap-2">
            <UsersIcon className="w-4 h-4 text-[#36499B] shrink-0" />
            <span className="text-[12px] font-medium text-[#232323] truncate">
              {state.communityName}
            </span>
          </div>
          <Button
            variant="text"
            size="sm"
            onClick={() => setCollapsed((c) => !c)}
            className="!h-6 !px-1.5 !border-0 text-[11px] text-[#777E90]"
          >
            {collapsed ? '→' : '←'}
          </Button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-2 py-2.5 space-y-1">
        {PORTAL_NAV.map((item) => {
          const active = item.id === frameId
          return (
            <Button
              key={item.id}
              variant="text"
              onClick={() => {
                if (inModal) setMobileMenuOpen(false)
                navigateLabFlow(item.id)
              }}
              className={`w-full !justify-start !h-8 !px-2.5 !text-[12px] !rounded-md !border-0 gap-2 ${
                active
                  ? '!bg-[#E1EAF8] !text-[#36499B] !font-medium'
                  : '!bg-transparent !text-[#232323] hover:!bg-[#F8FAFF]'
              }`}
            >
              <NavIcon kind={item.icon} active={active} />
              <span className="truncate flex-1 text-left">
                {isJa ? item.ja : item.en}
              </span>
              {item.id === 'flow-e2e-cart-preview' && cartCount > 0 && (
                <StatusBadge status="info" variant="soft" size="sm">
                  {cartCount}
                </StatusBadge>
              )}
            </Button>
          )
        })}
      </div>

      <div className="p-3 border-t border-[#E6E8EC] space-y-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Avatar size="sm">
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-medium text-[#232323] truncate">{state.userName}</div>
            <div className="text-[10px] text-[#777E90] truncate">{state.email}</div>
          </div>
        </div>
        <div className="pt-1 flex items-center justify-between">
          <AppLogo size={24} />
        </div>
      </div>
    </div>
  )

  return (
    <ScalablyUIProvider>
      <div
        className={`w-full max-w-none min-h-screen bg-[#F8FAFF] text-[#232323] flex min-w-0 ${
          isJa ? "font-['Noto_Sans_JP',sans-serif]" : "font-['Poppins',sans-serif]"
        }`}
      >
        {!isMobile && (
          <aside
            className={`${
              collapsed ? 'w-[60px]' : isTablet ? 'w-[200px]' : 'w-[232px]'
            } shrink-0 bg-white border-r border-[#E6E8EC] flex flex-col`}
          >
            {collapsed ? (
              <div className="flex flex-col items-center py-3 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCollapsed(false)}
                  className="!h-7 !w-8 !p-0"
                >
                  →
                </Button>
                {PORTAL_NAV.map((item) => (
                  <Button
                    key={item.id}
                    variant="text"
                    onClick={() => navigateLabFlow(item.id)}
                    className={`!h-8 !w-9 !p-0 !border-0 ${
                      item.id === frameId ? '!bg-[#E1EAF8]' : '!bg-transparent'
                    }`}
                  >
                    <NavIcon kind={item.icon} active={item.id === frameId} />
                  </Button>
                ))}
              </div>
            ) : (
              renderSidebarNav(false)
            )}
          </aside>
        )}

        <main
          className={`flex-1 min-w-0 ${
            isMobile ? 'px-2.5 py-3' : isTablet ? 'p-4' : 'px-7 py-5'
          }`}
        >
          <div className="w-full max-w-5xl mx-auto space-y-3.5 min-w-0">
            {isMobile && (
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E6E8EC]">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMobileMenuOpen(true)}
                  className="!h-7 !px-2.5 !text-[12px]"
                >
                  {isJa ? 'メニュー' : 'Menu'}
                </Button>
                <div className="flex items-center gap-1.5 min-w-0">
                  {backTarget && (
                    <Button
                      variant="text"
                      size="sm"
                      onClick={() => navigateLabFlow(backTarget)}
                      leftIcon={<ArrowLeftIcon className="w-3.5 h-3.5 text-[#232323]" />}
                      className="!border-0 !bg-transparent !text-[#232323] !px-1 !h-7 text-[12px]"
                    >
                      {backLabel || (isJa ? '戻る' : 'Back')}
                    </Button>
                  )}
                  {rightAction}
                </div>
              </div>
            )}

            {!isMobile && (backTarget || rightAction) && (
              <div className="flex items-center justify-between gap-2 min-w-0">
                <div>
                  {backTarget && (
                    <Button
                      variant="text"
                      size="sm"
                      onClick={() => navigateLabFlow(backTarget)}
                      leftIcon={<ArrowLeftIcon className="w-4 h-4 text-[#232323]" />}
                      className="!border-0 !bg-transparent !text-[#232323] !px-0 !h-7 text-[13px] font-medium"
                    >
                      {backLabel || (isJa ? '戻る' : 'Back')}
                    </Button>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">{rightAction}</div>
              </div>
            )}

            {apiStrip}

            <div className="min-w-0">
              <h1
                className={`font-medium tracking-tight text-[#232323] ${
                  isMobile ? 'text-[18px]' : 'text-[20px]'
                }`}
              >
                {title}
              </h1>
              {subtitle && (
                <p className="text-[12px] text-[#777E90] mt-0.5 leading-relaxed">{subtitle}</p>
              )}
            </div>

            {children}
          </div>
        </main>

        {mobileMenuOpen && (
          <LabModal onClose={() => setMobileMenuOpen(false)}>
            <div className="bg-white border border-[#E6E8EC] rounded-lg w-full max-w-[340px] max-h-[80vh] overflow-y-auto p-3">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#E6E8EC]">
                <span className="text-[13px] font-medium text-[#232323]">
                  E2E API Suite
                </span>
                <Button
                  variant="text"
                  size="sm"
                  onClick={() => setMobileMenuOpen(false)}
                  className="!h-7 !px-2 !text-[12px]"
                >
                  {isJa ? '閉じる' : 'Close'}
                </Button>
              </div>
              {renderSidebarNav(true)}
            </div>
          </LabModal>
        )}
      </div>
    </ScalablyUIProvider>
  )
}
