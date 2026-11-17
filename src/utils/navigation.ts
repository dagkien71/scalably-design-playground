import { PageId } from '../types/pages'

export function mapHrefToPageId(href: string, isLoggedIn: boolean = true): PageId | null {
  if (!href) return null
  const clean = href.replace(/^https?:\/\/[^\/]+/, '').replace(/^\/en/, '').replace(/\/$/, '') || '/'

  // 1. Home / Logo
  if (clean === '/' || clean === '') {
    return isLoggedIn ? 'community-147' : 'home'
  }

  // 2. Auth & Public
  if (clean.startsWith('/login') || clean.startsWith('/auth/login')) return 'login'
  if (clean.startsWith('/register') || clean.startsWith('/auth/register')) return 'register'
  if (clean.startsWith('/pricing')) return 'pricing'
  if (clean.startsWith('/forgot-password') || clean.startsWith('/verify/forgot-password')) return 'login'

  // 3. Legal
  if (clean.startsWith('/terms-services') || clean.startsWith('/terms')) return 'terms'
  if (clean.startsWith('/privacy-policy') || clean.startsWith('/privacy')) return 'privacy'

  // 4. Invites
  if (clean.includes('YB9MMM9VQUZH')) {
    if (clean.includes('/item')) return 'invite-ant-item'
    if (clean.includes('/nft')) return 'invite-ant-nft'
    if (clean.includes('/crowdfunding')) return 'invite-ant-crowdfunding'
    return 'invite-ant'
  }
  if (clean.includes('TMCNJABURC5L')) {
    if (clean.includes('/item')) return 'invite-lumaris-item'
    if (clean.includes('/nft')) return 'invite-lumaris-nft'
    if (clean.includes('/crowdfunding')) return 'invite-lumaris-crowdfunding'
    return 'invite-lumaris'
  }
  if (clean.includes('tab=invites') || clean.includes('tab=listInvite')) {
    return 'auth-community-invites'
  }
  if (clean.includes('/invites')) return 'auth-community-invites'
  // Access Limited detail (gated item) — item/500 is the known live dump
  if (clean.includes('/item/500') || clean.includes('access-limited-detail')) {
    return 'auth-access-limited-detail'
  }

  // 5. Checkout, payment, wallet money flows
  if (clean.startsWith('/transfer')) return 'auth-transfer'
  if (clean.startsWith('/withdraw')) return 'auth-withdraw'
  if (clean.startsWith('/offers')) return 'auth-offers'
  if (clean.includes('/payment/completed')) return 'auth-payment-completed'
  if (clean.startsWith('/payment')) return 'auth-payment'
  if (clean.includes('/nft/')) return 'auth-nft-detail'
  if (clean.includes('/checkout') || clean.includes('/cart')) {
    return 'auth-community-checkout'
  }

  // 6. Shop Items & Card Detail
  if (clean.includes('/item/2') || clean.includes('itemId=2')) return 'auth-shop-item-detail-2'
  if (clean.includes('/item/') || clean.includes('/item')) return 'auth-shop-item-detail'
  if (clean.match(/\/membership\/\d+/) || clean.includes('/card-detail')) {
    return 'auth-card-detail'
  }
  if (clean.includes('/about-us')) return 'auth-community-about-us'

  // 6b. Community management / store query tabs (exact live routes)
  if (clean.includes('tab=items') || clean.includes('tab=products')) return 'auth-community-147-items'
  if (clean.includes('tab=membership') || clean.includes('tab=memberCardStore')) return 'auth-community-147-membership'
  if (clean.includes('/promotion-code/create')) return 'auth-community-147-promotion-create'
  if (clean.includes('/gift-event/create')) return 'auth-community-147-giftEvent-create'
  if (clean.includes('tab=promotionCode') || clean.includes('tab=promotions')) return 'auth-community-147-promotionCode'
  if (clean.includes('tab=giftEvent')) return 'auth-community-147-giftEvent'
  if (clean.includes('tab=members') && !clean.includes('tab=membership')) return 'auth-community-147-members'
  if (clean.includes('tab=nftGifting') || clean.includes('tab=nft-gifting')) return 'auth-community-147-nftGifting'
  if (clean.includes('/nft-gifting')) return 'auth-community-nft-gifting'
  if (clean.includes('/policy')) return 'auth-community-policy'
  if (clean.includes('/onboarding')) return 'auth-community-onboarding'
  if (clean.match(/\/community\/\d+\/edit/)) return 'auth-community-edit'
  if (clean.includes('/request-member')) return 'auth-community-request-member'
  if (clean.match(/\/member\/\d+/)) return 'auth-community-147-member-detail'
  if (clean.match(/\/community\/\d+\/members$/)) return 'auth-community-members-page'
  if (clean.includes('/campaign-management')) return 'auth-community-campaign-management'
  if (clean.includes('tab=projects')) return 'auth-community-147-projects'

  // 7. Projects & Crowdfunding (real create/edit pages, not fake modals)
  if (clean.includes('/project/create') || clean.includes('tab=project-create')) {
    return 'auth-community-project-create'
  }
  if (clean.includes('/membership/create')) return 'auth-community-project-create-pass'
  if (clean.includes('/gift/create')) return 'auth-community-project-create-gift'
  if (clean.includes('/crowdfunding/create')) return 'auth-community-project-create-crowdfunding'
  if (clean.includes('/items/preview-add') || clean.includes('/items/add')) {
    return 'auth-community-project-preview-add-item'
  }
  if (clean.match(/\/membership\/detail\/\d+/)) return 'auth-community-project-pass-detail'
  if (clean.match(/\/gift\/detail\/\d+/)) return 'auth-community-project-gift-detail'
  if (clean.match(/\/items\/detail\/\d+/)) return 'auth-community-project-item-detail'
  if (clean.match(/\/project\/\d+\/edit/)) return 'auth-community-project-edit'
  // Full live project tabs (separate dumps — do not assemble/slice HTML)
  if (clean.includes('kind=voucher')) return 'auth-community-project-detail-gift'
  if (clean.includes('kind=items')) return 'auth-community-project-detail-products'
  if (clean.includes('kind=crowdfunding')) return 'auth-community-project-detail-crowdfunding'
  if (clean.includes('kind=orders')) return 'auth-community-project-detail-orders'
  if (clean.includes('kind=members')) return 'auth-community-project-detail-members'
  if (clean.includes('kind=membership') || clean.match(/\/project\/\d+/)) {
    return 'auth-community-project-detail'
  }
  if (clean.includes('/project')) return 'auth-community-project'
  if (clean.includes('/crowdfunding') || clean.includes('tab=crowdfunding')) {
    return 'crowdfunding-page'
  }

  // 8. Campaigns (local playground pages — never leave localhost)
  // Prefer explicit campaign-dev / campaign-mgmt prefixes when present in rewritten hrefs
  if (clean.startsWith('/campaign-mgmt') || href.includes('campaign-management-dev.scalably.com')) {
    if (clean.includes('/notification')) return 'campaign-mgmt-notification'
    if (clean.includes('/profile')) return 'campaign-mgmt-profile'
    if (clean.includes('/community')) return 'campaign-mgmt-community'
    if (clean.includes('/offers')) return 'campaign-mgmt-list'
    return 'campaign-mgmt-list'
  }
  if (clean.startsWith('/campaign-dev') || href.includes('campaign-dev.scalably.com')) {
    if (clean.includes('/notification')) return 'campaign-dev-notification'
    if (clean.includes('/profile')) return 'campaign-dev-profile'
    if (clean.includes('/community')) return 'campaign-dev-community'
    if (clean.includes('/offers')) return 'campaign-dev-offers'
    if (clean === '/campaign-dev' || clean === '/campaign-dev/' || clean.endsWith('campaign-dev.com/')) {
      return 'campaign-dev-home'
    }
    if (clean.includes('marketing-campaign')) return 'campaign-dev-list'
    return 'campaign-dev-list'
  }
  if (clean.includes('campaign-management') || clean.includes('marketing-campaign') || clean.includes('tab=campaign')) {
    return 'campaign-mgmt-list'
  }

  // 9. Creator Dashboard & Subpages
  if (clean.includes('/dashboard/order') || clean.includes('tab=dashboard-order')) return 'auth-dashboard-orders'
  if (clean.includes('/dashboard/statistic') || clean.includes('tab=statistic')) return 'auth-dashboard-stats'
  if (clean.includes('/dashboard/member') || clean.includes('tab=dashboard-member')) return 'auth-dashboard-member'
  if (clean.includes('/dashboard/issuance') || clean.includes('tab=issuance')) return 'auth-dashboard-issuance'
  if (clean.includes('/dashboard/subscription')) return 'auth-dashboard-subscription'
  if (clean.includes('/dashboard/feed-all')) return 'auth-dashboard-feed-all'
  if (clean.includes('tab=direct-marketing') || clean.includes('/direct-marketing/create')) {
    return clean.includes('/direct-marketing/create') ? 'auth-dm-create' : 'auth-dashboard-direct-marketing'
  }
  if (clean.includes('/direct-marketing')) return 'auth-dm-create'
  if (clean.includes('tab=tracking-link') || clean.includes('/tracking-link')) return 'auth-dashboard-tracking-link'
  if (clean.includes('/dashboard/reviews/templates')) return 'auth-dashboard-reviews-templates'
  if (clean.includes('/dashboard/reviews/shops')) return 'auth-dashboard-reviews-shops'
  if (clean.includes('/dashboard/reviews/items')) return 'auth-dashboard-reviews-items'
  if (clean.includes('/dashboard/reviews/campaigns')) return 'auth-dashboard-reviews-campaigns'
  if (clean.includes('/dashboard/reviews/articles')) return 'auth-dashboard-reviews-articles'
  if (clean.includes('/dashboard/reviews/report')) return 'auth-dashboard-reviews-report'
  if (clean.includes('/dashboard/reviews/digital-cards')) return 'auth-dashboard-reviews-digital-cards'
  if (clean.includes('/dashboard/reviews')) return 'auth-dashboard-reviews-templates'
  if (clean.includes('/dashboard')) return 'auth-dashboard'

  // 10. Reviews (banner gear is a real live route)
  if (clean.includes('/review/shop') || clean.includes('shopId=')) return 'auth-community-review-shop'
  if (clean.includes('/review/banner')) return 'auth-community-review-banner'
  if (clean.includes('/review/write-review')) return 'auth-community-review-write'
  if (clean.includes('/review/tips')) return 'auth-community-review-tips'
  if (clean.includes('/review/membership')) return 'auth-community-review-membership'
  if (clean.includes('/review/item')) return 'auth-community-review-item'
  if (clean.includes('/review/campaigns')) return 'auth-community-review-campaigns'
  if (clean.includes('/review/articles')) return 'auth-community-review-articles'
  if (clean.includes('/review/search')) return 'auth-community-review-search'
  if (clean.includes('/review')) return 'auth-community-review'

  // 11. Community Settings & Archive
  if (clean.includes('/settings') && clean.includes('/community/')) return 'auth-community-settings'
  if (clean.includes('/community/archived') || clean.includes('/archived') || clean.includes('tab=archived')) {
    return 'auth-community-archived'
  }

  // 12. Community Store / Home
  if (clean.startsWith('/community/147') || clean === '/community' || clean.startsWith('/community/')) {
    return 'community-147'
  }

  // 13. User Space & Profile
  if (clean.includes('/my-wallet') || clean.includes('tab=wallet')) return 'auth-wallet'
  if (clean.includes('/notifications')) return 'auth-notifications'
  if (clean.includes('/order-history') || clean.includes('my-purchase') || clean.includes('tab=orders')) {
    return 'auth-order-history'
  }
  if (clean.includes('/my-rewards') || clean.includes('/rewards') || clean.includes('tab=rewards')) {
    return 'auth-my-rewards'
  }
  // Sidebar avatar on live → /profile/:name?tab=settings (Account Settings UI)
  if (clean.includes('tab=settings') || clean.startsWith('/setting')) return 'auth-settings'
  if (clean.match(/\/profile\/[^/]+/) && clean.includes('settings')) return 'auth-settings'
  if (clean.startsWith('/profile')) return 'auth-profile'

  return null
}
