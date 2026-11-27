import React, { useState } from 'react'
import {
  Alert,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  CartIcon,
  DeleteIcon,
  Logo,
  MinusIcon,
  PlusIcon,
  ScalablyIcon,
  StoreIcon
} from '@scalably/ui'
import { LabModal } from './labPortal'
import { navigateLabFlow } from './labFlowNav'
import { useLabLocale } from './labLocale'
import {
  STORE_PRODUCTS,
  useStoreJourneyState,
  type StoreCategory,
  type StoreFrameId
} from './storeJourneyState'

const STORE_NAV: Array<{
  id: StoreFrameId
  labelEn: string
  labelJa: string
}> = [
  { id: 'flow-store-catalog', labelEn: 'Product Catalog', labelJa: '商品一覧ストア' },
  { id: 'flow-store-detail', labelEn: 'Product Detail', labelJa: '商品詳細' },
  { id: 'flow-store-login', labelEn: 'Account / Switch User', labelJa: 'アカウント切替' }
]

const CATEGORIES: Array<{
  id: StoreCategory
  labelEn: string
  labelJa: string
}> = [
  { id: 'all', labelEn: 'All Products', labelJa: 'すべて' },
  { id: 'apparel', labelEn: 'Apparel', labelJa: 'アパレル' },
  { id: 'coffee', labelEn: 'Specialty Coffee', labelJa: 'コーヒー豆' },
  { id: 'accessories', labelEn: 'Desk & Gear', labelJa: 'ギア・雑貨' }
]

interface Props {
  activeFrame: StoreFrameId
  isMobile: boolean
  isTablet: boolean
  children: React.ReactNode
}

/**
 * Sidebar-first Scalably Store Shell for Store & Detail screens.
 * No sticky top bar + Logo on web; Logo sits cleanly in the left sidebar footer.
 */
export function StoreJourneyShell({ activeFrame, isMobile, isTablet, children }: Props) {
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, cartCount, cartTotal, update } = useStoreJourneyState()

  const [collapsed, setCollapsed] = useState(isTablet)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutDone, setCheckoutDone] = useState(false)

  const initials = state.userName
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'KS'

  const renderMenu = (inModal: boolean) => (
    <div className="flex flex-col flex-1 min-h-0">
      {!inModal && (
        <div className="border-b border-[#E6E8EC] py-2.5 px-2 flex items-center justify-between gap-1.5">
          <div className="px-2 py-1.5 bg-[#F8FAFF] border border-[#E6E8EC] rounded-md flex-1 min-w-0">
            <p className="text-[12px] font-medium text-[#232323] truncate">
              {isJa ? 'Lumaris 公式ストア' : 'Lumaris Member Store'}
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
        {/* Store Navigation */}
        <div className="pb-2 border-b border-[#E6E8EC] space-y-0.5">
          <div className="flex items-center justify-between px-2 py-1">
            <span className="text-[12px] font-medium text-[#232323]">
              {isJa ? 'ストア画面' : 'Storefront'}
            </span>
            <StoreIcon className="w-3.5 h-3.5 text-[#777E90]" />
          </div>
          {STORE_NAV.map((nav) => {
            const isAct = nav.id === activeFrame
            return (
              <Button
                key={nav.id}
                variant="text"
                onClick={() => {
                  if (inModal) setMobileNavOpen(false)
                  navigateLabFlow(nav.id)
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
                <span className="truncate">{isJa ? nav.labelJa : nav.labelEn}</span>
              </Button>
            )
          })}
        </div>

        {/* Category Filter Shortcut */}
        <div className="pb-2 border-b border-[#E6E8EC] space-y-0.5">
          <span className="block px-2 py-1 text-[12px] font-medium text-[#232323]">
            {isJa ? 'カテゴリ' : 'Categories'}
          </span>
          {CATEGORIES.map((cat) => {
            const isAct = state.category === cat.id
            return (
              <Button
                key={cat.id}
                variant="text"
                onClick={() => {
                  update((prev) => ({ ...prev, category: cat.id }))
                  if (inModal) setMobileNavOpen(false)
                  if (activeFrame !== 'flow-store-catalog') {
                    navigateLabFlow('flow-store-catalog')
                  }
                }}
                className={`w-full !justify-between !h-8 !px-2 !text-[12px] !rounded-md !border-0 ${
                  isAct
                    ? '!bg-[#F2F6FC] !text-[#36499B] !font-medium'
                    : '!bg-transparent !text-[#777E90] hover:!bg-[#F8FAFF] hover:!text-[#232323] !font-normal'
                }`}
              >
                <span className="truncate">{isJa ? cat.labelJa : cat.labelEn}</span>
                {isAct && <span className="w-1.5 h-1.5 rounded-full bg-[#36499B] shrink-0" />}
              </Button>
            )
          })}
        </div>

        {/* Cart Summary Trigger */}
        <div className="px-1">
          <Button
            variant="outline"
            onClick={() => {
              if (inModal) setMobileNavOpen(false)
              setCartOpen(true)
            }}
            leftIcon={<CartIcon className="w-3.5 h-3.5 text-[#36499B]" />}
            className="w-full !justify-between !h-9 !px-2.5 !text-[12px] rounded-md border-[#E6E8EC] text-[#232323]"
          >
            <span>{isJa ? 'カートを見る' : 'Shopping Cart'}</span>
            <Badge className="rounded bg-[#E1EAF8] text-[#36499B] border-0 px-1.5 py-0 text-[11px] font-medium">
              {cartCount}
            </Badge>
          </Button>
        </div>
      </div>

      {/* Logged-in User Profile at Bottom */}
      <div className="px-2.5 py-2.5 border-t border-[#E6E8EC] flex items-center gap-2">
        <Avatar className="h-7 w-7 shrink-0">
          <AvatarFallback className="bg-[#36499B] text-white text-[10px] font-medium">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-medium text-[#232323] truncate">{state.userName}</p>
          <p className="text-[10px] text-[#777E90] truncate">{state.userEmail}</p>
        </div>
      </div>
    </div>
  )

  return (
    <div
      className="w-full max-w-full min-w-0 min-h-screen bg-[#F8FAFF] text-[#232323] flex"
      style={{ fontFamily: 'Poppins, "Noto Sans JP", sans-serif' }}
    >
      {/* Desktop / Tablet Sidebar-First Chrome */}
      {!isMobile && (
        <aside
          className={`shrink-0 bg-white border-r border-[#E6E8EC] flex transition-all duration-200 ${
            collapsed ? 'w-[64px]' : isTablet ? 'w-[248px]' : 'w-[276px]'
          }`}
        >
          {/* Community Rail */}
          <div className="w-[64px] shrink-0 border-r border-[#E6E8EC] py-3 flex flex-col items-center justify-between bg-white">
            <div className="flex flex-col items-center gap-2.5 w-full">
              {collapsed && (
                <Button
                  variant="text"
                  size="icon"
                  aria-label={isJa ? 'メニューを開く' : 'Expand sidebar'}
                  onClick={() => setCollapsed(false)}
                  className="!h-8 !w-8 !p-0 !border-0 hover:!bg-[#F2F6FC] mb-1"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#232323" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m13 17 5-5-5-5" />
                    <path d="m6 17 5-5-5-5" />
                  </svg>
                </Button>
              )}

              {[
                { abbr: 'LU', label: 'Lumaris Store', active: true },
                { abbr: 'PN', label: 'Pure Nature', active: false },
                { abbr: 'GS', label: 'Gold Craft', active: false }
              ].map((comm) => (
                <Button
                  key={comm.abbr}
                  variant="text"
                  title={comm.label}
                  onClick={() => {
                    if (collapsed) setCollapsed(false)
                  }}
                  className={`!h-10 !w-10 !p-0 !rounded-full !border ${
                    comm.active
                      ? '!border-[#36499B] !bg-[#E1EAF8] !text-[#36499B]'
                      : '!border-[#E6E8EC] !bg-[#F8FAFF] !text-[#777E90] hover:!border-[#36499B]/40'
                  }`}
                >
                  <span className="text-[11px] font-medium">{comm.abbr}</span>
                </Button>
              ))}
            </div>

            {collapsed && (
              <div className="pt-2 flex flex-col items-center">
                <ScalablyIcon className="w-5 h-5" />
              </div>
            )}
          </div>

          {!collapsed && (
            <div className="flex-1 min-w-0 flex flex-col bg-white">
              {renderMenu(false)}
              <div className="px-3 py-1.5 border-t border-[#E6E8EC] flex items-center justify-between bg-[#F8FAFF]">
                <div className="scale-75 origin-left">
                  <Logo variant="app" />
                </div>
                <span className="text-[10px] text-[#777E90]">Store</span>
              </div>
            </div>
          )}
        </aside>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 max-w-full flex flex-col">
        <div
          className={`w-full max-w-full min-w-0 flex-1 ${
            isMobile ? 'px-2 py-2' : isTablet ? 'px-4 py-4' : 'px-6 py-5 max-w-6xl'
          }`}
        >
          {/* Compact Mobile Utility Strip (Menu + Cart trigger — no sticky header + Logo) */}
          {isMobile && activeFrame === 'flow-store-catalog' && (
            <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#E6E8EC] min-w-0">
              <Button
                variant="text"
                onClick={() => setMobileNavOpen(true)}
                leftIcon={<StoreIcon className="w-3.5 h-3.5 text-[#36499B]" />}
                style={{ minHeight: 32 }}
                className="!h-8 !px-1.5 !border-0 !bg-transparent !text-[#232323] text-[12px] font-medium min-w-0"
              >
                <span className="truncate">
                  {isJa ? 'Lumaris ストアメニュー' : 'Store Menu'}
                </span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCartOpen(true)}
                leftIcon={<CartIcon className="w-3.5 h-3.5 text-[#36499B]" />}
                style={{ minHeight: 32 }}
                className="!h-8 !px-2.5 !text-[12px] rounded-md border-[#E6E8EC] text-[#232323] shrink-0"
              >
                {isJa ? 'カート' : 'Cart'} ({cartCount})
              </Button>
            </div>
          )}

          {children}
        </div>
      </main>

      {/* Mobile Navigation Modal */}
      <LabModal
        isOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        title={isJa ? 'ストアメニュー' : 'Store Navigation'}
      >
        <div className="p-2">{renderMenu(true)}</div>
      </LabModal>

      {/* Interactive Cart Drawer Modal */}
      <LabModal
        isOpen={cartOpen}
        onClose={() => {
          setCartOpen(false)
          setCheckoutDone(false)
        }}
        title={isJa ? `ショッピングカート (${cartCount})` : `Shopping Cart (${cartCount})`}
      >
        <div className="p-4 space-y-3 font-['Poppins','Noto_Sans_JP',sans-serif]">
          {checkoutDone ? (
            <Alert status="success" variant="soft" size="sm">
              {isJa
                ? '注文リクエストを受け付けました（デモ完了）。'
                : 'Order request submitted successfully for your member account.'}
            </Alert>
          ) : state.cart.length === 0 ? (
            <p className="text-[13px] text-[#777E90] py-4 text-center">
              {isJa ? 'カートに商品は入っていません。' : 'Your cart is currently empty.'}
            </p>
          ) : (
            <div className="divide-y divide-[#E6E8EC] border-t border-b border-[#E6E8EC]">
              {state.cart.map((item) => {
                const prod = STORE_PRODUCTS.find((p) => p.id === item.productId)
                if (!prod) return null
                return (
                  <div key={`${item.productId}-${item.variant}`} className="py-2.5 flex items-center justify-between gap-2 min-w-0">
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-[#232323] truncate">
                        {isJa ? prod.nameJa : prod.nameEn}
                      </p>
                      <p className="text-[11px] text-[#777E90]">
                        {item.variant} · ¥{prod.memberPrice.toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="inline-flex items-center border border-[#E6E8EC] rounded-md bg-white">
                        <Button
                          variant="text"
                          size="sm"
                          aria-label="Decrease"
                          onClick={() =>
                            update((prev) => ({
                              ...prev,
                              cart: prev.cart.map((c) =>
                                c.productId === item.productId && c.variant === item.variant
                                  ? { ...c, qty: Math.max(1, c.qty - 1) }
                                  : c
                              )
                            }))
                          }
                          className="!h-7 !w-7 !p-0 !border-0 text-[#232323]"
                        >
                          <MinusIcon className="w-3 h-3" />
                        </Button>
                        <span className="w-7 text-center text-[12px] font-medium text-[#232323]">
                          {item.qty}
                        </span>
                        <Button
                          variant="text"
                          size="sm"
                          aria-label="Increase"
                          onClick={() =>
                            update((prev) => ({
                              ...prev,
                              cart: prev.cart.map((c) =>
                                c.productId === item.productId && c.variant === item.variant
                                  ? { ...c, qty: Math.min(20, c.qty + 1) }
                                  : c
                              )
                            }))
                          }
                          className="!h-7 !w-7 !p-0 !border-0 text-[#232323]"
                        >
                          <PlusIcon className="w-3 h-3" />
                        </Button>
                      </div>
                      <Button
                        variant="text"
                        size="icon"
                        aria-label="Remove item"
                        onClick={() =>
                          update((prev) => ({
                            ...prev,
                            cart: prev.cart.filter(
                              (c) => !(c.productId === item.productId && c.variant === item.variant)
                            )
                          }))
                        }
                        className="!h-8 !w-8 !border-0 text-[#EA3540]"
                      >
                        <DeleteIcon className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {state.cart.length > 0 && !checkoutDone && (
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[#777E90]">{isJa ? '会員価格合計' : 'Member Subtotal'}</span>
                <span className="text-[16px] font-medium text-[#232323]">
                  ¥{cartTotal.toLocaleString()}
                </span>
              </div>
              <Button
                variant="default"
                onClick={() => setCheckoutDone(true)}
                className="w-full !h-10 !bg-[#36499B] hover:!bg-[#2E3E84] !text-white rounded-md text-[13px] font-medium"
              >
                {isJa ? '注文手続きへ進む' : 'Proceed to Order'}
              </Button>
            </div>
          )}
        </div>
      </LabModal>
    </div>
  )
}
