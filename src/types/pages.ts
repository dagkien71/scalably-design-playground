export type PageCategory =
  | 'auth'
  | 'community'
  | 'checkout'
  | 'campaign'
  | 'dashboard'
  | 'wallet'

export type PageId =
  // 1. Public & Auth
  | 'home'
  | 'login'
  | 'register'
  | 'invite-ant'
  | 'invite-lumaris'
  | 'invite-ant-item'
  | 'invite-ant-nft'
  | 'invite-ant-crowdfunding'
  | 'invite-lumaris-item'
  | 'invite-lumaris-nft'
  | 'invite-lumaris-crowdfunding'
  | 'terms'
  | 'privacy'
  | 'pricing'
  // 2. Real Community & Detail
  | 'community-147'
  | 'auth-card-detail'
  | 'auth-community-about-us'
  | 'auth-community-archived'
  | 'auth-shop-item-detail'
  | 'auth-shop-item-detail-2'
  | 'auth-access-limited-cards'
  | 'auth-access-limited-detail'
  // 3. Checkout & Cart
  | 'auth-community-checkout'
  // 4. Campaign & Crowdfunding & Projects
  | 'auth-community-campaigns'
  | 'auth-campaign-mgmt'
  | 'campaign-mgmt-list'
  | 'campaign-mgmt-community'
  | 'campaign-mgmt-notification'
  | 'campaign-mgmt-profile'
  | 'campaign-dev-list'
  | 'campaign-dev-home'
  | 'campaign-dev-offers'
  | 'campaign-dev-community'
  | 'campaign-dev-notification'
  | 'campaign-dev-profile'
  | 'modal-pass-share'
  | 'modal-pass-share-mobile'
  | 'modal-pass-gallery-all'
  | 'modal-pass-gallery-all-mobile'
  | 'modal-shop-share'
  | 'modal-shop-buy'
  | 'modal-project-pass-more'
  | 'modal-invite-create'
  | 'modal-members-invite'
  | 'crowdfunding-page'
  | 'auth-community-project'
  | 'auth-community-project-detail'
  | 'auth-community-project-detail-gift'
  | 'auth-community-project-detail-products'
  | 'auth-community-project-detail-crowdfunding'
  | 'auth-community-project-detail-orders'
  | 'auth-community-project-detail-members'
  | 'auth-community-project-create'
  | 'auth-community-project-edit'
  | 'auth-community-project-create-pass'
  | 'auth-community-project-create-gift'
  | 'auth-community-project-create-crowdfunding'
  | 'auth-community-project-preview-add-item'
  | 'auth-community-project-pass-detail'
  | 'auth-community-project-gift-detail'
  | 'auth-community-project-item-detail'
  // Community management tabs (live query tabs)
  | 'auth-community-147-items'
  | 'auth-community-147-membership'
  | 'auth-community-147-projects'
  | 'auth-community-147-promotionCode'
  | 'auth-community-147-promotion-create'
  | 'auth-community-147-giftEvent'
  | 'auth-community-147-giftEvent-create'
  | 'auth-community-147-members'
  | 'auth-community-147-member-detail'
  | 'auth-community-147-nftGifting'
  | 'auth-community-nft-gifting'
  | 'auth-community-policy'
  | 'auth-community-onboarding'
  | 'auth-community-edit'
  | 'auth-community-request-member'
  | 'auth-community-members-page'
  | 'auth-community-campaign-management'
  // 5. Creator Dashboard & Admin Management
  | 'auth-dashboard'
  | 'auth-dashboard-orders'
  | 'auth-dashboard-stats'
  | 'auth-dashboard-member'
  | 'auth-dashboard-issuance'
  | 'auth-dashboard-subscription'
  | 'auth-dashboard-feed-all'
  | 'auth-dashboard-direct-marketing'
  | 'auth-dashboard-tracking-link'
  | 'auth-dashboard-reviews-templates'
  | 'auth-dashboard-reviews-shops'
  | 'auth-dashboard-reviews-items'
  | 'auth-dashboard-reviews-campaigns'
  | 'auth-dashboard-reviews-articles'
  | 'auth-dashboard-reviews-report'
  | 'auth-dashboard-reviews-digital-cards'
  | 'auth-dm-create'
  | 'auth-community-invites'
  | 'auth-community-settings'
  | 'auth-community-review'
  | 'auth-community-review-banner'
  | 'auth-community-review-shop'
  | 'auth-community-review-write'
  | 'auth-community-review-tips'
  | 'auth-community-review-membership'
  | 'auth-community-review-item'
  | 'auth-community-review-campaigns'
  | 'auth-community-review-articles'
  | 'auth-community-review-search'
  // 6. User Space
  | 'auth-wallet'
  | 'auth-transfer'
  | 'auth-withdraw'
  | 'auth-payment'
  | 'auth-payment-completed'
  | 'auth-offers'
  | 'auth-nft-detail'
  | 'auth-notifications'
  | 'auth-order-history'
  | 'auth-settings'
  | 'auth-profile'
  | 'auth-my-rewards'

export interface PageItem {
  id: PageId
  title: string
  shortLabel: string
  category: PageCategory
  iconName: string
  route: string
  source: 'live-crawl'
  badge?: string
  /** When false, page stays routable but is hidden from Studio toolbar (reached via in-page clicks). Default true. */
  inToolbar?: boolean
}

export const CATEGORIES_CONFIG: { id: PageCategory; label: string; icon: string }[] = [
  { id: 'auth', label: 'Auth', icon: 'Shield' },
  { id: 'community', label: 'Community', icon: 'Users' },
  { id: 'checkout', label: 'Checkout', icon: 'CreditCard' },
  { id: 'campaign', label: 'Projects', icon: 'Flame' },
  { id: 'dashboard', label: 'Dashboard', icon: 'BarChart3' },
  { id: 'wallet', label: 'Wallet', icon: 'Wallet' }
]

/**
 * Studio page flow — shortLabel is what appears in the toolbar.
 * Keep labels tied to real Scalably meanings (Pass Store ≠ Access Limited, etc.).
 */
export const PAGES_CATALOG: PageItem[] = [
  // ── Auth & Public ──────────────────────────────────────────────
  { id: 'home', title: 'Home (Landing)', shortLabel: 'Home', category: 'auth', iconName: 'Home', route: '/en', source: 'live-crawl', badge: 'Live' },
  { id: 'login', title: 'Login', shortLabel: 'Login', category: 'auth', iconName: 'LogIn', route: '/en/login', source: 'live-crawl', badge: 'Live' },
  { id: 'register', title: 'Register', shortLabel: 'Register', category: 'auth', iconName: 'UserPlus', route: '/en/register', source: 'live-crawl', badge: 'Live' },
  { id: 'invite-ant', title: 'Invite · Ant Community', shortLabel: 'Invite Ant', category: 'auth', iconName: 'Sparkles', route: '/en/invites/YB9MMM9VQUZH/member', source: 'live-crawl', badge: 'Live' },
  { id: 'invite-lumaris', title: 'Invite · Lumaris Event', shortLabel: 'Invite Lumaris', category: 'auth', iconName: 'Compass', route: '/en/invites/TMCNJABURC5L/member', source: 'live-crawl', badge: 'Live' },
  { id: 'invite-ant-item', title: 'Invite · Ant Item', shortLabel: 'Invite Ant Item', category: 'auth', iconName: 'Package', route: '/en/invites/YB9MMM9VQUZH/item', source: 'live-crawl', badge: 'Live' },
  { id: 'invite-ant-nft', title: 'Invite · Ant NFT', shortLabel: 'Invite Ant NFT', category: 'auth', iconName: 'Ticket', route: '/en/invites/YB9MMM9VQUZH/nft', source: 'live-crawl', badge: 'Live' },
  { id: 'invite-ant-crowdfunding', title: 'Invite · Ant Crowdfunding', shortLabel: 'Invite Ant CF', category: 'auth', iconName: 'Zap', route: '/en/invites/YB9MMM9VQUZH/crowdfunding', source: 'live-crawl', badge: 'Live', inToolbar: false },
  { id: 'invite-lumaris-item', title: 'Invite · Lumaris Item', shortLabel: 'Invite Lum Item', category: 'auth', iconName: 'Package', route: '/en/invites/TMCNJABURC5L/item', source: 'live-crawl', badge: 'Live', inToolbar: false },
  { id: 'invite-lumaris-nft', title: 'Invite · Lumaris NFT', shortLabel: 'Invite Lum NFT', category: 'auth', iconName: 'Ticket', route: '/en/invites/TMCNJABURC5L/nft', source: 'live-crawl', badge: 'Live' },
  { id: 'invite-lumaris-crowdfunding', title: 'Invite · Lumaris Crowdfunding', shortLabel: 'Invite Lum CF', category: 'auth', iconName: 'Zap', route: '/en/invites/TMCNJABURC5L/crowdfunding', source: 'live-crawl', badge: 'Live', inToolbar: false },
  { id: 'pricing', title: 'Pricing & Plans', shortLabel: 'Pricing', category: 'auth', iconName: 'Tag', route: '/en/pricing', source: 'live-crawl', badge: 'Live' },
  { id: 'terms', title: 'Terms of Service', shortLabel: 'Terms', category: 'auth', iconName: 'FileText', route: '/en/terms-services', source: 'live-crawl', badge: 'Live' },
  { id: 'privacy', title: 'Privacy Policy', shortLabel: 'Privacy', category: 'auth', iconName: 'Shield', route: '/en/privacy-policy', source: 'live-crawl', badge: 'Live' },

  // ── Community & Shop (buyer / member facing) ───────────────────
  { id: 'community-147', title: 'Community Home · Lumaris', shortLabel: 'Community', category: 'community', iconName: 'Users', route: '/en/community/147', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-147-items', title: 'Shop · Product List', shortLabel: 'Product List', category: 'community', iconName: 'Package', route: '/en/community/147?tab=items', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-147-membership', title: 'Shop · Member Card Store', shortLabel: 'Pass Store', category: 'community', iconName: 'CreditCard', route: '/en/community/147?tab=membership', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-card-detail', title: 'Member Pass Detail', shortLabel: 'Pass Detail', category: 'community', iconName: 'CreditCard', route: '/en/community/147/membership/1502', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-shop-item-detail', title: 'Shop Item Detail', shortLabel: 'Shop Item', category: 'community', iconName: 'Package', route: '/en/community/147/item/1', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-access-limited-detail', title: 'Limited Access · Item Lock', shortLabel: 'Limited Access', category: 'community', iconName: 'Shield', route: '/en/community/147/item/500', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-about-us', title: 'Community About Us', shortLabel: 'About Us', category: 'community', iconName: 'Info', route: '/en/community/147/about-us', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-archived', title: 'Archived Communities', shortLabel: 'Archived', category: 'community', iconName: 'Archive', route: '/en/community/archived', source: 'live-crawl', badge: 'Live' },

  // Community management tabs
  { id: 'auth-community-147-projects', title: 'Management · Projects Tab', shortLabel: 'Mgmt Projects', category: 'community', iconName: 'FolderGit2', route: '/en/community/147?tab=projects', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-147-promotionCode', title: 'Management · Promotion Codes', shortLabel: 'Promotions', category: 'community', iconName: 'Tag', route: '/en/community/147?tab=promotionCode', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-147-promotion-create', title: 'Create Promotion Code', shortLabel: 'Create Promo', category: 'community', iconName: 'Tag', route: '/en/community/147/promotion-code/create', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-147-giftEvent', title: 'Management · Gift Event', shortLabel: 'Gift Event', category: 'community', iconName: 'Gift', route: '/en/community/147?tab=giftEvent', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-147-giftEvent-create', title: 'Create Gift Event', shortLabel: 'Create Gift Ev', category: 'community', iconName: 'Gift', route: '/en/community/147/gift-event/create', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-147-members', title: 'Management · Community Members', shortLabel: 'Mgmt Members', category: 'community', iconName: 'Users', route: '/en/community/147?tab=members', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-147-member-detail', title: 'Member Detail', shortLabel: 'Member Detail', category: 'community', iconName: 'UserCheck', route: '/en/community/147/member/1', source: 'live-crawl', badge: 'Live', inToolbar: false },
  { id: 'auth-community-147-nftGifting', title: 'Community · NFT Gifting Tab', shortLabel: 'NFT Gifting', category: 'community', iconName: 'Gift', route: '/en/community/147?tab=nftGifting', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-nft-gifting', title: 'NFT Gifting Page', shortLabel: 'NFT Gift Page', category: 'community', iconName: 'Gift', route: '/en/community/147/nft-gifting', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-policy', title: 'Community Policy', shortLabel: 'Policy', category: 'community', iconName: 'FileText', route: '/en/community/147/policy', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-onboarding', title: 'Community Onboarding', shortLabel: 'Onboarding', category: 'community', iconName: 'UserPlus', route: '/en/community/147/onboarding', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-edit', title: 'Edit Community', shortLabel: 'Edit Comm', category: 'community', iconName: 'Pencil', route: '/en/community/147/edit', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-request-member', title: 'Request Membership', shortLabel: 'Request Join', category: 'community', iconName: 'UserPlus', route: '/en/community/147/request-member', source: 'live-crawl', badge: 'Live', inToolbar: false },
  { id: 'auth-community-members-page', title: 'Members Page', shortLabel: 'Members Page', category: 'community', iconName: 'Users', route: '/en/community/147/members', source: 'live-crawl', badge: 'Live', inToolbar: false },
  { id: 'auth-community-campaign-management', title: 'In-App Campaign Management', shortLabel: 'Camp Mgmt InApp', category: 'community', iconName: 'Flame', route: '/en/community/147/campaign-management', source: 'live-crawl', badge: 'Live' },

  // Hidden aliases / secondary shop dumps (still routable)
  { id: 'auth-shop-item-detail-2', title: 'Shop Item Detail 2', shortLabel: 'Shop Item 2', category: 'community', iconName: 'PackageCheck', route: '/en/community/147/item/2', source: 'live-crawl', badge: 'Live', inToolbar: false },
  // Same Member Card Store dump as Pass Store — keep for old links, hide duplicate chip
  { id: 'auth-access-limited-cards', title: 'Member Card Store (alias)', shortLabel: 'Pass Store', category: 'community', iconName: 'Shield', route: '/en/community/147?tab=membership', source: 'live-crawl', badge: 'Live', inToolbar: false },

  // ── Checkout ───────────────────────────────────────────────────
  { id: 'auth-community-checkout', title: 'Checkout', shortLabel: 'Checkout', category: 'checkout', iconName: 'CheckCircle', route: '/en/community/147/checkout', source: 'live-crawl', badge: 'Live' },

  // ── Projects ───────────────────────────────────────────────────
  { id: 'auth-community-project', title: 'Project List', shortLabel: 'Project List', category: 'campaign', iconName: 'FolderGit2', route: '/en/community/147/project', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-project-detail', title: 'Project Detail · Pass Tab', shortLabel: 'Proj · Pass', category: 'campaign', iconName: 'Layers', route: '/en/community/147/project/394?kind=membership', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-project-detail-gift', title: 'Project Detail · Gift Tab', shortLabel: 'Proj · Gift', category: 'campaign', iconName: 'Gift', route: '/en/community/147/project/394?kind=voucher', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-project-detail-products', title: 'Project Detail · Products Tab', shortLabel: 'Proj · Products', category: 'campaign', iconName: 'Package', route: '/en/community/147/project/394?kind=items', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-project-detail-crowdfunding', title: 'Project Detail · Crowdfunding Tab', shortLabel: 'Proj · CF', category: 'campaign', iconName: 'Zap', route: '/en/community/147/project/394?kind=crowdfunding', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-project-detail-orders', title: 'Project Detail · Orders Tab', shortLabel: 'Proj · Orders', category: 'campaign', iconName: 'ShoppingBag', route: '/en/community/147/project/394?kind=orders', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-project-detail-members', title: 'Project Detail · Members Tab', shortLabel: 'Proj · Members', category: 'campaign', iconName: 'Users', route: '/en/community/147/project/394?kind=members', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-project-create', title: 'Create Project', shortLabel: 'New Project', category: 'campaign', iconName: 'PlusCircle', route: '/en/community/147/project/create', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-project-create-pass', title: 'Create Pass', shortLabel: 'Create Pass', category: 'campaign', iconName: 'Ticket', route: '/en/community/147/project/394/membership/create', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-project-create-gift', title: 'Create Gift', shortLabel: 'Create Gift', category: 'campaign', iconName: 'Gift', route: '/en/community/147/project/394/gift/create', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-project-create-crowdfunding', title: 'Create Crowdfunding', shortLabel: 'Create CF', category: 'campaign', iconName: 'Zap', route: '/en/community/147/project/394/crowdfunding/create', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-project-preview-add-item', title: 'Add Product', shortLabel: 'Add Product', category: 'campaign', iconName: 'PackagePlus', route: '/en/community/147/project/394/items/preview-add', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-project-pass-detail', title: 'Project Pass Card Detail', shortLabel: 'Pass Card', category: 'campaign', iconName: 'Ticket', route: '/en/community/147/project/394/membership/detail/1506', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-project-gift-detail', title: 'Project Gift Card Detail', shortLabel: 'Gift Card', category: 'campaign', iconName: 'Gift', route: '/en/community/147/project/394/gift/detail/1372', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-project-item-detail', title: 'Project Product Detail', shortLabel: 'Product Card', category: 'campaign', iconName: 'Package', route: '/en/community/147/project/394/items/detail/642', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-campaigns', title: 'Campaign Mgmt · List (dev)', shortLabel: 'Camp Mgmt List', category: 'campaign', iconName: 'Flame', route: '/campaign-mgmt/marketing-campaign-level-2', source: 'live-crawl', badge: 'Live' },
  { id: 'campaign-mgmt-list', title: 'Campaign Management · List', shortLabel: 'Mgmt · List', category: 'campaign', iconName: 'Flame', route: '/campaign-mgmt/marketing-campaign-level-2', source: 'live-crawl', badge: 'Live' },
  { id: 'campaign-mgmt-community', title: 'Campaign Management · Community', shortLabel: 'Mgmt · Community', category: 'campaign', iconName: 'Users', route: '/campaign-mgmt/community', source: 'live-crawl', badge: 'Live' },
  { id: 'campaign-mgmt-notification', title: 'Campaign Management · Notifications', shortLabel: 'Mgmt · Notifs', category: 'campaign', iconName: 'Bell', route: '/campaign-mgmt/notification', source: 'live-crawl', badge: 'Live' },
  { id: 'campaign-mgmt-profile', title: 'Campaign Management · Profile', shortLabel: 'Mgmt · Profile', category: 'campaign', iconName: 'User', route: '/campaign-mgmt/profile', source: 'live-crawl', badge: 'Live' },
  { id: 'campaign-dev-list', title: 'Campaign Dev · List', shortLabel: 'Dev · List', category: 'campaign', iconName: 'Flame', route: '/campaign-dev/marketing-campaign-level-2', source: 'live-crawl', badge: 'Live' },
  { id: 'campaign-dev-home', title: 'Campaign Dev · Home', shortLabel: 'Dev · Home', category: 'campaign', iconName: 'Home', route: '/campaign-dev/', source: 'live-crawl', badge: 'Live' },
  { id: 'campaign-dev-offers', title: 'Campaign Dev · Offers', shortLabel: 'Dev · Offers', category: 'campaign', iconName: 'Tag', route: '/campaign-dev/offers', source: 'live-crawl', badge: 'Live' },
  { id: 'campaign-dev-community', title: 'Campaign Dev · Community', shortLabel: 'Dev · Community', category: 'campaign', iconName: 'Users', route: '/campaign-dev/community', source: 'live-crawl', badge: 'Live' },
  { id: 'campaign-dev-notification', title: 'Campaign Dev · Notifications', shortLabel: 'Dev · Notifs', category: 'campaign', iconName: 'Bell', route: '/campaign-dev/notification', source: 'live-crawl', badge: 'Live' },
  { id: 'campaign-dev-profile', title: 'Campaign Dev · Profile', shortLabel: 'Dev · Profile', category: 'campaign', iconName: 'User', route: '/campaign-dev/profile', source: 'live-crawl', badge: 'Live' },

  // Modals — live .app-modal + .modal portal dumps
  { id: 'modal-pass-share', title: 'Modal · Pass Share', shortLabel: 'Share Modal', category: 'community', iconName: 'Share2', route: '/en/community/147/membership/1502#share', source: 'live-crawl', badge: 'Modal' },
  { id: 'modal-pass-share-mobile', title: 'Modal · Pass Share (Mobile)', shortLabel: 'Share Mobile', category: 'community', iconName: 'Share2', route: '/en/community/147/membership/1502#share-m', source: 'live-crawl', badge: 'Modal' },
  { id: 'modal-pass-gallery-all', title: 'Modal · Pass Gallery Fullscreen', shortLabel: 'Fullscreen', category: 'community', iconName: 'Layers', route: '/en/community/147/membership/1502#fullscreen', source: 'live-crawl', badge: 'Modal' },
  { id: 'modal-pass-gallery-all-mobile', title: 'Modal · Gallery All (Mobile)', shortLabel: 'Gallery Mobile', category: 'community', iconName: 'Layers', route: '/en/community/147/membership/1502#gallery-m', source: 'live-crawl', badge: 'Modal', inToolbar: false },
  { id: 'modal-shop-share', title: 'Modal · Shop Share', shortLabel: 'Shop Share', category: 'community', iconName: 'Share2', route: '/en/community/147/item/1#share', source: 'live-crawl', badge: 'Modal', inToolbar: false },
  { id: 'modal-shop-buy', title: 'Modal · Shop Buy / Checkout', shortLabel: 'Shop Buy', category: 'checkout', iconName: 'ShoppingCart', route: '/en/community/147/item/1#buy', source: 'live-crawl', badge: 'Modal', inToolbar: false },
  { id: 'modal-project-pass-more', title: 'Modal · Project Pass More / Edit', shortLabel: 'Pass More', category: 'campaign', iconName: 'Pencil', route: '/en/community/147/project/394#more', source: 'live-crawl', badge: 'Modal', inToolbar: false },
  { id: 'modal-invite-create', title: 'Modal · Create Invite Link', shortLabel: 'Invite Create', category: 'dashboard', iconName: 'Share2', route: '/en/community/147?tab=invites#create', source: 'live-crawl', badge: 'Modal', inToolbar: false },
  { id: 'modal-members-invite', title: 'Modal · Invite Member', shortLabel: 'Invite Member', category: 'community', iconName: 'UserPlus', route: '/en/community/147?tab=members#invite', source: 'live-crawl', badge: 'Modal', inToolbar: false },

  // Secondary
  { id: 'auth-community-project-edit', title: 'Edit Project', shortLabel: 'Edit Proj', category: 'campaign', iconName: 'Pencil', route: '/en/community/147/project/394/edit', source: 'live-crawl', inToolbar: false },
  { id: 'auth-campaign-mgmt', title: 'Campaign Dev · List (alias)', shortLabel: 'Camp Dev', category: 'campaign', iconName: 'Layers', route: '/campaign-dev/marketing-campaign-level-2', source: 'live-crawl', inToolbar: false },
  { id: 'crowdfunding-page', title: 'Crowdfunding (Design mock)', shortLabel: 'Crowdfunding', category: 'campaign', iconName: 'Zap', route: '/community/147/crowdfunding', source: 'live-crawl', badge: 'Design', inToolbar: false },

  // ── Creator Dashboard ──────────────────────────────────────────
  { id: 'auth-dashboard', title: 'Creator Dashboard', shortLabel: 'Dashboard', category: 'dashboard', iconName: 'BarChart3', route: '/en/community/147/dashboard', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-dashboard-orders', title: 'Order Management', shortLabel: 'Orders', category: 'dashboard', iconName: 'ShoppingBag', route: '/en/community/147/dashboard/order', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-dashboard-stats', title: 'Sales Statistics', shortLabel: 'Stats', category: 'dashboard', iconName: 'TrendingUp', route: '/en/community/147/dashboard/statistic', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-dashboard-member', title: 'Dashboard · Member Management', shortLabel: 'Dash Members', category: 'dashboard', iconName: 'UserCheck', route: '/en/community/147/dashboard/member', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-dashboard-issuance', title: 'Pass Issuance', shortLabel: 'Issuance', category: 'dashboard', iconName: 'Ticket', route: '/en/community/147/dashboard/issuance', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-dashboard-subscription', title: 'Dashboard · Subscription', shortLabel: 'Subscription', category: 'dashboard', iconName: 'CreditCard', route: '/en/community/147/dashboard/subscription', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-dashboard-feed-all', title: 'Dashboard · Feed All', shortLabel: 'Feed All', category: 'dashboard', iconName: 'Newspaper', route: '/en/community/147/dashboard/feed-all', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-dashboard-direct-marketing', title: 'Direct Marketing', shortLabel: 'Direct Mkt', category: 'dashboard', iconName: 'Flame', route: '/en/community/147/dashboard?tab=direct-marketing', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-dashboard-tracking-link', title: 'Tracking Links', shortLabel: 'Tracking', category: 'dashboard', iconName: 'Share2', route: '/en/community/147/dashboard?tab=tracking-link', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-dm-create', title: 'Create Direct Marketing', shortLabel: 'DM Create', category: 'dashboard', iconName: 'PlusCircle', route: '/en/community/147/direct-marketing/create', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-dashboard-reviews-templates', title: 'Dash Reviews · Templates', shortLabel: 'Rev Templates', category: 'dashboard', iconName: 'Layers', route: '/en/community/147/dashboard/reviews/templates', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-dashboard-reviews-shops', title: 'Dash Reviews · Shops', shortLabel: 'Rev Shops', category: 'dashboard', iconName: 'Star', route: '/en/community/147/dashboard/reviews/shops', source: 'live-crawl', badge: 'Live', inToolbar: false },
  { id: 'auth-dashboard-reviews-items', title: 'Dash Reviews · Items', shortLabel: 'Rev Items', category: 'dashboard', iconName: 'Package', route: '/en/community/147/dashboard/reviews/items', source: 'live-crawl', badge: 'Live', inToolbar: false },
  { id: 'auth-dashboard-reviews-campaigns', title: 'Dash Reviews · Campaigns', shortLabel: 'Rev Campaigns', category: 'dashboard', iconName: 'Flame', route: '/en/community/147/dashboard/reviews/campaigns', source: 'live-crawl', badge: 'Live', inToolbar: false },
  { id: 'auth-dashboard-reviews-articles', title: 'Dash Reviews · Articles', shortLabel: 'Rev Articles', category: 'dashboard', iconName: 'FileText', route: '/en/community/147/dashboard/reviews/articles', source: 'live-crawl', badge: 'Live', inToolbar: false },
  { id: 'auth-dashboard-reviews-report', title: 'Dash Reviews · Report', shortLabel: 'Rev Report', category: 'dashboard', iconName: 'BarChart3', route: '/en/community/147/dashboard/reviews/report', source: 'live-crawl', badge: 'Live', inToolbar: false },
  { id: 'auth-dashboard-reviews-digital-cards', title: 'Dash Reviews · Digital Cards', shortLabel: 'Rev Cards', category: 'dashboard', iconName: 'CreditCard', route: '/en/community/147/dashboard/reviews/digital-cards', source: 'live-crawl', badge: 'Live', inToolbar: false },
  { id: 'auth-community-invites', title: 'Invitation Links', shortLabel: 'Invite Links', category: 'dashboard', iconName: 'Share2', route: '/en/community/147?tab=invites', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-review', title: 'Community Reviews', shortLabel: 'Reviews', category: 'dashboard', iconName: 'MessageSquare', route: '/en/community/147/review', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-review-banner', title: 'Review Banner Config', shortLabel: 'Banner Config', category: 'dashboard', iconName: 'Settings2', route: '/en/community/147/review/banner', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-settings', title: 'Community Settings', shortLabel: 'Comm Settings', category: 'dashboard', iconName: 'Sliders', route: '/en/community/147/settings', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-community-review-shop', title: 'Shop Review Detail', shortLabel: 'Shop Review', category: 'dashboard', iconName: 'Star', route: '/en/community/147/review/shop/1', source: 'live-crawl', badge: 'Live', inToolbar: false },
  { id: 'auth-community-review-write', title: 'Write Review', shortLabel: 'Write Review', category: 'dashboard', iconName: 'Pencil', route: '/en/community/147/review/write-review', source: 'live-crawl', badge: 'Live', inToolbar: false },
  { id: 'auth-community-review-tips', title: 'Review Tips', shortLabel: 'Review Tips', category: 'dashboard', iconName: 'MessageSquare', route: '/en/community/147/review/tips', source: 'live-crawl', badge: 'Live', inToolbar: false },
  { id: 'auth-community-review-membership', title: 'Review · Membership', shortLabel: 'Rev Membership', category: 'dashboard', iconName: 'CreditCard', route: '/en/community/147/review/membership', source: 'live-crawl', badge: 'Live', inToolbar: false },
  { id: 'auth-community-review-item', title: 'Review · Items', shortLabel: 'Rev Item List', category: 'dashboard', iconName: 'Package', route: '/en/community/147/review/item', source: 'live-crawl', badge: 'Live', inToolbar: false },
  { id: 'auth-community-review-campaigns', title: 'Review · Campaigns', shortLabel: 'Rev Camp List', category: 'dashboard', iconName: 'Flame', route: '/en/community/147/review/campaigns', source: 'live-crawl', badge: 'Live', inToolbar: false },
  { id: 'auth-community-review-articles', title: 'Review · Articles', shortLabel: 'Rev Articles', category: 'dashboard', iconName: 'FileText', route: '/en/community/147/review/articles', source: 'live-crawl', badge: 'Live', inToolbar: false },
  { id: 'auth-community-review-search', title: 'Review Search', shortLabel: 'Rev Search', category: 'dashboard', iconName: 'Compass', route: '/en/community/147/review/search', source: 'live-crawl', badge: 'Live', inToolbar: false },

  // ── User / Wallet ──────────────────────────────────────────────
  { id: 'auth-wallet', title: 'My Wallet', shortLabel: 'Wallet', category: 'wallet', iconName: 'Wallet', route: '/en/my-wallet', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-transfer', title: 'Transfer NFT', shortLabel: 'Transfer', category: 'wallet', iconName: 'Share2', route: '/en/transfer', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-withdraw', title: 'Withdraw NFT Inventory', shortLabel: 'Withdraw', category: 'wallet', iconName: 'Receipt', route: '/en/withdraw', source: 'live-crawl', badge: 'Live' },
  // /en/payment is a WAX Anchor helper with no JSX UI — blank on live too; keep routable but hide chip
  { id: 'auth-payment', title: 'Payment (WAX helper · blank)', shortLabel: 'Payment', category: 'wallet', iconName: 'CreditCard', route: '/en/payment', source: 'live-crawl', badge: 'Empty', inToolbar: false },
  { id: 'auth-payment-completed', title: 'Payment Summary (no order)', shortLabel: 'Pay Done', category: 'wallet', iconName: 'CheckCircle', route: '/en/payment/completed/summary', source: 'live-crawl', badge: 'Empty' },
  // Source: pages/offers = <ComingSoon />
  { id: 'auth-offers', title: 'Offers · Coming Soon', shortLabel: 'Offers', category: 'wallet', iconName: 'Tag', route: '/en/offers', source: 'live-crawl', badge: 'Soon' },
  { id: 'auth-nft-detail', title: 'NFT Detail', shortLabel: 'NFT Detail', category: 'wallet', iconName: 'Ticket', route: '/en/nft/127912', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-my-rewards', title: 'My Rewards', shortLabel: 'Rewards', category: 'wallet', iconName: 'Gift', route: '/en/my-rewards', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-notifications', title: 'Notifications', shortLabel: 'Notifications', category: 'wallet', iconName: 'Bell', route: '/en/notifications', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-order-history', title: 'My Order History', shortLabel: 'My Orders', category: 'wallet', iconName: 'Receipt', route: '/en/order-history', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-settings', title: 'Account Settings', shortLabel: 'Settings', category: 'wallet', iconName: 'Settings', route: '/en/profile/camtu187?tab=settings', source: 'live-crawl', badge: 'Live' },
  { id: 'auth-profile', title: 'User Profile', shortLabel: 'Profile', category: 'wallet', iconName: 'User', route: '/en/profile', source: 'live-crawl', badge: 'Live', inToolbar: false }
]

export function getToolbarPages(category?: PageCategory): PageItem[] {
  return PAGES_CATALOG.filter((p) => p.inToolbar !== false && (!category || p.category === category))
}
