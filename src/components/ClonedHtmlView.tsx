import React, { useEffect, useRef } from 'react'
import { PageId } from '../types/pages'
import { mapHrefToPageId } from '../utils/navigation'
import { showPlaygroundToast } from '../utils/toast'
import avatarDestinationCssUrl from '../styles/avatar-destination-exact.css?url'
import projectCreateCssUrl from '../styles/project-create-exact.css?url'
import campaignMgmtCssUrl from '../styles/campaign-mgmt-exact.css?url'
import campaignDevCssUrl from '../styles/campaign-dev-exact.css?url'

interface ClonedHtmlViewProps {
  html: string
  title?: string
  pageId?: PageId
  isLoggedIn?: boolean
  onNavigate?: (pageId: PageId) => void
  onGoBack?: () => void
  onLoginSuccess?: () => void
  onLogout?: () => void
}

export const ClonedHtmlView: React.FC<ClonedHtmlViewProps> = ({ 
  html, 
  title, 
  pageId,
  isLoggedIn = true,
  onNavigate,
  onGoBack,
  onLoginSuccess,
  onLogout
}) => {
  const containerRef = useRef<HTMLDivElement>(null)

  // Load live-crawled exact CSS for Settings + Create Pass/Gift/Product layouts
  useEffect(() => {
    const inject = (id: string, href: string) => {
      if (document.getElementById(id)) return
      const link = document.createElement('link')
      link.id = id
      link.rel = 'stylesheet'
      link.href = href
      document.head.appendChild(link)
    }
    if (pageId === 'auth-settings') {
      inject('scalably-avatar-destination-exact-css', avatarDestinationCssUrl)
    }
    if (
      pageId === 'auth-community-project-detail' ||
      pageId === 'auth-community-project-detail-gift' ||
      pageId === 'auth-community-project-detail-products' ||
      pageId === 'auth-community-project-detail-crowdfunding' ||
      pageId === 'auth-community-project-detail-orders' ||
      pageId === 'auth-community-project-detail-members' ||
      pageId === 'auth-community-project-create-pass' ||
      pageId === 'auth-community-project-create-gift' ||
      pageId === 'auth-community-project-create-crowdfunding' ||
      pageId === 'auth-community-project-preview-add-item' ||
      pageId === 'auth-community-project-edit' ||
      pageId === 'auth-community-project-pass-detail' ||
      pageId === 'auth-community-project-gift-detail' ||
      pageId === 'auth-community-project-item-detail'
    ) {
      inject('scalably-project-create-exact-css', projectCreateCssUrl)
    }
    if (
      pageId === 'auth-community-campaigns' ||
      pageId === 'campaign-mgmt-list' ||
      pageId === 'campaign-mgmt-community' ||
      pageId === 'campaign-mgmt-notification' ||
      pageId === 'campaign-mgmt-profile'
    ) {
      inject('scalably-campaign-mgmt-exact-css', campaignMgmtCssUrl)
    }
    if (
      pageId === 'auth-campaign-mgmt' ||
      pageId === 'campaign-dev-list' ||
      pageId === 'campaign-dev-home' ||
      pageId === 'campaign-dev-offers' ||
      pageId === 'campaign-dev-community' ||
      pageId === 'campaign-dev-notification' ||
      pageId === 'campaign-dev-profile'
    ) {
      inject('scalably-campaign-dev-exact-css', campaignDevCssUrl)
    }
  }, [pageId])

  useEffect(() => {
    const root = containerRef.current
    if (!root) return

    // 1. Setup Interactive Collapsible Sidebar
    const sidebarContainer = root.querySelector('.transition-all.hidden.lg\\:block.group') as HTMLElement
    const contentContainer = root.querySelector('#sidebar') as HTMLElement
    const leftColumn = root.querySelector('.border-r.pt-4.h-full') as HTMLElement
    const rightPanel = sidebarContainer ? sidebarContainer.querySelector('.w-full.px-2.relative.overflow-hidden') as HTMLElement : null

    // Find or create expand button at top of 80px bar
    let expandBtn = leftColumn ? leftColumn.querySelector('.sidebar-expand-toggle') as HTMLElement : null
    if (leftColumn && !expandBtn) {
      expandBtn = document.createElement('div')
      expandBtn.className = 'sidebar-expand-toggle flex justify-center items-center mb-4 cursor-pointer'
      expandBtn.style.display = 'none'
      expandBtn.innerHTML = `
        <div class="cursor-pointer rotate-180 p-2 hover:bg-gray-100 rounded-full transition" title="Expand Sidebar">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none">
            <g stroke="#23262F" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5">
              <path d="m12.46 7.096-5 5M7.46 12.096l5 5M17.46 7.096l-5 5M12.46 12.096l5 5"></path>
            </g>
          </svg>
        </div>
      `
      leftColumn.insertBefore(expandBtn, leftColumn.firstChild)
    }

    const setCollapsed = (collapse: boolean) => {
      if (!sidebarContainer || !contentContainer) return
      if (collapse) {
        sidebarContainer.classList.remove('lg:w-[340px]', 'wide')
        sidebarContainer.classList.add('lg:w-[80px]')
        if (rightPanel) rightPanel.style.display = 'none'
        contentContainer.classList.remove('lg:pl-[340px]')
        contentContainer.classList.add('lg:pl-[80px]')
        if (expandBtn) expandBtn.style.display = 'flex'
      } else {
        sidebarContainer.classList.remove('lg:w-[80px]')
        sidebarContainer.classList.add('lg:w-[340px]', 'wide')
        if (rightPanel) rightPanel.style.display = ''
        contentContainer.classList.remove('lg:pl-[80px]')
        contentContainer.classList.add('lg:pl-[340px]')
        if (expandBtn) expandBtn.style.display = 'none'
      }
    }

    // Helper to trigger navigation
    const triggerNavigation = (dest: PageId) => {
      if (!onNavigate) return
      window.scrollTo({ top: 0, behavior: 'instant' })
      onNavigate(dest)
    }

    // Smart Go Back handler
    const handleSmartBack = () => {
      if (onGoBack) {
        onGoBack()
        return
      }
      if (pageId === 'auth-community-checkout') triggerNavigation('auth-card-detail')
      else if (pageId === 'auth-shop-item-detail' || pageId === 'auth-shop-item-detail-2') triggerNavigation('community-147')
      else if (pageId === 'auth-access-limited-detail') triggerNavigation('auth-access-limited-cards')
      else if (pageId === 'auth-access-limited-cards') triggerNavigation('community-147')
      else if (pageId === 'invite-ant' || pageId === 'invite-lumaris') triggerNavigation('home')
      else if (pageId === 'auth-community-invites') triggerNavigation('auth-community-147-projects')
      else if (
        pageId === 'auth-community-project-detail' ||
        pageId === 'auth-community-project-create' ||
        pageId === 'auth-community-project-create-pass' ||
        pageId === 'auth-community-project-create-gift' ||
        pageId === 'auth-community-project-create-crowdfunding' ||
        pageId === 'auth-community-project-preview-add-item' ||
        pageId === 'auth-community-project-edit' ||
        pageId === 'auth-community-project-pass-detail' ||
        pageId === 'auth-community-project-gift-detail' ||
        pageId === 'auth-community-project-item-detail'
      ) triggerNavigation('auth-community-project-detail')
      else if (pageId === 'auth-community-147-promotion-create') triggerNavigation('auth-community-147-promotionCode')
      else if (pageId === 'auth-community-147-giftEvent-create') triggerNavigation('auth-community-147-giftEvent')
      else if (pageId === 'auth-community-review-shop') triggerNavigation('auth-community-review')
      else if (pageId === 'auth-campaign-mgmt') triggerNavigation('auth-community-campaigns')
      else triggerNavigation('community-147')
    }

    // On Checkout page, ensure Get Now button is clickable
    if (pageId === 'auth-community-checkout') {
      const getNowBtn = root.querySelector('#getNow, button[id="getNow"]') as HTMLButtonElement
      if (getNowBtn) {
        getNowBtn.removeAttribute('disabled')
        getNowBtn.classList.remove('cursor-not-allowed', '!opacity-40')
        getNowBtn.classList.add('cursor-pointer', 'opacity-100')
      }
    }

    // Initialize tab underline indicator if present
    const initUnderline = () => {
      const activeCommTab = root.querySelector('.community-tab-item.text-primary-700') as HTMLElement
      const commBar = root.querySelector('.community-tab-bar-indicator') as HTMLElement
      if (activeCommTab && commBar) {
        commBar.style.width = activeCommTab.offsetWidth + 'px'
        commBar.style.transform = `translateX(${activeCommTab.offsetLeft}px)`
      }
    }
    initUnderline()
    setTimeout(initUnderline, 100)

    // 2. Intelligent Form Submissions
    const forms = root.querySelectorAll('form')
    const handleFormSubmit = (e: Event) => {
      e.preventDefault()
      
      if (pageId === 'login') {
        if (onLoginSuccess) onLoginSuccess()
        showPlaygroundToast('Welcome back, TADA! Signed in as Community Admin.', 'success')
        triggerNavigation('community-147')
        return
      }
      if (pageId === 'register') {
        if (onLoginSuccess) onLoginSuccess()
        showPlaygroundToast('Account created! Signed in as TADA.', 'success')
        triggerNavigation('community-147')
        return
      }
      if (pageId === 'auth-community-project-create') {
        showPlaygroundToast('Project created successfully!', 'success')
        triggerNavigation('auth-community-project')
        return
      }
      if (pageId === 'auth-community-checkout') {
        showPlaygroundToast('Order #ORD-84920 confirmed! Pass #1502 added to your account.', 'success')
        triggerNavigation('auth-order-history')
        return
      }
      if (pageId === 'auth-community-review-shop') {
        showPlaygroundToast('Review submitted successfully!', 'success')
        triggerNavigation('auth-community-review')
        return
      }
      if (pageId === 'auth-community-settings') {
        showPlaygroundToast('Community settings updated successfully!', 'success')
        return
      }
      if (pageId === 'auth-settings') {
        showPlaygroundToast('Account settings saved!', 'success')
        return
      }
      
      showPlaygroundToast('Action completed successfully!', 'info')
    }
    forms.forEach((form) => form.addEventListener('submit', handleFormSubmit))

    // 3. Handle all clicks directly inside the cloned DOM for authentic native navigation
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target) return

      // --- PROJECT DETAIL & SUB-COMPONENTS (DETAIL, EDIT, CREATE) ---
      const isProjectDetailPage =
        pageId === 'auth-community-project-detail' ||
        pageId === 'auth-community-project-detail-gift' ||
        pageId === 'auth-community-project-detail-products' ||
        pageId === 'auth-community-project-detail-crowdfunding' ||
        pageId === 'auth-community-project-detail-orders' ||
        pageId === 'auth-community-project-detail-members'

      if (isProjectDetailPage) {
        // 1. Back button to Projects list
        if (target.closest('#btnProjectDetailBack, #goBack, [data-action="goBack"]') || (target.closest('button') && target.closest('button')?.textContent?.trim() === 'Back')) {
          e.preventDefault()
          e.stopPropagation()
          triggerNavigation('auth-community-project')
          return
        }

        // 2. Tab switching → full live dumps per kind (never sliced panes)
        const tabItem = (target.closest('.tab p, p.cursor-pointer, .project-tab-btn') || target.closest('p')) as HTMLElement
        const tabText = tabItem?.textContent?.trim() || ''
        const tabPageMap: Record<string, PageId> = {
          Pass: 'auth-community-project-detail',
          Passes: 'auth-community-project-detail',
          Gift: 'auth-community-project-detail-gift',
          Gifts: 'auth-community-project-detail-gift',
          Products: 'auth-community-project-detail-products',
          Product: 'auth-community-project-detail-products',
          Crowdfunding: 'auth-community-project-detail-crowdfunding',
          Orders: 'auth-community-project-detail-orders',
          Members: 'auth-community-project-detail-members'
        }
        if (tabItem && tabPageMap[tabText]) {
          e.preventDefault()
          e.stopPropagation()
          triggerNavigation(tabPageMap[tabText])
          return
        }

        // 3. Header Dots & Dropdown Menu
        if (target.closest('#btnProjectHeaderDots') && !target.closest('#projectHeaderMenu')) {
          e.preventDefault()
          e.stopPropagation()
          const menu = root.querySelector('#projectHeaderMenu') as HTMLElement
          if (menu) menu.classList.toggle('hidden')
          return
        }

        if (target.closest('#menuItemEditProject') || (target.closest('button') && target.textContent?.trim() === 'Edit Project') || (target.closest('a') && (target.closest('a') as HTMLAnchorElement).href?.includes('/edit'))) {
          e.preventDefault()
          e.stopPropagation()
          const menu = root.querySelector('#projectHeaderMenu') as HTMLElement
          if (menu) menu.classList.add('hidden')
          // Live Scalably uses a full /project/:id/edit page — not a hand-built drawer
          triggerNavigation('auth-community-project-edit')
          return
        }

        if (target.closest('#menuItemAddMember')) {
          e.preventDefault()
          e.stopPropagation()
          const menu = root.querySelector('#projectHeaderMenu') as HTMLElement
          if (menu) menu.classList.add('hidden')
          const modal = root.querySelector('#modalAddMember') as HTMLElement
          const backdrop = root.querySelector('#modalAddMemberBackdrop') as HTMLElement
          if (modal) modal.classList.remove('hidden')
          if (backdrop) backdrop.classList.remove('hidden')
          return
        }

        if (target.closest('#menuItemDeleteProject')) {
          e.preventDefault()
          e.stopPropagation()
          const menu = root.querySelector('#projectHeaderMenu') as HTMLElement
          if (menu) menu.classList.add('hidden')
          const modal = root.querySelector('#modalConfirmDelete') as HTMLElement
          const backdrop = root.querySelector('#modalConfirmDeleteBackdrop') as HTMLElement
          if (modal) modal.classList.remove('hidden')
          if (backdrop) backdrop.classList.remove('hidden')
          return
        }

        if (target.closest('#btnCloseDrawerEdit') || target.id === 'drawerEditProjectBackdrop') {
          e.preventDefault()
          e.stopPropagation()
          const drawer = root.querySelector('#drawerEditProject') as HTMLElement
          const backdrop = root.querySelector('#drawerEditProjectBackdrop') as HTMLElement
          if (drawer) {
            drawer.classList.add('translate-x-full')
            drawer.classList.remove('translate-x-0')
          }
          if (backdrop) backdrop.classList.add('hidden')
          return
        }

        if (target.closest('#btnSaveDrawerEdit')) {
          e.preventDefault()
          e.stopPropagation()
          const inputName = root.querySelector('#inputProjectName') as HTMLInputElement
          if (inputName && inputName.value) {
            const titleEl = root.querySelector('h2.text-black.line-clamp-1')
            if (titleEl) titleEl.textContent = inputName.value
          }
          const drawer = root.querySelector('#drawerEditProject') as HTMLElement
          const backdrop = root.querySelector('#drawerEditProjectBackdrop') as HTMLElement
          if (drawer) {
            drawer.classList.add('translate-x-full')
            drawer.classList.remove('translate-x-0')
          }
          if (backdrop) backdrop.classList.add('hidden')
          showPlaygroundToast('Project updated successfully!', 'success')
          return
        }

        // 4–7. Live create/edit pages (Scalably uses real routes, not fake playground modals)
        if (
          target.closest('.addItem') ||
          (target.closest('button, a') && target.textContent?.includes('Create Pass'))
        ) {
          e.preventDefault()
          e.stopPropagation()
          if (pageId === 'auth-community-project-detail-products' || target.textContent?.includes('Add Product')) {
            triggerNavigation('auth-community-project-preview-add-item')
          } else if (pageId === 'auth-community-project-detail-gift' || target.textContent?.includes('Create Gift') || target.textContent?.includes('Issue Voucher')) {
            triggerNavigation('auth-community-project-create-gift')
          } else {
            triggerNavigation('auth-community-project-create-pass')
          }
          return
        }

        if (target.closest('button, a') && target.textContent?.includes('Add Product')) {
          e.preventDefault()
          e.stopPropagation()
          triggerNavigation('auth-community-project-preview-add-item')
          return
        }

        if (
          target.closest('button, a') &&
          (target.textContent?.includes('Create Gift') || target.textContent?.includes('Issue Voucher'))
        ) {
          e.preventDefault()
          e.stopPropagation()
          triggerNavigation('auth-community-project-create-gift')
          return
        }

        if (
          target.closest('button, a') &&
          (target.textContent?.includes('Create a New Event') ||
            target.textContent?.includes('Launch Campaign') ||
            target.textContent?.includes('Create Crowdfunding'))
        ) {
          e.preventDefault()
          e.stopPropagation()
          triggerNavigation('auth-community-project-create-crowdfunding')
          return
        }

        // 8. Stock Adjustment Modal
        if (target.closest('#btnStockMinus')) {
          e.preventDefault()
          e.stopPropagation()
          const input = root.querySelector('#inputStockAdjustment') as HTMLInputElement
          if (input) input.value = String(Math.max(0, (parseInt(input.value) || 0) - 5))
          return
        }
        if (target.closest('#btnStockPlus')) {
          e.preventDefault()
          e.stopPropagation()
          const input = root.querySelector('#inputStockAdjustment') as HTMLInputElement
          if (input) input.value = String((parseInt(input.value) || 0) + 5)
          return
        }
        if (target.closest('#btnSubmitStock')) {
          e.preventDefault()
          e.stopPropagation()
          const modal = root.querySelector('#modalUpdateStock') as HTMLElement
          const backdrop = root.querySelector('#modalUpdateStockBackdrop') as HTMLElement
          if (modal) modal.classList.add('hidden')
          if (backdrop) backdrop.classList.add('hidden')
          showPlaygroundToast('Stock inventory updated successfully!', 'success')
          return
        }
        if (target.closest('#btnCloseModalUpdateStock, #btnCancelStock') || target.id === 'modalUpdateStockBackdrop') {
          e.preventDefault()
          e.stopPropagation()
          const modal = root.querySelector('#modalUpdateStock') as HTMLElement
          const backdrop = root.querySelector('#modalUpdateStockBackdrop') as HTMLElement
          if (modal) modal.classList.add('hidden')
          if (backdrop) backdrop.classList.add('hidden')
          return
        }

        // 9. Add Member Modal
        if (target.closest('#btnSubmitAddMember')) {
          e.preventDefault()
          e.stopPropagation()
          const modal = root.querySelector('#modalAddMember') as HTMLElement
          const backdrop = root.querySelector('#modalAddMemberBackdrop') as HTMLElement
          if (modal) modal.classList.add('hidden')
          if (backdrop) backdrop.classList.add('hidden')
          showPlaygroundToast('Invitation sent successfully!', 'success')
          return
        }
        if (target.closest('#btnCloseModalAddMember, #btnCancelAddMember') || target.id === 'modalAddMemberBackdrop') {
          e.preventDefault()
          e.stopPropagation()
          const modal = root.querySelector('#modalAddMember') as HTMLElement
          const backdrop = root.querySelector('#modalAddMemberBackdrop') as HTMLElement
          if (modal) modal.classList.add('hidden')
          if (backdrop) backdrop.classList.add('hidden')
          return
        }
        if (
          target.closest('#btnProjectAddMember') || 
          (target.closest('button') && target.textContent?.includes('Add User')) ||
          (target.closest('button') && target.textContent?.includes('Invite Member'))
        ) {
          e.preventDefault()
          e.stopPropagation()
          const modal = root.querySelector('#modalAddMember') as HTMLElement
          const backdrop = root.querySelector('#modalAddMemberBackdrop') as HTMLElement
          if (modal) modal.classList.remove('hidden')
          if (backdrop) backdrop.classList.remove('hidden')
          return
        }

        // 10. Delete Confirmation Modal
        if (target.closest('#btnConfirmDeleteAction')) {
          e.preventDefault()
          e.stopPropagation()
          const modal = root.querySelector('#modalConfirmDelete') as HTMLElement
          const backdrop = root.querySelector('#modalConfirmDeleteBackdrop') as HTMLElement
          if (modal) modal.classList.add('hidden')
          if (backdrop) backdrop.classList.add('hidden')
          showPlaygroundToast('Item deleted successfully!', 'info')
          return
        }
        if (target.closest('#btnCancelDelete') || target.id === 'modalConfirmDeleteBackdrop') {
          e.preventDefault()
          e.stopPropagation()
          const modal = root.querySelector('#modalConfirmDelete') as HTMLElement
          const backdrop = root.querySelector('#modalConfirmDeleteBackdrop') as HTMLElement
          if (modal) modal.classList.add('hidden')
          if (backdrop) backdrop.classList.add('hidden')
          return
        }
        if (target.closest('#btnDeleteProjectTrigger') || (target.closest('p, button') && target.textContent?.trim() === 'Delete')) {
          e.preventDefault()
          e.stopPropagation()
          const modal = root.querySelector('#modalConfirmDelete') as HTMLElement
          const backdrop = root.querySelector('#modalConfirmDeleteBackdrop') as HTMLElement
          if (modal) modal.classList.remove('hidden')
          if (backdrop) backdrop.classList.remove('hidden')
          return
        }

        // 11. Generic Sub-Item Detail Modal (When clicking ANY itemCard or View Detail)
        if (target.closest('#btnCloseModalItemDetail') || target.id === 'modalItemDetailBackdrop') {
          e.preventDefault()
          e.stopPropagation()
          const modal = root.querySelector('#modalItemDetail') as HTMLElement
          const backdrop = root.querySelector('#modalItemDetailBackdrop') as HTMLElement
          if (modal) { modal.classList.add('translate-x-full'); modal.classList.remove('translate-x-0'); }
          if (backdrop) backdrop.classList.add('hidden')
          return
        }

        if (target.closest('#modalDetailActionBtn')) {
          e.preventDefault()
          e.stopPropagation()
          const typeBadge = root.querySelector('#modalDetailTypeBadge')?.textContent?.trim()
          if (typeBadge === 'Pass') triggerNavigation('auth-community-project-create-pass')
          else if (typeBadge === 'Product') triggerNavigation('auth-community-project-preview-add-item')
          else if (typeBadge === 'Gift') triggerNavigation('auth-community-project-create-gift')
          return
        }

        if (target.closest('#btnModalStockUpdate')) {
          e.preventDefault()
          e.stopPropagation()
          const title = root.querySelector('#modalDetailTitle')?.textContent?.trim() || 'Product A9'
          const stock = root.querySelector('#modalDetailStock')?.textContent?.trim() || '97 units'
          const itemTitleEl = root.querySelector('#stockModalItemTitle')
          const currentCountEl = root.querySelector('#stockModalCurrentCount')
          if (itemTitleEl) itemTitleEl.textContent = title
          if (currentCountEl) currentCountEl.textContent = stock
          const modal = root.querySelector('#modalUpdateStock') as HTMLElement
          const backdrop = root.querySelector('#modalUpdateStockBackdrop') as HTMLElement
          if (modal) modal.classList.remove('hidden')
          if (backdrop) backdrop.classList.remove('hidden')
          return
        }

        if (target.closest('#btnModalInviteLink')) {
          e.preventDefault()
          e.stopPropagation()
          showPlaygroundToast('Invite link copied: http://localhost:5173/#invite-lumaris', 'success')
          return
        }

        // Live project card → real detail pages (not fake drawer modals)
        const card = target.closest('.itemCard, button.itemCard, [role="button"].itemCard') as HTMLElement
        const isNotAddBtn = card && !card.querySelector('.addItem') && !card.classList.contains('addItem') && !target.closest('[class*="More"], [title="More"]')
        if (isNotAddBtn) {
          e.preventDefault()
          e.stopPropagation()
          if (pageId === 'auth-community-project-detail-gift') triggerNavigation('auth-community-project-gift-detail')
          else if (pageId === 'auth-community-project-detail-products') triggerNavigation('auth-community-project-item-detail')
          else if (pageId === 'auth-community-project-detail-crowdfunding') triggerNavigation('crowdfunding-page')
          else triggerNavigation('auth-community-project-pass-detail')
          return
        }
      }

      // --- WALLET / PROFILE ITEM DETAIL INTERACTIONS ---
      if (pageId === 'auth-shop-item-detail' || pageId === 'auth-shop-item-detail-2' || pageId === 'auth-card-detail') {
        // 1. Back button
        if (target.closest('#shopItemBackBtn, #shopItemBackBtnMobile, #mobileShopItemBackBtn, #mobileShopItem2BackBtn, #mobileCardBackBtn, [data-action="goBack"]')) {
          e.preventDefault()
          e.stopPropagation()
          handleSmartBack()
          return
        }

        // 2. Mobile Thumbnails
        const mobileThumb = target.closest('.mobile-thumb-btn, .mobile-thumb-btn-2') as HTMLElement
        if (mobileThumb) {
          e.preventDefault()
          e.stopPropagation()
          const src = mobileThumb.getAttribute('data-src')
          const idx = mobileThumb.getAttribute('data-idx')
          const isItem2 = mobileThumb.classList.contains('mobile-thumb-btn-2')
          const mainImg = root.querySelector(isItem2 ? '#mobileDetail2MainImg' : '#mobileDetailMainImg') as HTMLImageElement
          const counter = root.querySelector(isItem2 ? '#mobileDetail2ImgCounter' : '#mobileDetailImgCounter')
          if (mainImg && src) mainImg.src = src
          if (counter && idx) counter.textContent = `${idx} / ${isItem2 ? 3 : 4}`
          const siblingClass = isItem2 ? '.mobile-thumb-btn-2' : '.mobile-thumb-btn'
          root.querySelectorAll(siblingClass).forEach(b => {
            b.classList.remove('border-[#36499B]', 'ring-2', 'ring-[#36499B]/20')
            b.classList.add('border-gray-300')
          })
          mobileThumb.classList.remove('border-gray-300')
          mobileThumb.classList.add('border-[#36499B]', 'ring-2', 'ring-[#36499B]/20')
          return
        }

        // 3. Mobile "Get Now" / Checkout CTA
        if (target.closest('#mobileItemGetNowBtn, [data-action="checkout"]')) {
          e.preventDefault()
          e.stopPropagation()
          triggerNavigation('auth-community-checkout')
          return
        }

        // 4. Mobile "Marketplace" / "Shop" / "All Products" / "All Passes"
        if (target.closest('[data-action="goShop"]')) {
          e.preventDefault()
          e.stopPropagation()
          triggerNavigation('community-147')
          return
        }

        // 5. Mobile "Contact" / "Service" / "Contact Seller"
        if (target.closest('[data-action="contactSeller"]')) {
          e.preventDefault()
          e.stopPropagation()
          const modal = root.querySelector('#talkToSellerModal')
          if (modal) {
            modal.classList.remove('hidden')
          } else {
            showPlaygroundToast('Inquiry dialog opened for community seller', 'info')
          }
          return
        }

        // 2. Thumbnail switching
        const thumbBtn = target.closest('.thumbnail-btn') as HTMLElement
        if (thumbBtn) {
          e.preventDefault()
          e.stopPropagation()
          const newSrc = thumbBtn.getAttribute('data-img')
          const mainImg = root.querySelector('#mainItemImage') as HTMLImageElement
          if (mainImg && newSrc) {
            mainImg.src = newSrc
          }
          root.querySelectorAll('.thumbnail-btn').forEach(b => {
            b.classList.remove('border-[#36499B]', 'ring-2', 'ring-[#36499B]/20')
            b.classList.add('border-gray-200')
          })
          thumbBtn.classList.remove('border-gray-200')
          thumbBtn.classList.add('border-[#36499B]', 'ring-2', 'ring-[#36499B]/20')
          return
        }

        // 3. Tab switching (Description, Policy, Shipping Policy)
        const tabBtn = target.closest('.profile-item-tab-btn') as HTMLElement
        if (tabBtn) {
          e.preventDefault()
          e.stopPropagation()
          const targetId = tabBtn.getAttribute('data-target')
          root.querySelectorAll('.profile-item-tab-pane').forEach((pane) => {
            ;(pane as HTMLElement).classList.add('hidden')
          })
          const targetPane = root.querySelector('#' + targetId) as HTMLElement
          if (targetPane) targetPane.classList.remove('hidden')

          root.querySelectorAll('.profile-item-tab-btn').forEach((t) => {
            t.classList.remove('text-[#36499B]', 'font-bold')
            t.classList.add('text-gray-500', 'font-semibold')
          })
          tabBtn.classList.remove('text-gray-500', 'font-semibold')
          tabBtn.classList.add('text-[#36499B]', 'font-bold')

          const indicator = root.querySelector('#tabIndicator') as HTMLElement
          if (indicator) {
            indicator.style.width = tabBtn.offsetWidth + 'px'
            indicator.style.transform = `translateX(${tabBtn.offsetLeft}px)`
          }
          return
        }

        // 4. Contact Seller Modal
        if (target.closest('#talkToSellerBtn')) {
          e.preventDefault()
          e.stopPropagation()
          const modal = root.querySelector('#talkToSellerModal')
          if (modal) modal.classList.remove('hidden')
          return
        }
        if (target.closest('#closeSellerModalBtn, #cancelSellerMsgBtn')) {
          e.preventDefault()
          e.stopPropagation()
          const modal = root.querySelector('#talkToSellerModal')
          if (modal) modal.classList.add('hidden')
          return
        }
        if (target.closest('#sendSellerMsgBtn')) {
          e.preventDefault()
          e.stopPropagation()
          const modal = root.querySelector('#talkToSellerModal')
          if (modal) modal.classList.add('hidden')
          showPlaygroundToast('Inquiry sent to community seller successfully!', 'success')
          return
        }

        // 5. Cancel Subscription Modal
        if (target.closest('#cancelSubscriptionBtn')) {
          e.preventDefault()
          e.stopPropagation()
          const modal = root.querySelector('#confirmCancelModal')
          if (modal) modal.classList.remove('hidden')
          return
        }
        if (target.closest('#keepSubBtn')) {
          e.preventDefault()
          e.stopPropagation()
          const modal = root.querySelector('#confirmCancelModal')
          if (modal) modal.classList.add('hidden')
          return
        }
        if (target.closest('#confirmCancelSubBtn')) {
          e.preventDefault()
          e.stopPropagation()
          const modal = root.querySelector('#confirmCancelModal')
          if (modal) modal.classList.add('hidden')
          showPlaygroundToast('Subscription cancelled. Access remains active until next billing date.', 'info')
          return
        }

        // 6. Invoice / Receipt Modal & Download
        const viewInvBtn = target.closest('.view-invoice-btn') as HTMLElement
        if (viewInvBtn) {
          e.preventDefault()
          e.stopPropagation()
          const id = viewInvBtn.getAttribute('data-id') || '#REC-98241'
          const date = viewInvBtn.getAttribute('data-date') || '15 Nov 2026'
          const amount = viewInvBtn.getAttribute('data-amount') || '¥1,000'
          const modal = root.querySelector('#invoiceDetailModal')
          const idEl = root.querySelector('#invModalId')
          const dateEl = root.querySelector('#invModalDate')
          const amountEl = root.querySelector('#invModalAmount')
          if (idEl) idEl.textContent = id
          if (dateEl) dateEl.textContent = date
          if (amountEl) amountEl.textContent = amount
          if (modal) modal.classList.remove('hidden')
          return
        }
        if (target.closest('#closeInvoiceModalBtn, #closeInvoiceBtn2')) {
          e.preventDefault()
          e.stopPropagation()
          const modal = root.querySelector('#invoiceDetailModal')
          if (modal) modal.classList.add('hidden')
          return
        }
        const downloadInvBtn = target.closest('.download-invoice-btn') as HTMLElement
        if (downloadInvBtn) {
          e.preventDefault()
          e.stopPropagation()
          const id = downloadInvBtn.getAttribute('data-id') || '#REC-98241'
          showPlaygroundToast(`Receipt ${id} downloaded successfully.`, 'success')
          return
        }

        // 7. View Order Detail link
        if (target.closest('#viewOrderDetailLink')) {
          e.preventDefault()
          e.stopPropagation()
          triggerNavigation('auth-order-history')
          return
        }
      }

      // --- COMMUNITY 147 TAB SWITCHING (Product List, About Us, Member Card Store) ---
      if (pageId === 'community-147') {
        const commTabItem = target.closest('.community-tab-item, p.cursor-pointer') as HTMLElement
        const commTabText = commTabItem?.textContent?.trim().replace(/\s+/g, ' ') || ''
        const commTabMap: Record<string, string> = {
          'Product List': 'community-tab-products',
          'About Us': 'community-tab-about',
          'Member Card Store': 'community-tab-store'
        }
        if (commTabItem && commTabMap[commTabText]) {
          e.preventDefault()
          e.stopPropagation()
          const targetId = commTabMap[commTabText]
          root.querySelectorAll('.community-tab-pane').forEach((pane) => {
            ;(pane as HTMLElement).style.display = 'none'
          })
          const targetPane = root.querySelector('#' + targetId) as HTMLElement
          if (targetPane) targetPane.style.display = 'block'

          const allTabs = Array.from(commTabItem.parentElement?.querySelectorAll('.community-tab-item, p.cursor-pointer') || [])
          allTabs.forEach((t) => {
            t.classList.remove('text-primary-700', 'font-semibold')
            t.classList.add('text-grayscale-800')
          })
          commTabItem.classList.remove('text-grayscale-800')
          commTabItem.classList.add('text-primary-700', 'font-semibold')

          const bar = (commTabItem.parentElement?.querySelector('.community-tab-bar-indicator') || commTabItem.parentElement?.querySelector('.bg-primary-700')) as HTMLElement
          if (bar) {
            bar.style.width = commTabItem.offsetWidth + 'px'
            bar.style.transform = `translateX(${commTabItem.offsetLeft}px)`
          }
          return
        }

        // Sidebar link sync to community tabs
        const sidebarText = (target.closest('p')?.textContent?.trim() || '').replace(/\s+/g, ' ')
        if (sidebarText.includes('Product List') || sidebarText.includes('About Us') || sidebarText.includes('Member Card Store')) {
          e.preventDefault()
          e.stopPropagation()
          const targetName = sidebarText.includes('Product List') ? 'Product List' : sidebarText.includes('About Us') ? 'About Us' : 'Member Card Store'
          const tabToClick = Array.from(root.querySelectorAll('.community-tab-item')).find(el => (el.textContent?.trim() || '').replace(/\s+/g, ' ').includes(targetName)) as HTMLElement
          if (tabToClick) {
            tabToClick.click()
          }
          return
        }
      }



      // --- GENERIC DATA-NAVIGATE HANDLER ---
      const dataNavEl = target.closest('[data-navigate]') as HTMLElement
      if (dataNavEl) {
        const dest = dataNavEl.getAttribute('data-navigate') as PageId
        if (dest) {
          e.preventDefault()
          e.stopPropagation()
          triggerNavigation(dest)
          return
        }
      }



      // --- PRODUCT / PROJECT CARD CLICK ---
      // Inside Project Detail tabs → live project detail pages
      if (
        pageId === 'auth-community-project-detail' ||
        pageId === 'auth-community-project-detail-gift' ||
        pageId === 'auth-community-project-detail-products' ||
        pageId === 'auth-community-project-detail-crowdfunding' ||
        pageId === 'auth-community-project-detail-orders' ||
        pageId === 'auth-community-project-detail-members'
      ) {
        const projectCard = target.closest('.itemCard, button.itemCard') as HTMLElement | null
        if (projectCard && !target.closest('[title="More"], .addItem')) {
          e.preventDefault()
          e.stopPropagation()
          if (pageId === 'auth-community-project-detail-gift') triggerNavigation('auth-community-project-gift-detail')
          else if (pageId === 'auth-community-project-detail-products') triggerNavigation('auth-community-project-item-detail')
          else if (pageId === 'auth-community-project-detail-crowdfunding') triggerNavigation('crowdfunding-page')
          else triggerNavigation('auth-community-project-pass-detail')
          return
        }
      }

      // Access Limited card / badge → gated detail
      if (
        pageId === 'auth-access-limited-cards' ||
        pageId === 'auth-community-147-membership' ||
        pageId === 'auth-community-147-items' ||
        pageId === 'community-147' ||
        pageId === 'invite-ant' ||
        pageId === 'invite-lumaris'
      ) {
        const limitedText = (target.textContent || '').trim()
        const cardWithLimited =
          (limitedText === 'Access Limited' ? target.closest('a, button, [role="button"], .cursor-pointer') : null) ||
          (/Access Limited/i.test(limitedText) ? target.closest('a, button, [role="button"]') : null)
        const cardText = (cardWithLimited?.textContent || '').replace(/\s+/g, ' ')
        if (
          limitedText === 'Access Limited' ||
          (cardWithLimited && /Access Limited/i.test(cardText) && !target.closest('input, textarea'))
        ) {
          e.preventDefault()
          e.stopPropagation()
          triggerNavigation('auth-access-limited-detail')
          return
        }
      }

      // Community shop product cards → shop item detail
      const productCard = 
        target.closest('#community-tab-products .grid > div') || 
        target.closest('#community-items-section .grid > div') ||
        (!target.closest('button, input, [title*="Add Product"]') ? target.closest('#tab-content-products .grid > div') : null) ||
        target.closest('.product-card') ||
        target.closest('[data-action="go-shop-item"]') ||
        target.closest('[data-action="go-shop-item-2"]') ||
        target.closest('[title*="Product A"]') ||
        target.closest('[title*="ITEM ADMIN"]') ||
        target.closest('[title*="Item Physical"]')

      if (productCard && !target.closest('.community-tab-item') && pageId !== 'auth-community-project-detail') {
        e.preventDefault()
        e.stopPropagation()
        const text = productCard.textContent || ''
        const title = productCard.querySelector('[title]')?.getAttribute('title') || target.closest('[title]')?.getAttribute('title') || ''
        if (/Access Limited/i.test(text)) {
          triggerNavigation('auth-access-limited-detail')
        } else if (
          text.includes('Tokyo Arena') || 
          text.includes('ITEM ADMIN') || 
          title.includes('Tokyo') ||
          title.includes('ITEM ADMIN') ||
          productCard.getAttribute('data-action') === 'go-shop-item-2'
        ) {
          triggerNavigation('auth-shop-item-detail-2')
        } else {
          triggerNavigation('auth-shop-item-detail')
        }
        return
      }

      // --- SIDEBAR TOGGLE CLICKS ---
      if (
        target.closest('.cursor-pointer.shrink-0.p-2.hover\\:bg-gray-100.rounded-full') ||
        (target.closest('svg') && target.closest('.border-b.py-3') && target.closest('.cursor-pointer'))
      ) {
        e.preventDefault()
        e.stopPropagation()
        setCollapsed(true)
        return
      }

      if (target.closest('.sidebar-expand-toggle') || target.closest('.cursor-pointer.rotate-180')) {
        e.preventDefault()
        e.stopPropagation()
        setCollapsed(false)
        return
      }

      // --- BACK BUTTONS ---
      const backTrigger = target.closest(
        '#goBack, [id="goBack"], #shopItemBackBtn, [id="shopItemBackBtn"], [aria-label="Back"], [aria-label="Go back"], [title="Go back"], button.group.undefined'
      ) || (
        target.closest('button, [role="button"], div, a, span')?.textContent?.trim() === 'Back' ||
        target.closest('button, [role="button"], div, a, span')?.textContent?.trim().startsWith('Back')
      )
      if (backTrigger) {
        const el = target.closest('button, [role="button"], div, a, span')
        if (el && el.clientWidth < 300) {
          e.preventDefault()
          e.stopPropagation()
          handleSmartBack()
          return
        }
      }



      if (
        target.closest('svg.lucide-arrow-left') ||
        target.closest('svg')?.querySelector('clipPath[id*="arrow-left"]') ||
        target.closest('svg path[d="M5 12h14M12 5l-7 7 7 7"]') ||
        target.closest('svg path[d*="M6.841.343"]')
      ) {
        e.preventDefault()
        e.stopPropagation()
        handleSmartBack()
        return
      }

      // --- SIDEBAR GEAR / SETTINGS ICON (next to Shop or Review) → LIVE routes ---
      if (
        target.closest('.hover\\:rotate-\\[260deg\\]') ||
        target.closest('svg path[fill="#4A4A4A"]') ||
        target.closest('svg path[fill="#1E3A8A"]') ||
        (target.closest('svg') && target.closest('.border-b') && target.closest('.hover\\:bg-primary-50'))
      ) {
        e.preventDefault()
        e.stopPropagation()
        const row = target.closest('.flex.justify-between') || target.closest('div.border-b') || target.parentElement
        if (row && row.textContent?.includes('Review')) {
          // Live gear config page: /community/:id/review/banner
          triggerNavigation('auth-community-review-banner')
        } else {
          // Shop gear → Management Projects tab (live)
          triggerNavigation('auth-community-147-projects')
        }
        return
      }

      // --- MANAGEMENT TABV2 text clicks → live query-tab pages (scoped) ---
      if (pageId === 'community-147' || pageId?.startsWith('auth-community-147')) {
        const tabEl = target.closest('button, a, p') as HTMLElement | null
        const tabText = tabEl?.childNodes && tabEl.childNodes.length <= 3
          ? (tabEl.textContent || '').replace(/\s+/g, ' ').trim()
          : ''
        const mgmtMap: Record<string, PageId> = {
          Projects: 'auth-community-147-projects',
          Promotions: 'auth-community-147-promotionCode',
          'Promotion Code': 'auth-community-147-promotionCode',
          'Gift Event': 'auth-community-147-giftEvent',
          Members: 'auth-community-147-members',
          'View Store': 'auth-community-147-membership',
          'Product List': 'auth-community-147-items',
          'Member Card  Store': 'auth-community-147-membership',
          'Member Card Store': 'auth-community-147-membership'
        }
        if (tabText && mgmtMap[tabText]) {
          e.preventDefault()
          e.stopPropagation()
          triggerNavigation(mgmtMap[tabText])
          return
        }

        // Create CTAs inside Promotions / Gift Event tabs
        const createBtn = target.closest('button') as HTMLElement | null
        const createText = (createBtn?.textContent || '').replace(/\s+/g, ' ').trim()
        if (createText === 'Create Promotion Code' || createText.includes('Create Promotion Code')) {
          e.preventDefault()
          e.stopPropagation()
          triggerNavigation('auth-community-147-promotion-create')
          return
        }
        if (createText === 'Create Gift Event' || createText.includes('Create Gift Event')) {
          e.preventDefault()
          e.stopPropagation()
          triggerNavigation('auth-community-147-giftEvent-create')
          return
        }
      }

      // --- REVIEW BANNER CONFIG (live route) ---
      if (target.closest('a[href*="/review/banner"]') || target.closest('#btnEditBanner')) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-community-review-banner')
        return
      }

      // --- SIDEBAR BOTTOM USER PROFILE / NOTIFICATIONS / ORDERS ---
      if (
        target.closest('img[alt="sidebar.avatar"]') ||
        target.closest('.hover\\:bg-primary-50[title="Lumaris"]') ||
        target.closest('div.hover\\:bg-primary-50.cursor-pointer')?.textContent?.includes('Lumaris') ||
        (target.closest('.rounded-full') && target.closest('.rounded-full')?.querySelector('img[alt="sidebar.avatar"]'))
      ) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-settings')
        return
      }

      // --- USER SETTINGS TAB SWITCHING ---
      const settingTab = target.closest('.user-setting-tab') as HTMLElement
      if (settingTab) {
        e.preventDefault()
        e.stopPropagation()
        const tabKey = settingTab.getAttribute('data-tab')
        if (tabKey) {
          root.querySelectorAll('.user-setting-tab').forEach((t) => {
            t.classList.remove('bg-blue-50', 'text-blue-900', 'font-medium', 'shadow-xs')
            t.classList.add('text-gray-700', 'font-normal', 'hover:bg-gray-50')
            t.querySelector('svg')?.classList.remove('text-blue-900')
            t.querySelector('svg')?.classList.add('text-gray-400')
          })
          settingTab.classList.add('bg-blue-50', 'text-blue-900', 'font-medium', 'shadow-xs')
          settingTab.classList.remove('text-gray-700', 'font-normal', 'hover:bg-gray-50')
          settingTab.querySelector('svg')?.classList.remove('text-gray-400')
          settingTab.querySelector('svg')?.classList.add('text-blue-900')

          root.querySelectorAll('.user-setting-pane').forEach((p) => p.classList.add('hidden'))
          const pane = root.querySelector(`#pane_${tabKey}`)
          pane?.classList.remove('hidden')
        }
        return
      }

      const editBtn = target.closest('.btn-setting-edit') as HTMLElement
      if (editBtn) {
        e.preventDefault()
        e.stopPropagation()
        const field = editBtn.getAttribute('data-field') || 'Account field'
        showPlaygroundToast(`Edit ${field}: Modal opened to update your ${field}`, 'info')
        return
      }

      const oauthBtn = target.closest('.btn-connect-oauth') as HTMLElement
      if (oauthBtn) {
        e.preventDefault()
        e.stopPropagation()
        const provider = oauthBtn.getAttribute('data-provider') || 'OAuth'
        showPlaygroundToast(`Connecting ${provider} account...`, 'info')
        return
      }

      if (target.closest('#btnUserLogout')) {
        e.preventDefault()
        e.stopPropagation()
        showPlaygroundToast('Logged out successfully', 'info')
        return
      }

      // SIDEBAR BOTTOM ROW (Child 0 = Wallet/Orders, Child 1 = Notification Bell)
      const bottomRow = target.closest('.border-y.border-base-gray-50 .flex.items-center.flex-row.gap-2')
      if (bottomRow) {
        const children = Array.from(bottomRow.children)
        const clickedChild = children.find((c) => c === target || c.contains(target))
        if (clickedChild === children[0]) {
          e.preventDefault()
          e.stopPropagation()
          triggerNavigation('auth-wallet')
          return
        }
        if (clickedChild === children[1]) {
          e.preventDefault()
          e.stopPropagation()
          triggerNavigation('auth-notifications')
          return
        }
      }



      // Notification bell icon anywhere else
      if (
        target.closest('img[src*="noti_icon"]') ||
        target.closest('img[alt*="Noti"]') ||
        target.closest('[title*="Notification"]')
      ) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-notifications')
        return
      }

      // Order / Wallet icon anywhere else
      if (
        target.closest('img[src*="wallet_icon"]') ||
        target.closest('img[alt*="Wallet"]') ||
        target.closest('[title*="Wallet"]')
      ) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-wallet')
        return
      }

      // --- SIDEBAR COMMUNITY ICONS (80px bar) ---
      if (target.closest('.sidebar-item')) {
        const item = target.closest('.sidebar-item') as HTMLElement
        const text = item.innerText?.trim() || ''
        const alt = item.querySelector('img')?.getAttribute('alt') || ''

        if (alt.includes('Review') || text.includes('Review')) {
          e.preventDefault()
          e.stopPropagation()
          triggerNavigation('auth-community-review')
          return
        }
        if (alt.includes('Beat') || alt.includes('196 Group') || alt.includes('Lumaris') || alt.includes('Group')) {
          e.preventDefault()
          e.stopPropagation()
          setCollapsed(false)
          triggerNavigation('community-147')
          return
        }
      }



      // --- PROJECT ACTION BUTTONS (Prioritize over Card Body) ---
      if (
        target.closest('.addItem, .createMemberCard') ||
        target.closest('button.addItem, button.createMemberCard') ||
        target.textContent?.trim() === 'Add Item' ||
        target.textContent?.trim() === 'Create Member Card' ||
        target.closest('button')?.textContent?.includes('Add Item') ||
        target.closest('button')?.textContent?.includes('Create Member Card')
      ) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-community-project-create')
        return
      }

      // Project Card Body -> Authentic Project Detail & Items Dashboard (Matching test-membership.scalably.com)
      if (
        target.closest('.projectCard, [class*="projectCard"]')
      ) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-community-project-detail')
        return
      }

      // --- CHECKOUT ACTIONS (When on Checkout page) ---
      if (pageId === 'auth-community-checkout') {
        const btn = target.closest('button, div.cursor-pointer, [role="button"]')
        const text = btn?.textContent?.trim() || target.textContent?.trim() || ''
        
        if (
          text === 'Get Now' || 
          text === 'Pay Now' || 
          text === 'Confirm Order' || 
          text.includes('Place Order') ||
          target.closest('#getNow, button[id="getNow"]')
        ) {
          e.preventDefault()
          e.stopPropagation()
          showPlaygroundToast('Order #ORD-84920 completed successfully! Pass #1502 added to your wallet.', 'success')
          triggerNavigation('auth-order-history')
          return
        }
        if (text === 'Apply') {
          e.preventDefault()
          e.stopPropagation()
          showPlaygroundToast('Promotion code applied! -¥500 discount on your order.', 'success')
          return
        }
      }



      // --- MY REWARDS ACTIONS ---
      if (pageId === 'auth-my-rewards') {
        const claimBtn = target.closest('.claim-reward-btn')
        if (claimBtn) {
          e.preventDefault()
          e.stopPropagation()
          const cardItem = claimBtn.closest('.reward-card-item')
          const title = claimBtn.getAttribute('data-title') || cardItem?.getAttribute('data-title') || 'Member Pass'
          const badge = cardItem?.querySelector('.status-badge')
          if (badge) {
            badge.textContent = 'Claimed'
            badge.className = 'status-badge text-[11px] sm:text-xs rounded-full font-medium capitalize px-2.5 py-0.5 text-emerald-700 bg-emerald-100 transition-colors'
          }
          claimBtn.textContent = 'Claimed'
          ;(claimBtn as HTMLButtonElement).disabled = true
          claimBtn.className = 'claim-reward-btn w-full h-[38px] min-[521px]:h-[42px] px-4 rounded-lg text-[13px] min-[521px]:text-[14px] font-semibold transition-all bg-emerald-600 text-white cursor-default shadow-sm flex items-center justify-center opacity-90'

          showPlaygroundToast(`Successfully claimed "${title}"!`, 'success')

          const modal = containerRef.current?.querySelector('#rewardRedeemModal')
          const modalTitle = containerRef.current?.querySelector('#modalPassTitle')
          if (modal) {
            if (modalTitle) modalTitle.textContent = title
            modal.classList.remove('hidden')
          }
          return
        }

        const closeBtn = target.closest('#closeModalBtn')
        if (closeBtn) {
          e.preventDefault()
          e.stopPropagation()
          const modal = containerRef.current?.querySelector('#rewardRedeemModal')
          if (modal) modal.classList.add('hidden')
          return
        }

        const walletBtn = target.closest('#viewWalletBtn')
        if (walletBtn) {
          e.preventDefault()
          e.stopPropagation()
          const modal = containerRef.current?.querySelector('#rewardRedeemModal')
          if (modal) modal.classList.add('hidden')
          triggerNavigation('auth-wallet')
          return
        }

        const backBtn = target.closest('#rewardBackBtn')
        if (backBtn) {
          e.preventDefault()
          e.stopPropagation()
          triggerNavigation('auth-wallet')
          return
        }
      }



      // --- MEMBER PASS CARD (with hole mask or aspect-[3/4]) ---
      if (
        (target.closest('.card-hole-mask') ||
        target.closest('[class*="card-hole"]') ||
        (target.closest('[class*="aspect-[3/4]"]') && pageId !== 'auth-card-detail')) &&
        pageId !== 'auth-my-rewards' &&
        !target.closest('#community-tab-products') &&
        !target.closest('#community-items-section') &&
        !target.closest('#tab-content-products')
      ) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-card-detail')
        return
      }

      // --- SHOP ITEMS (Product thumbnails / list) ---
      if (
        target.closest('.product-card') ||
        target.closest('[class*="product-item"]') ||
        (target.closest('.cursor-pointer') && target.closest('.cursor-pointer')?.textContent?.includes('Item 01'))
      ) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-shop-item-detail')
        return
      }
      if (target.closest('.cursor-pointer')?.textContent?.includes('Item 02')) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-shop-item-detail-2')
        return
      }

      // --- CHECK IF CLICKED <a href="..."> ---
      // Always stay on localhost playground — never navigate to live Scalably hosts.
      const anchor = target.closest('a')
      if (anchor) {
        const href = anchor.getAttribute('href')
        if (href && !href.startsWith('javascript:') && !href.startsWith('#')) {
          const matchedPage = mapHrefToPageId(href, isLoggedIn)
          if (matchedPage) {
            e.preventDefault()
            e.stopPropagation()
            triggerNavigation(matchedPage)
            return
          }
          const isExternalScalably =
            /scalably\.com/i.test(href) ||
            href.startsWith('http://') ||
            href.startsWith('https://') ||
            href.startsWith('/')
          if (isExternalScalably) {
            e.preventDefault()
            e.stopPropagation()
            showPlaygroundToast(`Local only — no live dump mapped for: ${href.slice(0, 80)}`, 'info')
            return
          }
        }
      }



      // --- SCALABLY LOGO ---
      if (
        target.closest('img[alt="sidebar.logo"]') || 
        target.closest('img[src*="logo"]') ||
        target.closest('img[alt*="scalably"]')
      ) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation(isLoggedIn ? 'community-147' : 'home')
        return
      }

      // --- TARGET-SPECIFIC TEXT MATCHING (Look at deepest leaf node first) ---
      const leafText = (target.textContent?.trim() || '').replace(/\s+/g, ' ')
      const leafTag = target.tagName.toUpperCase()
      const parentP = target.closest('p, h5, button, [role="tab"], [role="button"]') as HTMLElement
      const targetText = parentP ? parentP.textContent?.trim().replace(/\s+/g, ' ') || leafText : leafText

      // 1. Orders History
      if (targetText.includes('Orders History') || targetText === 'Order History' || targetText === 'My Orders') {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-order-history')
        return
      }

      // 2. About Us
      if (targetText === 'About Us' || targetText.includes('About Innovative')) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-community-about-us')
        return
      }

      // 3. Member Card Store
      if (targetText.includes('Member Card Store') || targetText === 'Product List') {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('community-147')
        return
      }

      // 4. Shop menu item (exact leaf)
      if (targetText === 'Shop' && (leafTag === 'H5' || target.closest('h5') || leafTag === 'DIV')) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('community-147')
        return
      }

      // 5. Campaign menu item (exact leaf)
      if (targetText === 'Campaign' && (leafTag === 'H5' || target.closest('h5') || leafTag === 'DIV' || leafTag === 'SPAN')) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-community-campaigns')
        return
      }
      if (targetText.includes('Create Campaign') || targetText.includes('New Campaign')) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-campaign-mgmt')
        return
      }

      // 6. Review menu item (exact leaf)
      if ((targetText === 'Review' || targetText === 'Reviews') && (leafTag === 'H5' || target.closest('h5') || leafTag === 'DIV' || leafTag === 'SPAN')) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-community-review')
        return
      }
      if (targetText.includes('Write Review') || targetText.includes('Write a Review')) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-community-review-shop')
        return
      }

      // 7. Buy / Checkout / Get Now
      if (
        targetText === 'Buy' || 
        targetText === 'Purchase' || 
        targetText === 'Checkout' || 
        targetText === 'Order Now' || 
        targetText === 'Confirm Order' ||
        (targetText === 'Get Now' && pageId !== 'auth-my-rewards') ||
        targetText.includes('Buy Pass') ||
        (targetText.includes('Claim') && pageId !== 'auth-my-rewards')
      ) {
        if (pageId !== 'auth-community-checkout' && pageId !== 'auth-my-rewards') {
          e.preventDefault()
          e.stopPropagation()
          triggerNavigation('auth-community-checkout')
          return
        }
      }



      // 8. Add to Cart → checkout (cart page removed)
      if (targetText.includes('Add to Cart') || targetText === 'Add to cart') {
        e.preventDefault()
        e.stopPropagation()
        showPlaygroundToast('Item added — opening checkout', 'success')
        triggerNavigation('auth-community-checkout')
        return
      }

      // 9. Projects & Crowdfunding
      if (
        targetText === 'Create Project' || 
        targetText.includes('Create Project') || 
        targetText.includes('New Project') || 
        targetText.includes('Create Member Card') ||
        targetText.includes('Add Item')
      ) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-community-project-create')
        return
      }
      if (targetText === 'Support Now' || targetText.includes('Support Now')) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('crowdfunding-page')
        return
      }
      if (targetText.includes('Tokyo Arena') || targetText.includes('Esports League')) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-community-project-detail')
        return
      }
      if (targetText === 'Project' || targetText === 'Projects' || targetText.includes('Project List')) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-community-project')
        return
      }

      // 10. Invitation Links
      if (targetText.includes('Invite Link') || targetText.includes('Invitation') || targetText === 'Invites' || targetText === 'Invitation Links') {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-community-invites')
        return
      }

      // 11. Community Settings
      if (targetText.includes('Group Settings') || targetText.includes('Community Settings') || targetText === 'Edit Community') {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-community-settings')
        return
      }

      // 12. Dashboard Tabs
      if (targetText.includes('Order Management') || (targetText === 'Orders' && target.closest('#dashboard, [class*="dashboard"]'))) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-dashboard-orders')
        return
      }
      if (targetText.includes('Sales Statistic') || (targetText === 'Statistic' && target.closest('#dashboard, [class*="dashboard"]'))) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-dashboard-stats')
        return
      }
      if (targetText.includes('Member Management') || (targetText === 'Members' && target.closest('#dashboard, [class*="dashboard"]'))) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-dashboard-member')
        return
      }
      if (targetText.includes('Pass Issuance') || targetText.includes('Issuance History')) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-dashboard-issuance')
        return
      }
      if (targetText.includes('Group Dashboard') || (targetText === 'Dashboard' && !target.closest('header'))) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-dashboard')
        return
      }

      // 13. User Account Settings
      if (targetText === 'Settings' || targetText.includes('Account Settings')) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-settings')
        return
      }

      // 14. Rewards
      if (targetText.includes('Reward') || targetText === 'My Rewards') {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-my-rewards')
        return
      }

      // 15. Wallet
      if (targetText === 'Wallet' || targetText === 'My Wallet' || targetText.includes('Connect Wallet')) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-wallet')
        return
      }

      // 16. Profile
      if (targetText === 'Profile' || targetText === 'User Profile') {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('auth-profile')
        return
      }

      // 17. Auth Actions
      const isAuthActionClickable = Boolean(
        target.closest('button, a, [role="button"], input[type="submit"]') ||
        target.classList.contains('cursor-pointer')
      )
      if (isAuthActionClickable && (targetText === 'Login' || targetText === 'Log in' || targetText === 'Sign in')) {
        e.preventDefault()
        e.stopPropagation()
        if (isLoggedIn) {
          showPlaygroundToast('Already logged in as TADA (Community Admin)', 'info')
          triggerNavigation('auth-profile')
        } else {
          triggerNavigation('login')
        }
        return
      }
      if (targetText === 'Register' || targetText === 'Sign up' || targetText.includes('Create Account')) {
        e.preventDefault()
        e.stopPropagation()
        if (isLoggedIn) {
          showPlaygroundToast('Logged in as TADA. Switched to Community view.', 'info')
          triggerNavigation('community-147')
        } else {
          triggerNavigation('register')
        }
        return
      }
      if (targetText === 'Logout' || targetText === 'Log out' || targetText === 'Sign out') {
        e.preventDefault()
        e.stopPropagation()
        if (onLogout) onLogout()
        showPlaygroundToast('Logged out of Scalably.', 'info')
        triggerNavigation('home')
        return
      }

      // 18. Pricing & Legal
      if (targetText === 'Pricing' || targetText.includes('Plans & Pricing')) {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('pricing')
        return
      }
      if (targetText.includes('Terms of Service') || targetText === 'Terms') {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('terms')
        return
      }
      if (targetText.includes('Privacy Policy') || targetText === 'Privacy') {
        e.preventDefault()
        e.stopPropagation()
        triggerNavigation('privacy')
        return
      }

      // 19. Archived Groups Page Actions
      const toggleListBtn = target.closest('#btnToggleArchivedList') as HTMLElement
      const toggleEmptyBtn = target.closest('#btnToggleArchivedEmpty') as HTMLElement
      const archivedGrid = root.querySelector('#archivedGridContainer') as HTMLElement
      const archivedEmpty = root.querySelector('#archivedEmptyState') as HTMLElement

      if (toggleListBtn) {
        e.preventDefault()
        e.stopPropagation()
        if (archivedGrid && archivedEmpty) {
          archivedGrid.classList.remove('hidden')
          archivedEmpty.classList.add('hidden')
          toggleListBtn.classList.add('bg-white', 'text-[#36499B]', 'shadow-sm')
          toggleListBtn.classList.remove('text-gray-500')
          toggleEmptyBtn?.classList.remove('bg-white', 'text-[#36499B]', 'shadow-sm')
          toggleEmptyBtn?.classList.add('text-gray-500')
        }
        return
      }

      if (toggleEmptyBtn) {
        e.preventDefault()
        e.stopPropagation()
        if (archivedGrid && archivedEmpty) {
          archivedGrid.classList.add('hidden')
          archivedEmpty.classList.remove('hidden')
          toggleEmptyBtn.classList.add('bg-white', 'text-[#36499B]', 'shadow-sm')
          toggleEmptyBtn.classList.remove('text-gray-500')
          toggleListBtn?.classList.remove('bg-white', 'text-[#36499B]', 'shadow-sm')
          toggleListBtn?.classList.add('text-gray-500')
        }
        return
      }

      const sortBtn = target.closest('#archivedSortBtn') as HTMLElement
      if (sortBtn) {
        e.preventDefault()
        e.stopPropagation()
        const sortLabel = root.querySelector('#currentSortLabel')
        if (sortLabel) {
          sortLabel.textContent = sortLabel.textContent === 'Oldest' ? 'Newest' : 'Oldest'
          showPlaygroundToast(`Sorted by ${sortLabel.textContent}`, 'info')
        }
        return
      }

      const menuBtn = target.closest('.group-menu-btn') as HTMLElement
      if (menuBtn) {
        e.preventDefault()
        e.stopPropagation()
        const dropdown = menuBtn.parentElement?.querySelector('.group-dropdown-menu')
        root.querySelectorAll('.group-dropdown-menu').forEach((d) => {
          if (d !== dropdown) d.classList.add('hidden')
        })
        dropdown?.classList.toggle('hidden')
        return
      }

      // Close open dropdowns when clicking elsewhere
      if (!target.closest('.group-dropdown-menu')) {
        root.querySelectorAll('.group-dropdown-menu').forEach((d) => d.classList.add('hidden'))
      }

      const restoreBtn = target.closest('.restore-action-btn') as HTMLElement
      if (restoreBtn) {
        e.preventDefault()
        e.stopPropagation()
        const modal = root.querySelector('#restoreGroupModal') as HTMLElement
        const targetName = restoreBtn.getAttribute('data-group-name') || ''
        const targetNameEl = root.querySelector('#restoreTargetGroupName')
        const codeDisplay = root.querySelector('#restoreValidCodeDisplay')
        const input = root.querySelector('#restoreCodeInput') as HTMLInputElement
        const error = root.querySelector('#restoreErrorText') as HTMLElement

        if (targetNameEl) targetNameEl.textContent = targetName
        const randomCode = Math.floor(1000 + Math.random() * 9000).toString()
        if (codeDisplay) codeDisplay.textContent = randomCode
        if (input) input.value = ''
        if (error) error.classList.add('hidden')
        modal?.setAttribute('data-target-card-id', restoreBtn.getAttribute('data-group-id') || '')
        modal?.classList.remove('hidden')
        return
      }

      const cancelRestoreBtn = target.closest('#btnCancelRestore') as HTMLElement
      if (cancelRestoreBtn) {
        e.preventDefault()
        e.stopPropagation()
        const modal = root.querySelector('#restoreGroupModal') as HTMLElement
        modal?.classList.add('hidden')
        return
      }

      const submitRestoreBtn = target.closest('#btnSubmitRestore') as HTMLElement
      if (submitRestoreBtn) {
        e.preventDefault()
        e.stopPropagation()
        const modal = root.querySelector('#restoreGroupModal') as HTMLElement
        const codeDisplay = root.querySelector('#restoreValidCodeDisplay')?.textContent?.trim() || ''
        const input = root.querySelector('#restoreCodeInput') as HTMLInputElement
        const error = root.querySelector('#restoreErrorText') as HTMLElement
        const val = input?.value.trim()

        if (val === codeDisplay) {
          modal?.classList.add('hidden')
          showPlaygroundToast('Group restored successfully!', 'success')
          const cardId = modal?.getAttribute('data-target-card-id')
          if (cardId) {
            const card = root.querySelector(`.archived-group-card[data-id="${cardId}"]`)
            card?.remove()
          }
          const remainingCards = root.querySelectorAll('.archived-group-card')
          if (remainingCards.length === 0) {
            const grid = root.querySelector('#archivedGridContainer') as HTMLElement
            const empty = root.querySelector('#archivedEmptyState') as HTMLElement
            grid?.classList.add('hidden')
            empty?.classList.remove('hidden')
            const listBtn = root.querySelector('#btnToggleArchivedList')
            const emptyBtn = root.querySelector('#btnToggleArchivedEmpty')
            listBtn?.classList.remove('bg-white', 'text-[#36499B]', 'shadow-sm')
            listBtn?.classList.add('text-gray-500')
            emptyBtn?.classList.add('bg-white', 'text-[#36499B]', 'shadow-sm')
            emptyBtn?.classList.remove('text-gray-500')
          }
        } else {
          error?.classList.remove('hidden')
        }
        return
      }
    }

    root.addEventListener('click', handleClick)

    const rewardSearch = root.querySelector('#rewardSearchInput')
    const rewardGrid = root.querySelector('#rewardCardsGrid')
    const handleRewardSearch = (e: Event) => {
      const q = (e.target as HTMLInputElement).value.toLowerCase().trim()
      const cards = rewardGrid?.querySelectorAll('.reward-card-item')
      cards?.forEach((c) => {
        const title = (c.getAttribute('data-title') || '').toLowerCase()
        ;(c as HTMLElement).style.display = !q || title.includes(q) ? '' : 'none'
      })
    }
    if (rewardSearch && rewardGrid) {
      rewardSearch.addEventListener('input', handleRewardSearch)
    }

    const archivedSearch = root.querySelector('#archivedSearchInput')
    const handleArchivedSearch = (e: Event) => {
      const q = (e.target as HTMLInputElement).value.toLowerCase().trim()
      const cards = root.querySelectorAll('.archived-group-card')
      cards.forEach((c) => {
        const name = (c.getAttribute('data-name') || '').toLowerCase()
        ;(c as HTMLElement).style.display = !q || name.includes(q) ? '' : 'none'
      })
    }
    if (archivedSearch) {
      archivedSearch.addEventListener('input', handleArchivedSearch)
    }

    return () => {
      forms.forEach((form) => form.removeEventListener('submit', handleFormSubmit))
      root.removeEventListener('click', handleClick)
      if (rewardSearch) {
        rewardSearch.removeEventListener('input', handleRewardSearch)
      }
      if (archivedSearch) {
        archivedSearch.removeEventListener('input', handleArchivedSearch)
      }
    }
  }, [html, pageId, isLoggedIn, onNavigate, onGoBack, onLoginSuccess, onLogout])

  return (
    <div className="w-full min-h-screen bg-transparent relative text-[#232323]">
      <div
        ref={containerRef}
        className="w-full min-h-screen text-[#232323]"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  )
}

export default ClonedHtmlView
