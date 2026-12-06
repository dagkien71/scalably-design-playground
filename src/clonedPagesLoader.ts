import type { PageId } from './types/pages'

export type StudioViewport = 'desktop' | 'tablet' | 'mobile'

export const VIEWPORT_WIDTHS: Record<StudioViewport, number> = {
  desktop: 1440,
  tablet: 768,
  mobile: 390
}

export interface ClonedPageFilePair {
  desktop: string
  tablet?: string
  mobile?: string
}

/**
 * Mapping of Web UI reference PageIds to lazy-loaded HTML snapshots under `src/cloned-pages/`.
 * Kept as a static map so both Vite's glob loader and `scripts/sync-live-webui.mjs` share one source of truth.
 */
export const CLONED_PAGE_FILES: Partial<Record<PageId, ClonedPageFilePair>> = {
  login: { desktop: 'login.html' },
  register: { desktop: 'register.html' },
  'invite-ant': { desktop: 'invite-ant.html' },
  'invite-lumaris': { desktop: 'invite-lumaris.html' },
  'invite-ant-item': { desktop: 'invite-ant-item.html' },
  'invite-ant-nft': { desktop: 'invite-ant-nft.html' },
  'invite-ant-crowdfunding': { desktop: 'invite-ant-crowdfunding.html' },
  'invite-lumaris-item': { desktop: 'invite-lumaris-item.html' },
  'invite-lumaris-nft': { desktop: 'invite-lumaris-nft.html' },
  'invite-lumaris-crowdfunding': { desktop: 'invite-lumaris-crowdfunding.html' },
  terms: { desktop: 'terms.html' },
  privacy: { desktop: 'privacy.html' },
  pricing: { desktop: 'pricing.html' },
  'community-147': { desktop: 'auth-community-147.html' },
  'auth-community-147-items': { desktop: 'auth-community-147-items.html' },
  'auth-community-147-membership': { desktop: 'auth-community-147-membership.html' },
  'auth-community-147-projects': { desktop: 'auth-community-147-projects.html' },
  'auth-community-147-promotionCode': { desktop: 'auth-community-147-promotionCode.html' },
  'auth-community-147-promotion-create': { desktop: 'auth-community-147-promotion-create.html' },
  'auth-community-147-giftEvent': { desktop: 'auth-community-147-giftEvent.html' },
  'auth-community-147-giftEvent-create': { desktop: 'auth-community-147-giftEvent-create.html' },
  'auth-community-147-members': { desktop: 'auth-community-147-members.html' },
  'auth-community-147-member-detail': { desktop: 'auth-community-147-member-detail.html' },
  'auth-community-147-nftGifting': { desktop: 'auth-community-147-nftGifting.html' },
  'auth-community-nft-gifting': { desktop: 'auth-community-nft-gifting.html' },
  'auth-community-policy': { desktop: 'auth-community-policy.html' },
  'auth-community-onboarding': { desktop: 'auth-community-onboarding.html' },
  'auth-community-edit': { desktop: 'auth-community-edit.html' },
  'auth-community-request-member': { desktop: 'auth-community-request-member.html' },
  'auth-community-members-page': { desktop: 'auth-community-members-page.html' },
  'auth-community-campaign-management': { desktop: 'auth-community-campaign-management.html' },
  'auth-card-detail': { desktop: 'auth-card-detail.html', mobile: 'auth-card-detail-mobile.html' },
  'auth-shop-item-detail': { desktop: 'auth-shop-item-detail.html', mobile: 'auth-shop-item-detail-mobile.html' },
  'auth-shop-item-detail-2': { desktop: 'auth-shop-item-detail-2.html' },
  'auth-access-limited-cards': { desktop: 'auth-access-limited-cards.html' },
  'auth-access-limited-detail': { desktop: 'auth-access-limited-detail.html' },
  'auth-community-about-us': { desktop: 'auth-community-about-us.html' },
  'auth-community-archived': { desktop: 'auth-community-archived.html' },
  'auth-community-checkout': { desktop: 'auth-community-checkout.html', mobile: 'auth-community-checkout-mobile.html' },
  'auth-community-campaigns': { desktop: 'auth-community-campaigns.html' },
  'auth-campaign-mgmt': { desktop: 'auth-campaign-mgmt.html' },
  'campaign-mgmt-list': { desktop: 'campaign-mgmt-list.html' },
  'campaign-mgmt-community': { desktop: 'campaign-mgmt-community.html' },
  'campaign-mgmt-notification': { desktop: 'campaign-mgmt-notification.html' },
  'campaign-mgmt-profile': { desktop: 'campaign-mgmt-profile.html' },
  'campaign-dev-list': { desktop: 'campaign-dev-list.html' },
  'campaign-dev-home': { desktop: 'campaign-dev-home.html' },
  'campaign-dev-offers': { desktop: 'campaign-dev-offers.html' },
  'campaign-dev-community': { desktop: 'campaign-dev-community.html' },
  'campaign-dev-notification': { desktop: 'campaign-dev-notification.html' },
  'campaign-dev-profile': { desktop: 'campaign-dev-profile.html' },
  'modal-pass-share': { desktop: 'modal-pass-share.html' },
  'modal-pass-share-mobile': { desktop: 'modal-pass-share-mobile.html' },
  'modal-pass-gallery-all': { desktop: 'modal-pass-gallery-all.html' },
  'modal-pass-gallery-all-mobile': { desktop: 'modal-pass-gallery-all-mobile.html' },
  'modal-shop-share': { desktop: 'modal-shop-share.html' },
  'modal-shop-buy': { desktop: 'modal-shop-buy.html' },
  'modal-project-pass-more': { desktop: 'modal-project-pass-more.html' },
  'modal-invite-create': { desktop: 'modal-invite-create.html' },
  'modal-members-invite': { desktop: 'modal-members-invite.html' },
  'auth-community-project': { desktop: 'auth-community-project.html' },
  'auth-community-project-detail': { desktop: 'auth-community-project-detail.html' },
  'auth-community-project-detail-gift': { desktop: 'auth-community-project-detail-gift.html' },
  'auth-community-project-detail-products': { desktop: 'auth-community-project-detail-products.html' },
  'auth-community-project-detail-crowdfunding': { desktop: 'auth-community-project-detail-crowdfunding.html' },
  'auth-community-project-detail-orders': { desktop: 'auth-community-project-detail-orders.html' },
  'auth-community-project-detail-members': { desktop: 'auth-community-project-detail-members.html' },
  'auth-community-project-create': { desktop: 'auth-community-project-create.html' },
  'auth-community-project-edit': { desktop: 'auth-community-project-edit.html' },
  'auth-community-project-create-pass': { desktop: 'auth-community-project-create-pass.html' },
  'auth-community-project-create-gift': { desktop: 'auth-community-project-create-gift.html' },
  'auth-community-project-create-crowdfunding': { desktop: 'auth-community-project-create-crowdfunding.html' },
  'auth-community-project-preview-add-item': { desktop: 'auth-community-project-preview-add-item.html' },
  'auth-community-project-pass-detail': { desktop: 'auth-community-project-pass-detail.html' },
  'auth-community-project-gift-detail': { desktop: 'auth-community-project-gift-detail.html' },
  'auth-community-project-item-detail': { desktop: 'auth-community-project-item-detail.html' },
  'auth-dashboard': { desktop: 'auth-dashboard-147.html' },
  'auth-dashboard-orders': { desktop: 'auth-dashboard-orders.html' },
  'auth-dashboard-stats': { desktop: 'auth-dashboard-stats.html' },
  'auth-dashboard-member': { desktop: 'auth-dashboard-member.html' },
  'auth-dashboard-issuance': { desktop: 'auth-dashboard-issuance.html' },
  'auth-dashboard-subscription': { desktop: 'auth-dashboard-subscription.html' },
  'auth-dashboard-feed-all': { desktop: 'auth-dashboard-feed-all.html' },
  'auth-dashboard-direct-marketing': { desktop: 'auth-dashboard-direct-marketing.html' },
  'auth-dashboard-tracking-link': { desktop: 'auth-dashboard-tracking-link.html' },
  'auth-dashboard-reviews-templates': { desktop: 'auth-dashboard-reviews-templates.html' },
  'auth-dashboard-reviews-shops': { desktop: 'auth-dashboard-reviews-shops.html' },
  'auth-dashboard-reviews-items': { desktop: 'auth-dashboard-reviews-items.html' },
  'auth-dashboard-reviews-campaigns': { desktop: 'auth-dashboard-reviews-campaigns.html' },
  'auth-dashboard-reviews-articles': { desktop: 'auth-dashboard-reviews-articles.html' },
  'auth-dashboard-reviews-report': { desktop: 'auth-dashboard-reviews-report.html' },
  'auth-dashboard-reviews-digital-cards': { desktop: 'auth-dashboard-reviews-digital-cards.html' },
  'auth-dm-create': { desktop: 'auth-dm-create.html' },
  'auth-community-invites': { desktop: 'auth-community-invites.html' },
  'auth-community-settings': { desktop: 'auth-community-settings.html' },
  'auth-community-review': { desktop: 'auth-community-review.html' },
  'auth-community-review-banner': { desktop: 'auth-community-review-banner.html' },
  'auth-community-review-shop': { desktop: 'auth-community-review-shop.html' },
  'auth-community-review-write': { desktop: 'auth-community-review-write.html' },
  'auth-community-review-tips': { desktop: 'auth-community-review-tips.html' },
  'auth-community-review-membership': { desktop: 'auth-community-review-membership.html' },
  'auth-community-review-item': { desktop: 'auth-community-review-item.html' },
  'auth-community-review-campaigns': { desktop: 'auth-community-review-campaigns.html' },
  'auth-community-review-articles': { desktop: 'auth-community-review-articles.html' },
  'auth-community-review-search': { desktop: 'auth-community-review-search.html' },
  'auth-wallet': { desktop: 'auth-my-wallet.html', mobile: 'auth-my-wallet-mobile.html' },
  'auth-transfer': { desktop: 'auth-transfer.html' },
  'auth-withdraw': { desktop: 'auth-withdraw.html' },
  'auth-payment': { desktop: 'auth-payment.html' },
  'auth-payment-completed': { desktop: 'auth-payment-completed.html' },
  'auth-offers': { desktop: 'auth-offers.html' },
  'auth-nft-detail': { desktop: 'auth-nft-placeholder.html' },
  'auth-notifications': { desktop: 'auth-notifications.html' },
  'auth-order-history': { desktop: 'auth-order-history.html' },
  'auth-settings': { desktop: 'auth-settings.html', mobile: 'auth-settings-mobile.html' },
  'auth-profile': { desktop: 'auth-profile.html' },
  'auth-my-rewards': { desktop: 'auth-my-rewards.html', mobile: 'auth-my-rewards-mobile.html' }
}

const rawHtmlLoaders = import.meta.glob('./cloned-pages/*.html', {
  query: '?raw',
  import: 'default'
}) as Record<string, () => Promise<string>>

const htmlCache = new Map<string, string>()

function withViewportSuffix(filename: string, suffix: 'tablet' | 'mobile'): string {
  return filename.endsWith('.html')
    ? `${filename.slice(0, -5)}-${suffix}.html`
    : `${filename}-${suffix}.html`
}

export function resolveClonedFilename(
  pageId: PageId,
  viewport: StudioViewport
): string | null {
  const entry = CLONED_PAGE_FILES[pageId]
  if (!entry) return null
  if (viewport === 'mobile') {
    if (entry.mobile) return entry.mobile
    const autoMobile = withViewportSuffix(entry.desktop, 'mobile')
    if (rawHtmlLoaders[`./cloned-pages/${autoMobile}`]) return autoMobile
  }
  if (viewport === 'tablet') {
    if (entry.tablet) return entry.tablet
    const autoTablet = withViewportSuffix(entry.desktop, 'tablet')
    if (rawHtmlLoaders[`./cloned-pages/${autoTablet}`]) return autoTablet
  }
  return entry.desktop
}

export function getCachedClonedHtml(
  pageId: PageId,
  viewport: StudioViewport
): string | undefined {
  const filename = resolveClonedFilename(pageId, viewport)
  if (!filename) return undefined
  return htmlCache.get(filename)
}

export async function loadClonedPageHtml(
  pageId: PageId,
  viewport: StudioViewport
): Promise<string | undefined> {
  const filename = resolveClonedFilename(pageId, viewport)
  if (!filename) return undefined
  const cached = htmlCache.get(filename)
  if (cached !== undefined) return cached
  const loader = rawHtmlLoaders[`./cloned-pages/${filename}`]
  if (!loader) return undefined
  const html = await loader()
  htmlCache.set(filename, html)
  return html
}

export function invalidateClonedHtmlCache() {
  htmlCache.clear()
}
