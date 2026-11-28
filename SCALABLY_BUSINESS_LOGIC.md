# Scalably Business Logic & API Wiring Reference

> **Source of Truth**: Extracted directly from `scalably-membership-web` (`origin/main` @ `ddee1e340`) & live Swagger `scalably-membership-svc`.
> **Mandatory Rule for AI**: Before wiring ANY API or implementing ANY business flow in Design Lab (`src/design-lab/frames/`), read **Section 0 (API Gotchas)** and the relevant domain section below. Always keep `Mock` as default on Board and only call real APIs when `useScreenDataMode(frameId).isRealData === true` (via `callApi` → `/__api-proxy`).

---

## 0. Bẫy gọi API & Quy tắc bắt buộc (API Pitfalls & Gotchas)

> Tổng hợp các lỗi thực tế đã gặp & các ràng buộc ngầm từ backend `scalably-membership-svc` — **BẮT BUỘC kiểm tra trước khi viết query/payload**:

1. **`GET /product-offers/on-sale`**:
   - **Bắt buộc `communityId`** (số nguyên > 0). Thiếu → `400 ERROR_COMMUNITY_001 ("COMMUNITY NOT FOUND")`.
   - **`types`** chỉ nhận: `private | membersOnly | memberCardHolder | public` (**KHÔNG** truyền `physical` / `digital` hay tên category mock).
   - **`sortField`** chỉ nhận: `id | createdAt | updatedAt | position | price` (**KHÔNG** truyền `viewCount` hay `averageScore`).
   - **`orderBy`** chỉ nhận chữ thường: `asc | desc` (**KHÔNG** viết hoa `ASC` / `DESC`).
   - Khi chuyển `Mock` ↔ `Real Data`, luôn **reset `category = 'All'` và `page = 1`** để tránh gửi nhầm filter mock lên API thật.
2. **Public vs Auth Endpoints**:
   - `GET /communities/my-communities` và `GET /products` trả `403 Forbidden` khi chưa có `Bearer Token` → với màn hình công khai, dùng `GET /communities/beta` (hoặc fallback sang `/beta` nếu `/my-communities` 403) và `GET /product-offers/on-sale`.
3. **`PATCH /product-offers/{id}`**:
   - Backend sẽ reset các trường `listing` / `listingNoLimit` nếu bị bỏ sót trong payload PATCH → luôn gửi lại đầy đủ.
4. **`GET /direct-marketings`**:
   - `fromDate` / `toDate` bắt buộc là **full ISO datetime** (vd `2026-09-01T00:00:00.000Z`); chuỗi ngày `YYYY-MM-DD` sẽ bị backend bỏ qua.
5. **`GET /shipping-policy-towns?postalCode=...`**:
   - Chỉ chấp nhận đúng **7 chữ số** (Nhật Bản).
6. **Hiển thị Giá & Tồn kho**:
   - Nếu `taxFeeType === 'include'`, ưu tiên `priceIncludesTax`.
   - Kho vô hạn khi `listingNoLimit === true` || `listingNoLimitByBrandMarketer === true` || `listing === -1` || `maxSupply === 0` (với membership/private/unlisted).
7. **Proxy & Error Visibility**:
   - Luôn gọi qua `useScreenDataMode(frameId).callApi(...)` (`/__api-proxy`) để né CORS và tự gắn `Bearer Token`.
   - Khi `!res.ok`, **bắt buộc hiển thị thông báo lỗi inline** trên màn hình thay vì im lặng hiện danh sách rỗng.

---

## 1. Auth, SSO, LINE / LIFF, VESS & Attribution

### 1.1 Standard Auth & Email Verification
- **Header & Cookies**: `Authorization: Bearer <accessToken>` (cookie `dev-token` / `dev-refreshToken` scoped to `.scalably.com`). Public reads use unauthenticated `publicAxios`.
- **Endpoints**:
  - `POST /auth/login` (`{ email, password }`) · `POST /auth/admin/login` (`{ email, password }`)
  - `DELETE /auth/logout` · `DELETE /auth/logout-of-other-devices`
  - `GET /auth/me` · `PATCH /auth/me` (`{ displayName?, email? }`) · `GET /auth/in-community-have-magazine` (`boolean`)
  - `GET /auth/check-validate-register` (`{ userId?, email? }` → `{ userId: boolean, email: boolean }`, debounced 1000ms)
  - `POST /auth/register` (`{ email, password, param, language, communityId? }`) — requires both `agreeTerm` & `agreePrivacy`.
  - `POST /auth/send-code` (`{ email, param?, communityId? }`) · `POST /auth/send-code-email` (`{ email, language, param, communityId? }`)
  - `PATCH /auth/verify-code` (`{ email, code, emailAttribution?, communityId? }`)
  - `PATCH /auth/change-password` (`{ oldPassword, newPassword }`) · `POST /auth/verify-password` (`{ password }`)
  - `POST /auth/send-code-forgot-pass` · `POST /auth/verify-code-forgot-pass` (`{ email, code, password }`) · `PATCH /auth/change-password-by-key` (`{ email, password, secretKey }`)
- **Active Account Guard**: `user?.status === 'active' || user?.statusAC === 'active'`.
- **OTP Timers**:
  - Link-account OTP: **6 digits**, resend cooldown **120s**, expiry **600s (10 min)**, max failed attempts **5** (`locked`).
  - SSO/Email verification (`CreateIdForm` / `VerifyEmail`): resend cooldown **120s**, OTP expiry **3600s (60 min)**.
- **Community Login Config (`LoginForm` / `RegisterForm`)**:
  - `isEmailFormVisible`: `true` if no community, `loginMethods` empty, or includes `'email'` / `'scalably'`.
  - `showOnlyLine`: `true` only when community context exists AND both `currentCommunity.snsGroup` & `currentCommunity.urlGroupChat` are non-empty.
- **LINE SSO Link Existing Account**:
  - `POST /auth/send-code-email-link-account` (`{ email, language, param?, paran?, communityId?, onboardingEmailItemCode? }`)
  - `PATCH /auth/verify-code-link-account` (`{ email, code, orderCode?, param?, paran?, communityId? }`)
  - Auto-fallback: if `PATCH /auth/me` + `send-code` returns `ERROR_AUTH_001` or `ERROR_AUTH_038`, automatically triggers `sendCodeEmailLinkAccount` → OTP step.
- **Auth Error Codes**:
  - `ERROR_AUTH_001` (email already exists / connected to other login), `ERROR_AUTH_011` (wrong OTP code), `ERROR_AUTH_013`, `ERROR_AUTH_014` (OTP expired / need send code), `ERROR_AUTH_036`, `ERROR_AUTH_037` (email already verified), `ERROR_AUTH_038` (email in use), `ERROR_AUTH_041` (too many OTP attempts — unlocks resend immediately), `ERROR_AUTH_042` (account already has NFT/membership).

### 1.2 Social OAuth, LINE & LIFF
- **Providers (`EIdentityProvider`)**: `'google' | 'twitter' | 'discord' | 'apple' | 'line'`.
- **Endpoints**:
  - `POST /auth/${idp}` (`{ code }`) · `PATCH /auth/${idp}` (link) · `PATCH /${idp}/un-connect-account` (unlink)
  - `POST /${social}/token` · `PATCH /${social}/connect` · `POST /apple/verify-token` · `GET /steam/token`
  - `GET /line/check-community-line-information/${alias}` (`{ isConnected }`) · `GET /line/oauth/community/${alias}` · `GET /line/liff-config`
  - `POST /line/free-member/push-image` (`{ lineUserId, mainTemplateId, templateIds }`) · `POST /line/free-member/register` (`{ lineUserId, projectId }`)
  - `POST ${API_LOGIN_URL}line/token-by-access-token` (`{ accessToken, language }`)
- **LIFF Google Workaround**: If `social === 'google'` inside LINE UA (`userAgent.includes('Line')`), routes out to external browser via `/liff-redirect/google` and returns via `line://app/${liffId}?googleCode=${code}`.

### 1.3 VESS Redeem (`/vess-redeem/[code]`)
- `GET /auth/vess/${code}` → `IUser`; `PATCH auth/vess-update/${code}` (`{ userId, password? }`).
- **Auto-redeem** (no form) if `user.email === data.email` OR (`!user && !data.userId.includes('temp_vess_')`).
- If `user` logged in with different email → prompt logout first; if `temp_vess_` → show `userId + password + password_confirm` form.

### 1.4 Attribution & Tracking Links
- Cookie `sc_attribution` (`HttpOnly; SameSite=Lax`, `.scalably.com`) + `sessionStorage['sc_tab_attribution']`.
- Modes via `/api/tracking-attribution`: `'init' | 'logout' | 'auth' | 'verifiedEmail' | 'flow'`.
- Short link `/s/[code]` → `GET /tracking-links/find-by-code/${code}` (302 redirect preserving `attributionContext` / `s` / `ta` / `tf`, or friendly broken-link page).
- `POST /tracking-attribution/bind` (best-effort `{}` after OAuth/login).
- `POST /tracking-link-accesses` (`{ queryParameters?, trackingLinkCode, type, code }`) — falls back to `publicAxios` on 401/400.

---

## 2. Community, Permissions, Lifecycle & Invite Links

### 2.1 Roles & Route Guards
- **Roles (`EUserRole`)**: `Admin` | `Member` | `Guest` · `IIsMembership`: `{ isMember, isOwner, isAdmin, isHaveMembership }`.
- **Private Community Gate**: If `community.type === 'private'` and user is not `isOwner || isAdmin || isMember`, render `<CommunityGuestView />`.
- **Owner-only vs Admin**:
  - `isOwner` ONLY: Edit community, Privacy (`public`/`private`), Settings, Archive/Restore, Pause/Resume, Assign Admin, Delete Project, Add/Delete/Select items in Project, `promotionCode` tab, Stripe account connect.
  - `isOwner || isAdmin`: View `members` tab, `projects` tab, `request-member`, `listInvite`, Edit project info, Invite links.
  - Non-owner member: Leave community (`DELETE /communities/${id}/members/leave`).
- **Required Community Guard**: Community-scoped endpoints (e.g. `GET /product-offers/on-sale`) **require** valid numeric `communityId`; otherwise BE returns `400 ERROR_COMMUNITY_001 ("COMMUNITY NOT FOUND")`.

### 2.2 Community Discovery & Lifecycle
- **Feeds**:
  - Logged-in user communities: `GET /communities/my-communities` (`page`, `perPage`, `orderBy`, `search`).
  - Public communities (no auth): `GET /communities/beta` (returns `{ id, name, alias, type, avatar, cover }[]`).
  - Categories: `GET /communities/${id}/categories`.
- **State Flags**: `isPause = Boolean(pauseAt)`, `isArchive = Boolean(archiveAt)`.
  - Mutual exclusion: Archive shown only when `!isPause && !isArchive`; Pause shown only when `!isArchive && !isPause`.
  - When `archiveAt` is truthy, hide all community tab bodies.
  - Endpoints: Pause `PATCH /communities/${id} { pause: true }`, Resume `PATCH /communities/${id} { pause: null }`, Schedule Resume `POST /communities/${id} { timeZone, scheduledDate }`, Archive `{ archive: true }`, Restore `{ archive: null }`, Privacy `{ type: 'public' | 'private' }`.

### 2.3 Member Requests & Invite Links
- **Requests**: `GET /community-requests` (`{ communityId, page, perPage: 10, status: 'pending' }`), `PATCH /community-requests/${id}` (`accepted`/`declined`), `PATCH /community-requests/update-many-status` (`{ status, communityRequestIds }`).
- **Members**: `GET /users` (search strips leading `@`/`#`), CSV export `GET /users/as-csv`.
- **Invites**:
  - `GET /community-invite-links`, `POST /community-invite-links` (`{ communityId: scalablyId, expireAt, giftTemplate, projectId, name }`), `PATCH /community-invite-links/${id}` (expiry: `30minutes`, `1hour`, `6hours`, `12hours`, `1day`, `7days`, `never`, or ISO).
  - Landing `/invites/[inviteCode]/member`: `GET /communities/find-by-code/${code}` → `POST /community-invite-link-accesses` → `POST /communities/join-by-code/${code}`.

---

## 3. Storefront: Product Offers, Stock & Restriction Rules

### 3.1 Listing & Detail
- `GET /product-offers/on-sale` (REQUIRES `communityId`, supports `page`, `perPage`, `name`, `types` (`physical` | `digital`), `productPaymentType`, `haveStock`, `sortField`, `orderBy`, `isStore`).
- `GET /product-offers/{id}` · `GET /products/{id}`.
- **Stripe Gate for New COs**: If `user.createdAt >= 2026-04-01` and `!checkStripeAccountCapabilities()` (`detailsSubmitted && transfersActive && paymentsActive`), Owner cannot add Membership/Items in Project.

### 3.2 Stock & Purchase Limits (`stockLogic.ts`)
- **Unlimited (`999999`)** when: `listingNoLimit === true` OR `listingNoLimitByBrandMarketer === true` OR `stock === -1` OR `stockFromStore === -1` (store) OR `maxSupply === 0` (membership/private/unlisted).
- **Multiple Copy**: `multipleCopy === 'on' | 'off'` controls `quantity > 1`.
- **Sold Out Label**: `"Out of Stock"` when `price === 0`, `"Sold Out"` when `price > 0`.

### 3.3 Access Restriction Rules (`productOfferRestrictionRule.ts`)
- `viewStatus`: `'public' | 'private' | 'allMember' | 'holder'`.
- `ruleOneLogic`: `'and' | 'or'` with `ruleOne: { templateId, mustHave }[]`.
- `ruleTwoAction`: `'locked' | 'lockedAndShowBody' | 'hidden'` (forced `'hidden'` if `private`, `'locked'` if `public`).
- **Evaluation**: `private` → `hidden`; `public` → `unlocked`; `allMember` → `unlocked` if logged in else `ruleTwoAction`; `holder` → checks `heldIds.includes(c.templateId) === c.mustHave` with `and`/`or`, else `ruleTwoAction`.
- Endpoints: `GET /product-offers/{id}/restriction-rule`, `POST /product-offer-restriction-rules/preview`, `PATCH /product-offers/{id}` (note: PATCH resets omitted listing fields, so always re-send `listing` / `listingNoLimit`).
- Error code: `ERROR_PRODUCT_OFFER_017`.

---

## 4. Cart, Order & Checkout State Machine

### 4.1 Preview Cart & Totals (`orderTotals.ts`)
- `POST /orders/preview-cart` (debounced 150ms):
  - Payload: `{ templatesOrder?, productOffersOrder?, addressForShippingFee?: { prefId, cityId, countryId, postalCode } }`
  - Response: `{ price, currency, priceTaxFee, priceWithoutTax, priceDiscountCode, shippingFee, templates, productOffers }`.
- **Unit Price**: If `taxFeeType === 'include'` and `priceIncludesTax != null`, display `priceIncludesTax`; else `price`.
- **Retry Multiplier**: `quantity = Math.max(unpaidHistories.length, 1)` multiplies `subtotal`, `discount`, `tax`, `delivery`, `total`.
- **Discount Code**: `GET /discount-codes/find-unique` (`{ code, templateId?, productOfferId? }`); inactive if expired, not yet active, or `used >= quantity`. Hidden for `crowdfunding` and `productOffer`.
- **Pending Login Resume**: If not guest & unauthenticated on Pay click, saves `CHECKOUT_PENDING_PAYMENT` (TTL 10 min) to `localStorage`, opens Login, and auto-resumes on return.

### 4.2 Create Order & Payment Branching
1. **Create Order**: `POST /orders` (`{ templatesOrder?, productOffersOrder?, currency, communityId?, projectId?, itemType: 'template' | 'productOffer', dataUserAddress: IHybridEncrypted | null, buyFromLink?, addressForShippingFee?, email?, language? }`).
   - Crowdfunding: `POST /orders/create-buy-in-crowd-funding`.
   - Code template: `POST /orders/create-by-code-template`.
   - Countdown timer: `order.expiredDate` (15 min default, 30 min on retry/credit) → `PATCH /orders/{orderId}/cancel` on expiry/exit.
2. **Branch A — Zero Price (`price === 0`)**:
   - `PATCH /orders/{orderId}/checkout-with-price-is-zero` (`{ orderCode }`) or `POST /templates/{id}/free-claim`.
3. **Branch B — One-Time Stripe (`paymentType === 'oneTime'`)**:
   - `POST /stripe` (`{ orderId }`) → `{ client_secret, id }` → `stripe.confirmCardPayment` (+ `stripe.handleCardAction` if `requires_action`).
4. **Branch C — Subscription (`subscriptionMonthly` / `subscriptionYearly`)**:
   - `shouldUseProductOfferSubscriptionRenew`: `false` for `'oneTime'`, `true` otherwise.
   - New sub: `POST /orders/create-subscription` (NFT) or `POST /orders/create-subscription-product-item` → `POST /stripe/create-subscription` (`{ orderId, paymentMethodId }`) → `confirmCardPayment`.
   - Retry Past-Due: `GET /nfts/{id}/subscription-histories-unpaid` or `GET /product-items/{id}/subscription-histories-unpaid`; update card via `PATCH /(nfts|product-items)/{id}/update-payment-method`; charge via `GET /(nfts|product-items)/{id}/retry-subscription-charge` (or `POST /orders/create-subscription-and-debt` if no `subscriptionId`).
5. **Branch D — PayPal / WAX**:
   - PayPal: `POST /paypal/create` → redirect → `POST /paypal/execute/checkout-order` (`{ orderId, payerId, paymentId }`).
   - WAX/Anchor: `jpyToWax(price)` → `POST /orders/checkout` (`{ transactionId }`, up to 3 retries).
- **Checkout Error Codes**: `ERROR_NFT_013` / `ERROR_PRODUCT_OFFER_008` / `ERROR_NFT_008` (Out of Stock), `ERROR_ORDER_036` (guest checkout forbidden on subscription), `'Amount must be at least ¥50 jpy'`.

### 4.3 Guest Checkout & Order Linking
- **Eligibility**: `offer.viewStatus === 'public' && offer.product?.paymentType === 'oneTime'`.
- **Flow**:
  1. `POST /orders` with `dataUserAddress: null, email, language` → returns `{ id, code, userKeys }`.
  2. Encrypt address with `encryptUserData(address, order.userKeys, sellerPublicKeys)` → `PATCH /orders/code/{orderCode}/update-data-user-address` (blocks payment if physical shipping & attach fails).
  3. Persist `{ orderCode, email, userKeys, expiresAt }` in `localStorage['guestCheckoutOrderAccess']` (30-day TTL). Read unauthenticated via `GET /orders/find-by-code/{orderCode}`.
  4. Link to account: Email OTP (`POST /auth/send-code-email-guest-checkout` + `PATCH /auth/verify-code-guest-checkout`, idempotent UUID `requestId`, 60s resend, max 5 tries `ERROR_AUTH_041`) OR LINE OAuth (`verifyLineCodeGuestCheckout`).
  5. Re-key address (`rewrapBuyerKey`) + Merge/Split orders (`GET /orders/search?isGuestCheckout=true` → `POST /orders/merge-order` or `/orders/merge-order-login`).

### 4.4 Scalably Credit (`HIDE_BILLING_FLOW` gated)
- `GET /auth/scalably-app-credit` · `GET /product-scalably-app-credits/{id}` · `GET /product-scalably-app-credits/my-plan`.
- Orders: `POST /orders/create-buy-product-scalably-app-credit-subscription` | `-one-time` → `POST /stripe/create-subscription-product-scalably-app-credit` | `POST /stripe`.
- Manage: `DELETE /product-scalably-app-credits/{id}/cancel-subscription`, `PATCH .../resume-subscription`, `PATCH .../update-payment-method`, `GET .../retry-subscription-charge` (`400 ERROR_STRIPE_014` if not past-due).

---

## 5. Hybrid Address Encryption & Shipping Policy

### 5.1 Hybrid Encryption (`src/utils/encrypt.ts`)
- **Data Cipher**: `XChaCha20-Poly1305` (random 32B `dataKey` + `dataIv`).
- **Key Wrapping**: `ML-KEM-1024` (`@noble/post-quantum`) + ephemeral `X25519` → `KEK = crypto_generichash(32, kemShared || xShared)`.
- **Formats**: Single-recipient (`encryptMessage` for `/user-addresses`) vs Dual-recipient (`encryptUserData` with `buyer`, `seller`, optional `guestBuyer` for orders).

### 5.2 Shipping Policy & Delivery (`shippingPolicy.ts`, `delivery.ts`)
- **Endpoints**: `GET /shipping-policy-sets/{id}`, `GET /shipping-policy-countries`, `.../prefs`, `.../cities`, `.../towns?postalCode={7digits}` (requires exact 7 digits).
- **Rule Matching (`checkAddressMatchesShippingPolicy`)**: Evaluates rules in strict specificity order: **Town/Postal → City → Prefecture → Country → Domestic JP fallback**. First match returns `{ isAvailable: true, matchedRule, shippingFee }`; no match blocks checkout (`shippingPolicy.unavailableIn`).
- **Inline Address Form**: Country locked to JP (`+81`), auto-lookup 700ms after 7-digit postal code.
- **Deliveries**: `GET /deliveries` (`status: 'pending' | 'succeeded' | 'failed' | 'shipping'`, `type: 'auto' | 'manual'`).

---

## 6. Crowdfunding & Support Now

- **Statuses**: `'inActive' | 'draft' | 'active' | 'closed' | 'ended'`.
- **Access Types**: `'private' | 'public' | 'membersOnly' | 'memberCardHolder'`.
- **Creation Rules**:
  - `startDate < endDate`; `private` requires `>= 1` user; `memberCardHolder` requires `>= 1` pass.
  - Eligible passes: **`paymentType === 'oneTime' && Number(price) > 0`** (and unexpired). **Min 1, max 5 passes**.
  - Max quantity per card: `(maxSupply - stock - issued - noForCrowdFunding)` for `public`, else `(maxSupply - issued)`.
- **Support Now**:
  - Available stock: `Math.max(0, quantity - numberPendingBought - issued)`.
  - `supportAnonymously` flag + `inviteCode` (`codeCrowdFunding`).
  - Redirects to `/community/${communityId}/checkout?orderType=crowdfunding&crowdFundingId=...`.
- **Card Lifecycle**: Close (`{ status: 'closed' }`), Archive (`{ archive: true }`), Restore (`{ archive: false }`), Hard Delete (archived only), Clone (`POST /crowd-fundings/clone-to-draft/${id}`).

---

## 7. NFT, Membership Pass & Voucher Lifecycle

- **List**: `GET /nfts` (`userId`, `communityIds`, `kind: 'voucher' | 'membership'`, `expiredNftStatus: 'expired' | 'notExpired'`).
- **Actions**: `PATCH /nfts/redeem-nft/${id}`, `POST /nfts/manual-consume-vouchers-by-ids`, `PATCH /nfts/${id}/cancel-subscription` | `resume-subscription`, `PATCH /nfts/${id}/archive` | `unarchive`, `POST /nfts/push-on-chain-by-ids`.

---

## 8. Feature Flags & Validation Constraints

- **Feature Flags**:
  - `HIDE_BILLING_FLOW = true` (hides Plans & Billing + `/pricing` + `/scalably-credit/*`).
  - `SHOW_EVALUATION_CRITERIA_STEP = false` (`MEMBERSHIP_MAX_STEP = 2`).
  - `ENABLE_COMMUNITY_SHOP_REVIEW_NAVIGATION = false`, `SHOW_VISIT_MARKETPLACE_BUTTON = false`, `SHOW_VISIT_STORE_BUTTON = false`.
- **Key Validation Limits (`src/Validation/*`)**:
  - Community `name` `<= 250` chars; `introduction` & `policy` stripped-HTML `<= 20000` chars; `alias` `4..255` chars (no spaces/special chars); `lineMessage <= 2000`; GA tokens must match `/^G-[A-Z0-9]+$/i`.
  - Auth password: `8..23` chars with upper + lower + digit (`loginSchema`), or `5..24` chars (`settingSchema`).

---

## 9. Direct Marketing, Campaigns, Review, Tips & Articles

### 9.1 Direct Marketing (`src/api/direct-marketing.ts`)
- **Endpoints**: `GET /direct-marketings` (`fromDate`/`toDate` must be full ISO datetimes), `GET /direct-marketings/{id}` (counts only), `GET /direct-marketings/{id}/direct-marketing-users` (`perPage: 100`), `POST /direct-marketings`, `PATCH /direct-marketings/{id}`, `PATCH /direct-marketings/{id}/stop` (terminal), `DELETE /direct-marketings/{id}`, `POST /direct-marketings/duplicate`, `GET /direct-marketings/{id}/as-csv`.
- **Audience & Test**: `POST /direct-marketings/audience-calculate` (400ms debounce → `totalReceiveUsers = totalTaggedUsers - userUnsubscribed - userLimitReceiveDMAndNotUnsubscribed`), `POST /direct-marketings/get-list-audience` (resolves `conditionSelection` into `userIds` for `segmentSelectionType: 'specificUser'`), `POST /direct-marketings/send-test-content`.
- **State Machine**: `'draft'` → `'pending'` → `'running'` → `'sended' | 'failed' | 'stopped'` (terminal).
- **LINE & Frequency Cap**: Max 5 LINE message blocks (`text | image | flex`, `altText <= 400`, `buttonLabel <= 40`). Weekly DM cap default `2` (`community.numberLimitReceiveDMInWeek`, rolling 7 days). Variables: `{{ScalablyUser_Name}}`, `{{ScalablyUser_ID}}`, `{{LINEUser_Name}}`.
- **Error Codes**: `ERROR_DIRECT_MARKETING_003` (`userIds`), `005` (`trackingTagIds`), `006` (`templateIds`), `009` (missing `allUserRole`).

### 9.2 Review, Campaigns, Tips & Articles (`src/modules/review/*`)
- **Explore Config**: `community.setting.reviewConfig` (`banner`, `exploreModules`, `bannerConfig`) saved via `PATCH /communities/{communityId}`.
- **Pinned vs Unpinned**: Max **10** pinned items (`positionIsZero: false`, `sortField: 'position', orderBy: 'desc'`). Reorder via `PATCH /tips/update-position`, `/articles/update-position`, `/campaigns/invitation/update-position`.
- **Reviews**: `GET /reviews/summary`, `GET /reviews`, `POST /reviews` (`criteria` ratings init to `5`, changing overall star clears `feedbackTags`, max 5 images / 7MB via `/uploads/multiple`, video max 100MB via `/uploads`), `POST /reviews/like`, `GET /reviews-dashboard/review-management`, `PATCH /reviews/{id}/status` (`visible | hidden`).
- **Tips & Search**: `GET /tips/draft`, `GET|POST|PATCH /tips`, `GET /search` (`collection: 'item_offers' | 'shops' | 'tips' | 'templates'`), `GET /search/tags`, `GET /search/articles`, `GET /search/campaigns`.
- **Article Display Language**: `GET /scalably-app/users/get-language-list`, `GET /scalably-app/users/user-information`, `PATCH /scalably-app/users/update-display-article-language`.

---

## 10. Gift Events, Voucher Gifting & NFT Transfer / Withdraw / Export / Import

### 10.1 Gift Events (`src/modules/gift-event/*`)
- **Endpoints**: `GET /gifts` (`status: 'pending' | 'success'`), `POST /gifts` (`preference: 'ownerOfSpecificMembership' | 'specificUser'`, `vouchers: [{ templateId, quantity }]`, `membershipIds`, `membershipIdsAllSend?`, `receiverUserIds`), `GET|DELETE /gifts/{id}`, `GET /gifts/summary-gift`.
- **Stock Rule**: Unlimited if `listingNoLimit`, `listingNoLimitByBrandMarketer`, `stock === -1`, or `(membership/private/unlisted && maxSupply === 0)`; else `maxSupply - issued` (private/unlisted) or `stock`. In `ownerOfSpecificMembership`, quantity defaults to `1` and all holders receive the gift.

### 10.2 Voucher Gifting (`src/modules/voucher-gifting/*`, `modal-gifting`)
- `GET /templates` (`kind: 'voucher'`) + `GET /users` (`templateId`, `getOwnerCommunity: true`).
- Send: `PATCH /templates/{templateId}/send-nft` (`{ userReceiverIds, allHolder }`).

### 10.3 Transfer, Withdraw, Export & Import NFT (`src/api/transfer.ts`, `src/api/nfts.ts`)
- **Transfer**: `POST /transfers` (`{ templateId, quantity, receiverId }`) or `POST /transfers/transfer-by-ids` (`{ nftIds, receiverId }`).
- **Withdraw / Export On-Chain**: `POST /nfts/push-on-chain` (`{ templateId, quantity }`, single) or `POST /nfts/push-on-chain-by-ids` (`{ nftIds }`, multi).
- **Import On-Chain**: `GET /settings/wax_admin_account` → sign WAX transfer `asset_ids` to admin → `POST /nfts/import-on-chain` (`{ transactionId }`).
- **Other NFT Actions**: `PATCH /nfts/redeem-nft/{id}`, `POST /nfts/manual-consume-vouchers-by-ids`, `POST /nfts/cashback`, `PATCH /nfts/{id}/archive|unarchive`, `DELETE /nfts/archive-by-ids`, `PATCH /nfts/restore-archive-by-ids`, `DELETE /nfts/delete-by-ids`.

---

## 11. Design Lab Integration Rules (Playground-Specific)

1. **Single-Active Real Data**: Default ALL screens to `Mock` on Board. Only call `callApi(...)` when `useScreenDataMode(frameId).isRealData === true` (Focus mode + bottom `Database` icon).
2. **CORS-Free Proxy**: Always route HTTP calls via `useScreenDataMode(frameId).callApi(...)` (`/__api-proxy`), which injects the saved `Bearer` token automatically.
3. **Multi-API Support**: Each screen can bind multiple Swagger endpoints + logic notes in **Inspector → API & Logic** (`brief-active/screen-apis.json`).
