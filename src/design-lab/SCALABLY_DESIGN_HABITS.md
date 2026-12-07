# Scalably designer habits (Lab UI)

Inferred from live clones (`src/cloned-pages`), `@scalably/ui` usage, and `tokens.css`.
**Every Lab frame must follow this.** Prefer product UI over “AI landing page”.

## Brand & type

| Token | Value | Use |
|-------|--------|-----|
| Primary | `#36499B` | Primary buttons, active tabs, brand marks |
| Primary hover | `#2E3E84` | Hover primary |
| Primary soft | `#E1EAF8` | Soft / secondary fill |
| Link / info | `#2772F0` | Links, info actions, blue badge |
| Success | `#22BC4D` | Connected / enabled / success |
| Danger | `#EA3540` | Destructive (logout, delete) |
| Text | `#232323` | Titles & body |
| Muted | `#777E90` | Descriptions, meta |
| Border | `#E6E8EC` | Dividers, card edges |
| Surface | `#FFFFFF` | Cards, panels |
| Page bg | `#F8FAFF` / `#F2F6FC` | Screen background |

- Font: **Poppins** + **Noto Sans JP** (never Inter/Roboto/Arial as brand).
- Typography weight & size: Giữ nét thanh mảnh, thanh lịch (phong cách Nhật). KHÔNG làm quá đậm hay quá to:
  - Titles (H1, H2, modal header): weight **500** (`font-medium`), ~18–22px, `letter-spacing: -0.02em`. Không dùng `font-bold` (700) hay chữ 28–36px thô to.
  - Labels & Body: **13–14px**, weight **400** hoặc **500**, line-height ~150%.
  - Subtitle & Helper: **12px**, muted `#777E90`.
  - Badges & meta: **11–12px**.
- Component & Asset reuse: **BẮT BUỘC 100%** sử dụng component và icon từ `@scalably/ui` theo hướng dẫn tại [`SCALABLY_UI_CATALOG.md`](SCALABLY_UI_CATALOG.md) và [`SCALABLY_REUSE_RULES.md`](SCALABLY_REUSE_RULES.md).
  - **CẤM HOÀN TOÀN** tự code lại **Sidebar, Card, Tab, Input Search** hay viết thẻ `<button>`, `<input>`, `<select>`, `<textarea>` thô. Phải tái sử dụng [`ScalablyProjectShell.tsx`](ScalablyProjectShell.tsx) (`ScalablyProjectSidebarShell`, `ScalablyProjectTabs`, `ScalablyProjectSearch`, `ScalablyProjectCard`) hoặc các component chuẩn tương ứng từ `@scalably/ui` (`Button`, `Input`, `SearchInput`, `Card`, `TabItem`, `Tabs`, `StatusBadge`).
  - **CẤM HOÀN TOÀN** import icon từ thư viện ngoài (`lucide-react`) khi `@scalably/ui` đã có sẵn hơn 120+ SVG icons (`HomeIcon`, `DigitalCardIcon`, `StoreIcon`, `UsersIcon`, `ShoppingBagIcon`, `LinkIcon`, `SocialCampaignIcon`, `GlobeIcon`, `SearchIcon`, `FilterIcon`, `SettingsIcon`, `ArrowLeftIcon`, v.v.).
  - **CẤM HOÀN TOÀN** gắn nút toggle ngôn ngữ `[EN | JA]` bên trong màn hình con — luôn dùng `useLabLocale()`.
- Radius (Gọn gàng, thanh thoát, KHÔNG bo tròn quá mức):
  - Buttons, Inputs & OTP boxes: **4px–6px** (`rounded-md`). Tuyệt đối tránh `rounded-xl`, `rounded-2xl` hay `rounded-full` dạng viên thuốc.
  - Containers & Panels: **8px–10px** (`rounded-lg`), tối đa `12px` cho modal. Không dùng `rounded-2xl` (16px) hay `rounded-3xl` gây cảm giác bầu bĩnh trẻ con.
- Low-color density (Cực kỳ ít màu, đơn sắc thanh lịch): 90% diện tích là nền trắng `#FFFFFF`, viền xám mỏng `#E6E8EC`/`#E5E7EB`, chữ `#232323` và `#777E90`. Chỉ dùng DUY NHẤT 1 màu nhấn Primary `#36499B` cho CTA chính. Không dùng badge cầu vồng, không nền icon nhiều màu pastel.
- Shadow: Flat hoặc siêu nhẹ (`shadow-xs` / `0 1px 3px rgba(0,0,0,0.04)`). Không đổ bóng đậm, không neon/ambient glow.

## Composition habits (product screens)

1. **One job per screen** — Settings = account management; list = browse/filter; detail = one entity.
1b. **Fresh code per new-screen run** — Same Brief/Intent input is fine; **output must be newly written**. Never clone/rename a prior Lab frame pack and call it done. Anchor Scalably language (tokens, `@scalably/ui`), vary composition.
2. **Sidebar-first shell (web/desktop — thói quen cốt lõi, xem [`ScalablyProjectShell.tsx`](ScalablyProjectShell.tsx))**:
   - **BẮT BUỘC tái sử dụng `ScalablyProjectSidebarShell`** từ `src/design-lab/ScalablyProjectShell.tsx` (hoặc `E2eFlowShell` cho flow E2E Swagger) cho mọi màn hình workspace/admin mới. CẤM tự viết lại `<aside>` / `*Sidebar` mới từ đầu!
   - Product web **dùng sidebar nhiều hơn header**. Root layout (`LiveOriginalHome`, Dashboard, Settings, Admin): rail trái ~68–80px (avatar cộng đồng) + panel menu ~228px khi mở; logo `<AppLogo />` nằm **đáy sidebar**, không phải top page chrome.
   - **Desktop / tablet app screens**: mặc định `flex` sidebar + `flex-1` content. Title / actions nằm **trong vùng content** (H1 + subtitle + action cluster), **không** bọc sticky top bar `h-[56–64] border-b` trên mọi màn.
   - **CẤM lạm dụng sticky page header** trên web: đừng gắn `sticky top-0 bg-white border-b` + Logo + title lên mỗi Lab frame. Sticky top bar chỉ khi Intent/Base clone thật sự có (hiếm), hoặc mobile-only thin bar (`lg:hidden`) kiểu guest lang/login.
   - **Mobile**: drill-down dùng ghost Back + H1 trong content (hoặc thanh mỏng Back + title giữa **chỉ khi** clone checkout/detail yêu cầu). Không bịa strip Logo / desk badge.
3. **Page title block (trong content, không phải sticky chrome)**: one H1 + one short support line — then content. No stat strips in the first fold.
4. **White panels** with `1px` `#E6E8EC` borders — cards are for **interaction groups**, not decoration.
5. **Row patterns** (Settings / lists): label + value + `Edit` / `Connect` outline button on the right.
6. **Primary CTA** = filled `#36499B`; secondary = outline or primary-soft.
7. **Tabs** via `@scalably/ui` `TabItem` / `Tabs` — underline/product tabs, not pill clusters.
8. **Back control (đồng bộ toàn product)**:
   - **Vị trí**: **đầu vùng content / góc trái** (ngay trên H1) — không cần sticky header bar chỉ để chứa Back.
   - **KHÔNG** đặt Back cạnh Primary CTA ở đáy form / action dock — đáy chỉ còn 1 primary (và secondary thật sự nếu cần: Export, Print…).
   - **Hình thái (CỨNG — Back không border, màu đen)**: `ArrowLeftIcon` + chữ ngắn (`Back` / `戻る`). **Tuyệt đối không border**. Màu chữ + icon **đen** `#232323` (không primary blue `#36499B` / `#2772F0`). Class: `!border-0 !bg-transparent !text-[#232323]` + icon `text-[#232323]`. **Sát mép ngoài** content (`!px-0`).
   - **Hành vi**: flow Lab phải gọi `navigateLabFlow(prevFrameId)` — không `alert()` giả.
9. **Modals** = `LabModal` only (stay inside artboard). Confirm destructive actions.
10. **Loading** = `LoadingSpinner` in the content area (not full-studio overlay).
11. **Interactive Brief** → real state (search, pagination, toggles, forms). Visual-only if interactive=no.
12. **Mobile padding, zero horizontal scroll & no content outbox/clipping** — Mobile screens (~390px) có diện tích rất hạn hẹp. Giao diện Mobile **chỉ cuộn dọc, tuyệt đối KHÔNG có scroll ngang và KHÔNG để content tràn/bị cắt**:
    - Wrapper: luôn dùng `w-full max-w-none` trên mobile (không dùng `max-w-6xl` hay fixed width > 300px).
    - Outer padding: chỉ dùng `px-2` đến `px-3` (8px–12px). CẤM dùng `px-6` hay `px-8`.
    - Inner card padding: `p-3` hoặc `p-3.5` (12px–14px). CẤM dùng `p-6` hay `p-8` trong card.
    - Tránh lồng Card trong Card gây mất diện tích nội dung lõi.
    - Gaps: giảm xuống `gap-2.5` – `gap-3.5` và `space-y-3`.
    - **Zero Horizontal Scroll (Cấm scroll ngang trên Mobile)**: CẤM dùng `overflow-x-auto` / `overflow-x-scroll` trên Mobile (`390px`) cho bảng, tab bar, hay danh sách. Bảng ≥ 3 cột phải chuyển sang Mobile Card dọc; tabs/badge nhiều mục phải `flex-wrap`.
    - **Zero Outbox & Zero Hidden Clipping**: Tuyệt đối không dùng `overflow-hidden` để giấu/cắt cụt nội dung bị tràn. Mọi thẻ con trong `flex` bắt buộc có `min-w-0`, text dài dùng `truncate` hoặc `break-words`, đảm bảo `scrollWidth <= clientWidth` và `child.right <= root.right`.

## Match live Scalably (reference clones)

When Base is a Reference page:

- Keep **information architecture** from the clone (sections, fields, actions).
- Redesign **visual/system** with tokens + `@scalably/ui`, don’t invent new IA unless Intent says so.
- Account Settings live pattern: My Account fields → Verification → Notifications → Language → Link Account → Change Password → Log out.
- Management lists: toolbar (search + primary Create) → table/list → pagination.

## Forbidden (common AI drift)

- Purple / indigo gradient themes, cream+#serif terracotta looks, broadsheet newspaper layouts.
- Full-bleed landing heroes on **settings / admin / list** screens.
- Emoji, neon glow, glassmorphism stacks, floating sticker badges on content.
- Bare `Modal` from `@scalably/ui` in Lab (use `LabModal`).
- Editing `src/cloned-pages/**`.
- **Wizard steppers / “STEP 1 · 2 · 3” bars** — product screens almost never use multi-step chrome (progress dots, step counters, numbered rails). Prefer a plain page title + short subtitle; only add a stepper when Intent explicitly asks for a wizard.
- **Sticky page-header bars on web / every Lab frame** — product web là **sidebar shell**, không phải top-app-bar app. Đừng mặc định `sticky top-0 border-b` + Logo trên mỗi màn. Logo thuộc sidebar; title/actions trong content.
- **Fake logo/desk chrome** — không bịa strip Logo Scalably / “Desk #02” / status pill giả thay cho navigation thật (sidebar hoặc ghost Back).

## UI Component showcase (`ui-component` / `group: 'components'`)

Use shared stage: `LabComponentStage` (`src/design-lab/LabComponentStage.tsx`).

Studio keeps the **artboard at Desktop (~1280)** for every component frame. The Mobile / Tablet / Desktop toolbar only sets `data-lab-preview-device`, which resizes the **inner shell** — not the whole stage.

| Rule | Do | Don’t |
|------|----|-------|
| Canvas | Artboard **Desktop (~1280)**; stage = centered `#F8FAFF` | Fake full app / dashboard chrome; shrink stage to 390/500 |
| Device presets | Shell only via `width={{ mobile, tablet, desktop }}` | Stretch `w-full` to artboard; rebuild as a mobile page |
| Width | Fixed intrinsic (toast ~360–380, card ~400–420, modal ~480–560, split ~620) | `w-full` / `max-w-none` / fluid grow with screen |
| Scroll | Short component → **no page scroll**; stage `h-full` + center | `min-h-screen` + short content forcing empty scroll |
| Padding | Stage `px-3…5` / `py-4…5`; inner `px-3 py-3` | Outer `p-6`/`p-8` eating component width |

## Implementation checklist

- [ ] CSS variables from `.design-lab-root` / `tokens.css` (or Brief colors mapped onto them)
- [ ] `@scalably/ui` components listed in Brief Items
- [ ] `LabModal` for dialogs; `lockScroll={false}` already in LabModal
- [ ] `ui-component` → wrap with `LabComponentStage` + fixed shell width
- [ ] Registered in `registry.ts`; work under `src/design-lab/frames/`
- [ ] Desktop + narrow artboard readable (container / stack)
- [ ] Mobile (390px): ZERO horizontal scroll (vertical scroll only, no `overflow-x-auto` / `scrollWidth <= 390`) & ZERO content outbox/clipping (`child.right <= root.right`, no truncation by hidden overflow)
- [ ] LIVE: `LAB_STATUS` generating → ready; HMR; no F5 ask

## After build — self-test

Open Design Lab artboard, exercise every control, compare to Reference clone IA + this palette.
Stop only when it reads as **Scalably product**, not a generic AI mock.
