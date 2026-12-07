import React, { useState } from 'react'
import {
  AppLogo,
  ArrowLeftIcon,
  Avatar,
  AvatarFallback,
  BellIcon,
  Button,
  Card,
  CloseIcon,
  DigitalCardIcon,
  EyeIcon,
  FilterIcon,
  GlobeIcon,
  HomeIcon,
  IconButton,
  LinkIcon,
  ListIcon,
  Logo,
  MessageIcon,
  PlusIcon,
  ScalablyUIProvider,
  SearchInput,
  SettingsIcon,
  ShoppingBagIcon,
  SocialCampaignIcon,
  StatusBadge,
  StoreIcon,
  TabItem,
  ToNextIcon,
  ToPreviousIcon,
  UsersIcon
} from '@scalably/ui'
import { LabModal } from './labPortal'
import { useLabLocale } from './labLocale'
import { navigateLabFlow } from './labFlowNav'
import { useArtboardDevice } from './useArtboardDevice'

export interface ProjectCommunity {
  id: string
  name: string
  initials?: string
  avatarUrl?: string
  accentBg?: string
}

export interface ProjectNavItem {
  key: string
  labelEn: string
  labelJa: string
  icon:
    | 'home'
    | 'passes'
    | 'store'
    | 'members'
    | 'orders'
    | 'links'
    | 'marketing'
    | 'campaign'
    | 'portal'
    | 'preview'
    | 'settings'
    | 'bell'
  frameId?: string
  badge?: string | number
}

export interface ProjectNavSection {
  id: string
  titleEn?: string
  titleJa?: string
  items: ProjectNavItem[]
}

export const DEFAULT_PROJECT_COMMUNITIES: ProjectCommunity[] = [
  { id: 'lumaris', name: 'Lumaris', initials: 'LM', accentBg: '#36499B' },
  { id: 'innovative', name: 'Innovative Tech', initials: 'IT', accentBg: '#1F3A5F' },
  { id: 'creators', name: 'Tokyo Creators', initials: 'TC', accentBg: '#274C77' }
]

export const DEFAULT_PROJECT_NAV_SECTIONS: ProjectNavSection[] = [
  {
    id: 'top',
    items: [{ key: 'home', labelEn: 'Home', labelJa: 'ホーム', icon: 'home' }]
  },
  {
    id: 'members-products',
    titleEn: 'Members & Products',
    titleJa: 'メンバー・商品',
    items: [
      { key: 'passes', labelEn: 'Passes', labelJa: 'パス', icon: 'passes' },
      { key: 'store', labelEn: 'Store', labelJa: 'ストア', icon: 'store' },
      { key: 'members', labelEn: 'Members', labelJa: 'メンバー', icon: 'members' },
      { key: 'orders', labelEn: 'Orders', labelJa: '注文履歴', icon: 'orders' }
    ]
  },
  {
    id: 'marketing',
    titleEn: 'Marketing',
    titleJa: 'マーケティング',
    items: [
      { key: 'links', labelEn: 'Tracking Links', labelJa: '計測リンク', icon: 'links' },
      { key: 'marketing', labelEn: 'Direct Marketing', labelJa: 'ダイレクト配信', icon: 'marketing' },
      { key: 'campaign', labelEn: 'Campaign', labelJa: 'キャンペーン', icon: 'campaign' },
      { key: 'portal', labelEn: 'Portal', labelJa: 'ポータル', icon: 'portal' }
    ]
  },
  {
    id: 'footer',
    items: [
      { key: 'preview', labelEn: 'View as Member', labelJa: 'メンバー表示', icon: 'preview' },
      { key: 'settings', labelEn: 'Group Settings', labelJa: 'グループ設定', icon: 'settings' }
    ]
  }
]

function ProjectNavIcon({
  kind,
  active
}: {
  kind: ProjectNavItem['icon']
  active: boolean
}) {
  const cls = `w-4 h-4 shrink-0 ${active ? 'text-[#36499B]' : 'text-[#777E90]'}`
  switch (kind) {
    case 'home':
      return <HomeIcon className={cls} />
    case 'passes':
      return <DigitalCardIcon className={cls} />
    case 'store':
      return <StoreIcon className={cls} />
    case 'members':
      return <UsersIcon className={cls} />
    case 'orders':
      return <ShoppingBagIcon className={cls} />
    case 'links':
      return <LinkIcon className={cls} />
    case 'marketing':
      return <MessageIcon className={cls} />
    case 'campaign':
      return <SocialCampaignIcon className={cls} />
    case 'portal':
      return <GlobeIcon className={cls} />
    case 'preview':
      return <EyeIcon className={cls} />
    case 'settings':
      return <SettingsIcon className={cls} />
    case 'bell':
      return <BellIcon className={cls} />
  }
}

export interface ScalablyProjectSidebarShellProps {
  /** Active nav key inside the canonical Scalably sidebar (e.g. 'passes', 'store', 'campaign'). */
  activeNavKey: string
  /** Optional custom nav sections. Omit to preserve exact product navigation structure. */
  sections?: ProjectNavSection[]
  /** Optional click handler for nav items; automatically calls navigateLabFlow(item.frameId) if item.frameId is set. */
  onSelectNav?: (item: ProjectNavItem) => void
  /** Leftmost multi-community switcher rail items. */
  communities?: ProjectCommunity[]
  activeCommunityId?: string
  onSelectCommunity?: (community: ProjectCommunity) => void
  onCreateCommunity?: () => void
  /** Page header metadata rendered above main content when provided. */
  title?: React.ReactNode
  subtitle?: React.ReactNode
  backLabel?: string
  onBack?: () => void
  headerRight?: React.ReactNode
  /** Optional top hero/banner above page controls (matches live Community Hub banner). */
  topBanner?: React.ReactNode
  /** Background surface of the content column. Defaults to '#F8FAFF'. */
  surface?: 'tinted' | 'white'
  /** Optional container max-width constraint inside main pane. */
  contentMaxWidthClassName?: string
  children: React.ReactNode
}

/**
 * Canonical Scalably Project Workspace Shell.
 *
 * Strictly preserves the live Scalably product layout:
 * - Far-left 68px community avatar rail
 * - 228px navigation sidebar (collapsible on tablet/desktop, drawer modal on 390px mobile)
 * - Bottom @scalably/ui AppLogo anchor
 * - Responsive artboard measurement via useArtboardDevice (zero browser media-query leaks)
 * - Global useLabLocale() only (never renders inline per-screen EN/JA toggle)
 */
export function ScalablyProjectSidebarShell({
  activeNavKey,
  sections = DEFAULT_PROJECT_NAV_SECTIONS,
  onSelectNav,
  communities = DEFAULT_PROJECT_COMMUNITIES,
  activeCommunityId = communities[0]?.id ?? 'lumaris',
  onSelectCommunity,
  onCreateCommunity,
  title,
  subtitle,
  backLabel,
  onBack,
  headerRight,
  topBanner,
  surface = 'tinted',
  contentMaxWidthClassName = 'max-w-6xl',
  children
}: ScalablyProjectSidebarShellProps) {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'

  const [collapsed, setCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [selectedCommunityId, setSelectedCommunityId] = useState(activeCommunityId)

  const currentCommunity =
    communities.find((c) => c.id === (onSelectCommunity ? activeCommunityId : selectedCommunityId)) ??
    communities[0]

  const handleNavClick = (item: ProjectNavItem, closeMobile?: boolean) => {
    if (closeMobile) setMobileMenuOpen(false)
    if (onSelectNav) {
      onSelectNav(item)
    }
    if (item.frameId) {
      navigateLabFlow(item.frameId)
    }
  }

  const handleCommunityPick = (community: ProjectCommunity) => {
    setSelectedCommunityId(community.id)
    onSelectCommunity?.(community)
  }

  const renderCommunityRail = (compact = false) => (
    <div
      className={`${
        compact ? 'flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#E6E8EC]' : 'w-[68px] shrink-0 bg-white border-r border-[#E6E8EC] flex flex-col items-center justify-between py-3'
      }`}
    >
      <div className={compact ? 'flex items-center gap-2' : 'flex flex-col items-center gap-2.5'}>
        {!compact && (
          <IconButton
            icon={<UsersIcon className="w-4 h-4 text-[#777E90]" />}
            aria-label={isJa ? 'コミュニティ一覧' : 'All communities'}
            variant="outline"
            size="md"
            shape="circle"
            onClick={() => handleNavClick({ key: 'home', labelEn: 'Home', labelJa: 'ホーム', icon: 'home' })}
            className="!border-[#E6E8EC]"
          />
        )}
        {communities.map((comm) => {
          const active = comm.id === currentCommunity?.id
          return (
            <Button
              key={comm.id}
              variant="text"
              size="sm"
              onClick={() => handleCommunityPick(comm)}
              className={`!p-0 !border-0 !bg-transparent !h-10 !w-10 !min-w-0 !rounded-full transition-shadow ${
                active ? 'ring-2 ring-[#36499B] ring-offset-2' : 'opacity-85 hover:opacity-100'
              }`}
              aria-label={comm.name}
            >
              <Avatar size="md">
                {comm.avatarUrl ? (
                  <img src={comm.avatarUrl} alt={comm.name} className="w-full h-full object-cover" />
                ) : (
                  <AvatarFallback
                    style={{
                      backgroundColor: comm.accentBg ?? '#36499B',
                      color: '#FFFFFF'
                    }}
                  >
                    {comm.initials ?? comm.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                )}
              </Avatar>
            </Button>
          )
        })}
        {onCreateCommunity && (
          <IconButton
            icon={<PlusIcon className="w-4 h-4 text-[#777E90]" />}
            aria-label={isJa ? '新規コミュニティ' : 'Create community'}
            variant="outline"
            size="md"
            shape="circle"
            onClick={onCreateCommunity}
            className="!border-[#E6E8EC]"
          />
        )}
      </div>

      {!compact && (
        <IconButton
          icon={<MessageIcon className="w-4 h-4 text-[#777E90]" />}
          aria-label={isJa ? 'メッセージ' : 'Messages'}
          variant="outline"
          size="md"
          shape="circle"
          className="!border-[#E6E8EC]"
        />
      )}
    </div>
  )

  const renderMenuColumn = (inModal: boolean) => (
    <div className="flex flex-col flex-1 min-h-0 bg-white">
      {!inModal && (
        <div className="px-3 py-3 border-b border-[#E6E8EC] flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1 border border-[#E6E8EC] rounded-md px-2.5 py-1.5 bg-[#FFFFFF]">
            <div className="text-[12px] font-medium text-[#232323] truncate">
              {currentCommunity?.name ?? 'Lumaris'}
            </div>
          </div>
          <IconButton
            icon={
              collapsed ? (
                <ToNextIcon className="w-4 h-4 text-[#777E90]" />
              ) : (
                <ToPreviousIcon className="w-4 h-4 text-[#777E90]" />
              )
            }
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed((prev) => !prev)}
          />
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
        {sections.map((section, idx) => (
          <div
            key={section.id}
            className={idx > 0 ? 'pt-3 border-t border-[#E6E8EC] space-y-1' : 'space-y-1'}
          >
            {(section.titleEn || section.titleJa) && (
              <div className="px-2 pb-1 text-[11px] font-medium text-[#777E90] truncate">
                {isJa ? section.titleJa ?? section.titleEn : section.titleEn ?? section.titleJa}
              </div>
            )}
            {section.items.map((item) => {
              const active = item.key === activeNavKey
              return (
                <Button
                  key={item.key}
                  variant="text"
                  onClick={() => handleNavClick(item, inModal)}
                  className={`w-full !justify-start !h-9 !px-2.5 !text-[13px] !rounded-md !border-0 gap-2.5 ${
                    active
                      ? '!bg-[#E1EAF8] !text-[#36499B] !font-medium'
                      : '!bg-transparent !text-[#232323] hover:!bg-[#F8FAFF] !font-normal'
                  }`}
                >
                  <ProjectNavIcon kind={item.icon} active={active} />
                  <span className="truncate flex-1 text-left">
                    {isJa ? item.labelJa : item.labelEn}
                  </span>
                  {item.badge !== undefined && (
                    <StatusBadge status="info" variant="soft" size="sm">
                      {item.badge}
                    </StatusBadge>
                  )}
                </Button>
              )
            })}
          </div>
        ))}
      </div>

      <div className="px-3.5 py-2.5 border-t border-[#E6E8EC] space-y-2.5">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <Avatar size="sm">
              <AvatarFallback
                style={{
                  backgroundColor: currentCommunity?.accentBg ?? '#36499B',
                  color: '#FFFFFF'
                }}
              >
                {currentCommunity?.initials ?? 'LM'}
              </AvatarFallback>
            </Avatar>
            <span className="text-[12px] font-medium text-[#232323] truncate">
              {currentCommunity?.name ?? 'Lumaris'}
            </span>
          </div>
          <IconButton
            icon={<BellIcon className="w-4 h-4 text-[#777E90]" />}
            aria-label={isJa ? '通知' : 'Notifications'}
            variant="ghost"
            size="sm"
          />
        </div>
        <div className="pt-1 flex items-center justify-start">
          <Logo variant="membership" width={116} height={24} />
        </div>
      </div>
    </div>
  )

  return (
    <ScalablyUIProvider>
      <div
        ref={containerRef}
        className={`w-full max-w-none min-h-screen flex min-w-0 ${
          surface === 'white' ? 'bg-white' : 'bg-[#F8FAFF]'
        } text-[#232323] ${isJa ? "font-['Noto_Sans_JP',sans-serif]" : "font-['Poppins',sans-serif]"}`}
      >
        {!isMobile && (
          <aside className="shrink-0 flex bg-white">
            {renderCommunityRail(false)}
            <div
              className={`${
                collapsed ? 'w-[60px]' : isTablet ? 'w-[200px]' : 'w-[228px]'
              } shrink-0 border-r border-[#E6E8EC] flex flex-col bg-white`}
            >
              {collapsed ? (
                <div className="flex flex-col items-center py-3 gap-2 flex-1">
                  <IconButton
                    icon={<ToNextIcon className="w-4 h-4 text-[#777E90]" />}
                    aria-label="Expand sidebar"
                    variant="outline"
                    size="sm"
                    onClick={() => setCollapsed(false)}
                  />
                  {sections.flatMap((s) => s.items).map((item) => {
                    const active = item.key === activeNavKey
                    return (
                      <IconButton
                        key={item.key}
                        icon={<ProjectNavIcon kind={item.icon} active={active} />}
                        aria-label={isJa ? item.labelJa : item.labelEn}
                        variant={active ? 'subtle' : 'ghost'}
                        size="sm"
                        onClick={() => handleNavClick(item)}
                        className={active ? '!bg-[#E1EAF8]' : ''}
                      />
                    )
                  })}
                </div>
              ) : (
                renderMenuColumn(false)
              )}
            </div>
          </aside>
        )}

        <main className="flex-1 min-w-0 flex flex-col">
          {isMobile && (
            <div className="sticky top-0 z-20 bg-white border-b border-[#E6E8EC] px-2.5 py-2 flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMobileMenuOpen(true)}
                  leftIcon={<ListIcon className="w-3.5 h-3.5 text-[#232323]" />}
                  className="!h-7 !px-2 !text-[12px] rounded-md shrink-0"
                >
                  {isJa ? 'メニュー' : 'Menu'}
                </Button>
                <span className="text-[13px] font-medium text-[#232323] truncate">
                  {currentCommunity?.name ?? 'Scalably'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {onBack && (
                  <Button
                    variant="text"
                    size="sm"
                    onClick={onBack}
                    leftIcon={<ArrowLeftIcon className="w-3.5 h-3.5 text-[#232323]" />}
                    className="!h-7 !px-1.5 !border-0 !text-[#232323] !text-[12px]"
                  >
                    {backLabel ?? (isJa ? '戻る' : 'Back')}
                  </Button>
                )}
              </div>
            </div>
          )}

          <div
            className={`w-full ${contentMaxWidthClassName} mx-auto min-w-0 ${
              isMobile ? 'px-2.5 py-3 space-y-3' : isTablet ? 'p-4 space-y-4' : 'px-7 py-5 space-y-4'
            }`}
          >
            {!isMobile && (onBack || title || headerRight) && (
              <div className="flex items-start justify-between gap-4 min-w-0">
                <div className="min-w-0 flex-1 space-y-1">
                  {onBack && (
                    <Button
                      variant="text"
                      size="sm"
                      onClick={onBack}
                      leftIcon={<ArrowLeftIcon className="w-4 h-4 text-[#232323]" />}
                      className="!h-7 !px-0 !border-0 !bg-transparent !text-[#232323] !text-[13px] font-medium"
                    >
                      {backLabel ?? (isJa ? '戻る' : 'Back')}
                    </Button>
                  )}
                  {title && (
                    <h1 className="text-[20px] font-medium tracking-tight text-[#232323] leading-snug">
                      {title}
                    </h1>
                  )}
                  {subtitle && (
                    <p className="text-[12px] text-[#777E90] leading-relaxed">{subtitle}</p>
                  )}
                </div>
                {headerRight && (
                  <div className="flex items-center gap-2 shrink-0 flex-wrap pt-0.5">{headerRight}</div>
                )}
              </div>
            )}

            {isMobile && (title || subtitle || headerRight) && (
              <div className="min-w-0 space-y-2.5">
                {(title || subtitle) && (
                  <div className="min-w-0">
                    {title && (
                      <h1 className="text-[18px] font-medium tracking-tight text-[#232323] leading-snug">
                        {title}
                      </h1>
                    )}
                    {subtitle && (
                      <p className="text-[12px] text-[#777E90] mt-0.5 leading-relaxed">{subtitle}</p>
                    )}
                  </div>
                )}
                {headerRight && (
                  <div className="flex flex-wrap items-center gap-2 min-w-0">{headerRight}</div>
                )}
              </div>
            )}

            {topBanner}
            {children}
          </div>
        </main>

        {mobileMenuOpen && (
          <LabModal onClose={() => setMobileMenuOpen(false)}>
            <div className="bg-white border border-[#E6E8EC] rounded-lg w-full max-w-[340px] max-h-[82vh] overflow-y-auto p-3">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#E6E8EC]">
                <AppLogo size={22} />
                <IconButton
                  icon={<CloseIcon className="w-4 h-4 text-[#777E90]" />}
                  aria-label={isJa ? '閉じる' : 'Close'}
                  variant="ghost"
                  size="sm"
                  onClick={() => setMobileMenuOpen(false)}
                />
              </div>
              {renderCommunityRail(true)}
              <div className="mt-2">{renderMenuColumn(true)}</div>
            </div>
          </LabModal>
        )}
      </div>
    </ScalablyUIProvider>
  )
}

export interface ProjectTabSpec {
  key: string
  label: React.ReactNode
  badge?: string | number
  icon?: React.ReactNode
  disabled?: boolean
}

export interface ScalablyProjectTabsProps {
  tabs: ProjectTabSpec[]
  activeKey: string
  onChange: (key: string) => void
  action?: React.ReactNode
  className?: string
}

/**
 * Canonical Scalably Underline Tabs built on `@scalably/ui` `<TabItem>`.
 * Replaces raw HTML tab buttons so active underline indicator, spacing, and typography
 * stay identical across every screen.
 */
export function ScalablyProjectTabs({
  tabs,
  activeKey,
  onChange,
  action,
  className = ''
}: ScalablyProjectTabsProps) {
  const activeIdx = Math.max(
    0,
    tabs.findIndex((t) => t.key === activeKey)
  )

  return (
    <div className={`w-full min-w-0 ${className}`}>
      <TabItem
        items={tabs.map((tab) => ({
          key: tab.key,
          title: tab.label,
          badge: tab.badge,
          icon: tab.icon,
          disabled: tab.disabled
        }))}
        activeTab={activeIdx}
        onChange={(index) => {
          const picked = tabs[index]
          if (picked) onChange(picked.key)
        }}
        oneView
        dense
        action={action}
        tabListClassName="border-b border-[#E6E8EC]"
        tabContentClassName="!hidden"
      />
    </div>
  )
}

export interface ScalablyProjectSearchProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  onSearch?: (value: string) => void
  onOpenFilter?: () => void
  filterAriaLabel?: string
  className?: string
  disabled?: boolean
}

/**
 * Canonical Scalably Search Bar built strictly on `@scalably/ui` `<SearchInput>`
 * with optional `@scalably/ui` filter `<IconButton>`.
 */
export function ScalablyProjectSearch({
  value,
  onChange,
  placeholder,
  onSearch,
  onOpenFilter,
  filterAriaLabel = 'Filter',
  className = '',
  disabled = false
}: ScalablyProjectSearchProps) {
  return (
    <div className={`flex items-center gap-2 min-w-0 ${className}`}>
      <div className="flex-1 min-w-0">
        <SearchInput
          variant="full"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onSearch={onSearch}
          placeholder={placeholder}
          clearable
          disabled={disabled}
          containerClassName="w-full"
        />
      </div>
      {onOpenFilter && (
        <IconButton
          icon={<FilterIcon className="w-4 h-4 text-[#36499B]" />}
          aria-label={filterAriaLabel}
          variant="outline"
          size="md"
          onClick={onOpenFilter}
          className="!border-[#E6E8EC] !bg-white !rounded-md shrink-0"
        />
      )}
    </div>
  )
}

export interface ScalablyProjectCardProps {
  title?: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
  footer?: React.ReactNode
  media?: React.ReactNode
  interactive?: boolean
  onClick?: () => void
  className?: string
  contentClassName?: string
  children?: React.ReactNode
}

/**
 * Canonical Scalably Surface Card built on `@scalably/ui` `<Card>`.
 * Enforces crisp 1px `#E6E8EC` hairline border, `rounded-lg` (8px), and clean spacing
 * without bubble rounding (`rounded-2xl`) or generic shadows.
 */
export function ScalablyProjectCard({
  title,
  description,
  action,
  footer,
  media,
  interactive = false,
  onClick,
  className = '',
  contentClassName = '',
  children
}: ScalablyProjectCardProps) {
  return (
    <Card
      variant={interactive || onClick ? 'interactive' : 'default'}
      interactive={interactive || Boolean(onClick)}
      onClick={onClick}
      className={`!rounded-lg !border !border-[#E6E8EC] !bg-white !shadow-none min-w-0 ${className}`}
    >
      {media}
      {(title || description || action) && (
        <Card.Header action={action} className="!px-4 !pt-3.5 !pb-2">
          {title && (
            <Card.Title className="!text-[14px] !font-medium !text-[#232323]">
              {title}
            </Card.Title>
          )}
          {description && (
            <Card.Description className="!text-[12px] !text-[#777E90]">
              {description}
            </Card.Description>
          )}
        </Card.Header>
      )}
      {children !== undefined && (
        <Card.Content className={`!px-4 !py-3 ${contentClassName}`}>{children}</Card.Content>
      )}
      {footer && (
        <Card.Footer className="!px-4 !pb-3.5 !pt-2 border-t border-[#E6E8EC]">
          {footer}
        </Card.Footer>
      )}
    </Card>
  )
}
