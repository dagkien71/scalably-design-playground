# Scalably Business Logic & API Wiring Reference

> **Source of Truth**: Extracted from `scalably-membership-web` (`origin/main` @ `ddee1e340`) and live Swagger `scalably-membership-svc` (`https://api-test-membership.scalably.com/api-docs#/`).
> **Mandatory Rule for AI**: Whenever wiring APIs or implementing business flows in Design Lab (`src/design-lab/frames/`), read this file first, keep `Mock` as default on Board, and only fire real API calls when `useScreenDataMode(frameId).isRealData === true` (via `callApi` → `/__api-proxy`).

---

## 1. Authentication, Session & Public vs Private Calls

- **Auth Header**: `Authorization: Bearer <accessToken>` (in Playground, stored via **API → Quick Login** or `Bearer Token` input and injected automatically by `/__api-proxy`).
- **Login Endpoints**:
  - User login: `POST /auth/login` with `{ email, password }` → returns `accessToken`.
  - Admin/BM login: `POST /auth/admin/login` with `{ email, password }` → returns `accessToken`.
  - Current user profile: `GET /auth/me` (patch via `PATCH /auth/me`).
  - Logout: `DELETE /auth/logout` | `DELETE /auth/logout-of-other-devices`.
- **Register & OTP**:
  - `POST /auth/check-email-have-account` → check if email exists.
  - `POST /auth/send-code` / `POST /auth/send-code-email` → send OTP (`email`, `language`, `param`, optional `communityId`).
  - `PATCH /auth/verify-code` → verify OTP.
  - `POST /auth/register` → `{ email, password, param, language, communityId? }`.
- **Guest vs Logged-in Rule**:
  - Public endpoints (e.g. `GET /communities/beta`, `GET /product-offers/on-sale`, `GET /orders/find-by-code/{orderCode}`) work **without** an `accessToken`.
  - Protected endpoints (e.g. `GET /communities/my-communities`, `GET /products`, `GET /nfts`) return `401`/`403` when unauthenticated → UI should either prompt `Quick Login` or fall back cleanly to public equivalents when previewing.

---

## 2. Community & Membership Hierarchy

- **Roles (`EUserRole`)**: `Admin` | `Member` | `Guest`.
- **Community Tabs (`ECommunityTab`)**: `membership`, `policy`, `members`, `invites`, `nftGifting`, `items`, `crowdfunding`, `membersIntro`.
- **Key Endpoints**:
  - User's communities (auth): `GET /communities/my-communities` (`page`, `perPage`, `orderBy`, `search`).
  - Public communities (no auth): `GET /communities/beta` (returns array of `{ id, name, alias, type, avatar, cover }`).
  - Community detail / public info: `GET /communities/alias/{alias}/public-info` or `GET /communities/find-by-alias/{alias}`.
  - Categories in a community: `GET /communities/{id}/categories`.
  - Membership check: `GET /communities/{id}/is-membership` | `GET /communities/{id}/memberships`.
  - Join / Leave: `POST /communities/{id}/join-by-id`, `POST /communities/join-by-code/{code}`, `POST /community-requests`, `DELETE /communities/{id}/members/leave`.
- **Critical Guard**: Endpoints scoped to a community (like `/product-offers/on-sale`) **require** a valid numeric `communityId`; missing/invalid `communityId` returns `400 ERROR_COMMUNITY_001 ("COMMUNITY NOT FOUND")`.

---

## 3. Storefront: Product Offers, Inventory & Restriction Rules

- **Public Storefront Listing**:
  - `GET /product-offers/on-sale`
  - **Required**: `communityId` (number).
  - **Filters & Pagination**: `page`, `perPage`, `name` (search), `types` (`physical` | `digital`), `productPaymentType`, `haveStock`, `sortField` (`viewCount`, `averageScore`, etc.), `orderBy` (`ASC` | `DESC`), `isStore`.
  - **Detail**: `GET /product-offers/{id}` | `GET /products/{id}`.
- **Inventory & Purchase Limits**:
  - **Unlimited stock**: if `listingNoLimit === true` (or `listingNoLimitByBrandMarketer === true`), do not block purchase on `listing === 0`.
  - **Limited stock**: available stock = `listing` / `supply` (watch `numPendingBoughtStore` / `numPendingBoughtStock`).
  - **Multiple copy**: `multipleCopy === 'on' | 'off'` controls whether a buyer can purchase `quantity > 1`.
- **Restriction Rules (Token/Membership Gating)**:
  - Check `GET /product-offers/{productOfferId}/restriction-rule` before checkout. If restricted, buyer must hold the required membership/NFT template.
- **Discount / Promotion Code**:
  - Validate via `GET /discount-codes/find-unique` with `{ code, templateId?, productOfferId? }`.

---

## 4. Cart, Order & Checkout State Machine

### Step 1: Preview Cart (Price, Tax, Discount, Shipping)
- `POST /orders/preview-cart`
- Payload:
  - `templatesOrder?: [{ id, quantity, codeDiscount?, codeCrowdFunding? }]`
  - `productOffersOrder?: [{ id, quantity, codeDiscount?, codeProductOffer? }]`
  - `addressForShippingFee?: IAddressForShippingFee` (required for `physical` items)
- Response: `{ price, currency, priceWithoutTax, priceTaxFee, priceDiscountCode, shippingFee, templates, productOffers }`.

### Step 2: Create Order
- `POST /orders`
- Payload: `{ templatesOrder?, productOffersOrder?, currency, communityId?, projectId?, itemType: 'template' | 'productOffer', dataUserAddress?: IHybridEncrypted | null, buyFromLink?, addressForShippingFee?, email?, language? }`.
- **Guest Checkout rule**: `dataUserAddress` can be `null` at creation and attached afterwards via `PATCH /orders/code/{orderCode}/update-data-user-address` (encrypted with order's `userKeys`).

### Step 3: Payment Branching (by Total & `paymentType`)
1. **Zero-Price Order (`price === 0`)**:
   - Guest/Free: `PATCH /orders/{orderId}/checkout-with-zero-price` with `{ orderCode }` (must match order).
   - Free template claim: `POST /templates/{templateId}/free-claim` or `POST /templates/free-claim-by-code/{code}`.
2. **One-Time Payment (`paymentType === 'oneTime'`)**:
   - `POST /stripe` with `{ orderId }` → returns `{ client_secret, id }` for Stripe PaymentIntent.
3. **Subscription (`paymentType === 'subscriptionMonthly'`, etc.)**:
   - Check unpaid debt first: `GET /product-items/{id}/unpaid-subscription-histories` or `GET /nfts/{id}/unpaid-subscription-histories`.
   - Create subscription order: `POST /orders/create-subscription` (NFT) or `POST /orders/create-subscription-product-item` / `POST /orders/create-subscription-and-debt` (ProductItem).
   - Pay subscription: `POST /stripe/create-subscription` with `{ orderId, paymentMethodId }`.
4. **Cancel Pending Order**:
   - On modal close / timeout / abandonment: `PATCH /orders/{orderId}/cancel`.

### Step 4: Post-Order & Guest Order Linking
- Read guest order without login: `GET /orders/find-by-code/{orderCode}`.
- Search guest orders by email: `GET /orders/search?emailGuestCheckout=...&isGuestCheckout=true&isChangeOwner=false`.
- Verify guest email to link account: `POST /auth/send-code-email-guest-checkout` → `PATCH /auth/verify-code-guest-checkout`.
- Merge/Split orders: `POST /orders/merge-order-login` (logged-in) or `POST /orders/merge-order` (guest) with `{ originalOrderId, userId, orderIds, status: 'merge' | 'split' }`.

---

## 5. NFT, Membership Pass & Voucher Lifecycle

- **List User NFTs/Passes**: `GET /nfts` (`userId`, `communityIds`, `kind: 'voucher' | 'membership'`, `expiredNftStatus: 'expired' | 'notExpired'`, `page`, `perPage`).
- **Detail**: `GET /nfts/{id}`.
- **Redeem / Consume Voucher**: `PATCH /nfts/redeem-nft/{id}` or `POST /nfts/manual-consume-vouchers-by-ids` (`{ nftIds }`).
- **Subscription Lifecycle**: `PATCH /nfts/{id}/cancel-subscription` | `PATCH /nfts/{id}/resume-subscription`.
- **Archive / Restore**: `PATCH /nfts/{id}/archive` | `PATCH /nfts/{id}/unarchive` | `DELETE /nfts/archive-by-ids` | `PATCH /nfts/restore-archive-by-ids`.
- **Push On-Chain**: `POST /nfts/push-on-chain-by-ids` (`{ nftIds }`).

---

## 6. Design Lab Wiring Rules (Mandatory)

1. **Single-Active Real Data**: Every screen MUST default to `Mock` data on Board. Only call `callApi()` when `useScreenDataMode(frameId).isRealData === true` (Focus mode + `Database` icon).
2. **CORS-Free Proxy**: Never `fetch('https://api-test-membership.scalably.com/...')` directly from browser components — always use `useScreenDataMode(frameId).callApi({ method, path, query, body })` which routes through `/__api-proxy` and attaches the saved `Bearer` token.
3. **Graceful Fallback**: Handle `401`/`403` (missing token) and `400` cleanly with clear inline messages or public endpoint fallback without crashing the artboard.
