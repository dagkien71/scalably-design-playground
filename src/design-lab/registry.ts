import React from 'react'
import type { LabFrame } from './types'
import WelcomeFrame from './frames/WelcomeFrame'
const TokensShowcaseFrame = React.lazy(() => import('./frames/TokensShowcaseFrame'))
const AccountSettingsV2Frame = React.lazy(() => import('./frames/AccountSettingsV2Frame'))
const AccountSettingsV3Frame = React.lazy(() => import('./frames/AccountSettingsV3Frame'))
const AccountSettingsV4Frame = React.lazy(() => import('./frames/AccountSettingsV4Frame'))
const AccountSettingsFacebookFrame = React.lazy(() => import('./frames/AccountSettingsFacebookFrame'))
const LoginV2Frame = React.lazy(() => import('./frames/LoginV2Frame'))
const DashboardV2Frame = React.lazy(() => import('./frames/DashboardV2Frame'))
const NotificationsV2Frame = React.lazy(() => import('./frames/NotificationsV2Frame'))
const PerkDropTypeFrame = React.lazy(() => import('./frames/PerkDropTypeFrame'))
const PerkDropConfigureFrame = React.lazy(() => import('./frames/PerkDropConfigureFrame'))
const PerkDropAudienceFrame = React.lazy(() => import('./frames/PerkDropAudienceFrame'))
const PerkDropReviewFrame = React.lazy(() => import('./frames/PerkDropReviewFrame'))
const ItemDetailV2Frame = React.lazy(() => import('./frames/ItemDetailV2Frame'))
const MemberCardListV2Frame = React.lazy(() => import('./frames/MemberCardListV2Frame'))
const MgmtProjectsV2Frame = React.lazy(() => import('./frames/MgmtProjectsV2Frame'))
const CreateGiftEventV2Frame = React.lazy(() => import('./frames/CreateGiftEventV2Frame'))
const CheckoutV2Frame = React.lazy(() => import('./frames/CheckoutV2Frame'))
const CheckoutV3Frame = React.lazy(() => import('./frames/CheckoutV3Frame'))
const ProjectDetailV2Frame = React.lazy(() => import('./frames/ProjectDetailV2Frame'))
const FlowCheckoutCartFrame = React.lazy(() => import('./frames/FlowCheckoutCartFrame'))
const FlowCheckoutPaymentFrame = React.lazy(() => import('./frames/FlowCheckoutPaymentFrame'))
const FlowCheckoutSuccessFrame = React.lazy(() => import('./frames/FlowCheckoutSuccessFrame'))
const ClaimPassModalFrame = React.lazy(() => import('./frames/ClaimPassModalFrame'))
const ClaimPassCelebrationFrame = React.lazy(() => import('./frames/ClaimPassCelebrationFrame'))
const ClaimPassMinimalFrame = React.lazy(() => import('./frames/ClaimPassMinimalFrame'))
const ClaimPassRewardFrame = React.lazy(() => import('./frames/ClaimPassRewardFrame'))
const CancelPassOrderModalFrame = React.lazy(() => import('./frames/CancelPassOrderModalFrame'))
const Cr003TrackingLinksListFrame = React.lazy(() => import('./frames/Cr003TrackingLinksListFrame'))
const Cr003TrackingLinkEditorFrame = React.lazy(() => import('./frames/Cr003TrackingLinkEditorFrame'))
const Cr003LinkExpiredPageFrame = React.lazy(() => import('./frames/Cr003LinkExpiredPageFrame'))
const FlowClaimSelectFrame = React.lazy(() => import('./frames/FlowClaimSelectFrame'))
const FlowClaimVerifyFrame = React.lazy(() => import('./frames/FlowClaimVerifyFrame'))
const FlowClaimSuccessFrame = React.lazy(() => import('./frames/FlowClaimSuccessFrame'))
const FlowRegisterOneProFrame = React.lazy(() => import('./frames/FlowRegisterOneProFrame'))
const FlowRegisterAccountFrame = React.lazy(() => import('./frames/FlowRegisterAccountFrame'))
const FlowRegisterVerifyFrame = React.lazy(() => import('./frames/FlowRegisterVerifyFrame'))
const FlowRegisterErrorFrame = React.lazy(() => import('./frames/FlowRegisterErrorFrame'))
const FlowRegisterWelcomeFrame = React.lazy(() => import('./frames/FlowRegisterWelcomeFrame'))
const FlowCheckinScanFrame = React.lazy(() => import('./frames/FlowCheckinScanFrame'))
const FlowCheckinConfirmFrame = React.lazy(() => import('./frames/FlowCheckinConfirmFrame'))
const FlowCheckinDoneFrame = React.lazy(() => import('./frames/FlowCheckinDoneFrame'))
const FlowCheckinScanRf5duFrame = React.lazy(() => import('./frames/FlowCheckinScanRf5duFrame'))
const FlowCheckinConfirmRf5duFrame = React.lazy(() => import('./frames/FlowCheckinConfirmRf5duFrame'))
const FlowCheckinDoneRf5duFrame = React.lazy(() => import('./frames/FlowCheckinDoneRf5duFrame'))
const FlowCheckinScanFrlhiFrame = React.lazy(() => import('./frames/FlowCheckinScanFrlhiFrame'))
const FlowCheckinConfirmFrlhiFrame = React.lazy(() => import('./frames/FlowCheckinConfirmFrlhiFrame'))
const FlowCheckinDoneFrlhiFrame = React.lazy(() => import('./frames/FlowCheckinDoneFrlhiFrame'))
const FlowStoreLoginFrame = React.lazy(() => import('./frames/FlowStoreLoginFrame'))
const FlowStoreCatalogFrame = React.lazy(() => import('./frames/FlowStoreCatalogFrame'))
const FlowStoreDetailFrame = React.lazy(() => import('./frames/FlowStoreDetailFrame'))
const FlowCommunityListFrame = React.lazy(() => import('./frames/FlowCommunityListFrame'))
const FlowCommunityOffersFrame = React.lazy(() => import('./frames/FlowCommunityOffersFrame'))
const FlowCommunityOfferDetailFrame = React.lazy(() => import('./frames/FlowCommunityOfferDetailFrame'))
const YoutubeWatchFrame = React.lazy(() => import('./frames/YoutubeWatchFrame'))
const FcOnlineLobbyFrame = React.lazy(() => import('./frames/FcOnlineLobbyFrame'))
const MtaskClaimToastFrame = React.lazy(() => import('./frames/MtaskClaimToastFrame'))
const MtaskPassCardFrame = React.lazy(() => import('./frames/MtaskPassCardFrame'))
const FigmaSyncButtonDemoFrame = React.lazy(() => import('./frames/FigmaSyncButtonDemoFrame'))
const FigmaCatalogScreenFrame = React.lazy(() => import('./frames/FigmaCatalogScreenFrame'))
const FigmaItemEditorFrame = React.lazy(() => import('./frames/FigmaItemEditorFrame'))
const FigmaOrdersHubFrame = React.lazy(() => import('./frames/FigmaOrdersHubFrame'))
const FigmaScreenStoreV1Frame = React.lazy(() => import('./frames/FigmaScreenStoreV1Frame'))
const FigmaScreenDetailV1Frame = React.lazy(() => import('./frames/FigmaScreenDetailV1Frame'))
const FigmaScreenGroupSettingsFrame = React.lazy(() => import('./frames/FigmaScreenGroupSettingsFrame'))
const FigmaScreenMigrationCampaignFrame = React.lazy(() => import('./frames/FigmaScreenMigrationCampaignFrame'))
const FlowCheckinScanXw1xcFrame = React.lazy(() => import('./frames/FlowCheckinScanXw1xcFrame'))
const FlowCheckinConfirmXw1xcFrame = React.lazy(() => import('./frames/FlowCheckinConfirmXw1xcFrame'))
const FlowCheckinDoneXw1xcFrame = React.lazy(() => import('./frames/FlowCheckinDoneXw1xcFrame'))
const LoginScalablyFrame = React.lazy(() => import('./frames/LoginScalablyFrame'))
const RegisterScalablyFrame = React.lazy(() => import('./frames/RegisterScalablyFrame'))
const FcOnlineStadiumMwynjtu0Frame = React.lazy(() => import('./frames/FcOnlineStadiumMwynjtu0Frame'))
const CampaignManagementMobileFrame = React.lazy(() => import('./frames/CampaignManagementMobileFrame'))
const RewardsHubFrame = React.lazy(() => import('./frames/RewardsHubFrame'))
const CommunityCrowdfundingV2Frame = React.lazy(() => import('./frames/CommunityCrowdfundingV2Frame'))
const CommunityMembersV2Frame = React.lazy(() => import('./frames/CommunityMembersV2Frame'))
const ProjectCreatePassV2Frame = React.lazy(() => import('./frames/ProjectCreatePassV2Frame'))
const ProjectPassDetailV2Frame = React.lazy(() => import('./frames/ProjectPassDetailV2Frame'))
const CommunityReviewV2Frame = React.lazy(() => import('./frames/CommunityReviewV2Frame'))
const CartCheckoutV2Frame = React.lazy(() => import('./frames/CartCheckoutV2Frame'))
const ScalablyHomepageFrame = React.lazy(() => import('./frames/ScalablyHomepageFrame'))
const FlowE2eLoginFrame = React.lazy(() => import('./frames/FlowE2eLoginFrame'))
const FlowE2eRegisterFrame = React.lazy(() => import('./frames/FlowE2eRegisterFrame'))
const FlowE2eVerifyOtpFrame = React.lazy(() => import('./frames/FlowE2eVerifyOtpFrame'))
const FlowE2eCommunitiesFrame = React.lazy(() => import('./frames/FlowE2eCommunitiesFrame'))
const FlowE2eCommunityHomeFrame = React.lazy(() => import('./frames/FlowE2eCommunityHomeFrame'))
const FlowE2eStoreCatalogFrame = React.lazy(() => import('./frames/FlowE2eStoreCatalogFrame'))
const FlowE2eProductDetailFrame = React.lazy(() => import('./frames/FlowE2eProductDetailFrame'))
const FlowE2eCartPreviewFrame = React.lazy(() => import('./frames/FlowE2eCartPreviewFrame'))
const FlowE2eCheckoutFrame = React.lazy(() => import('./frames/FlowE2eCheckoutFrame'))
const FlowE2eOrderConfirmationFrame = React.lazy(() => import('./frames/FlowE2eOrderConfirmationFrame'))
const FlowE2eOrderHistoryFrame = React.lazy(() => import('./frames/FlowE2eOrderHistoryFrame'))
const FlowE2eAccountProfileFrame = React.lazy(() => import('./frames/FlowE2eAccountProfileFrame'))
const FlowE2eNotificationsFrame = React.lazy(() => import('./frames/FlowE2eNotificationsFrame'))
const FlowE2eCreatorShopFrame = React.lazy(() => import('./frames/FlowE2eCreatorShopFrame'))
const FlowE2eCreatorOrdersFrame = React.lazy(() => import('./frames/FlowE2eCreatorOrdersFrame'))
const SyncDemoCockpitFrame = React.lazy(() => import('./frames/SyncDemoCockpitFrame'))
const SyncDemoStorefrontFrame = React.lazy(() => import('./frames/SyncDemoStorefrontFrame'))
const FigmaCompButtonPrimaryFrame = React.lazy(() => import('./frames/FigmaCompButtonPrimaryFrame'))
const FigmaScreenFrameFrame = React.lazy(() => import('./frames/FigmaScreenFrameFrame'))
const FigmaMigrationCampaignEmailFrame = React.lazy(
  () => import('./frames/FigmaMigrationCampaignEmailFrame')
)
const Feat003PassesListFrame = React.lazy(() => import('./frames/Feat003PassesListFrame'))
const Feat003PassEditorFrame = React.lazy(() => import('./frames/Feat003PassEditorFrame'))
const Feat003PassDetailFrame = React.lazy(() => import('./frames/Feat003PassDetailFrame'))
const Feat003GroupSettingsFrame = React.lazy(() => import('./frames/Feat003GroupSettingsFrame'))
const FigmaGroupChannelSettingsFrame = React.lazy(
  () => import('./frames/FigmaGroupChannelSettingsFrame')
)
const CoPassesListFrame = React.lazy(() => import('./frames/CoPassesListFrame'))
const CoPassEditorFrame = React.lazy(() => import('./frames/CoPassEditorFrame'))
const CoPassDetailFrame = React.lazy(() => import('./frames/CoPassDetailFrame'))
const CoGroupSettingsFrame = React.lazy(() => import('./frames/CoGroupSettingsFrame'))
const GroupPassHubListFrame = React.lazy(() => import('./frames/GroupPassHubListFrame'))
const GroupPassHubEditorFrame = React.lazy(() => import('./frames/GroupPassHubEditorFrame'))
const GroupPassHubDetailFrame = React.lazy(() => import('./frames/GroupPassHubDetailFrame'))
const GroupPassHubSettingsFrame = React.lazy(() => import('./frames/GroupPassHubSettingsFrame'))
const PassV11ListFrame = React.lazy(() => import('./frames/PassV11ListFrame'))
const PassV11EditorFrame = React.lazy(() => import('./frames/PassV11EditorFrame'))
const PassV11DetailFrame = React.lazy(() => import('./frames/PassV11DetailFrame'))
const PassV11StoreFrame = React.lazy(() => import('./frames/PassV11StoreFrame'))
const PassV11SettingsFrame = React.lazy(() => import('./frames/PassV11SettingsFrame'))
import HtmlForkFrame from './frames/HtmlForkFrame'
import GeneratingSkeletonFrame from './frames/GeneratingSkeletonFrame'
import { loadForks } from './forks'
import { loadFrameMeta, resolveSourceFrameId } from './frameMeta'
import { loadGeneratingSessions, type GeneratingSession } from './generating'

/**
 * Static design frames.
 * AI rule: add Component under frames/, then one entry below — never touch cloned-pages/.
 */
export const LAB_FRAMES: LabFrame[] = [
  {
    id: 'welcome',
    title: 'Welcome · Empty artboard',
    shortLabel: 'Welcome',
    version: 'v1',
    notes: 'Starter canvas for new UI prompts',
    Component: WelcomeFrame
  },
  {
    id: 'login-v2',
    title: 'Login v2',
    shortLabel: 'Login v2',
    version: 'v2',
    referencePageId: 'login',
    notes:
      'Parity redesign of login — ENG, hero, Email/Password, Forgot, social (LINE/Apple/Google/Discord), Register',
    Component: LoginV2Frame
  },
  {
    id: 'dashboard-v2',
    title: 'Creator Dashboard v2',
    shortLabel: 'Dashboard v2',
    version: 'v2',
    group: 'redesigns',
    referencePageId: 'auth-dashboard',
    notes:
      'Parity redesign of Creator Dashboard (auth-dashboard) — sidebar, Members/Tracking/Marketing/Reviews tabs, sales summary, statistic chart, order management, issuance & subscription overview; interactive filters + export modal; EN/JA + useArtboardDevice',
    Component: DashboardV2Frame
  },
  {
    id: 'create-gift-event-v2',
    title: 'Create Gift Event v2',
    shortLabel: 'Gift Event v2',
    version: 'v2',
    referencePageId: 'auth-community-147-giftEvent-create',
    notes:
      'Parity redesign of Create Gift Event — Event name, preference (All/Specific), user tagging, timezone, date picker, gifts selector, quantity and confirmation modal',
    Component: CreateGiftEventV2Frame
  },
  {
    id: 'checkout-v2',
    title: 'Checkout v2',
    shortLabel: 'Checkout v2',
    version: 'v2',
    referencePageId: 'auth-community-checkout',
    notes:
      'Parity redesign of Checkout — Product summary, quantity counter, promo code apply, 15m countdown, terms agreement, order summary breakdown, and order completion modal',
    Component: CheckoutV2Frame
  },
  {
    id: 'checkout-v3',
    title: 'Checkout v3',
    shortLabel: 'Checkout v3',
    version: 'v3',
    referencePageId: 'auth-community-checkout',
    notes:
      'Refined redesign of Checkout — BlockEditor rich notes, live countdown bar, interactive star ratings, file attachment and confirmation modal',
    Component: CheckoutV3Frame
  },
  {
    id: 'project-detail-v2',
    title: 'Project Detail Pass Tab v2',
    shortLabel: 'Project Detail v2',
    version: 'v2',
    referencePageId: 'auth-community-project-detail',
    notes:
      'Parity redesign of Project Detail Pass Tab — Stats counters, pass cards grid, access & price filters, live countdown drop, BlockEditor guidelines, FileUpload assets, interactive star ratings, and modals',
    Component: ProjectDetailV2Frame
  },
  {
    id: 'flow-checkout-cart',
    title: 'Checkout Flow · Step 1: Cart & Review',
    shortLabel: 'checkout A',
    version: 'v1',
    group: 'flow:checkout',
    notes: 'Multi-screen checkout flow step 1: Cart review, quantity counter, promo code, notes, and order summary',
    Component: FlowCheckoutCartFrame
  },
  {
    id: 'flow-checkout-payment',
    title: 'Checkout Flow · Step 2: Payment',
    shortLabel: 'PAYMENT',
    version: 'v1',
    group: 'flow:checkout',
    notes: 'Multi-screen checkout flow step 2: Payment methods, card form, billing address, security compliance',
    Component: FlowCheckoutPaymentFrame
  },
  {
    id: 'flow-checkout-success',
    title: 'Checkout Flow · Step 3: Success Confirmation',
    shortLabel: 'SUCCESS',
    version: 'v1',
    group: 'flow:checkout',
    notes: 'Multi-screen checkout flow step 3: Order confirmation, minted pass digital card, wallet view, and invoice download',
    Component: FlowCheckoutSuccessFrame
  },
  {
    id: 'notifications-v2',
    title: 'Notifications v2',
    shortLabel: 'Notifications',
    version: 'v2',
    referencePageId: 'auth-notifications',
    notes:
      'Parity redesign of auth-notifications — filters, mark all read, list rows, See all',
    Component: NotificationsV2Frame
  },
  {
    id: 'perk-drop-type',
    title: 'Perk Drop · Type',
    shortLabel: 'Drop Type',
    version: 'v1',
    group: 'flow:perk-drop',
    notes: 'Create Perk Drop flow · 1/4 choose type',
    Component: PerkDropTypeFrame
  },
  {
    id: 'perk-drop-configure',
    title: 'Perk Drop · Configure',
    shortLabel: 'Drop Config',
    version: 'v1',
    group: 'flow:perk-drop',
    notes: 'Create Perk Drop flow · 2/4 configure perk',
    Component: PerkDropConfigureFrame
  },
  {
    id: 'perk-drop-audience',
    title: 'Perk Drop · Audience',
    shortLabel: 'Drop Audience',
    version: 'v1',
    group: 'flow:perk-drop',
    notes: 'Create Perk Drop flow · 3/4 audience & schedule',
    Component: PerkDropAudienceFrame
  },
  {
    id: 'perk-drop-review',
    title: 'Perk Drop · Review',
    shortLabel: 'Drop Review',
    version: 'v1',
    group: 'flow:perk-drop',
    notes: 'Create Perk Drop flow · 4/4 review & publish',
    Component: PerkDropReviewFrame
  },
  {
    id: 'tokens-showcase',
    title: 'Tokens Showcase',
    shortLabel: 'Tokens',
    version: 'v1',
    referencePageId: 'community-147',
    notes: 'Brand swatches + sample pass pattern',
    Component: TokensShowcaseFrame
  },
  {
    id: 'item-detail-v2',
    title: 'Shop Item Detail v2',
    shortLabel: 'Item Detail',
    version: 'v2',
    referencePageId: 'auth-shop-item-detail',
    notes: 'Brief redesign — Button, Tabs, TabItem, interactive Get Now',
    Component: ItemDetailV2Frame
  },
  {
    id: 'member-card-list-v2',
    title: 'Member Cards · List v2',
    shortLabel: 'Member Cards',
    version: 'v2',
    referencePageId: 'community-147',
    notes: 'Brief redesign — Card, AvatarGroup, Button, TabItem, LoadingSpinner, search/filter/modal',
    Component: MemberCardListV2Frame
  },
  {
    id: 'account-settings-v2',
    title: 'Account Settings v2',
    shortLabel: 'Settings',
    version: 'v2',
    referencePageId: 'auth-settings',
    notes: 'Brief redesign — TabItem, Card, AvatarGroup, Button, LoadingSpinner, LabModal',
    Component: AccountSettingsV2Frame
  },
  {
    id: 'account-settings-v3',
    title: 'Account Settings v3',
    shortLabel: 'Settings v3',
    version: 'v3',
    referencePageId: 'auth-settings',
    notes:
      'Brief redesign — Tabs + TabItem, Card, AvatarGroup, Button, LoadingSpinner, LabModal · interactive',
    Component: AccountSettingsV3Frame
  },
  {
    id: 'account-settings-v4',
    title: 'Account Settings v4',
    shortLabel: 'Settings v4',
    version: 'v4',
    referencePageId: 'auth-settings',
    notes:
      'Parity redesign of auth-settings — close to original IA; Brief colors + Tabs/TabItem/Card/AvatarGroup/Button/LoadingSpinner/LabModal',
    Component: AccountSettingsV4Frame
  },
  {
    id: 'account-settings-facebook',
    title: 'Account Settings · Facebook Style',
    shortLabel: 'Settings FB',
    version: 'fb',
    referencePageId: 'auth-settings',
    notes:
      'Meta Accounts Center Facebook-style redesign of auth-settings: 2-column layout, left profile & category navigation, personal details, password & 2FA security, notifications, connected accounts, and billing receipts',
    Component: AccountSettingsFacebookFrame
  },
  {
    id: 'mgmt-projects-v2',
    title: 'Management · Projects v2',
    shortLabel: 'Mgmt Projects',
    version: 'v2',
    referencePageId: 'auth-community-147-projects',
    notes: 'Brief redesign — Table, Modal+Stepper create flow, @scalably/ui',
    Component: MgmtProjectsV2Frame
  },
  {
    id: 'campaign-mgmt-mobile',
    title: 'Campaign Management (Mobile Variant)',
    shortLabel: 'Campaigns Mobile',
    version: 'mobile',
    group: 'redesigns',
    referencePageId: 'auth-campaign-mgmt',
    notes: 'Mobile responsive variant with tight cards, micro stats, and @scalably/ui',
    Component: CampaignManagementMobileFrame
  },
  {
    id: 'rewards-hub',
    title: 'Rewards & Referral Hub (リワード＆紹介センター)',
    shortLabel: 'Rewards Hub',
    version: 'v1',
    group: 'redesigns',
    notes: 'Bilingual rewards and referral center with flat metrics strip, tiered milestones, and claim modal',
    Component: RewardsHubFrame
  },
  {
    id: 'community-crowdfunding-v2',
    title: 'Community Crowdfunding v2',
    shortLabel: 'Crowdfunding v2',
    version: 'v2',
    group: 'redesigns',
    referencePageId: 'auth-community-147-crowdfunding',
    notes: 'Complex root redesign: Milestone progress, live backer stats, reward tiers, and pledge modal',
    Component: CommunityCrowdfundingV2Frame
  },
  {
    id: 'community-members-v2',
    title: 'Community Members Directory v2',
    shortLabel: 'Members v2',
    version: 'v2',
    group: 'redesigns',
    referencePageId: 'auth-community-147-members',
    notes: 'Complex root redesign: Member directory, wallet copy, role badges, and Assign Leader modal',
    Component: CommunityMembersV2Frame
  },
  {
    id: 'project-create-pass-v2',
    title: 'Create Digital Pass v2',
    shortLabel: 'Create Pass v2',
    version: 'v2',
    group: 'redesigns',
    referencePageId: 'auth-community-project-create-pass',
    notes: 'Complex root redesign: 2-column pass builder with live holographic card preview & Polygon mint specs',
    Component: ProjectCreatePassV2Frame
  },
  {
    id: 'project-pass-detail-v2',
    title: 'Project Pass Card Detail v2',
    shortLabel: 'Pass Detail v2',
    version: 'v2',
    group: 'redesigns',
    referencePageId: 'auth-community-project-pass-detail',
    notes: 'Element & Layout redesign: 2-column layout for Pass Media Gallery (with cover badge & aspect ratio info) and Listing Details specs with Scalably design tokens and bilingual support',
    Component: ProjectPassDetailV2Frame
  },
  {
    id: 'community-review-v2',
    title: 'Community Reviews v2',
    shortLabel: 'Reviews v2',
    version: 'v2',
    group: 'redesigns',
    referencePageId: 'auth-community-review',
    notes: 'Full parity redesign of Community Reviews: hub hero with search, category tabs (Passes, Products, Services), interactive write review modal with on-chain simulation, and responsive layout',
    Component: CommunityReviewV2Frame
  },
  {
    id: 'cart-checkout-v2',
    title: 'Cart & Order Confirmation v2',
    shortLabel: 'Cart & Checkout v2',
    version: 'v2',
    group: 'redesigns',
    referencePageId: 'auth-cart',
    notes: 'Complex root redesign: Multi-item cart with quantity steppers, voucher discount, payment selector & order modal',
    Component: CartCheckoutV2Frame
  },
  {
    id: 'scalably-homepage',
    title: 'Scalably Homepage & Ecosystem Hub',
    shortLabel: 'Homepage',
    version: 'v1',
    group: 'redesigns',
    notes: 'Scalably official protocol homepage: 100% responsive (Desktop 1280px, Tablet 768px, Mobile 390px), global nav with bilingual toggle (EN/JA), core feature suite, live metrics bar, ecosystem project explorer, and wallet connection modal',
    Component: ScalablyHomepageFrame
  },
  {
    id: 'claim-pass-modal',
    title: 'Popup · Claim Pass Success',
    shortLabel: 'Claim Pass Popup',
    version: 'v1',
    group: 'components',
    notes: 'Isolated UI Component · Success claim pass modal dialog with LabModal & interactive controls',
    Component: ClaimPassModalFrame
  },
  {
    id: 'claim-pass-celebration',
    title: 'Popup 1 · Card Celebration',
    shortLabel: 'Popup 1: VIP Card',
    version: 'v1',
    group: 'components',
    notes: 'Variant 1: Luxury VIP visual card focus, perks checklist & Apple Wallet integration',
    Component: ClaimPassCelebrationFrame
  },
  {
    id: 'claim-pass-minimal',
    title: 'Popup 2 · Minimal & On-chain',
    shortLabel: 'Popup 2: Web3 Minimal',
    version: 'v1',
    group: 'components',
    notes: 'Variant 2: Minimalist Scalably aesthetic & Polygon on-chain transaction verification specs',
    Component: ClaimPassMinimalFrame
  },
  {
    id: 'claim-pass-reward',
    title: 'Popup 3 · Reward & Unbox',
    shortLabel: 'Popup 3: Reward & Share',
    version: 'v1',
    group: 'components',
    notes: 'Variant 3: Gamified mystery unbox styling with Scalably Points bonus & X share button',
    Component: ClaimPassRewardFrame
  },
  {
    id: 'cancel-pass-order-modal',
    title: 'Popup · Cancel Pass Order',
    shortLabel: 'Cancel Pass Popup',
    version: 'v1',
    group: 'components',
    notes: 'Isolated UI Component · Cancel order confirmation modal with refund details & bilingual support',
    Component: CancelPassOrderModalFrame
  },
  {
    id: 'flow-claim-select',
    title: 'Claim Pass · 1: Select Pass',
    shortLabel: '1. Select Pass',
    version: 'v1',
    group: 'flow:claim-pass',
    notes: 'User Claim Pass Flow · 1/3 Choose membership pass & check requirements',
    Component: FlowClaimSelectFrame
  },
  {
    id: 'flow-claim-verify',
    title: 'Claim Pass · 2: Confirm & Sign',
    shortLabel: '2. Confirm & Sign',
    version: 'v1',
    group: 'flow:claim-pass',
    notes: 'User Claim Pass Flow · 2/3 On-chain transaction specs & wallet signature',
    Component: FlowClaimVerifyFrame
  },
  {
    id: 'flow-claim-success',
    title: 'Claim Pass · 3: Claim Success',
    shortLabel: '3. Claim Success',
    version: 'v1',
    group: 'flow:claim-pass',
    notes: 'User Claim Pass Flow · 3/3 Minted NFT pass card, wallet sync & share',
    Component: FlowClaimSuccessFrame
  },
  {
    id: 'flow-register-onepro',
    title: 'Register · (1) OnePro Login with LINE',
    shortLabel: '(1) OnePro LINE',
    version: 'v1',
    group: 'flow:register-scalably',
    notes: 'Screen (1): OnePro landing with Continue with LINE and language switcher',
    Component: FlowRegisterOneProFrame
  },
  {
    id: 'flow-register-account',
    title: 'Register · (2) Welcome to JACK IT. / Email',
    shortLabel: '(2) Enter Email',
    version: 'v1',
    group: 'flow:register-scalably',
    notes: 'Screen (2): Welcome to {Group Name}, enter email to complete registration & Scalably link',
    Component: FlowRegisterAccountFrame
  },
  {
    id: 'flow-register-verify',
    title: 'Register · (3) Verify Email (Code Input)',
    shortLabel: '(3) Verify OTP',
    version: 'v1',
    group: 'flow:register-scalably',
    notes: 'Screen (3): 6-digit OTP code input, resend timer, back to edit email',
    Component: FlowRegisterVerifyFrame
  },
  {
    id: 'flow-register-error',
    title: 'Register · (4) Verify Email (Incorrect Code Error)',
    shortLabel: '(4) OTP Error',
    version: 'v1',
    group: 'flow:register-scalably',
    notes: 'Screen (4): 6-digit OTP code error state with red alert and highlight',
    Component: FlowRegisterErrorFrame
  },
  {
    id: 'flow-register-welcome',
    title: 'Register · (5) LINE Official Account Destination',
    shortLabel: '(5) LINE Official',
    version: 'v1',
    group: 'flow:register-scalably',
    notes: 'Screen (5): Destination when code is correct — OnePro LINE Official Account page',
    Component: FlowRegisterWelcomeFrame
  },
  {
    id: 'flow-checkin-scan',
    title: 'Check-in · (1) Scan QR & Code',
    shortLabel: 'Check-in Scan',
    version: 'v1',
    group: 'flow:check-in',
    notes: 'Screen (1): Viewfinder camera scanner and manual ticket code verification',
    Component: FlowCheckinScanFrame
  },
  {
    id: 'flow-checkin-confirm',
    title: 'Check-in · (2) Confirm Guest & Pass',
    shortLabel: 'Check-in Confirm',
    version: 'v1',
    group: 'flow:check-in',
    notes: 'Screen (2): Authenticity verification, assigned gate/zone, included perks and staff toggles',
    Component: FlowCheckinConfirmFrame
  },
  {
    id: 'flow-checkin-done',
    title: 'Check-in · (3) Ready & Gate Pass',
    shortLabel: 'Check-in Done',
    version: 'v1',
    group: 'flow:check-in',
    notes: 'Screen (3): Entry confirmation, digital boarding ticket, barcode, and badge printing',
    Component: FlowCheckinDoneFrame
  },
  {
    id: 'flow-checkin-scan-rf5du',
    title: 'Check-in Desk · Gate Scan & Queue',
    shortLabel: 'Desk Scan',
    version: 'v1',
    group: 'flow:check-in-rf5du',
    notes:
      'Screen (1) rf5du: Split desk lookup console, camera switch, live arrival queue, and ImageCropPlayground badge photo studio',
    Component: FlowCheckinScanRf5duFrame
  },
  {
    id: 'flow-checkin-confirm-rf5du',
    title: 'Check-in Desk · Verify Attendee Pass',
    shortLabel: 'Desk Verify',
    version: 'v1',
    group: 'flow:check-in-rf5du',
    notes: 'Screen (2) rf5du: Credential spec table, clearance checklist, and pass assignment',
    Component: FlowCheckinConfirmRf5duFrame
  },
  {
    id: 'flow-checkin-done-rf5du',
    title: 'Check-in Desk · Issued Gate Pass',
    shortLabel: 'Gate Pass Ready',
    version: 'v1',
    group: 'flow:check-in-rf5du',
    notes: 'Screen (3) rf5du: Horizontal boarding ticket stub, barcode, Wi-Fi PIN, and badge print',
    Component: FlowCheckinDoneRf5duFrame
  },
  {
    id: 'youtube-watch',
    title: 'YouTube Watch · Nhạc Chill Playlist',
    shortLabel: 'Youtube',
    version: 'v1',
    group: 'standalone',
    notes: 'YouTube dark watch player matching brief reference screenshot with interactive queue, Ask AI, and filters',
    Component: YoutubeWatchFrame
  },
  {
    id: 'fc-online-lobby',
    title: 'FC Online · Stadium Lobby',
    shortLabel: 'FC Online',
    version: 'v1',
    group: 'standalone',
    notes: 'EA Sports FC Online lobby matching pasted stadium screenshot (modes, top club bar, Rüdiger card, Sổ tay HLV promo, bottom dock)',
    Component: FcOnlineLobbyFrame
  },
  {
    id: 'flow-checkin-scan-frlhi',
    title: 'Check-in · (1) Scan & Lookup · frlhi',
    shortLabel: 'Check-in · Scan · frlhi',
    version: 'v1',
    group: 'flow:check-in-frlhi',
    notes: 'Fresh frlhi run Screen (1): Sidebar-first gate workbench with optical QR / 6-digit CodeInput lookup, matched guest snapshot, and arrival ledger',
    Component: FlowCheckinScanFrlhiFrame
  },
  {
    id: 'flow-checkin-confirm-frlhi',
    title: 'Check-in · (2) Verify & Clear · frlhi',
    shortLabel: 'Check-in · Confirm · frlhi',
    version: 'v1',
    group: 'flow:check-in-frlhi',
    notes: 'Fresh frlhi run Screen (2): Ghost black top-left Back, asymmetric holder dossier, clearance checkboxes, gate routing select, and Flag Issue LabModal',
    Component: FlowCheckinConfirmFrlhiFrame
  },
  {
    id: 'flow-checkin-done-frlhi',
    title: 'Check-in · (3) Gate Pass Ready · frlhi',
    shortLabel: 'Check-in · Done · frlhi',
    version: 'v1',
    group: 'flow:check-in-frlhi',
    notes: 'Fresh frlhi run Screen (3): Ghost black Back, perforated horizontal ticket stub with deterministic QR/barcode, print badge modal, and audit dispatch log',
    Component: FlowCheckinDoneFrlhiFrame
  },
  {
    id: 'flow-store-login',
    title: 'Store Flow · (1) Member Login',
    shortLabel: 'Login',
    version: 'v1',
    group: 'flow:store-journey',
    notes: 'Screen (1): Scalably member login (Email/Password + LINE/Google/Discord) leading into Store Catalog',
    Component: FlowStoreLoginFrame
  },
  {
    id: 'flow-store-catalog',
    title: 'Store Flow · (2) Store Product Catalog',
    shortLabel: 'Store',
    version: 'v1',
    group: 'flow:store-journey',
    notes: 'Screen (2): Sidebar-first product catalog with search, category filters, wishlist, cart drawer, and click-through to Product Detail',
    Component: FlowStoreCatalogFrame
  },
  {
    id: 'flow-store-detail',
    title: 'Store Flow · (3) Product Detail',
    shortLabel: 'Detail',
    version: 'v1',
    group: 'flow:store-journey',
    notes: 'Screen (3): Product gallery angles, variant selector, QuantityInput, Add to Cart, Express Buy modal, and Specs tabs',
    Component: FlowStoreDetailFrame
  },
  {
    id: 'flow-community-list',
    title: 'Community Explorer · (1) Communities',
    shortLabel: 'Communities',
    version: 'v1',
    group: 'flow:community-explorer',
    notes: 'Screen (1): Public communities directory wired to GET /communities/beta (Mock default, Live API toggle in Focus)',
    Component: FlowCommunityListFrame
  },
  {
    id: 'flow-community-offers',
    title: 'Community Explorer · (2) On-Sale Offers',
    shortLabel: 'Offers',
    version: 'v1',
    group: 'flow:community-explorer',
    notes: 'Screen (2): On-sale product offers wired to GET /product-offers/on-sale?communityId=...',
    Component: FlowCommunityOffersFrame
  },
  {
    id: 'flow-community-offer-detail',
    title: 'Community Explorer · (3) Offer Detail',
    shortLabel: 'Offer Detail',
    version: 'v1',
    group: 'flow:community-explorer',
    notes: 'Screen (3): Offer detail & quote modal wired to GET /product-offers/{id}',
    Component: FlowCommunityOfferDetailFrame
  },
  {
    id: 'flow-checkin-scan-xw1xc',
    title: 'Check-in · Scan · xw1xc',
    shortLabel: 'Scan xw1xc',
    version: 'v1',
    group: 'flow:check-in-xw1xc',
    notes: 'Screen (1) xw1xc: Reception gate command bar, 3-tile metrics strip, and 2x2 guest roster grid',
    Component: FlowCheckinScanXw1xcFrame
  },
  {
    id: 'flow-checkin-confirm-xw1xc',
    title: 'Check-in · Confirm · xw1xc',
    shortLabel: 'Confirm xw1xc',
    version: 'v1',
    group: 'flow:check-in-xw1xc',
    notes: 'Screen (2) xw1xc: Guest identity banner, left verification checkboxes, and right credential spec table',
    Component: FlowCheckinConfirmXw1xcFrame
  },
  {
    id: 'flow-checkin-done-xw1xc',
    title: 'Check-in · Done · xw1xc',
    shortLabel: 'Done xw1xc',
    version: 'v1',
    group: 'flow:check-in-xw1xc',
    notes: 'Screen (3) xw1xc: Vertical thermal gate receipt, Wi-Fi PIN copy, and included pavilion entitlements',
    Component: FlowCheckinDoneXw1xcFrame
  },
  {
    id: 'login-scalably',
    title: 'Scalably · Member Login',
    shortLabel: 'Login',
    version: 'v1',
    group: 'standalone',
    notes: 'Modern Scalably member login screen (@scalably/ui PasswordInput, CheckBox, EN/JA switch, social auth, LabModal password reset)',
    Component: LoginScalablyFrame
  },
  {
    id: 'register-scalably',
    title: 'Scalably · Member Registration',
    shortLabel: 'Register',
    version: 'v1',
    group: 'standalone',
    notes: 'Scalably member sign-up screen matching LoginScalablyFrame (@scalably/ui Input/PasswordInput/CheckBox, EN/JA switch, social auth, LabModal terms)',
    Component: RegisterScalablyFrame
  },
  {
    id: 'mtask-claim-toast',
    title: 'Multitask A · Claim Toast',
    shortLabel: 'MTask A',
    version: 'v1',
    group: 'components',
    notes: 'Lab multitask parallel job A — isolated claim success toast',
    Component: MtaskClaimToastFrame
  },
  {
    id: 'mtask-pass-card',
    title: 'Multitask B · Pass Card',
    shortLabel: 'MTask B',
    version: 'v1',
    group: 'components',
    notes: 'Lab multitask parallel job B — isolated member pass card',
    Component: MtaskPassCardFrame
  },
  {
    id: 'figma-sync-button',
    title: 'Figma Sync · Pass Issuance Console',
    shortLabel: 'Figma Sync',
    version: 'v1',
    group: 'standalone',
    notes:
      'Complex Pass Distribution & Member Claims console keeping synced Scalably / Button / Primary Figma Instances (Claim Pass, Save, Sign In → node 6:20)',
    Component: FigmaSyncButtonDemoFrame
  },
  {
    id: 'fc-online-mwynjtu0',
    title: 'FC Online · Stadium Hub',
    shortLabel: 'FC Online Hub',
    version: 'v1',
    group: 'standalone',
    notes: 'Interactive FC Online stadium lobby matching brief reference image (TWxDTK, Ranked/Volta modes, Rüdiger kit preview, Sổ Tay HLV Mùa 31, bottom dock)',
    Component: FcOnlineStadiumMwynjtu0Frame
  },
  {
    id: 'figma-sync-catalog',
    title: 'Figma 5-Component Flow · (1) Catalog',
    shortLabel: 'Figma Catalog',
    version: 'v1',
    group: 'flow:figma-components',
    notes: 'Screen (1) using all 5 Figma Main components (Button, Input, Search, Badge, Card)',
    Component: FigmaCatalogScreenFrame
  },
  {
    id: 'figma-sync-editor',
    title: 'Figma 5-Component Flow · (2) Item Editor',
    shortLabel: 'Figma Editor',
    version: 'v1',
    group: 'flow:figma-components',
    notes: 'Screen (2) using all 5 Figma Main components (Button, Input, Search, Badge, Card)',
    Component: FigmaItemEditorFrame
  },
  {
    id: 'figma-sync-orders',
    title: 'Figma 5-Component Flow · (3) Orders Desk',
    shortLabel: 'Figma Orders',
    version: 'v1',
    group: 'flow:figma-components',
    notes: 'Screen (3) using all 5 Figma Main components (Button, Input, Search, Badge, Card)',
    Component: FigmaOrdersHubFrame
  },
  {
    id: 'figma-screen-store-v1',
    title: 'Store v1 (Figma Auto-Code)',
    shortLabel: 'Store v1',
    version: 'v1',
    group: 'flow:figma-screens',
    notes: 'Auto-coded from Figma Lab Screens drop: Lumaris Member Store Catalog',
    Component: FigmaScreenStoreV1Frame
  },
  {
    id: 'flow-e2e-login',
    title: 'E2E (1) · Member Sign In',
    shortLabel: '1. Sign In',
    version: 'v1',
    group: 'flow:e2e-auth',
    notes: 'POST /auth/login + GET /auth/me (auto-saves JWT session)',
    Component: FlowE2eLoginFrame
  },
  {
    id: 'flow-e2e-register',
    title: 'E2E (2) · Register & Send OTP',
    shortLabel: '2. Register',
    version: 'v1',
    group: 'flow:e2e-auth',
    notes: 'POST /auth/check-email-have-account + POST /auth/register + POST /auth/send-code-email',
    Component: FlowE2eRegisterFrame
  },
  {
    id: 'flow-e2e-verify-otp',
    title: 'E2E (3) · Verify OTP / Reset Password',
    shortLabel: '3. Verify OTP',
    version: 'v1',
    group: 'flow:e2e-auth',
    notes: 'PATCH /auth/verify-code + POST /auth/verify-code-forgot-pass',
    Component: FlowE2eVerifyOtpFrame
  },
  {
    id: 'flow-e2e-communities',
    title: 'E2E (4) · Community Directory',
    shortLabel: '4. Communities',
    version: 'v1',
    group: 'flow:e2e-commerce',
    notes: 'GET /communities/beta + POST /communities/join-by-code/{code}',
    Component: FlowE2eCommunitiesFrame
  },
  {
    id: 'flow-e2e-community-home',
    title: 'E2E (5) · Community Hub Overview',
    shortLabel: '5. Hub Overview',
    version: 'v1',
    group: 'flow:e2e-commerce',
    notes: 'GET /communities/{id}/public-info + is-membership + POST join-by-id',
    Component: FlowE2eCommunityHomeFrame
  },
  {
    id: 'flow-e2e-store-catalog',
    title: 'E2E (6) · Store Catalog',
    shortLabel: '6. Store Catalog',
    version: 'v1',
    group: 'flow:e2e-commerce',
    notes: 'GET /product-offers/on-sale (search, tier filter, pagination)',
    Component: FlowE2eStoreCatalogFrame
  },
  {
    id: 'flow-e2e-product-detail',
    title: 'E2E (7) · Product Detail & Reviews',
    shortLabel: '7. Product Detail',
    version: 'v1',
    group: 'flow:e2e-commerce',
    notes: 'GET /product-offers/{id} + GET /reviews + POST /reviews',
    Component: FlowE2eProductDetailFrame
  },
  {
    id: 'flow-e2e-cart-preview',
    title: 'E2E (8) · Cart & Shipping Preview',
    shortLabel: '8. Cart Preview',
    version: 'v1',
    group: 'flow:e2e-orders',
    notes: 'POST /orders/preview-cart live fee & discount calculation',
    Component: FlowE2eCartPreviewFrame
  },
  {
    id: 'flow-e2e-checkout',
    title: 'E2E (9) · Checkout & Place Order',
    shortLabel: '9. Checkout',
    version: 'v1',
    group: 'flow:e2e-orders',
    notes: 'POST /orders + POST /orders/checkout-by-local-currency',
    Component: FlowE2eCheckoutFrame
  },
  {
    id: 'flow-e2e-order-confirmation',
    title: 'E2E (10) · Order Confirmation & Receipt',
    shortLabel: '10. Order Receipt',
    version: 'v1',
    group: 'flow:e2e-orders',
    notes: 'GET /orders/order/{id} + PATCH /orders/{id}/cancel',
    Component: FlowE2eOrderConfirmationFrame
  },
  {
    id: 'flow-e2e-order-history',
    title: 'E2E (11) · Order History & NFT Passes',
    shortLabel: '11. Orders & Passes',
    version: 'v1',
    group: 'flow:e2e-orders',
    notes: 'GET /orders + GET /nfts member inventory',
    Component: FlowE2eOrderHistoryFrame
  },
  {
    id: 'flow-e2e-account-profile',
    title: 'E2E (12) · Profile & Security',
    shortLabel: '12. Profile & Security',
    version: 'v1',
    group: 'flow:e2e-creator',
    notes: 'GET/PATCH /auth/me + PATCH /auth/change-password',
    Component: FlowE2eAccountProfileFrame
  },
  {
    id: 'flow-e2e-notifications',
    title: 'E2E (13) · Notifications Center',
    shortLabel: '13. Notifications',
    version: 'v1',
    group: 'flow:e2e-creator',
    notes: 'GET /notifications + unread-count + PATCH read-all',
    Component: FlowE2eNotificationsFrame
  },
  {
    id: 'flow-e2e-creator-shop',
    title: 'E2E (14) · Creator Shop & My Offers',
    shortLabel: '14. Creator Shop',
    version: 'v1',
    group: 'flow:e2e-creator',
    notes: 'GET /brand-marketer/shops/my-shop + /product-offers/my-offers + PATCH status',
    Component: FlowE2eCreatorShopFrame
  },
  {
    id: 'flow-e2e-creator-orders',
    title: 'E2E (15) · Creator Orders & Draft Ops',
    shortLabel: '15. Creator Ops',
    version: 'v1',
    group: 'flow:e2e-creator',
    notes: 'GET /orders/for-community + /reviews/summary + POST /brand-marketer/products',
    Component: FlowE2eCreatorOrdersFrame
  },
  {
    id: 'figma-screen-detail-v1',
    title: 'Detail v1 (Figma Auto-Code)',
    shortLabel: 'Detail v1',
    version: 'v1',
    group: 'flow:figma-screens',
    notes: 'Auto-coded from Figma Lab Screens drop: Vacuum Titanium Tumbler 480ml Product Detail',
    Component: FigmaScreenDetailV1Frame
  },
  {
    id: 'figma-screen-frame-1261158217',
    title: 'Group Settings · Channels (Figma Auto-Code)',
    shortLabel: 'Group Settings',
    version: 'v1',
    group: 'flow:figma-screens',
    notes: 'Auto-coded from Figma Lab Screens drop: Group Settings & Channel Settings (LINE / Email)',
    Component: FigmaScreenGroupSettingsFrame
  },
  {
    id: 'figma-screen-frame',
    title: 'Identity Migration Campaign (Figma Auto-Code)',
    shortLabel: 'Migration Campaign',
    version: 'v1',
    group: 'flow:figma-screens',
    notes: 'Auto-coded from Figma Lab Screens drop: Create Identity Migration Campaign',
    Component: FigmaScreenMigrationCampaignFrame
  },
  {
    id: 'sync-demo-cockpit',
    title: 'Sync Demo (1) · Live Control & Component Kit',
    shortLabel: '1. Demo Cockpit',
    version: 'v1',
    group: 'flow:sync-demo',
    notes: '1-click Monday Sync Demo: Push to Figma, apply live theme/size/border tokens, simulate new component drops & notifications',
    Component: SyncDemoCockpitFrame
  },
  {
    id: 'sync-demo-storefront',
    title: 'Sync Demo (2) · Member Storefront Preview',
    shortLabel: '2. Demo Storefront',
    version: 'v1',
    group: 'flow:sync-demo',
    notes: 'Live-synced storefront using all 6 Figma slots (Button Primary/Secondary, Input, Search, Badge, Card)',
    Component: SyncDemoStorefrontFrame
  },
  {
    id: 'feat003-passes-list',
    title: 'FEAT-003 (1) · Group Passes List (CO)',
    shortLabel: '1. Passes List',
    version: 'v1',
    group: 'flow:feat-003-passes',
    workspaceId: 'ws-e2e-suite',
    notes: 'FEAT-003-01: Flat Group Passes list, Draft/Listed/Unlisted/Private, Project filter (>=2 projects), List/Unlist & Delete policy',
    Component: Feat003PassesListFrame
  },
  {
    id: 'feat003-pass-editor',
    title: 'FEAT-003 (2) · Create / Edit Pass (Single Screen)',
    shortLabel: '2. Pass Editor',
    version: 'v1',
    group: 'flow:feat-003-passes',
    workspaceId: 'ws-e2e-suite',
    notes: 'FEAT-003-01: Single-screen Config + Live Preview, JPY pricing, Collapsible Advanced, 1280x800 Crop modal, Draft/Publish Stripe rules',
    Component: Feat003PassEditorFrame
  },
  {
    id: 'feat003-pass-detail',
    title: 'FEAT-003 (3) · Pass Admin Detail (Release 11/12)',
    shortLabel: '3. Pass Detail',
    version: 'v1',
    group: 'flow:feat-003-passes',
    workspaceId: 'ws-e2e-suite',
    notes: 'FEAT-003-01: Admin Pass Detail matching auth-community-project-pass-detail.png, List/Unlist Stripe gate, server Delete policy, legacy sale qty, zero NFT/Gift UI',
    Component: Feat003PassDetailFrame
  },
  {
    id: 'feat003-group-settings',
    title: 'FEAT-003 (4) · Group Settings (Yama Order)',
    shortLabel: '4. Group Settings',
    version: 'v1',
    group: 'flow:feat-003-passes',
    workspaceId: 'ws-e2e-suite',
    notes: 'FEAT-003-01: Connected channels -> Edit Group -> Group Privacy -> Pause Group -> Archive Group + Frequency Cap',
    Component: Feat003GroupSettingsFrame
  },
  {
    id: 'figma-frame-1261158217-mxasdse1',
    title: 'Group Settings · Channel Settings (Figma Auto-Code)',
    shortLabel: 'Channel Settings',
    version: 'v1',
    group: 'flow:figma-screens',
    notes: 'Auto-coded from Figma drop (1351×439): Group Settings -> Channel Settings (LINE & Email)',
    Component: FigmaGroupChannelSettingsFrame
  },
  {
    id: 'co-passes-list',
    title: 'CO Passes (1) · Group Passes List',
    shortLabel: '1. CO Passes List',
    version: 'v1',
    group: 'flow:co-passes-v2',
    notes: 'FEAT-003-01: Flat Group Passes list with Draft/Listed/Unlisted/Private, >=2 Project filter, Stripe & Delete guards',
    Component: CoPassesListFrame
  },
  {
    id: 'co-pass-editor',
    title: 'CO Passes (2) · Create / Edit Pass',
    shortLabel: '2. Create / Edit Pass',
    version: 'v1',
    group: 'flow:co-passes-v2',
    notes: 'FEAT-003-01: Unified single-screen Config + Preview, JPY pricing, collapsible Advanced, 1280x800 Crop modal, Draft/Publish validation',
    Component: CoPassEditorFrame
  },
  {
    id: 'co-pass-detail',
    title: 'CO Passes (3) · Pass Admin Detail',
    shortLabel: '3. Pass Admin Detail',
    version: 'v1',
    group: 'flow:co-passes-v2',
    notes: 'FEAT-003-01: Release 11/12 Admin Pass Detail, invite link copy, List/Unlist Stripe check, server Delete policy, zero legacy NFT/Gift UI',
    Component: CoPassDetailFrame
  },
  {
    id: 'co-group-settings',
    title: 'CO Passes (4) · Group Settings',
    shortLabel: '4. CO Group Settings',
    version: 'v1',
    group: 'flow:co-passes-v2',
    notes: 'FEAT-003-01: Yama order (Connected channels -> Edit Group -> Privacy -> Pause -> Archive) + Frequency Cap',
    Component: CoGroupSettingsFrame
  },
  {
    id: 'group-pass-hub-list',
    title: 'Group Passes Hub (1) · Flat Passes List',
    shortLabel: '1. Group Passes',
    version: 'v1',
    group: 'flow:group-pass-hub',
    workspaceId: 'ws-e2e-suite',
    notes: 'FEAT-003-01: Flat Group Passes list, >=2 searchable Project filter (>100 safe), Draft/Listed/Unlisted/Private, Stripe List gate, server Delete block',
    Component: GroupPassHubListFrame
  },
  {
    id: 'group-pass-hub-editor',
    title: 'Group Passes Hub (2) · Create / Edit Pass',
    shortLabel: '2. Create / Edit Pass',
    version: 'v1',
    group: 'flow:group-pass-hub',
    workspaceId: 'ws-e2e-suite',
    notes: 'FEAT-003-01: Single-screen Configuration + Live Card Preview, Collapsible Advanced, JPY integer, 1280x800 Crop modal, Draft vs Publish rules, Published locks',
    Component: GroupPassHubEditorFrame
  },
  {
    id: 'group-pass-hub-detail',
    title: 'Group Passes Hub (3) · Admin Pass Detail',
    shortLabel: '3. Pass Admin Detail',
    version: 'v1',
    group: 'flow:group-pass-hub',
    workspaceId: 'ws-e2e-suite',
    notes: 'FEAT-003-01: Release 11/12 Admin Pass Detail, Invite Link copy, Legacy Sale Qty row, List/Unlist Stripe check, Delete block, zero NFT/Gift/Crowdfunding UI',
    Component: GroupPassHubDetailFrame
  },
  {
    id: 'group-pass-hub-settings',
    title: 'Group Passes Hub (4) · Group Settings',
    shortLabel: '4. Group Settings',
    version: 'v1',
    group: 'flow:group-pass-hub',
    workspaceId: 'ws-e2e-suite',
    notes: 'FEAT-003-01: Yama priority order (Connected channels -> Edit Group -> Privacy -> Pause -> Archive) + preserved Frequency Cap & Stripe setup',
    Component: GroupPassHubSettingsFrame
  },
  {
    id: 'pass-v11-list',
    title: 'FEAT-003 v11 (1) · Group Passes List',
    shortLabel: '1. Passes List',
    version: 'v1',
    group: 'flow:pass-v11',
    workspaceId: 'ws-e2e-suite',
    notes: 'FEAT-003 v11: Flat Group Passes list, Draft/Listed/Unlisted only, >=2 Project filter & 0/1 hidden, 4-element Empty State & Clear Filters',
    Component: PassV11ListFrame
  },
  {
    id: 'pass-v11-editor',
    title: 'FEAT-003 v11 (2) · Create / Edit Pass (1-Page)',
    shortLabel: '2. Create / Edit Pass',
    version: 'v1',
    group: 'flow:pass-v11',
    workspaceId: 'ws-e2e-suite',
    notes: 'FEAT-003 v11: 5 core fields + oldest Default Project (>=2) + collapsed Advanced + Bg/Text Color Preview + 1280x800 Crop + 1-click Publish Check',
    Component: PassV11EditorFrame
  },
  {
    id: 'pass-v11-detail',
    title: 'FEAT-003 v11 (3) · Pass Page (Share / Overview / Settings)',
    shortLabel: '3. Pass Share & Detail',
    version: 'v1',
    group: 'flow:pass-v11',
    workspaceId: 'ws-e2e-suite',
    notes: 'FEAT-003 v11: Post-publish Share target, Legacy Listing Qty row, zero NFT/WAX/Gift/Crowdfunding/Promo UI, Delete guard & List Stripe check',
    Component: PassV11DetailFrame
  },
  {
    id: 'pass-v11-store',
    title: 'FEAT-003 v11 (4) · Store Listed Passes',
    shortLabel: '4. Store Listed Passes',
    version: 'v1',
    group: 'flow:pass-v11',
    workspaceId: 'ws-e2e-suite',
    notes: 'FEAT-003 v11 DEC-02: Storefront showing strictly Listed non-Private Passes with zero Create Pass button',
    Component: PassV11StoreFrame
  },
  {
    id: 'pass-v11-settings',
    title: 'FEAT-003 v11 (5) · Group Settings (DEC-09 Order)',
    shortLabel: '5. Group Settings',
    version: 'v1',
    group: 'flow:pass-v11',
    workspaceId: 'ws-e2e-suite',
    notes: 'FEAT-003 v11 DEC-09: Opens #1 Connected channels (LINE + Email + Stripe) by default with Pause/Archive at bottom',
    Component: PassV11SettingsFrame
  },
  {
    id: 'cr003-tracking-links-list',
    title: 'CR-003-01 (1) · Tracking Links Overview',
    shortLabel: '1. Tracking Links',
    version: 'v1',
    group: 'flow:cr003-tracking-links',
    workspaceId: 'ws-demo',
    notes: 'CR-003-01 / REQ-003: Tracking Links list with per-link expiration status, quick toggle, live post-expiry click attribution test',
    Component: Cr003TrackingLinksListFrame
  },
  {
    id: 'cr003-tracking-link-editor',
    title: 'CR-003-01 (2) · Tracking Link Expiration Form',
    shortLabel: '2. Link Expiration',
    version: 'v1',
    group: 'flow:cr003-tracking-links',
    workspaceId: 'ws-demo',
    notes: 'CR-003-01 / REQ-003: Set Expiration toggle (default OFF), Expires at with timezone + UTC ms, 2 post-expiry actions (Show expired page / Redirect to fallback URL)',
    Component: Cr003TrackingLinkEditorFrame
  },
  {
    id: 'cr003-link-expired-page',
    title: 'CR-003-01 (3) · Link Expired Public Page',
    shortLabel: '3. Link Expired Page',
    version: 'v1',
    group: 'flow:cr003-tracking-links',
    workspaceId: 'ws-demo',
    notes: 'CR-003-01 / REQ-003: Public Link expired state + Fallback URL preview & attribution-blocked QA simulator',
    Component: Cr003LinkExpiredPageFrame
  }
]

function findStaticFrame(id: string): LabFrame | undefined {
  return LAB_FRAMES.find((f) => f.id === id)
}

/** Stable Component identity across getAllLabFrames() — avoids remounting forks/skeletons on every rev bump. */
const boundComponentCache = new Map<string, React.ComponentType>()

function getForkBoundComponent(forkId: string): React.ComponentType {
  const key = `fork:${forkId}`
  let C = boundComponentCache.get(key)
  if (!C) {
    C = function ForkFrameBound() {
      return React.createElement(HtmlForkFrame, { forkId })
    }
    boundComponentCache.set(key, C)
  }
  return C
}

function getGeneratingBoundComponent(sessionId: string): React.ComponentType {
  const key = `gen:${sessionId}`
  let C = boundComponentCache.get(key)
  if (!C) {
    C = function GeneratingBound() {
      return React.createElement(GeneratingSkeletonFrame, { sessionId })
    }
    boundComponentCache.set(key, C)
  }
  return C
}

function forksAsFrames(): LabFrame[] {
  return loadForks().map((f) => ({
    id: f.id,
    title: f.title,
    shortLabel: f.shortLabel,
    referencePageId: f.sourcePageId,
    version: 'fork',
    notes: f.intent || `Forked from ${f.sourcePageId}`,
    Component: getForkBoundComponent(f.id)
  }))
}

function duplicatesAsFrames(): LabFrame[] {
  const meta = loadFrameMeta()
  return meta.duplicates
    .map((d) => {
      const sourceId = resolveSourceFrameId(d.sourceFrameId)
      const source = findStaticFrame(sourceId)
      if (!source) return null
      return {
        id: d.id,
        title: d.title,
        shortLabel: d.shortLabel,
        version: d.version,
        referencePageId: source.referencePageId,
        notes: `Copy of ${source.shortLabel}`,
        Component: source.Component
      } satisfies LabFrame
    })
    .filter(Boolean) as LabFrame[]
}

function generatingAsFrames(): LabFrame[] {
  return loadGeneratingSessions().map((s) => ({
    id: s.id,
    title: s.title,
    shortLabel: s.shortLabel,
    version: 'live',
    group: s.group,
    workspaceId: s.workspaceId,
    referencePageId: s.referencePageId,
    notes: s.intent || 'AI generating…',
    Component: getGeneratingBoundComponent(s.id)
  }))
}

function applyRename(frame: LabFrame): LabFrame {
  const rename = loadFrameMeta().renames[frame.id]
  if (!rename) return frame
  return { ...frame, title: rename.title, shortLabel: rename.shortLabel }
}

/**
 * Generating + forks + duplicates + static, with rename/hide applied.
 * - Redesign of an existing Lab frame: the skeleton replaces the target frame in-place!
 * - New screen / component / clone redesign: skeletons appear in a dedicated new group at the bottom.
 * - While revealing, hide the ready id so it only appears in the skeleton slot (avoids double artboard jump).
 */
export function getAllLabFrames(opts?: { includeRevealTargets?: boolean }): LabFrame[] {
  const hidden = new Set(loadFrameMeta().hidden)
  const sessions = loadGeneratingSessions()

  // Track if any skeleton is redesigning an existing frame in-place
  const redesignTargets = new Map<string, GeneratingSession>()
  for (const s of sessions) {
    if (s.targetFrameId) {
      redesignTargets.set(s.targetFrameId, s)
    }
  }

  // Only suppress a ready target during the brief (~500ms) in-tab crossfade window;
  // never hide completed frames on Board if a revealing session lingered across HMR/reload.
  const now = Date.now()
  const revealingInto = new Set(
    sessions
      .filter((s) => {
        if (s.phase !== 'revealing' || !s.revealFrameId) return false
        const startedAt = s.revealStartedAt ?? Date.parse(s.createdAt)
        return Number.isFinite(startedAt) && now - startedAt <= 8000
      })
      .map((s) => s.revealFrameId)
      .filter((id): id is string => Boolean(id))
  )
  const suppressReveal =
    !opts?.includeRevealTargets && revealingInto.size > 0
      ? (id: string) => revealingInto.has(id) && !redesignTargets.has(id)
      : () => false

  const staticVisible = LAB_FRAMES.filter(
    (f) => !hidden.has(f.id) && !suppressReveal(f.id)
  ).map(applyRename)
  const dups = duplicatesAsFrames()
    .filter((f) => !hidden.has(f.id) && !suppressReveal(f.id))
    .map(applyRename)
  const forks = forksAsFrames()
    .filter((f) => !hidden.has(f.id) && !suppressReveal(f.id))
    .map(applyRename)

  // Map established frames: if a frame is being redesigned, REPLACE IT in-place with the skeleton right in its slot!
  const established = [...forks, ...dups, ...staticVisible].map((f) => {
    const s = redesignTargets.get(f.id)
    if (s) {
      return {
        id: s.id,
        title: s.title || f.title,
        shortLabel: s.shortLabel || 'Redesigning…',
        version: 'live',
        group: f.group,
        workspaceId: s.workspaceId,
        referencePageId: f.referencePageId || f.id,
        notes: s.intent || 'AI redesigning…',
        Component: getGeneratingBoundComponent(s.id)
      } satisfies LabFrame
    }
    return f
  })

  // Skeletons that are creating a NEW screen, NEW component, or redesigning a screen not in Lab:
  const newGroupGenerating = sessions
    .filter((s) => !s.targetFrameId)
    .map((s) => ({
      id: s.id,
      title: s.title,
      shortLabel: s.shortLabel,
      version: 'live',
      group: s.group || 'gen:new-deliverable',
      workspaceId: s.workspaceId,
      referencePageId: s.referencePageId,
      notes: s.intent || 'AI generating…',
      Component: getGeneratingBoundComponent(s.id)
    } satisfies LabFrame))

  // Established frames (with in-place redesign skeletons) first,
  // followed by new-group generating skeletons at the bottom!
  return [...established, ...newGroupGenerating]
}

export function getLabFrame(id: string | null | undefined): LabFrame {
  // Resolve reveal targets even while hidden from the board list
  const all = getAllLabFrames({ includeRevealTargets: true })
  return (
    all.find((f) => f.id === id) ||
    LAB_FRAMES.find((f) => f.id === id) ||
    all[0] ||
    LAB_FRAMES[0]
  )
}

export function isLabFrameId(id: string | null | undefined): boolean {
  if (!id) return false
  return (
    getAllLabFrames({ includeRevealTargets: true }).some((f) => f.id === id) ||
    LAB_FRAMES.some((f) => f.id === id) ||
    loadGeneratingSessions().some((s) => s.id === id || s.revealFrameId === id)
  )
}
