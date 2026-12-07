# Design Brief

## Intent
https://md.is.community/#/workspace/file/8665e430-7c78-4853-b6dc-81ca252b327e vào
## PHẦN 2: THIẾT KẾ FIGMA, TRẠNG THÁI MÀN HÌNH & ĐẶC TẢ GIAO DIỆN 
Vào đây đọc và làm giúp tôi theo requiment yêu cầu trong này, số lượng màn hình bạn tự đánh giá dựa trên requiment giúp tôi

## Flow
new-screen: New Lab UI or multi-screen flow from Intent (+ Items). Reference Base is optional (pattern only). If Intent lists N screens/steps, create N Lab frames with shared visual language — do not require Reference clones that do not exist yet.

## Options
- interactive: **yes** — wire working controls (open modal, form state, pagination, search, toggles).
- viewports: **tablet** (~768), **desktop** (~1280), **mobile** (~390) — cover every listed size (one responsive composition and/or Lab artboards per width). Do not desktop-only.

## Items
- ui `Scalably / Card / Item` — Wrap with <div data-figma-component="Scalably / Card / Item">...</div> (220×176px)
- ui `Scalably / Search / Field` — Wrap with <div data-figma-component="Scalably / Search / Field">...</div> (220×36px)
- ui `Scalably / Button / Primary` — Wrap with <div data-figma-component="Scalably / Button / Primary">...</div> (140×36px)

## [AI_MODE: THINKING / DEEP_ARCHITECT]
- **Deep Thinking Mode Active**: BẮT BUỘC đọc kỹ UI Root (`src/cloned-pages/*.png`), `src/design-lab/SCALABLY_REUSE_RULES.md`, phân rã toàn bộ flow/states (Loading/Empty/Error/Success) & chạy Visual QA `scripts/visual-qa-audit.mjs` cho Desktop 1280px + Mobile 390px trước khi báo xong.

## Scalably Style & Tokens (Mandatory for ALL flows)
- **Brand Palette & Color Density**: Cực kỳ ít màu, tối giản, thanh lịch. 90% là nền trắng `#FFFFFF`, viền xám siêu mỏng `#E5E7EB`, chữ `#232323`/`#777E90`. Chỉ dùng DUY NHẤT 1 màu Primary `#36499B` cho CTA chính. Tuyệt đối KHÔNG phối nhiều màu sắc, không dùng badge cầu vồng, không nền icon nhiều màu pastel, không ambient glow.
- **Typography**: Font family `Poppins`, `Noto Sans JP`. KHÔNG lạm dụng font-bold (700) hay chữ to thô. Tiêu đề H1/H2 font-weight 500 (18px–22px), labels 12px–13px, body 13px–14px, helper 12px muted `#777E90`.
- **Geometry & Bo góc (Anti Over-rounded)**: Nút bấm, ô input, OTP boxes bo góc nhỏ gọn `4px–6px` (`rounded` hoặc `rounded-md`). KHÔNG dùng `rounded-xl`, `rounded-2xl` hay pill `rounded-full` cho nút bấm/input. Containers/Cards bo góc `8px–10px` (`rounded-lg`), tối đa `12px` cho modal. Shadow phẳng hoặc `shadow-xs`.
- **Bố cục thoáng đãng & Tối giản**: Không trang trí rườm rà, không thêm hero tags, không sparkles, không lồng card trong card. Chỉ gồm Logo -> Title -> Subtitle -> Form fields -> 1 CTA chính -> link/nút phụ -> Footnote.
- **STEP 0 — BẮT BUỘC MỞ XEM UI ROOT (`src/cloned-pages/*.png`) TRƯỚC KHI CODE**: Dù Brief không chọn Reference base hay chỉ gửi link spec, AI **TUYỆT ĐỐI KHÔNG ĐƯỢC THIẾT KẾ MÙ**. Trước khi viết code UI, phải dùng `read_file` mở xem tối thiểu 1–2 ảnh UI Root cùng phân hệ trong `src/cloned-pages/` (`auth-community-147.png`, `auth-community-project-create-pass.png`, `auth-community-project-pass-detail.png`, `auth-access-limited-cards.png`, `auth-community-settings.png`, `auth-dashboard-147.png`, `auth-community-147-members.png`…) để bám sát 100% ngôn ngữ thị giác, bố cục thẻ/bảng/sidebar/nút bấm của sản phẩm thật.
- **Canonical Project Reuse & Implicit Keep-vs-New Rule (`src/design-lab/SCALABLY_REUSE_RULES.md` + `[SCALABLY_IMPLICIT_GUARDRAILS]`)**: Dù đề bài không liệt kê từng component, **BẮT BUỘC phân tách rõ CÁI NÀO GIỮ vs CÁI NÀO LÀM MỚI**:
  - **PHẢI GIỮ & IMPORT TÁI SỬ DỤNG 100% (KHÔNG tự code lại)**:
    - Shell & Nav: `ScalablyProjectSidebarShell` (`src/design-lab/ScalablyProjectShell.tsx`) hoặc `E2eFlowShell` / `@scalably/ui` `Sidebar`, `Breadcrumb`, `BottomNavigation`, `Drawer`, `DropdownMenu`.
    - Tabs & View Controls: `ScalablyProjectTabs` (`TabItem`, `Tabs`), `ViewToggle`, `Pagination`.
    - Data Display & Surface: `ScalablyProjectCard` (`Card`), `GalleryCard`, `Table` (`TableRoot`, `TableHeader`, `TableRow`, `TableHead`, `TableCell`, `TableEmpty`), `List`/`ListItem`, `Accordion`, `EmptyState`, `Skeleton`, `Avatar`/`AvatarGroup`, `Badge`, `StatusBadge`, `Tag`, `VerifiedBadge`, `Countdown`, `Rating`, `Divider`.
    - Search, Inputs & Controls: `ScalablyProjectSearch` (`SearchInput`), `Button`, `IconButton`, `Input`, `PasswordInput`, `Textarea`, `Select`, `TagInput`, `DatePicker`/`DateInput`, `TimePicker`, `QuantityInput`, `CheckBox`, `Radio`, `Switch`, `OtpInput`/`CodeInput`/`PinInput`, `Slider`, `FileUpload`, `DragableList`.
    - Overlays, Feedback & Media: `LabModal` (`src/design-lab/labPortal.tsx`), `Alert`, `Toast`, `Tooltip`, `Popover`, `ConfirmDialog`, `LoadingSpinner`, `ProgressBar`, `AppLogo`/`Logo`, và **100% icon SVG từ `@scalably/ui`** (xem `SCALABLY_UI_CATALOG.md`).
    - **CẤM TUYỆT ĐỐI**: tự dựng `*Sidebar` mới, `<button>/<input>/<select>/<textarea>` HTML thô, `lucide-react`, inline `[EN | JA]` toggle trong màn hình con (dùng `useLabLocale()`), `md:/lg:` media queries (dùng `useArtboardDevice()`).
  - **ĐƯỢC LÀM MỚI (Sáng tạo trên nền gạch chuẩn)**: cấu trúc nghiệp vụ mới, flow đa bước/trạng thái, domain layout, filter/table columns, preview & tương tác mới — **lắp ghép từ các `@scalably/ui` primitives & `ScalablyProjectShell` ở trên**.
- **Multilingual (EN & JA)**: Scalably serves Japanese & Global users. Support bilingual copy (EN & JA via `useLabLocale()` only, NEVER per-screen locale toggle). Japanese uses Noto Sans JP; English uses Poppins.
- **Forbidden (AI Drift)**: NO rebuilding canonical Sidebar/Card/Tabs/SearchInput, NO `lucide-react`, NO inline `[EN | JA]` header toggles, NO over-colored layouts, NO rainbow badges, NO over-rounded 16px/24px bubbles, NO generic AI purple gradients, NO ambient glows.

## Linked Task / Spec Docs (READ & DECOMPOSE BEFORE CODING)
External URL(s) detected in Brief/Intent — **MANDATORY** workflow before writing UI:
- Link: https://md.is.community/#/workspace/file/8665e430-7c78-4853-b6dc-81ca252b327e
1. **Inspect every link first**: If Figma URL → call Figma MCP (`get_design_context` / `get_metadata` after loading required `figma-design-to-code` skill). If Jira / Notion / GitHub / Google Docs / web spec URL → read via appropriate tool (`search_web` or Chrome `browser` subagent if interactive/authenticated) or ask user if access/login is blocked. **NEVER guess unseen spec requirements.**
2. **Decompose full task pack**: Extract every screen, user role, state (empty/loading/error/success), field validation, and acceptance criteria into a complete `new-screen` flow while keeping Scalably canonical shell (`ScalablyProjectShell.tsx`) & `@scalably/ui` primitives intact.

## Rules
- Read `src/design-lab/SCALABLY_REUSE_RULES.md` + `src/design-lab/SCALABLY_UI_CATALOG.md` BEFORE creating any file.
- Prefer listed `@scalably/ui` when Items name them.
- Work in Lab (`src/design-lab/frames` / forks). Never edit `src/cloned-pages`.
- No Reference base → new Lab frame; still anchor to related Scalably UI patterns.
- New screen/flow: follow Screens (or Intent). Reference Base is optional. Anchor to existing Scalably patterns (cards, tables, buttons, type).
- Read AGENTS.md Product UI parity + Pattern anchoring before designing.
- Multi-variant exploration ("nhiều kiểu / nhiều bản khác nhau"): Must differentiate STRUCTURALLY (wrapper layout, horizontal split vs vertical card vs ticket stub, button placements, information hierarchy) — NEVER reuse the same layout and only swap colors.
- Viewports tablet + desktop + mobile: 1 single responsive component per screen that works seamlessly across all viewports. MUST use 'useArtboardDevice' (src/design-lab/useArtboardDevice.ts) so layout responds to artboard width on Canvas (not window media queries). Multi-column/master-detail layouts must collapse to mobile drill-down with back button on mobile (~390px). Mobile wrapper MUST be w-full max-w-none; side padding must be compact (px-2 to px-3, card p-3 to p-3.5). STRICT MOBILE RULE (~390px): ZERO horizontal scroll (vertical scroll only — NEVER use overflow-x-auto/scroll for tables, tabs, or lists; convert tables to vertical cards and wrap tabs with flex-wrap) and ZERO content outbox or clipping (never mask overflow with overflow-hidden; use min-w-0, flex-wrap, truncate, break-words so 100% of content fits inside 390px width).
- One composition per screen (each Lab frame = one screen); follow playground frontend design rules.

## Done
- Lab frame(s) for Screens / Intent; UI matches Intent + Items; shared visual language across the flow.
- Checked at listed viewports (tablet, desktop, mobile), not desktop-only — verified Mobile (390px) has zero horizontal scroll (scrollWidth <= 390) and zero content outbox/clipping.
- Key controls demoable in Lab (not static-only chrome).
- Do not clear Brief unless asked.
