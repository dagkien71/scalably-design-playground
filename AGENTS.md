# Agent notes — Scalably Design Playground

## Design Brief (core handoff)

Designers collect intent into a **Design Brief** (not a shopping cart): colors, `@scalably/ui` components, page/frame roots, images, and a flow recipe.

**Brief flows:** `redesign-page` (restyle existing, full parity — usually **1** screen) · `new-screen` (new Lab work, pattern-anchored — use for **new flows**, often **3–4 screens** in one pack) · `ui-component` (isolated UI component / popup / modal / card / widget showcase).

When the user says things like:

- “làm theo Brief”
- “đọc Brief rồi làm UI”
- “theo intent pack”

**Always read** [`brief-active/ACTIVE_BRIEF.md`](brief-active/ACTIVE_BRIEF.md) first (and optionally `brief-active/ACTIVE_BRIEF.json`).

That file is written by the Studio Brief tray via Vite `POST /__brief` while `npm run dev` is running. It lives **outside** `src/` on purpose so sync does not trigger Vite reload loops.

### Rules when executing a Brief

1. Follow whatever the Brief actually lists (Intent / Base / Items / Options). Skip missing sections — do not invent an Intent or ask about empty fields unless Base/Items are also empty.
2. Prefer listed `@scalably/ui` (`ui \`Name\`` lines).
3. Put new UI in **Lab** (`src/design-lab/frames` / Lab forks). Never edit frozen `src/cloned-pages`. For overlays in Lab frames use **`LabModal`** (`src/design-lab/labPortal.tsx`) — not bare `@scalably/ui` `Modal` (bare Modal portals to the whole Studio).
4. **Base `ref \`pageId\`` / Lab frame:** fork into Lab first when redesigning Reference (Studio **Fork to Lab** / `createFork`), then redesign the fork — not the frozen clone. **Before redesigning, open/read the Reference clone** and inventory the screen.
5. **`new-screen` / new flows (often 3–4 screens):** designer lists **Screens** in the Brief tray (not Reference). Studio spawns **one skeleton per Screen** when `LAB_STATUS=generating`. Create **one Lab frame per Screen**, shared tokens/components. **Base/Reference is optional** — pattern only. Never wait for clones that do not exist. Do not collapse N screens into one artboard. Register each frame in `registry.ts` with `group: 'flow:<flow-name>'` (so the Board automatically groups and isolates them into a dedicated Flow Lane/Section below standalone screens).
6. **`ui-component` / isolated widgets & popups (e.g. popup claim thẻ pass, modal, toast, card):**
   - **TẬP TRUNG DUY NHẤT VÀO COMPONENT (Component-only)**: Tuyệt đối **KHÔNG code cả trang web**, **KHÔNG dựng mock dashboard, mock app header hay fake page content** xung quanh.
   - Chỉ code đúng thành phần UI được yêu cầu (popup modal, card, widget, toast...) hiển thị trực tiếp ở trung tâm canvas với kích thước chuẩn của component.
   - Hỗ trợ các interactive controls gọn gàng nếu cần (nút toggle state Open/Close, chuyển variants VIP/Standard, test loading/success).
   - Đăng ký trong `registry.ts` với `group: 'components'` (để Board tự động gom vào lane riêng `🧩 UI Components & Modals`).
7. **Đa dạng hóa cấu trúc khi thiết kế nhiều kiểu/phiên bản ("nhiều kiểu / nhiều bản / variants / options khác nhau"):**
   - **THAY ĐỔI CẤU TRÚC & LAYOUT THỰC SỰ**: Tuyệt đối **KHÔNG dùng cùng một layout rồi chỉ đổi màu hay đổi chữ**. Các phiên bản phải khác nhau rõ rệt về:
     - **Wrapper & Form Factor**: Thay đổi kích thước và hình thái container (ví dụ: Bản Card dọc cổ điển [480px] vs Bản 2 cột ngang chia đôi [620px] vs Bản Ticket cuống vé có khuyết viền [500px] vs Bản Drawer bottom sheet).
     - **Vị trí Button & CTA**: Thay đổi cách bố trí nút hành động (Full-width stacked ở đáy vs Cặp nút side-by-side vs Cụm nút căn phải vs Action Dock gắn đáy phân chia tỷ lệ 65/35).
     - **Cấu trúc phân cấp thông tin**: Bản ưu tiên thị giác thẻ VIP (Visual-first), bản ưu tiên bảng dữ liệu on-chain (Data-first specs table), bản ưu tiên mở quà & chia sẻ mạng xã hội (Gamification & Social share).
8. **Wire controls (`interactive`):** default **yes** — wire working controls (modal/form/pagination/search). Only if Brief says interactive is off, visual mock is enough.
9. **Viewports:** Brief may list `desktop` / `mobile` / `tablet` (multi-select; default desktop + mobile). Cover **every** listed viewport — one responsive composition verified at Lab Size presets (~1280 / ~390 / ~768), and/or separate Lab artboards per width. Never ship desktop-only when mobile is listed.
10. If Brief is empty, ask the designer to fill Intent / items instead of guessing.
11. **Scalably look:** read [`src/design-lab/SCALABLY_DESIGN_HABITS.md`](src/design-lab/SCALABLY_DESIGN_HABITS.md) + [`tokens.css`](src/design-lab/tokens.css) before painting. Product screens ≠ marketing landings.
12. Always obey **Product UI parity**, **Pattern anchoring**, and the **Scalably Style Rules** below — they override “make it look new” instincts.

## Scalably Style Rules (Universal for ALL Flows: Redesign, New Screen, UI Component)

All Lab designs must strictly conform to Scalably's visual system:
1. **Palette & Color Density (Cực kỳ ít màu, tối giản, thanh lịch — Minimalist & Low-color density)**:
   - UI của Scalably **dùng rất ít màu sắc, gần như đơn sắc tinh tế**: 90% diện tích là nền trắng `#FFFFFF`, viền xám siêu mỏng `#E5E7EB` / `#E6E8EC`, chữ đen `#232323` và chữ phụ xám `#777E90`.
   - **Màu nhấn duy nhất (Single Accent)**: Chỉ dùng **1 màu Primary `#36499B`** cho nút hành động chính (Primary Button). Các nút còn lại là nút trắng viền xám nhạt (outline) hoặc text link.
   - **Tuyệt đối KHÔNG phối nhiều màu sắc**: Không tự ý chèn các badge xanh/vàng/tím/đỏ, không làm nền icon nhiều màu pastel (`bg-[#E1EAF8]`, `bg-[#FFF1F2]`, `bg-[#EAF8F0]`), không dải gradient đa sắc, không hiệu ứng phát sáng ambient light.
   - Primary: `#36499B` (hover `#2E3E84`), Link/Secondary: `#2772F0`, Error/Destructive: `#EA3540` (chỉ dùng khi báo lỗi/hủy thật sự), Neutral text: `#232323` / `#777E90`.
2. **Typography (Refined Scalably Scale & Weight — Không làm quá to hoặc quá đậm)**:
   - Families: `Poppins` & `Noto Sans JP` (tuyệt đối không dùng Inter, Roboto, Arial).
   - **Font Weight (Thanh mảnh, tinh tế theo phong cách Nhật)**:
     - Tuyệt đối **KHÔNG lạm dụng `font-bold` (700) hay chữ quá đậm** trên các màn hình chức năng.
     - Tiêu đề chính (H1, H2, modal title, card header): dùng `font-medium` (500) hoặc `font-semibold` nhẹ (600 max).
     - Nhãn form (labels), text nội dung, mô tả: dùng `font-normal` (400) hoặc `font-medium` (500).
     - Nút hành động (buttons): `font-medium` (500), 13px–14px.
   - **Font Size (Kích thước vừa phải, thanh lịch, tránh phóng to thô kệch)**:
     - Tiêu đề chính trang / H1: `18px–22px` (`text-lg` đến `text-xl`), không làm `28px–36px` kiểu landing marketing.
     - Tiêu đề modal / card / section: `15px–17px` (`text-[15px]` đến `text-base`).
     - Body text & form input: `13px–14px` (`text-[13px]` / `text-sm`), line-height 150%.
     - Subtitle, helper text, chú thích: `12px–13px` (`text-xs`), màu `#777E90`.
     - Badges, status pills, meta counters: `11px–12px` (`text-[11px]`).
3. **Geometry & Bo góc (Gọn gàng, vuông vức, KHÔNG bo tròn quá mức — Anti Over-rounded)**:
   - **Buttons, Inputs & OTP boxes**: Bo góc nhỏ gọn **`4px–6px` (`rounded` hoặc `rounded-md`)**. Tuyệt đối **KHÔNG dùng `rounded-xl` hay `rounded-2xl`** cho nút bấm và ô input, không dùng nút tròn viên thuốc `rounded-full`.
   - **Cards & Containers**: Bo góc thanh lịch **`8px–10px` (`rounded-lg`)**, tối đa `12px` cho modal lớn. Tuyệt đối **KHÔNG dùng `rounded-2xl` (16px) hay `rounded-3xl`** tạo cảm giác bầu bĩnh, cồng kềnh như app đồ chơi.
   - **Shadows**: Phẳng (flat) hoặc đổ bóng siêu nhẹ `0 1px 3px rgba(0,0,0,0.04)` (`shadow-xs` / `shadow-none`). Không dùng bóng đổ đậm hay neon glow.
4. **Bố cục & Chi tiết (Clean, Focused, Không rối rắm)**:
   - Giữ bố cục tối giản như mẫu thực tế: Logo thương hiệu tròn gọn -> Tiêu đề 1 dòng (18px) -> Subtitle ngắn gọn (12px) -> Form nhập liệu với viền mỏng -> 1 nút chính (Primary `#36499B`) -> 1 link/nút phụ -> Footnote điều khoản ở đáy.
   - Không chèn thêm các tag trang trí "HERO TAG", không gắn icon lấp lánh (sparkles), không lồng card trong card (no card-in-card clutter).
5. **Components & Asset Reuse (Tận dụng tối đa component & SVG sẵn có của Scalably)**:
   - **Tận dụng component `@scalably/ui` thay vì code thẻ HTML thô**:
     - Form controls: dùng `CheckBox`, `CheckBoxGroup`, `Input`, `PasswordInput`, `SearchInput`, `Radio`, `Switch`, `CodeInput`. Tuyệt đối không tự gõ `<input type="checkbox">` thô khi đã có `CheckBox` trong `@scalably/ui`.
     - Actions: dùng `Button` (các variant `"default"` [primary `#36499B`], `"outline"`, `"secondary"`), `IconButton`.
     - Data & Display: `Card`, `Badge`, `StatusBadge`, `Tag`, `Avatar`, `AvatarGroup`, `Logo`, `Table`, `Tabs`, `TabItem`, `LoadingSpinner`, `Countdown`, `Rating`.
   - **SVG & Icons**: Tận dụng icon từ `@scalably/ui` (`CheckIcon`, `SearchIcon`, `SettingsIcon`, `BellIcon`, `UserIcon`, `HomeIcon`) hoặc icon Lucide với nét mảnh tinh tế (kích thước `w-4 h-4` [16px], stroke `1.5`–`1.75`), không vẽ lại icon to thô.
   - Overlays: ALWAYS use `LabModal` (`src/design-lab/labPortal.tsx`) so dialogs stay contained within the artboard.
6. **Multilingual (EN & JA / Bilingual UI)**:
   - Scalably serves both Japanese and global English communities.
   - All Lab screens and components should support bilingual copy (English and Japanese):
     - English: `Poppins` font, concise Title Case for action buttons, clear product tone.
     - Japanese: `Noto Sans JP` font, natural phrasing (`です/ます` or concise UI nouns).
     - When designing UI components or flow steps, support an `EN | 日本語` toggle or bilingual dictionary so designers can inspect both language variants.
7. **Forbidden (Common AI Drift)**:
   - NO over-colored layouts, NO rainbow badges, NO colored pastel icon circles.
   - NO over-rounded `rounded-2xl` / `rounded-3xl` / pill buttons.
   - NO generic purple/indigo AI gradients or terracotta themes.
   - NO marketing landing heroes on product/settings/admin screens.
   - NO decorative emoji, sparkles, or floating sticker badges.

## Product UI parity (critical)

Scalably features are **already complete**. Redesign / reskin changes **presentation**, not product scope.

1. **Do not drop anything** that exists on the base screen: titles, section headings, helper/description copy, labels, placeholders, buttons, links, inputs, toggles, selects, tabs, badges, icons-with-meaning, empty/error/success states, footnotes, etc.
2. Every control and every string has a product purpose. You may restyle, regroup, or reorder — you may **not** omit, merge-away, or “simplify out” a feature surface just to make the layout cleaner.
3. If Brief Items only list some components/colors, that means **prefer those for the restyle** — it does **not** mean rebuild a smaller subset of the page.
4. Before marking `ready`, mentally diff against the base: missing CTA, field, or copy = **not done**.
5. Default posture for `redesign-page` / base-listed Briefs: **stay close to the original** (na ná bản gốc). Change what Brief asks (tokens, listed UI, density tweaks) — do **not** invent a wholly different IA unless Intent explicitly says so.

## Pattern anchoring (critical)

You cannot enumerate every Scalably habit. When something is ambiguous, **anchor to existing product UI** — Reference clones, nearby pages of the same family, `@scalably/ui` defaults, and `src/design-lab/tokens.css` (and `DESIGN_SYSTEM.md` when present).

1. **Same building block → same family language.** Example: if the product (or this page family) already uses **cards** for that kind of content, the new/redesigned screen must feel like **those** cards (radius, border, padding, title/body scale, action placement) — not a generic AI card.
2. Same idea for **tables**, **tabs**, **modals**, **forms**, **list rows**, **toolbars**, **empty states**, **primary/secondary buttons**, etc.: match how Scalably already places and styles them (button order, outline vs solid, denseness, typography steps).
3. **New screen with related traits:** if the Brief is a new frame but the problem is the same class as an existing surface (settings rows, member cards, project table, shop detail…), design by extending that existing pattern — do not introduce a parallel visual system.
4. Prefer product fonts/sizes/colors already in use (Poppins / Noto Sans JP, brand `#36499B`, link `#2772F0`, tokens in `tokens.css`) over invented scales.
5. When Brief colors/components conflict with clone habits, apply Brief Items **on top of** the anchored pattern — restyle the known structure; don’t discard the structure.
6. **Fill the artboard like the base.** Do not default to a narrow `max-w-[960px]` (or similar) column that leaves a large empty right band on desktop Lab sizes. Match the base’s width system (e.g. aside + `flex-1`, full-bleed content).

### Prompt history = Brief was copied (not “start” yet)

Copy AI from the Brief tray writes:

- [`brief-active/PROMPT_HISTORY.json`](brief-active/PROMPT_HISTORY.json) — rolling log
- [`brief-active/PROMPT_LATEST.json`](brief-active/PROMPT_LATEST.json) — head signal (`queued` → `active` → `done`)

`queued` = designer only copied — **do not** treat Studio skeleton as already running.

If the paste contains `BRIEF_SIGNAL` / `PROMPT_ID: ph-…`, or `PROMPT_LATEST` is `queued`/`active`, treat this turn as a Brief UI job.

### Live Design Lab (no F5)

1. **When you start:** write [`brief-active/LAB_STATUS.json`](brief-active/LAB_STATUS.json) `{ "status":"generating", "frameId":"gen-…" }` (use `generatingFrameId` from PROMPT_LATEST if present). Studio then shows the % skeleton and opens Design.
2. **First paint fast:** create/register Lab frame(s) under `src/design-lab/frames/` + `registry.ts` (HMR — no F5). For a multi-screen pack, register every screen early.
3. **When ready (single screen):**

```json
{ "status": "ready", "frameId": "your-lab-frame-id", "message": "Done" }
```

4. **When ready (multi-screen pack):** `frameId` = primary (first / entry screen); `frameIds` = all frames in the pack:

```json
{
  "status": "ready",
  "frameId": "flow-step-1",
  "frameIds": ["flow-step-1", "flow-step-2", "flow-step-3"],
  "connectors": [
    {
      "from": { "frameId": "flow-step-1", "selector": "button", "xPct": 80, "yPct": 90, "hint": "Continue" },
      "to": { "frameId": "flow-step-2", "selector": "h1", "xPct": 50, "yPct": 12 },
      "label": "Continue"
    }
  ],
  "message": "New flow · 3 screens"
}
```

Studio fades UI in at the skeleton slot (primary `frameId`) and marks the prompt history entry `done`. Other frames stay on the Lab board.

**Board flow arrows (element→element):** Designers use Board tool **Connect** — click a **UI element** on page A, then an element on page B (not whole artboards). Paths are orthogonal (right-angle); drag the mid handle to dodge UI. Agents may set `connectors` on `ready` with element anchors (`frameId` + `selector` + `xPct`/`yPct`). Do **not** auto-chain whole pages. Delete / double-click removes an arrow.

**Position:** Ready frames are pinned to the same canvas X/Y as their skeletons (`frameIds[i]` ↔ skeleton `i`). Do not expect the result to jump to another board slot.
