import { Suspense, lazy, useState, useEffect, useRef, useCallback } from 'react'
import LiveOriginalHome from './components/LiveOriginalHome'

import CrowdfundingPage from './components/pages/CrowdfundingPage'
import ClonedHtmlView from './components/ClonedHtmlView'
import type { StudioMode } from './components/FastPageNavigator'
import DesignLab from './design-lab/DesignLab'
import { LabLocaleProvider, useLabLocale } from './design-lab/labLocale'
import { LabBridgeProvider } from './design-lab/LabBridgeContext'
import { createFork, getFork, updateForkPage } from './design-lab/forks'
import type { ForkToLabOptions } from './design-lab/LabBridgeContext'
import { prepareForkRedesignFromId } from './design-lab/prepareRedesignWithAi'
import { getAllLabFrames, isLabFrameId, LAB_FRAMES } from './design-lab/registry'
import {
  beginGeneratingRevealPack,
  clearGeneratingSessions,
  createGeneratingSessionsPack,
  fetchLabStatus,
  LAB_ARTBOARD_SWAP,
  loadGeneratingSessions,
  removeGeneratingSessionsByIds,
  writeLabStatus
} from './design-lab/generating'
import {
  loadActiveWorkspaceId,
  rememberDemoFrameIds,
  setActiveWorkspaceId
} from './design-lab/workspaces'
import {
  LAB_FRAMES_CHANGED,
  resolveViewportFromWidth,
  setFrameDimensions
} from './design-lab/frameMeta'
import { layoutBoardArtboards, pinArtboardPosition, pinArtboardSwap } from './design-lab/boardLayout'
import { consumeSlotRow, ensureSlotRow, getActiveTargetSlot, loadArtboardSlots } from './design-lab/slots'
import { detectBriefTarget } from './design-lab/briefTarget'
import {
  applyFlowConnectorsFromStatus,
  type StatusConnector
} from './design-lab/connectors'
import { loadBrief } from './brief/store'
import {
  fetchPromptHistory,
  fetchPromptJobs,
  fetchPromptLatest,
  patchPromptHistoryStatus,
  PROMPT_HISTORY_CHANGED
} from './brief/promptHistory'
import { BriefProvider, BriefTray, useBrief } from './brief'
import { PresenceProvider, usePresenceOptional } from './presence/PresenceContext'
import { PresenceBar, PresenceCursors } from './presence/PresenceUI'
import { Sparkles, Globe, Frame, Layers, Laptop, Smartphone, GitFork, Database } from 'lucide-react'
import { ScreenDataModeProvider } from './design-lab/ScreenDataModeContext'

/** Heavy @scalably/ui catalog — only load when Studio · UI is open */
const ScalablyUiKit = lazy(() => import('./ui-kit/ScalablyUiKit'))
const ApiSwaggerTab = lazy(() => import('./ui-kit/ApiSwaggerTab'))
import { PageId, PAGES_CATALOG } from './types/pages'
import { UserRole } from './types/roles'
import { showPlaygroundToast } from './utils/toast'

// 1. Auth & Public (100% Live Crawled HTML/CSS)
import loginHtml from './cloned-pages/login.html?raw'
import registerHtml from './cloned-pages/register.html?raw'
import inviteAntHtml from './cloned-pages/invite-ant.html?raw'
import inviteLumarisHtml from './cloned-pages/invite-lumaris.html?raw'
import termsHtml from './cloned-pages/terms.html?raw'
import privacyHtml from './cloned-pages/privacy.html?raw'
import pricingHtml from './cloned-pages/pricing.html?raw'

// 2. Community & Card Detail (100% Live Crawled)
import community147Html from './cloned-pages/auth-community-147.html?raw'
import community147ItemsHtml from './cloned-pages/auth-community-147-items.html?raw'
import community147MembershipHtml from './cloned-pages/auth-community-147-membership.html?raw'
import community147ProjectsHtml from './cloned-pages/auth-community-147-projects.html?raw'
import community147PromotionHtml from './cloned-pages/auth-community-147-promotionCode.html?raw'
import community147PromotionCreateHtml from './cloned-pages/auth-community-147-promotion-create.html?raw'
import community147GiftEventHtml from './cloned-pages/auth-community-147-giftEvent.html?raw'
import community147GiftEventCreateHtml from './cloned-pages/auth-community-147-giftEvent-create.html?raw'
import community147MembersHtml from './cloned-pages/auth-community-147-members.html?raw'
import cardDetailHtml from './cloned-pages/auth-card-detail.html?raw'
import cardDetailMobileHtml from './cloned-pages/auth-card-detail-mobile.html?raw'
import aboutUsHtml from './cloned-pages/auth-community-about-us.html?raw'
import archivedHtml from './cloned-pages/auth-community-archived.html?raw'
import shopItemDetailHtml from './cloned-pages/auth-shop-item-detail.html?raw'
import shopItemDetailMobileHtml from './cloned-pages/auth-shop-item-detail-mobile.html?raw'
import shopItemDetail2Html from './cloned-pages/auth-shop-item-detail-2.html?raw'
import accessLimitedCardsHtml from './cloned-pages/auth-access-limited-cards.html?raw'
import accessLimitedDetailHtml from './cloned-pages/auth-access-limited-detail.html?raw'

// 3. Checkout & Cart (100% Live Crawled)
import checkoutHtml from './cloned-pages/auth-community-checkout.html?raw'
import checkoutMobileHtml from './cloned-pages/auth-community-checkout-mobile.html?raw'

// 4. Project & Campaigns (100% Live Crawled)
import campaignsHtml from './cloned-pages/auth-community-campaigns.html?raw'
import campaignMgmtHtml from './cloned-pages/auth-campaign-mgmt.html?raw'
import campaignMgmtListHtml from './cloned-pages/campaign-mgmt-list.html?raw'
import campaignMgmtCommunityHtml from './cloned-pages/campaign-mgmt-community.html?raw'
import campaignMgmtNotificationHtml from './cloned-pages/campaign-mgmt-notification.html?raw'
import campaignMgmtProfileHtml from './cloned-pages/campaign-mgmt-profile.html?raw'
import campaignDevListHtml from './cloned-pages/campaign-dev-list.html?raw'
import campaignDevHomeHtml from './cloned-pages/campaign-dev-home.html?raw'
import campaignDevOffersHtml from './cloned-pages/campaign-dev-offers.html?raw'
import campaignDevCommunityHtml from './cloned-pages/campaign-dev-community.html?raw'
import campaignDevNotificationHtml from './cloned-pages/campaign-dev-notification.html?raw'
import campaignDevProfileHtml from './cloned-pages/campaign-dev-profile.html?raw'
import modalPassShareHtml from './cloned-pages/modal-pass-share.html?raw'
import modalPassShareMobileHtml from './cloned-pages/modal-pass-share-mobile.html?raw'
import modalPassGalleryAllHtml from './cloned-pages/modal-pass-gallery-all.html?raw'
import modalPassGalleryAllMobileHtml from './cloned-pages/modal-pass-gallery-all-mobile.html?raw'
import modalShopShareHtml from './cloned-pages/modal-shop-share.html?raw'
import modalShopBuyHtml from './cloned-pages/modal-shop-buy.html?raw'
import modalProjectPassMoreHtml from './cloned-pages/modal-project-pass-more.html?raw'
import modalInviteCreateHtml from './cloned-pages/modal-invite-create.html?raw'
import modalMembersInviteHtml from './cloned-pages/modal-members-invite.html?raw'
import projectHtml from './cloned-pages/auth-community-project.html?raw'
import projectDetailHtml from './cloned-pages/auth-community-project-detail.html?raw'
import projectDetailGiftHtml from './cloned-pages/auth-community-project-detail-gift.html?raw'
import projectDetailProductsHtml from './cloned-pages/auth-community-project-detail-products.html?raw'
import projectDetailCrowdfundingHtml from './cloned-pages/auth-community-project-detail-crowdfunding.html?raw'
import projectDetailOrdersHtml from './cloned-pages/auth-community-project-detail-orders.html?raw'
import projectDetailMembersHtml from './cloned-pages/auth-community-project-detail-members.html?raw'
import projectCreateHtml from './cloned-pages/auth-community-project-create.html?raw'
import projectEditHtml from './cloned-pages/auth-community-project-edit.html?raw'
import projectCreatePassHtml from './cloned-pages/auth-community-project-create-pass.html?raw'
import projectCreateGiftHtml from './cloned-pages/auth-community-project-create-gift.html?raw'
import projectCreateCrowdfundingHtml from './cloned-pages/auth-community-project-create-crowdfunding.html?raw'
import projectPreviewAddItemHtml from './cloned-pages/auth-community-project-preview-add-item.html?raw'
import projectPassDetailHtml from './cloned-pages/auth-community-project-pass-detail.html?raw'
import projectGiftDetailHtml from './cloned-pages/auth-community-project-gift-detail.html?raw'
import projectItemDetailHtml from './cloned-pages/auth-community-project-item-detail.html?raw'

// 5. Creator Dashboard & Subpages (100% Live Crawled)
import dashboard147Html from './cloned-pages/auth-dashboard-147.html?raw'
import dashboardOrdersHtml from './cloned-pages/auth-dashboard-orders.html?raw'
import dashboardStatsHtml from './cloned-pages/auth-dashboard-stats.html?raw'
import dashboardMemberHtml from './cloned-pages/auth-dashboard-member.html?raw'
import dashboardIssuanceHtml from './cloned-pages/auth-dashboard-issuance.html?raw'
import communityInvitesHtml from './cloned-pages/auth-community-invites.html?raw'
import communitySettingsHtml from './cloned-pages/auth-community-settings.html?raw'
import communityReviewHtml from './cloned-pages/auth-community-review.html?raw'
import communityReviewBannerHtml from './cloned-pages/auth-community-review-banner.html?raw'
import communityReviewShopHtml from './cloned-pages/auth-community-review-shop.html?raw'

// 6. User Space & Wallet (100% Live Crawled)
import walletHtml from './cloned-pages/auth-my-wallet.html?raw'
import walletMobileHtml from './cloned-pages/auth-my-wallet-mobile.html?raw'
import notificationsHtml from './cloned-pages/auth-notifications.html?raw'
import orderHistoryHtml from './cloned-pages/auth-order-history.html?raw'
import settingsHtml from './cloned-pages/auth-settings.html?raw'
import settingsMobileHtml from './cloned-pages/auth-settings-mobile.html?raw'
import profileHtml from './cloned-pages/auth-profile.html?raw'
import rewardsHtml from './cloned-pages/auth-my-rewards.html?raw'
import rewardsMobileHtml from './cloned-pages/auth-my-rewards-mobile.html?raw'

// 7. Gap-fill crawl (transfer / DM / reviews / invites / NFT / …)
import transferHtml from './cloned-pages/auth-transfer.html?raw'
import withdrawHtml from './cloned-pages/auth-withdraw.html?raw'
import paymentHtml from './cloned-pages/auth-payment.html?raw'
import paymentCompletedHtml from './cloned-pages/auth-payment-completed.html?raw'
import offersHtml from './cloned-pages/auth-offers.html?raw'
import nftDetailHtml from './cloned-pages/auth-nft-placeholder.html?raw'
import communityNftGiftingTabHtml from './cloned-pages/auth-community-147-nftGifting.html?raw'
import communityNftGiftingHtml from './cloned-pages/auth-community-nft-gifting.html?raw'
import communityPolicyHtml from './cloned-pages/auth-community-policy.html?raw'
import communityOnboardingHtml from './cloned-pages/auth-community-onboarding.html?raw'
import communityEditHtml from './cloned-pages/auth-community-edit.html?raw'
import communityRequestMemberHtml from './cloned-pages/auth-community-request-member.html?raw'
import communityMembersPageHtml from './cloned-pages/auth-community-members-page.html?raw'
import communityCampaignMgmtHtml from './cloned-pages/auth-community-campaign-management.html?raw'
import communityMemberDetailHtml from './cloned-pages/auth-community-147-member-detail.html?raw'
import dashboardSubscriptionHtml from './cloned-pages/auth-dashboard-subscription.html?raw'
import dashboardFeedAllHtml from './cloned-pages/auth-dashboard-feed-all.html?raw'
import dashboardDirectMarketingHtml from './cloned-pages/auth-dashboard-direct-marketing.html?raw'
import dashboardTrackingLinkHtml from './cloned-pages/auth-dashboard-tracking-link.html?raw'
import dashboardReviewsTemplatesHtml from './cloned-pages/auth-dashboard-reviews-templates.html?raw'
import dashboardReviewsShopsHtml from './cloned-pages/auth-dashboard-reviews-shops.html?raw'
import dashboardReviewsItemsHtml from './cloned-pages/auth-dashboard-reviews-items.html?raw'
import dashboardReviewsCampaignsHtml from './cloned-pages/auth-dashboard-reviews-campaigns.html?raw'
import dashboardReviewsArticlesHtml from './cloned-pages/auth-dashboard-reviews-articles.html?raw'
import dashboardReviewsReportHtml from './cloned-pages/auth-dashboard-reviews-report.html?raw'
import dashboardReviewsDigitalCardsHtml from './cloned-pages/auth-dashboard-reviews-digital-cards.html?raw'
import dmCreateHtml from './cloned-pages/auth-dm-create.html?raw'
import reviewWriteHtml from './cloned-pages/auth-community-review-write.html?raw'
import reviewTipsHtml from './cloned-pages/auth-community-review-tips.html?raw'
import reviewMembershipHtml from './cloned-pages/auth-community-review-membership.html?raw'
import reviewItemHtml from './cloned-pages/auth-community-review-item.html?raw'
import reviewCampaignsHtml from './cloned-pages/auth-community-review-campaigns.html?raw'
import reviewArticlesHtml from './cloned-pages/auth-community-review-articles.html?raw'
import reviewSearchHtml from './cloned-pages/auth-community-review-search.html?raw'
import inviteAntItemHtml from './cloned-pages/invite-ant-item.html?raw'
import inviteAntNftHtml from './cloned-pages/invite-ant-nft.html?raw'
import inviteAntCrowdfundingHtml from './cloned-pages/invite-ant-crowdfunding.html?raw'
import inviteLumarisItemHtml from './cloned-pages/invite-lumaris-item.html?raw'
import inviteLumarisNftHtml from './cloned-pages/invite-lumaris-nft.html?raw'
import inviteLumarisCrowdfundingHtml from './cloned-pages/invite-lumaris-crowdfunding.html?raw'

import { Sliders } from 'lucide-react'

/** Skeleton stays until the agent is actually done. Changing this rebinds the poll. */
const LAB_WATCHDOG_MS = 6 * 60 * 1000

const GAP_HTML: Partial<Record<PageId, string>> = {
  'invite-ant-item': inviteAntItemHtml,
  'invite-ant-nft': inviteAntNftHtml,
  'invite-ant-crowdfunding': inviteAntCrowdfundingHtml,
  'invite-lumaris-item': inviteLumarisItemHtml,
  'invite-lumaris-nft': inviteLumarisNftHtml,
  'invite-lumaris-crowdfunding': inviteLumarisCrowdfundingHtml,
  'auth-community-147-member-detail': communityMemberDetailHtml,
  'auth-community-147-nftGifting': communityNftGiftingTabHtml,
  'auth-community-nft-gifting': communityNftGiftingHtml,
  'auth-community-policy': communityPolicyHtml,
  'auth-community-onboarding': communityOnboardingHtml,
  'auth-community-edit': communityEditHtml,
  'auth-community-request-member': communityRequestMemberHtml,
  'auth-community-members-page': communityMembersPageHtml,
  'auth-community-campaign-management': communityCampaignMgmtHtml,
  'auth-dashboard-subscription': dashboardSubscriptionHtml,
  'auth-dashboard-feed-all': dashboardFeedAllHtml,
  'auth-dashboard-direct-marketing': dashboardDirectMarketingHtml,
  'auth-dashboard-tracking-link': dashboardTrackingLinkHtml,
  'auth-dashboard-reviews-templates': dashboardReviewsTemplatesHtml,
  'auth-dashboard-reviews-shops': dashboardReviewsShopsHtml,
  'auth-dashboard-reviews-items': dashboardReviewsItemsHtml,
  'auth-dashboard-reviews-campaigns': dashboardReviewsCampaignsHtml,
  'auth-dashboard-reviews-articles': dashboardReviewsArticlesHtml,
  'auth-dashboard-reviews-report': dashboardReviewsReportHtml,
  'auth-dashboard-reviews-digital-cards': dashboardReviewsDigitalCardsHtml,
  'auth-dm-create': dmCreateHtml,
  'auth-community-review-write': reviewWriteHtml,
  'auth-community-review-tips': reviewTipsHtml,
  'auth-community-review-membership': reviewMembershipHtml,
  'auth-community-review-item': reviewItemHtml,
  'auth-community-review-campaigns': reviewCampaignsHtml,
  'auth-community-review-articles': reviewArticlesHtml,
  'auth-community-review-search': reviewSearchHtml,
  'auth-transfer': transferHtml,
  'auth-withdraw': withdrawHtml,
  'auth-payment': paymentHtml,
  'auth-payment-completed': paymentCompletedHtml,
  'auth-offers': offersHtml,
  'auth-nft-detail': nftDetailHtml
}

/** Resolve clone HTML without leaving Lab (fork in-sandbox navigation). */
function resolvePageHtml(
  pageId: PageId,
  viewport: 'desktop' | 'mobile'
): string | undefined {
  const desktopOrMobile = (desktop: string, mobile: string) =>
    viewport === 'mobile' ? mobile : desktop

  const map: Partial<Record<PageId, string>> = {
    login: loginHtml,
    register: registerHtml,
    'invite-ant': inviteAntHtml,
    'invite-lumaris': inviteLumarisHtml,
    terms: termsHtml,
    privacy: privacyHtml,
    pricing: pricingHtml,
    'community-147': community147Html,
    'auth-community-147-items': community147ItemsHtml,
    'auth-community-147-membership': community147MembershipHtml,
    'auth-community-147-projects': community147ProjectsHtml,
    'auth-community-147-promotionCode': community147PromotionHtml,
    'auth-community-147-promotion-create': community147PromotionCreateHtml,
    'auth-community-147-giftEvent': community147GiftEventHtml,
    'auth-community-147-giftEvent-create': community147GiftEventCreateHtml,
    'auth-community-147-members': community147MembersHtml,
    'auth-card-detail': desktopOrMobile(cardDetailHtml, cardDetailMobileHtml),
    'auth-shop-item-detail': desktopOrMobile(shopItemDetailHtml, shopItemDetailMobileHtml),
    'auth-shop-item-detail-2': shopItemDetail2Html,
    'auth-access-limited-cards': accessLimitedCardsHtml,
    'auth-access-limited-detail': accessLimitedDetailHtml,
    'auth-community-about-us': aboutUsHtml,
    'auth-community-archived': archivedHtml,
    'auth-community-checkout': desktopOrMobile(checkoutHtml, checkoutMobileHtml),
    'auth-community-campaigns': campaignsHtml,
    'auth-campaign-mgmt': campaignMgmtHtml,
    'campaign-mgmt-list': campaignMgmtListHtml,
    'campaign-mgmt-community': campaignMgmtCommunityHtml,
    'campaign-mgmt-notification': campaignMgmtNotificationHtml,
    'campaign-mgmt-profile': campaignMgmtProfileHtml,
    'campaign-dev-list': campaignDevListHtml,
    'campaign-dev-home': campaignDevHomeHtml,
    'campaign-dev-offers': campaignDevOffersHtml,
    'campaign-dev-community': campaignDevCommunityHtml,
    'campaign-dev-notification': campaignDevNotificationHtml,
    'campaign-dev-profile': campaignDevProfileHtml,
    'modal-pass-share': modalPassShareHtml,
    'modal-pass-share-mobile': modalPassShareMobileHtml,
    'modal-pass-gallery-all': modalPassGalleryAllHtml,
    'modal-pass-gallery-all-mobile': modalPassGalleryAllMobileHtml,
    'modal-shop-share': modalShopShareHtml,
    'modal-shop-buy': modalShopBuyHtml,
    'modal-project-pass-more': modalProjectPassMoreHtml,
    'modal-invite-create': modalInviteCreateHtml,
    'modal-members-invite': modalMembersInviteHtml,
    'auth-community-project': projectHtml,
    'auth-community-project-detail': projectDetailHtml,
    'auth-community-project-detail-gift': projectDetailGiftHtml,
    'auth-community-project-detail-products': projectDetailProductsHtml,
    'auth-community-project-detail-crowdfunding': projectDetailCrowdfundingHtml,
    'auth-community-project-detail-orders': projectDetailOrdersHtml,
    'auth-community-project-detail-members': projectDetailMembersHtml,
    'auth-community-project-create': projectCreateHtml,
    'auth-community-project-edit': projectEditHtml,
    'auth-community-project-create-pass': projectCreatePassHtml,
    'auth-community-project-create-gift': projectCreateGiftHtml,
    'auth-community-project-create-crowdfunding': projectCreateCrowdfundingHtml,
    'auth-community-project-preview-add-item': projectPreviewAddItemHtml,
    'auth-community-project-pass-detail': projectPassDetailHtml,
    'auth-community-project-gift-detail': projectGiftDetailHtml,
    'auth-community-project-item-detail': projectItemDetailHtml,
    'auth-dashboard': dashboard147Html,
    'auth-dashboard-orders': dashboardOrdersHtml,
    'auth-dashboard-stats': dashboardStatsHtml,
    'auth-dashboard-member': dashboardMemberHtml,
    'auth-dashboard-issuance': dashboardIssuanceHtml,
    'auth-community-invites': communityInvitesHtml,
    'auth-community-settings': communitySettingsHtml,
    'auth-community-review': communityReviewHtml,
    'auth-community-review-banner': communityReviewBannerHtml,
    'auth-community-review-shop': communityReviewShopHtml,
    'auth-wallet': desktopOrMobile(walletHtml, walletMobileHtml),
    'auth-notifications': notificationsHtml,
    'auth-order-history': orderHistoryHtml,
    'auth-settings': desktopOrMobile(settingsHtml, settingsMobileHtml),
    'auth-profile': profileHtml,
    'auth-my-rewards': desktopOrMobile(rewardsHtml, rewardsMobileHtml),
    ...GAP_HTML
  }

  return map[pageId]
}

/** Push Studio location into presence so peers see where you are. */
function PresenceViewSync({
  studioMode,
  activePage,
  labFrameId
}: {
  studioMode: StudioMode
  activePage: PageId
  labFrameId: string
}) {
  const presence = usePresenceOptional()
  useEffect(() => {
    presence?.setViewMeta({
      mode: studioMode,
      page: activePage,
      frameId: studioMode === 'lab' ? labFrameId : undefined
    })
  }, [presence, studioMode, activePage, labFrameId])
  return null
}

function StudioTopNav({
  studioMode,
  onStudioModeChange,
  activePage,
  onSelectPage,
  viewport,
  onViewportChange,
  onForkToLab
}: {
  studioMode: StudioMode
  onStudioModeChange: (m: StudioMode) => void
  activePage: PageId
  onSelectPage: (p: PageId) => void
  viewport: 'desktop' | 'mobile'
  onViewportChange: (v: 'desktop' | 'mobile') => void
  onForkToLab?: (pageId: PageId) => void
}) {
  const { brief, open: isBriefOpen, toggleOpen: toggleBriefOpen } = useBrief()
  const { t } = useLabLocale()

  return (
    <header className="relative z-30 h-12 px-4 flex items-center justify-between gap-3 bg-white/95 backdrop-blur-md border-b border-[#E6E8EC] text-[#232323] select-none shrink-0 shadow-[0_1px_0_rgba(3,7,18,0.04)]">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className="flex items-center gap-1.5 font-semibold text-xs uppercase tracking-wider text-[#36499B] shrink-0">
          <Sparkles className="w-4 h-4" />
          <span>Studio</span>
        </div>

        <span className="text-[#E6E8EC] text-xs shrink-0">|</span>

        {/* 3 Main Mode Tabs */}
        <div className="flex p-0.5 rounded-lg bg-[#F8FAFF] border border-[#E6E8EC] text-xs shrink-0">
          <button
            type="button"
            onClick={() => onStudioModeChange('reference')}
            className={`flex items-center gap-1.5 h-7 px-2.5 rounded-md font-medium transition cursor-pointer ${studioMode === 'reference'
              ? 'bg-[#36499B] text-white shadow-xs'
              : 'text-[#777E90] hover:text-[#232323] hover:bg-white'
              }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{t({ en: 'Web UI', ja: 'Web UI', vi: 'Giao diện Web' })}</span>
          </button>
          <button
            type="button"
            onClick={() => onStudioModeChange('lab')}
            className={`flex items-center gap-1.5 h-7 px-2.5 rounded-md font-medium transition cursor-pointer ${studioMode === 'lab'
              ? 'bg-[#36499B] text-white shadow-xs'
              : 'text-[#777E90] hover:text-[#232323] hover:bg-white'
              }`}
          >
            <Frame className={`w-3.5 h-3.5 ${studioMode === 'lab' ? 'text-white' : 'text-[#36499B]'}`} />
            <span>{t({ en: 'Design', ja: 'デザイン', vi: 'Thiết kế' })}</span>
          </button>
          <button
            type="button"
            onClick={() => onStudioModeChange('ui')}
            className={`flex items-center gap-1.5 h-7 px-2.5 rounded-md font-medium transition cursor-pointer ${studioMode === 'ui'
              ? 'bg-[#36499B] text-white shadow-xs'
              : 'text-[#777E90] hover:text-[#232323] hover:bg-white'
              }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{t({ en: 'Component', ja: 'コンポーネント', vi: 'Thành phần' })}</span>
          </button>
          <button
            type="button"
            onClick={() => onStudioModeChange('api')}
            className={`flex items-center gap-1.5 h-7 px-2.5 rounded-md font-medium transition cursor-pointer ${studioMode === 'api'
              ? 'bg-[#36499B] text-white shadow-xs'
              : 'text-[#777E90] hover:text-[#232323] hover:bg-white'
              }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>API</span>
          </button>
        </div>

        {/* If Reference Mode: Page Selector Dropdown + Viewport toggle + Fork button */}
        {studioMode === 'reference' && (
          <>
            <span className="text-[#E6E8EC] text-xs shrink-0">|</span>
            <select
              value={activePage}
              onChange={(e) => onSelectPage(e.target.value as PageId)}
              className="h-7 rounded-md px-2 text-xs font-medium bg-white border border-[#E6E8EC] text-[#232323] outline-none cursor-pointer max-w-xs truncate hover:border-[#36499B]/40 focus:border-[#36499B]"
            >
              {PAGES_CATALOG.map((p) => (
                <option key={p.id} value={p.id} className="bg-white text-[#232323]">
                  {p.title} ({p.shortLabel})
                </option>
              ))}
            </select>

            {/* Viewport switch: Desktop / Mobile */}
            <div className="flex p-0.5 rounded-lg bg-[#F8FAFF] border border-[#E6E8EC] text-xs shrink-0">
              <button
                type="button"
                onClick={() => onViewportChange('desktop')}
                className={`p-1.5 rounded transition cursor-pointer ${viewport === 'desktop' ? 'bg-white text-[#36499B] shadow-xs' : 'text-[#777E90] hover:text-[#232323]'}`}
                title="Desktop viewport"
              >
                <Laptop className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onViewportChange('mobile')}
                className={`p-1.5 rounded transition cursor-pointer ${viewport === 'mobile' ? 'bg-white text-[#36499B] shadow-xs' : 'text-[#777E90] hover:text-[#232323]'}`}
                title="Mobile viewport"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Fork to Lab button */}
            {onForkToLab && (
              <button
                type="button"
                onClick={() => onForkToLab(activePage)}
                className="flex items-center gap-1.5 h-7 px-2.5 rounded-md text-xs font-medium bg-[#E1EAF8] hover:bg-[#d4e0f5] text-[#36499B] border border-[#36499B]/25 transition cursor-pointer shrink-0"
                title="Fork this reference screen into Lab"
              >
                <GitFork className="w-3.5 h-3.5" />
                <span>{t({ en: 'Fork to Lab', ja: 'Labへ複製', vi: 'Nhân bản vào Lab' })}</span>
              </button>
            )}
          </>
        )}
      </div>

      {/* Right side: Presence & Brief trigger button */}
      <div className="flex items-center gap-2 shrink-0">
        <PresenceBar />
        <button
          type="button"
          onClick={toggleBriefOpen}
          className={`flex items-center gap-1.5 h-7 px-3 rounded-md text-xs font-medium transition cursor-pointer border shadow-xs ${isBriefOpen
            ? 'bg-[#36499B] text-white border-[#36499B]'
            : 'bg-white hover:bg-[#F8FAFF] border-[#E6E8EC] text-[#232323]'
            }`}
        >
          <Sparkles className={`w-3.5 h-3.5 ${isBriefOpen ? 'text-white' : 'text-[#36499B]'}`} />
          <span>{t({ en: 'Brief', ja: 'ブリーフ', vi: 'Brief' })}</span>
          {brief.items.length > 0 && (
            <span className={`min-w-[16px] h-4 px-1 rounded text-[10px] font-medium flex items-center justify-center ${isBriefOpen ? 'bg-white text-[#36499B]' : 'bg-[#E1EAF8] text-[#36499B]'}`}>
              {brief.items.length}
            </span>
          )}
        </button>
      </div>
    </header>
  )
}

export function App() {
  // Default to Logged In (Admin / TADA) so all features and pages are immediately accessible
  const [role, setRole] = useState<UserRole>('admin')
  const [studioMode, setStudioMode] = useState<StudioMode>(() => {
    try {
      const h = window.location.hash
      if (h.startsWith('#lab')) return 'lab'
      if (h === '#ui' || h.startsWith('#ui/')) return 'ui'
      if (h === '#api' || h.startsWith('#api/')) return 'api'
      return 'reference'
    } catch {
      return 'reference'
    }
  })
  const [labFrameId, setLabFrameId] = useState(() => {
    try {
      const h = window.location.hash.replace(/^#lab\/?/, '')
      if (h && isLabFrameId(h)) return h
    } catch {
      /* ignore */
    }
    return LAB_FRAMES[0]?.id || 'welcome'
  })
  const [activePage, setActivePage] = useState<PageId>('community-147')
  const [lastReferencePage, setLastReferencePage] = useState<PageId>('community-147')
  const [historyStack, setHistoryStack] = useState<PageId[]>(['community-147'])
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>(() => {
    try {
      return new URLSearchParams(window.location.search).get('viewport') === 'mobile' ? 'mobile' : 'desktop'
    } catch {
      return 'desktop'
    }
  })
  /** Cache HTML of visited Reference pages so Fork can snapshot without a full map */
  const htmlCacheRef = useRef<Partial<Record<PageId, string>>>({})
  /** Per-fork navigation stack (page ids) for back inside sandbox */
  const forkHistoryRef = useRef<Record<string, PageId[]>>({})
  const [, bumpForks] = useState(0)

  // Keep Studio Lab chips in sync when board rename / hide / duplicate / fork changes.
  // Do NOT listen to LAB_GENERATING_CHANGED — progress ticks must not remount App/Lab.
  useEffect(() => {
    const bump = () => bumpForks((n) => n + 1)
    window.addEventListener(LAB_FRAMES_CHANGED, bump)
    return () => {
      window.removeEventListener(LAB_FRAMES_CHANGED, bump)
    }
  }, [])

  const isLoggedIn = role !== 'guest'

  const goLabFrame = (id: string, opts?: { preferId?: boolean }) => {
    // Prefer the requested id. Only fall back to board[0] for truly unknown ids.
    // Falling back during AI ready (frame mid-HMR / mid-reveal) was yanking the
    // canvas to the first artboard instead of the loading slot.
    const visible = getAllLabFrames()
    const known =
      visible.some((f) => f.id === id) ||
      isLabFrameId(id) ||
      id.startsWith('gen-') ||
      LAB_FRAMES.some((f) => f.id === id)
    const nextId =
      known || opts?.preferId
        ? id
        : visible[0]?.id || LAB_FRAMES[0]?.id || 'welcome'
    setLabFrameId(nextId)
    setStudioMode('lab')
    const next = `#lab/${nextId}`
    if (window.location.hash !== next) {
      window.history.pushState({ studioMode: 'lab', labFrameId: nextId }, '', next)
    }
  }

  const prepareLabForBrief = (frameId: string) => {
    const activeSlot = getActiveTargetSlot()
    if (activeSlot) {
      pinArtboardPosition(frameId, activeSlot.x, activeSlot.y)
      if (activeSlot.width && activeSlot.height) {
        setFrameDimensions(
          frameId,
          { width: activeSlot.width, height: activeSlot.height },
          resolveViewportFromWidth(activeSlot.width)
        )
      }
    }
    bumpForks((n) => n + 1)
    goLabFrame(frameId)
  }

  // Skeleton only when LAB_STATUS=generating (AI started). Copy alone stays queued — no skeleton.
  // Ready → fade in-place then swap artboard (keep screen pos).
  useEffect(() => {
    let cancelled = false
    let lastReadyAt = ''
    let lastGeneratingAt = ''
    let revealTimer: number | null = null

    const finalizeReveal = (
      readyFrameId: string,
      readyFrameIds?: string[],
      connectors?: StatusConnector[],
      opts?: { promptId?: string; jobFrameIds?: string[] }
    ) => {
      const width = 1280
      const height = 900
      const gens = loadGeneratingSessions()
      const before = layoutBoardArtboards(getAllLabFrames(), width, height)
      const toIds =
        readyFrameIds && readyFrameIds.length
          ? readyFrameIds
          : [readyFrameId]
      // Parallel-safe: only swap/clear the skeleton pack for this job
      const packGens = (() => {
        if (opts?.promptId) {
          const byPrompt = gens.filter((g) => g.promptId === opts.promptId)
          if (byPrompt.length) return byPrompt
        }
        if (opts?.jobFrameIds?.length) {
          const set = new Set(opts.jobFrameIds)
          const byJob = gens.filter((g) => set.has(g.id))
          if (byJob.length) return byJob
        }
        if (gens.length <= toIds.length) return gens
        // Fallback: match by count from the end (newest parallel pack)
        return gens.slice(-toIds.length)
      })()
      const genIds = packGens.map((g) => g.id)
      const startWorkspace =
        packGens.find((g) => g.workspaceId)?.workspaceId ||
        gens.find((g) => g.workspaceId)?.workspaceId ||
        loadActiveWorkspaceId()
      // Keep results on the same canvas slots as their skeletons (and clear original redesign frame pin if swapped)
      pinArtboardSwap(
        genIds,
        toIds,
        before,
        packGens.map((g) => g.targetFrameId)
      )
      const fromX = before.find((l) => l.id === genIds[0])?.x ?? 80
      // Run AI from Demo → pin ready frames into Demo so they don't "vanish" into Scalably
      if (startWorkspace === 'ws-demo') {
        rememberDemoFrameIds(toIds)
      }
      setActiveWorkspaceId(startWorkspace)
      applyFlowConnectorsFromStatus(connectors, toIds)

      // Navigate to ready frame FIRST — clearing gen-* before this left Focus/Board
      // on a deleted skeleton id for 1 paint → white/blank until reload.
      goLabFrame(readyFrameId, { preferId: true })

      const after = layoutBoardArtboards(getAllLabFrames(), width, height)
      const toX = after.find((l) => l.id === readyFrameId)?.x ?? fromX
      window.dispatchEvent(
        new CustomEvent(LAB_ARTBOARD_SWAP, {
          detail: {
            fromId: genIds[0],
            toId: readyFrameId,
            fromX,
            toX
          }
        })
      )

      const remaining = gens.filter((g) => !genIds.includes(g.id))
      const tearDown = () => {
        if (remaining.length) removeGeneratingSessionsByIds(genIds)
        else clearGeneratingSessions()
        bumpForks((n) => n + 1)
        void writeLabStatus(
          remaining.length
            ? {
                status: 'generating',
                frameId: remaining[0].id,
                frameIds: remaining.map((s) => s.id),
                promptId: remaining[0].promptId,
                message: 'Other parallel AI jobs still running…'
              }
            : {
                status: 'idle',
                frameId: readyFrameId,
                frameIds: toIds,
                promptId: opts?.promptId
              }
        )
      }
      // Give React + Vite HMR one frame to mount the ready component before gen teardown
      window.setTimeout(tearDown, 120)
    }

    // Adaptive poll: snappy while AI is active, quiet when idle (less fetch + less main-thread work).
    let pollMs = 1200
    let intervalId = 0
    const schedulePoll = (ms: number) => {
      pollMs = ms
      if (intervalId) window.clearInterval(intervalId)
      intervalId = window.setInterval(() => {
        void tick()
      }, pollMs)
    }

    const tick = async () => {
      const latest = await fetchPromptLatest()
      const status = await fetchLabStatus()
      if (cancelled || !status) return

      const nextPoll =
        status.status === 'generating' || status.status === 'ready' ? 800 : 2500
      if (nextPoll !== pollMs) schedulePoll(nextPoll)

      // Check if this action is an element-level edit (from inspector popover)
      const isElementScope =
        status.scope === 'element' ||
        (latest as any)?.source === 'inspect-element' ||
        (latest as any)?.scope === 'element'

      // AI started → show skeleton(s) (not on Copy / queued)
      // IMPORTANT: If editing an element, do NOT navigate away or spawn full-screen skeletons!
      if (status.status === 'generating') {
        if (isElementScope) {
          // Keep designer directly on their active screen — in-place element overlay handles feedback!
          return
        }
        // Watchdog: chỉ gỡ skeleton nếu Agent im > 6 phút (flow AI thật lâu hơn 45s)
        const genStartedAt = status.updatedAt ? new Date(status.updatedAt).getTime() : 0
        const now = Date.now()
        if (genStartedAt > 0 && now - genStartedAt > LAB_WATCHDOG_MS) {
          console.warn('[Studio Watchdog] Generation timed out after 6m. Clearing stuck skeleton.')
          clearGeneratingSessions()
          bumpForks((n) => n + 1)
          void writeLabStatus({
            status: 'idle',
            message: 'Timeout: AI Agent did not respond after 6m. Please click Run AI again.'
          })
          if (latest?.id && latest.status === 'active') {
            void patchPromptHistoryStatus(latest.id, 'queued', {
              message: 'Timeout: AI Agent did not respond in 6m.'
            })
          }
          return
        }

        // Parallel-safe: ONLY spawn skeletons for jobs in PROMPT_JOBS (active).
        // Do NOT scan all PROMPT_HISTORY active rows — stale burst/smoke tests flooded the board.
        const hist = await fetchPromptHistory()
        const jobsFile = await fetchPromptJobs()
        const liveJobIds = new Set(
          (jobsFile?.jobs || [])
            .filter((j) => j && j.status === 'active' && j.scope !== 'element')
            .map((j) => j.id)
        )
        const fromJobs = (hist?.entries || []).filter(
          (e) =>
            e &&
            liveJobIds.has(e.id) &&
            e.status === 'active' &&
            e.generatingFrameId &&
            (e as { scope?: string }).scope !== 'element' &&
            (e as { source?: string }).source !== 'inspect-element'
        )
        // Fallback: jobs ledger has gens but history row missing
        const ledgerOnly = (jobsFile?.jobs || [])
          .filter(
            (j) =>
              j.status === 'active' &&
              j.scope !== 'element' &&
              j.generatingFrameId &&
              !fromJobs.some((e) => e.id === j.id)
          )
          .map((j) => ({
            id: j.id,
            generatingFrameId: j.generatingFrameId!,
            intent: j.intent || '',
            status: 'active' as const,
            at: ''
          }))
        const activeJobs = [...fromJobs, ...ledgerOnly]
        const jobList =
          activeJobs.length > 0
            ? [...activeJobs].sort((a, b) => String(a.at || '').localeCompare(String(b.at || '')))
            : latest?.status === 'active' &&
                latest.generatingFrameId &&
                liveJobIds.has(latest.id)
              ? [latest]
              : status.status === 'generating' &&
                  status.promptId &&
                  status.frameId &&
                  liveJobIds.has(status.promptId)
                ? [
                    {
                      id: status.promptId,
                      generatingFrameId:
                        (Array.isArray(status.jobFrameIds) && status.jobFrameIds[0]) ||
                        status.frameId,
                      intent: status.message || '',
                      status: 'active' as const
                    }
                  ]
                : []

        const brief = loadBrief()
        let spawnedAny = false
        let focusId: string | null = null
        for (const job of jobList) {
          const jobBaseId = job.generatingFrameId
          if (!jobBaseId) continue
          const already = loadGeneratingSessions()
          const alreadyHasJob = already.some(
            (s) =>
              s.id === jobBaseId ||
              s.id.startsWith(`${jobBaseId}-`) ||
              (job.id && s.promptId === job.id)
          )
          if (alreadyHasJob) continue

          const target = detectBriefTarget(brief, job as never)
          const titles =
            brief.flow === 'new-screen' && (brief.screens?.length || 0) > 0
              ? [...brief.screens!]
              : [job.intent || brief.intent || status.message || 'Brief design']
          const pack = createGeneratingSessionsPack({
            baseId: jobBaseId,
            intent: job.intent || brief.intent || status.message || 'Brief design',
            titles,
            targetFrameId: target.targetFrameId,
            group: target.group,
            isNewGroup: target.isNewGroup,
            append: loadGeneratingSessions().length > 0,
            promptId: job.id
          })
          const anchor = getActiveTargetSlot()
          if (anchor && pack.length) {
            const row = ensureSlotRow(
              pack.length,
              pack.map((s) => s.title)
            )
            pack.forEach((session, i) => {
              const slot = row[i] || {
                x: anchor.x + i * (anchor.width + 80),
                y: anchor.y,
                width: anchor.width,
                height: anchor.height
              }
              pinArtboardPosition(session.id, slot.x, slot.y)
              if (slot.width && slot.height) {
                setFrameDimensions(
                  session.id,
                  { width: slot.width, height: slot.height },
                  resolveViewportFromWidth(slot.width)
                )
              }
            })
            consumeSlotRow(row.length ? row : [anchor])
          }
          spawnedAny = true
          focusId = pack[0]?.id || focusId
          if (job.id && (job.status === 'queued' || job.status === 'pending')) {
            void patchPromptHistoryStatus(job.id, 'active')
          }
        }

        const key =
          jobList.map((j) => j.id || j.generatingFrameId).join('|') ||
          latest?.id ||
          status.promptId ||
          status.frameId ||
          'generating'
        if (spawnedAny) {
          lastGeneratingAt = key
          bumpForks((n) => n + 1)
          if (focusId) goLabFrame(focusId)
        } else if (loadGeneratingSessions().some((s) => s.phase === 'generating')) {
          lastGeneratingAt = key
        }
      }

      const readyFrameId =
        status.frameId ||
        (Array.isArray(status.frameIds) ? status.frameIds.find(Boolean) : undefined)
      if (status.status === 'ready' && readyFrameId) {
        if (isElementScope) {
          // Element edit finished — do NOT clear or swap screen sessions
          const stamp = status.updatedAt || readyFrameId
          if (stamp !== lastReadyAt) {
            lastReadyAt = stamp
            if (latest?.id && latest.status === 'active') {
              void patchPromptHistoryStatus(latest.id, 'done', {
                labFrameId: readyFrameId,
                message: status.message
              })
            }
            void writeLabStatus({
              status: 'idle',
              frameId: readyFrameId,
              message: status.message
            })
          }
          return
        }

        const stamp = `${status.promptId || ''}::${status.updatedAt || readyFrameId}`
        if (stamp === lastReadyAt) return
        lastReadyAt = stamp
        const donePromptId = status.promptId || latest?.id
        if (
          donePromptId &&
          (latest?.status === 'queued' ||
            latest?.status === 'pending' ||
            latest?.status === 'active' ||
            status.promptId)
        ) {
          void patchPromptHistoryStatus(donePromptId, 'done', {
            labFrameId: readyFrameId,
            message: status.message
          })
        }

        const gens = loadGeneratingSessions()
        const packIds =
          Array.isArray(status.jobFrameIds) && status.jobFrameIds.length
            ? status.frameIds && status.frameIds.length === status.jobFrameIds.length
              ? status.frameIds
              : Array.isArray(status.frameIds) && status.frameIds.length
                ? status.frameIds.slice(0, Math.max(1, status.jobFrameIds.length))
                : [readyFrameId]
            : Array.isArray(status.frameIds) && status.frameIds.length
              ? status.frameIds
              : [readyFrameId]
        // Prefer real ready frame ids from status; jobFrameIds are skeleton ids
        const revealToIds =
          Array.isArray(status.frameIds) &&
          status.frameIds.length &&
          !status.frameIds.every((id: string) => String(id).startsWith('gen-'))
            ? status.frameIds
            : [readyFrameId]
        const jobSkeletonIds =
          Array.isArray(status.jobFrameIds) && status.jobFrameIds.length
            ? status.jobFrameIds
            : gens
                .filter((g) => (status.promptId ? g.promptId === status.promptId : true))
                .map((g) => g.id)
                .slice(0, revealToIds.length)
        const genId = jobSkeletonIds[0] || gens[0]?.id
        if (!genId) {
          // Agent skipped skeleton — open ready frame directly
          const startWorkspace = loadActiveWorkspaceId()
          if (startWorkspace === 'ws-demo') {
            rememberDemoFrameIds(revealToIds)
          }
          setActiveWorkspaceId(startWorkspace)
          bumpForks((n) => n + 1)
          applyFlowConnectorsFromStatus(status.connectors, revealToIds)
          goLabFrame(readyFrameId, { preferId: true })
          void writeLabStatus({
            status: loadGeneratingSessions().length ? 'generating' : 'idle',
            frameId: readyFrameId,
            frameIds: revealToIds,
            promptId: status.promptId,
            message: status.message
          })
          return
        }

        const revealed = beginGeneratingRevealPack(revealToIds, {
          sessionIds: jobSkeletonIds,
          promptId: status.promptId
        })
        bumpForks((n) => n + 1)
        if (revealed[0]?.id) goLabFrame(revealed[0].id)
        const readyConnectors = status.connectors

        if (revealTimer != null) window.clearTimeout(revealTimer)
        revealTimer = window.setTimeout(() => {
          if (cancelled) return
          // Wait for Vite HMR to register the ready frame — swapping too early = blank screen
          const tryFinalize = (attempt = 0) => {
            if (cancelled) return
            const registered =
              LAB_FRAMES.some((f) => f.id === readyFrameId) ||
              (getAllLabFrames({ includeRevealTargets: true }).some(
                (f) => f.id === readyFrameId && !String(readyFrameId).startsWith('gen-')
              ) &&
                !String(readyFrameId).startsWith('gen-'))
            if (registered || attempt >= 40) {
              finalizeReveal(readyFrameId, revealToIds, readyConnectors, {
                promptId: status.promptId,
                jobFrameIds: jobSkeletonIds
              })
              return
            }
            window.setTimeout(() => tryFinalize(attempt + 1), 100)
          }
          tryFinalize()
        }, 500)
      }

      if (status.status === 'idle') {
        const gens = loadGeneratingSessions()
        if (gens.length > 0 && gens.every((s) => s.phase !== 'revealing')) {
          clearGeneratingSessions()
          bumpForks((n) => n + 1)
        }
      }
    }
    const onPrompt = () => {
      schedulePoll(800)
      void tick()
    }
    schedulePoll(1200)
    window.addEventListener(PROMPT_HISTORY_CHANGED, onPrompt)
    void tick()
    return () => {
      cancelled = true
      window.clearInterval(intervalId)
      if (revealTimer != null) window.clearTimeout(revealTimer)
      window.removeEventListener(PROMPT_HISTORY_CHANGED, onPrompt)
    }
  }, [LAB_WATCHDOG_MS])

  const handleForkToLab = (pageId?: PageId, opts?: ForkToLabOptions): string | null => {
    const target = pageId || activePage
    const html =
      htmlCacheRef.current[target] || resolvePageHtml(target, viewport)
    if (!html) {
      window.alert('Open the Reference page first to let it render, then click Fork.')
      return null
    }
    htmlCacheRef.current[target] = html
    const meta = PAGES_CATALOG.find((p) => p.id === target)
    const intent = opts?.skipPrompt
      ? (opts.intent || '').trim()
      : window.prompt(
          'What would you like to redesign? (optional notes for AI)',
          opts?.intent || 'e.g. restyle with Scalably tokens · full parity'
        ) || ''
    const fork = createFork({
      sourcePageId: target,
      title: meta?.title || target,
      html,
      intent
    })
    forkHistoryRef.current[fork.id] = [target]
    bumpForks((n) => n + 1)
    goLabFrame(fork.id)
    if (opts?.showToast !== false) {
      showPlaygroundToast(
        `Forked · ${meta?.shortLabel || target} — Inspector for tweaks, or full AI redesign`,
        'info',
        {
          actionLabel: 'Redesign with AI',
          durationMs: 10000,
          onAction: () => {
            prepareForkRedesignFromId(fork.id, {
              replace: true,
              intent: intent || undefined
            })
          }
        }
      )
    }
    return fork.id
  }

  const openReferencePage = (pageId: PageId) => {
    setStudioMode('reference')
    setActivePage(pageId)
    setLastReferencePage(pageId)
    window.history.pushState(
      { pageId, studioMode: 'reference' },
      '',
      `#${pageId}`
    )
  }

  const navigateInFork = (forkId: string, pageId: PageId): 'swapped' | 'missing' => {
    const meta = PAGES_CATALOG.find((p) => p.id === pageId)
    const html =
      htmlCacheRef.current[pageId] || resolvePageHtml(pageId, viewport)
    if (!html) {
      showPlaygroundToast(
        `Lab fork: no cloned HTML available for ${meta?.shortLabel || pageId}`,
        'info'
      )
      return 'missing'
    }
    htmlCacheRef.current[pageId] = html
    updateForkPage(forkId, {
      sourcePageId: pageId,
      title: meta?.title || pageId,
      html
    })
    const stack = forkHistoryRef.current[forkId] || []
    if (stack[stack.length - 1] !== pageId) {
      forkHistoryRef.current[forkId] = [...stack, pageId]
    }
    bumpForks((n) => n + 1)
    // Stay in Lab — never kick out to Reference
    return 'swapped'
  }

  const goBackInFork = (forkId: string) => {
    const stack = forkHistoryRef.current[forkId] || []
    if (stack.length < 2) return
    const nextStack = stack.slice(0, -1)
    const prev = nextStack[nextStack.length - 1]
    const meta = PAGES_CATALOG.find((p) => p.id === prev)
    const html =
      htmlCacheRef.current[prev] || resolvePageHtml(prev, viewport)
    if (!html) {
      showPlaygroundToast(`Lab fork: cannot navigate back · ${prev}`, 'info')
      return
    }
    htmlCacheRef.current[prev] = html
    updateForkPage(forkId, {
      sourcePageId: prev,
      title: meta?.title || prev,
      html
    })
    forkHistoryRef.current[forkId] = nextStack
    bumpForks((n) => n + 1)
  }

  const handleStudioModeChange = (mode: StudioMode) => {
    setStudioMode(mode)
    if (mode === 'lab') {
      goLabFrame(labFrameId)
    } else if (mode === 'ui') {
      window.history.pushState({ studioMode: 'ui' }, '', '#ui')
    } else if (mode === 'api') {
      window.history.pushState({ studioMode: 'api' }, '', '#api')
    } else {
      const page = lastReferencePage || activePage || 'community-147'
      setActivePage(page)
      window.history.pushState({ pageId: page, studioMode: 'reference' }, '', `#${page}`)
    }
  }

  const handleViewportChange = (next: 'desktop' | 'mobile') => {
    setViewport(next)
    const url = new URL(window.location.href)
    if (next === 'mobile') url.searchParams.set('viewport', 'mobile')
    else url.searchParams.delete('viewport')
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`)
  }

  // Native In-UI Navigation Handler with History Tracking
  const handleNavigate = (pageId: PageId) => {
    setStudioMode('reference')
    setLastReferencePage(pageId)
    setHistoryStack((prev) => [...prev, pageId])
    setActivePage(pageId)
    if (window.location.hash !== `#${pageId}`) {
      window.history.pushState({ pageId, studioMode: 'reference' }, '', `#${pageId}`)
    }
  }

  // Smart Go Back Handler
  const handleGoBack = () => {
    if (historyStack.length > 1) {
      const newStack = [...historyStack]
      newStack.pop() // remove current
      const prev = newStack[newStack.length - 1]
      setHistoryStack(newStack)
      setActivePage(prev)
      window.history.pushState({ pageId: prev }, '', `#${prev}`)
    } else {
      setActivePage('community-147')
      window.history.pushState({ pageId: 'community-147' }, '', '#community-147')
    }
  }

  // Reset scroll when switching page or desktop/mobile dump
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }, [activePage, viewport])

  // Sync with browser Back/Forward buttons via HTML5 History
  useEffect(() => {
    const applyHash = () => {
      const raw = window.location.hash.replace('#', '')
      if (raw.startsWith('lab/') || raw === 'lab') {
        const id = raw === 'lab' ? LAB_FRAMES[0]?.id : raw.slice(4)
        setStudioMode('lab')
        if (id && isLabFrameId(id)) setLabFrameId(id)
        return
      }
      if (raw === 'ui' || raw.startsWith('ui/')) {
        setStudioMode('ui')
        return
      }
      if (raw && PAGES_CATALOG.some((p) => p.id === raw)) {
        setStudioMode('reference')
        setActivePage(raw as PageId)
        setLastReferencePage(raw as PageId)
        setHistoryStack([raw as PageId])
      }
    }
    applyHash()

    const handlePopState = () => applyHash()
    window.addEventListener('popstate', handlePopState)
    window.addEventListener('hashchange', handlePopState)
    return () => {
      window.removeEventListener('popstate', handlePopState)
      window.removeEventListener('hashchange', handlePopState)
    }
  }, [])

  // Helper for rendering cloned HTML views with uniform auth & action delegation
  const renderClonedPage = (html: string, title: string, pageId: PageId) => {
    htmlCacheRef.current[pageId] = html
    return (
      <ClonedHtmlView
        key={`${pageId}-${viewport}`}
        html={html}
        title={title}
        pageId={pageId}
        isLoggedIn={isLoggedIn}
        onNavigate={handleNavigate}
        onGoBack={handleGoBack}
        onLoginSuccess={() => setRole('admin')}
        onLogout={() => setRole('guest')}
      />
    )
  }

  const renderActivePageContent = () => {
    // 1. Auth & Public
    // Home = live landing (/en), not the old fake Admin/Member playground shells
    if (activePage === 'home') {
      return <LiveOriginalHome onNavigate={handleNavigate} />
    }
    if (activePage === 'login') return renderClonedPage(loginHtml, 'Login Screen', 'login')
    if (activePage === 'register') return renderClonedPage(registerHtml, 'Register Screen', 'register')
    if (activePage === 'invite-ant') return renderClonedPage(inviteAntHtml, 'Ant Community Invite', 'invite-ant')
    if (activePage === 'invite-lumaris') return renderClonedPage(inviteLumarisHtml, 'Lumaris Event Invite', 'invite-lumaris')
    if (activePage === 'terms') return renderClonedPage(termsHtml, 'Terms of Service', 'terms')
    if (activePage === 'privacy') return renderClonedPage(privacyHtml, 'Privacy Policy', 'privacy')
    if (activePage === 'pricing') return renderClonedPage(pricingHtml, 'Pricing Plans', 'pricing')

    // 2. Community & Card / Shop Detail
    if (activePage === 'community-147') return renderClonedPage(community147Html, 'Community 147 (Lumaris)', 'community-147')
    if (activePage === 'auth-community-147-items') return renderClonedPage(community147ItemsHtml, 'Shop Product List', 'auth-community-147-items')
    if (activePage === 'auth-community-147-membership') return renderClonedPage(community147MembershipHtml, 'Member Card Store', 'auth-community-147-membership')
    if (activePage === 'auth-community-147-projects') return renderClonedPage(community147ProjectsHtml, 'Management Projects', 'auth-community-147-projects')
    if (activePage === 'auth-community-147-promotionCode') return renderClonedPage(community147PromotionHtml, 'Management Promotions', 'auth-community-147-promotionCode')
    if (activePage === 'auth-community-147-promotion-create') return renderClonedPage(community147PromotionCreateHtml, 'Create Promotion Code', 'auth-community-147-promotion-create')
    if (activePage === 'auth-community-147-giftEvent') return renderClonedPage(community147GiftEventHtml, 'Management Gift Event', 'auth-community-147-giftEvent')
    if (activePage === 'auth-community-147-giftEvent-create') return renderClonedPage(community147GiftEventCreateHtml, 'Create Gift Event', 'auth-community-147-giftEvent-create')
    if (activePage === 'auth-community-147-members') return renderClonedPage(community147MembersHtml, 'Management Members', 'auth-community-147-members')
    if (activePage === 'auth-card-detail') {
      const html = viewport === 'mobile' ? cardDetailMobileHtml : cardDetailHtml
      return renderClonedPage(html, 'Member Pass Detail', 'auth-card-detail')
    }
    if (activePage === 'auth-shop-item-detail') {
      const html = viewport === 'mobile' ? shopItemDetailMobileHtml : shopItemDetailHtml
      return renderClonedPage(html, 'Shop Item Detail 1', 'auth-shop-item-detail')
    }
    if (activePage === 'auth-shop-item-detail-2') return renderClonedPage(shopItemDetail2Html, 'Shop Item Detail 2', 'auth-shop-item-detail-2')
    if (activePage === 'auth-access-limited-cards') return renderClonedPage(accessLimitedCardsHtml, 'Access Limited Cards', 'auth-access-limited-cards')
    if (activePage === 'auth-access-limited-detail') return renderClonedPage(accessLimitedDetailHtml, 'Access Limited Detail', 'auth-access-limited-detail')
    if (activePage === 'auth-community-about-us') return renderClonedPage(aboutUsHtml, 'Community About Us', 'auth-community-about-us')
    if (activePage === 'auth-community-archived') return renderClonedPage(archivedHtml, 'Archived Groups', 'auth-community-archived')

    // 3. Checkout & Cart
    if (activePage === 'auth-community-checkout') {
      const selectedCheckoutHtml = viewport === 'mobile' ? checkoutMobileHtml : checkoutHtml
      return renderClonedPage(selectedCheckoutHtml, 'Checkout Screen', 'auth-community-checkout')
    }
    // 4. Project & Campaigns
    if (activePage === 'auth-community-campaigns') return renderClonedPage(campaignsHtml, 'Campaign Mgmt · List', 'auth-community-campaigns')
    if (activePage === 'auth-campaign-mgmt') return renderClonedPage(campaignMgmtHtml, 'Campaign Dev · List', 'auth-campaign-mgmt')
    if (activePage === 'campaign-mgmt-list') return renderClonedPage(campaignMgmtListHtml, 'Campaign Management · List', 'campaign-mgmt-list')
    if (activePage === 'campaign-mgmt-community') return renderClonedPage(campaignMgmtCommunityHtml, 'Campaign Management · Community', 'campaign-mgmt-community')
    if (activePage === 'campaign-mgmt-notification') return renderClonedPage(campaignMgmtNotificationHtml, 'Campaign Management · Notifications', 'campaign-mgmt-notification')
    if (activePage === 'campaign-mgmt-profile') return renderClonedPage(campaignMgmtProfileHtml, 'Campaign Management · Profile', 'campaign-mgmt-profile')
    if (activePage === 'campaign-dev-list') return renderClonedPage(campaignDevListHtml, 'Campaign Dev · List', 'campaign-dev-list')
    if (activePage === 'campaign-dev-home') return renderClonedPage(campaignDevHomeHtml, 'Campaign Dev · Home', 'campaign-dev-home')
    if (activePage === 'campaign-dev-offers') return renderClonedPage(campaignDevOffersHtml, 'Campaign Dev · Offers', 'campaign-dev-offers')
    if (activePage === 'campaign-dev-community') return renderClonedPage(campaignDevCommunityHtml, 'Campaign Dev · Community', 'campaign-dev-community')
    if (activePage === 'campaign-dev-notification') return renderClonedPage(campaignDevNotificationHtml, 'Campaign Dev · Notifications', 'campaign-dev-notification')
    if (activePage === 'campaign-dev-profile') return renderClonedPage(campaignDevProfileHtml, 'Campaign Dev · Profile', 'campaign-dev-profile')
    if (activePage === 'modal-pass-share') return renderClonedPage(modalPassShareHtml, 'Modal · Pass Share', 'modal-pass-share')
    if (activePage === 'modal-pass-share-mobile') return renderClonedPage(modalPassShareMobileHtml, 'Modal · Pass Share Mobile', 'modal-pass-share-mobile')
    if (activePage === 'modal-pass-gallery-all') return renderClonedPage(modalPassGalleryAllHtml, 'Modal · Gallery All', 'modal-pass-gallery-all')
    if (activePage === 'modal-pass-gallery-all-mobile') return renderClonedPage(modalPassGalleryAllMobileHtml, 'Modal · Gallery All Mobile', 'modal-pass-gallery-all-mobile')
    if (activePage === 'modal-shop-share') return renderClonedPage(modalShopShareHtml, 'Modal · Shop Share', 'modal-shop-share')
    if (activePage === 'modal-shop-buy') return renderClonedPage(modalShopBuyHtml, 'Modal · Shop Buy', 'modal-shop-buy')
    if (activePage === 'modal-project-pass-more') return renderClonedPage(modalProjectPassMoreHtml, 'Modal · Project Pass More', 'modal-project-pass-more')
    if (activePage === 'modal-invite-create') return renderClonedPage(modalInviteCreateHtml, 'Modal · Invite Create', 'modal-invite-create')
    if (activePage === 'modal-members-invite') return renderClonedPage(modalMembersInviteHtml, 'Modal · Members Invite', 'modal-members-invite')
    if (activePage === 'crowdfunding-page') return <CrowdfundingPage />
    if (activePage === 'auth-community-project') return renderClonedPage(projectHtml, 'Community Projects', 'auth-community-project')
    if (activePage === 'auth-community-project-detail') return renderClonedPage(projectDetailHtml, 'Project Detail · Pass', 'auth-community-project-detail')
    if (activePage === 'auth-community-project-detail-gift') return renderClonedPage(projectDetailGiftHtml, 'Project Detail · Gift', 'auth-community-project-detail-gift')
    if (activePage === 'auth-community-project-detail-products') return renderClonedPage(projectDetailProductsHtml, 'Project Detail · Products', 'auth-community-project-detail-products')
    if (activePage === 'auth-community-project-detail-crowdfunding') return renderClonedPage(projectDetailCrowdfundingHtml, 'Project Detail · Crowdfunding', 'auth-community-project-detail-crowdfunding')
    if (activePage === 'auth-community-project-detail-orders') return renderClonedPage(projectDetailOrdersHtml, 'Project Detail · Orders', 'auth-community-project-detail-orders')
    if (activePage === 'auth-community-project-detail-members') return renderClonedPage(projectDetailMembersHtml, 'Project Detail · Members', 'auth-community-project-detail-members')
    if (activePage === 'auth-community-project-create') return renderClonedPage(projectCreateHtml, 'Create Project Wizard', 'auth-community-project-create')
    if (activePage === 'auth-community-project-edit') return renderClonedPage(projectEditHtml, 'Edit Project', 'auth-community-project-edit')
    if (activePage === 'auth-community-project-create-pass') return renderClonedPage(projectCreatePassHtml, 'Create Pass', 'auth-community-project-create-pass')
    if (activePage === 'auth-community-project-create-gift') return renderClonedPage(projectCreateGiftHtml, 'Create Gift', 'auth-community-project-create-gift')
    if (activePage === 'auth-community-project-create-crowdfunding') return renderClonedPage(projectCreateCrowdfundingHtml, 'Create Crowdfunding', 'auth-community-project-create-crowdfunding')
    if (activePage === 'auth-community-project-preview-add-item') return renderClonedPage(projectPreviewAddItemHtml, 'Add Product', 'auth-community-project-preview-add-item')
    if (activePage === 'auth-community-project-pass-detail') return renderClonedPage(projectPassDetailHtml, 'Project Pass Detail', 'auth-community-project-pass-detail')
    if (activePage === 'auth-community-project-gift-detail') return renderClonedPage(projectGiftDetailHtml, 'Project Gift Detail', 'auth-community-project-gift-detail')
    if (activePage === 'auth-community-project-item-detail') return renderClonedPage(projectItemDetailHtml, 'Project Product Detail', 'auth-community-project-item-detail')

    // 5. Creator Dashboard & Admin Tools
    if (activePage === 'auth-dashboard') return renderClonedPage(dashboard147Html, 'Creator Dashboard', 'auth-dashboard')
    if (activePage === 'auth-dashboard-orders') return renderClonedPage(dashboardOrdersHtml, 'Dashboard Orders', 'auth-dashboard-orders')
    if (activePage === 'auth-dashboard-stats') return renderClonedPage(dashboardStatsHtml, 'Sales Statistic', 'auth-dashboard-stats')
    if (activePage === 'auth-dashboard-member') return renderClonedPage(dashboardMemberHtml, 'Member Management', 'auth-dashboard-member')
    if (activePage === 'auth-dashboard-issuance') return renderClonedPage(dashboardIssuanceHtml, 'Pass Issuance', 'auth-dashboard-issuance')
    if (activePage === 'auth-community-invites') return renderClonedPage(communityInvitesHtml, 'Invitation Links Management', 'auth-community-invites')
    if (activePage === 'auth-community-settings') return renderClonedPage(communitySettingsHtml, 'Community Settings', 'auth-community-settings')
    if (activePage === 'auth-community-review') return renderClonedPage(communityReviewHtml, 'Community Reviews', 'auth-community-review')
    if (activePage === 'auth-community-review-banner') return renderClonedPage(communityReviewBannerHtml, 'Review Banner Config', 'auth-community-review-banner')
    if (activePage === 'auth-community-review-shop') return renderClonedPage(communityReviewShopHtml, 'Shop Review Detail', 'auth-community-review-shop')

    // 6. User Space & Profile
    if (activePage === 'auth-wallet') {
      const html = viewport === 'mobile' ? walletMobileHtml : walletHtml
      return renderClonedPage(html, 'My Wallet', 'auth-wallet')
    }
    if (activePage === 'auth-notifications') return renderClonedPage(notificationsHtml, 'Notifications Center', 'auth-notifications')
    if (activePage === 'auth-order-history') return renderClonedPage(orderHistoryHtml, 'Order History', 'auth-order-history')
    if (activePage === 'auth-settings') {
      const html = viewport === 'mobile' ? settingsMobileHtml : settingsHtml
      return renderClonedPage(html, 'Account Settings (Profile · Live)', 'auth-settings')
    }
    if (activePage === 'auth-profile') return renderClonedPage(profileHtml, 'User Profile', 'auth-profile')
    if (activePage === 'auth-my-rewards') {
      const html = viewport === 'mobile' ? rewardsMobileHtml : rewardsHtml
      return renderClonedPage(html, 'My Rewards', 'auth-my-rewards')
    }

    const gapHtml = GAP_HTML[activePage]
    if (gapHtml) {
      const meta = PAGES_CATALOG.find((p) => p.id === activePage)
      return renderClonedPage(gapHtml, meta?.title || activePage, activePage)
    }

    return <LiveOriginalHome onNavigate={handleNavigate} />
  }

  const cycleRole = () => {
    const nextRole: UserRole = role === 'admin' ? 'member' : role === 'member' ? 'guest' : 'admin'
    setRole(nextRole)
    showPlaygroundToast(`Role: ${nextRole.toUpperCase()} (${nextRole === 'guest' ? 'Logged out' : 'Logged in'})`, 'info')
  }

  return (
    <BriefProvider>
      <LabLocaleProvider>
      <ScreenDataModeProvider>
      <PresenceProvider>
        <LabBridgeProvider
          value={{
            isLoggedIn,
            getCachedHtml: (id) => htmlCacheRef.current[id],
            navigateInFork,
            goBackInFork,
            openReferencePage,
            forkPageToLab: (pageId, opts) => handleForkToLab(pageId, opts),
            onLoginSuccess: () => setRole('admin'),
            onLogout: () => setRole('guest')
          }}
        >
          <PresenceViewSync
            studioMode={studioMode}
            activePage={activePage}
            labFrameId={labFrameId}
          />
          <PresenceCursors />
          <div
            className={
              studioMode === 'lab'
                ? 'relative h-screen max-h-screen overflow-hidden bg-[#07090E] text-white'
                : 'relative h-screen max-h-screen overflow-hidden flex flex-col bg-[#F8FAFF] text-[#232323]'
            }
          >
            <main
              className={
                studioMode === 'lab'
                  ? 'h-screen max-h-screen overflow-hidden text-[#232323]'
                  : 'flex-1 min-h-0 overflow-hidden text-[#232323] flex flex-col'
              }
            >
              {studioMode !== 'lab' && (
                <StudioTopNav
                  studioMode={studioMode}
                  onStudioModeChange={handleStudioModeChange}
                  activePage={activePage}
                  onSelectPage={handleNavigate}
                  viewport={viewport}
                  onViewportChange={handleViewportChange}
                  onForkToLab={handleForkToLab}
                />
              )}

              {studioMode === 'lab' ? (
                <DesignLab
                  frameId={labFrameId}
                  onSelectFrame={goLabFrame}
                  viewport={viewport}
                  studioMode={studioMode}
                  onStudioModeChange={handleStudioModeChange}
                />
              ) : studioMode === 'ui' ? (
                <div className="studio-content-stage">
                  <div className="studio-content-scroll">
                    <Suspense
                      fallback={
                        <div className="h-full min-h-full flex items-center justify-center bg-[#F8FAFF] text-[#777E90] text-sm">
                          Loading @scalably/ui catalog…
                        </div>
                      }
                    >
                      <ScalablyUiKit />
                    </Suspense>
                  </div>
                </div>
              ) : studioMode === 'api' ? (
                <div className="studio-content-stage">
                  <div className="studio-content-scroll">
                    <Suspense
                      fallback={
                        <div className="h-full min-h-full flex items-center justify-center bg-[#F8FAFF] text-[#777E90] text-sm">
                          Loading Swagger / OpenAPI Explorer…
                        </div>
                      }
                    >
                      <ApiSwaggerTab />
                    </Suspense>
                  </div>
                </div>
              ) : (
                <div className="studio-content-stage">
                  <div className="studio-content-scroll">
                    <div
                      className={
                        viewport === 'mobile'
                          ? 'mobile-device-frame max-w-[420px] mx-auto min-h-full shadow-2xl border-x border-[#E6E8EC] bg-white overflow-x-hidden text-[#232323]'
                          : 'desktop-layout-sim w-full min-h-full min-w-[1280px] text-[#232323]'
                      }
                    >
                      {renderActivePageContent()}
                    </div>
                  </div>
                </div>
              )}
            </main>

            <BriefTray
              studioMode={studioMode}
              activePageId={activePage}
              activePageTitle={PAGES_CATALOG.find((p) => p.id === activePage)?.title || activePage}
              activePageRoute={PAGES_CATALOG.find((p) => p.id === activePage)?.route}
              activeLabFrameId={labFrameId}
              activeLabFrameLabel={
                getAllLabFrames().find((f) => f.id === labFrameId)?.shortLabel || labFrameId
              }
              onPrepareLab={prepareLabForBrief}
            />
          </div>
        </LabBridgeProvider>
      </PresenceProvider>
      </ScreenDataModeProvider>
      </LabLocaleProvider>
    </BriefProvider>
  )
}

export default App
