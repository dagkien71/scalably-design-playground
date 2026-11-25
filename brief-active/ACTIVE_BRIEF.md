# Design Brief

## Intent
Thiết kế flow Check-in Pass 3 màn (new-screen) — RUN rf5du: 1) Scan QR / nhập mã 2) Confirm guest + pass info 3) Done / ticket ready. UI Scalably product, @scalably/ui, EN/JA, primary #36499B. Interactive, 3 viewport (desktop/tablet/mobile), useArtboardDevice. BẮT BUỘC tạo frameId MỚI: flow-checkin-scan-rf5du, flow-checkin-confirm-rf5du, flow-checkin-done-rf5du; group: flow:check-in-rf5du. CỨNG — OUTPUT PHẢI TỰ CODE MỚI: Intent/input có thể giống lần demo trước, nhưng JSX/layout lần này PHẢI viết fresh (composition khác rõ). CẤM clone/copy-paste/rename từ FlowCheckin*Frame / checkinFlow*Shared / CheckinSidebarFlowKit của run cũ. CẤM chỉ đổi id/tag rồi tái dùng cùng markup. Vẫn Scalably tokens + @scalably/ui (pattern language), nhưng cấu trúc UI lần này phải khác lần trước (vd: split panel vs stacked sheet vs ticket stub vs denser desk table). Sidebar-first trên web; Title/Back trong content; không sticky page header + Logo; không stepper. Back: ghost text đen #232323, không border, ArrowLeftIcon + Back/戻る.

## Flow
new-screen: New Lab UI or multi-screen flow from Intent (+ Items). Reference Base is optional (pattern only). If Intent lists N screens/steps, create N Lab frames with shared visual language — do not require Reference clones that do not exist yet.

## Options
- interactive: **yes** — wire working controls (open modal, form state, pagination, search, toggles).
- viewports: **desktop** (~1280), **tablet** (~768), **mobile** (~390) — cover every listed size (one responsive composition and/or Lab artboards per width). Do not desktop-only.

## Screens
- 1. Check-in · Scan · rf5du
- 2. Check-in · Confirm · rf5du
- 3. Check-in · Done · rf5du

## Items
- color info `#2772F0`
- ui `Input`
- color primary `#36499B`
- ui `Badge`

## Scalably Style & Tokens (Mandatory for ALL flows)
- **Brand Palette & Color Density**: Cực kỳ ít màu, tối giản, thanh lịch. 90% là nền trắng `#FFFFFF`, viền xám siêu mỏng `#E5E7EB`, chữ `#232323`/`#777E90`. Chỉ dùng DUY NHẤT 1 màu Primary `#36499B` cho CTA chính. Tuyệt đối KHÔNG phối nhiều màu sắc, không dùng badge cầu vồng, không nền icon nhiều màu pastel, không ambient glow.
- **Typography**: Font family `Poppins`, `Noto Sans JP`. KHÔNG lạm dụng font-bold (700) hay chữ to thô. Tiêu đề H1/H2 font-weight 500 (18px–22px), labels 12px–13px, body 13px–14px, helper 12px muted `#777E90`.
- **Geometry & Bo góc (Anti Over-rounded)**: Nút bấm, ô input, OTP boxes bo góc nhỏ gọn `4px–6px` (`rounded` hoặc `rounded-md`). KHÔNG dùng `rounded-xl`, `rounded-2xl` hay pill `rounded-full` cho nút bấm/input. Containers/Cards bo góc `8px–10px` (`rounded-lg`), tối đa `12px` cho modal. Shadow phẳng hoặc `shadow-xs`.
- **Bố cục thoáng đãng & Tối giản**: Không trang trí rườm rà, không thêm hero tags, không sparkles, không lồng card trong card. Chỉ gồm Logo -> Title -> Subtitle -> Form fields -> 1 CTA chính -> link/nút phụ -> Footnote.
- **Components & Asset Reuse (BẮT BUỘC DÙNG `@scalably/ui`)**: Tra cứu `src/design-lab/SCALABLY_UI_CATALOG.md`. TUYỆT ĐỐI CẤM dùng thẻ `<button>`, `<input>`, `<select>`, `<textarea>` thô. BẮT BUỘC 100% dùng `Button`, `Input`, `OtpInput`, `CodeInput`, `CheckBox`, `Switch`, `Badge`, `Logo` từ `@scalably/ui`. TUYỆT ĐỐI CẤM import icon từ `lucide-react` khi `@scalably/ui` đã có sẵn hơn 120+ SVG icons (`LineIcon`, `GoogleIcon`, `CheckIcon`, `CloseIcon`, `FlagJaIcon`, `FlagEnIcon`, `ArrowLeftIcon`, v.v.). Dùng `LabModal` (`src/design-lab/labPortal.tsx`) cho overlays.
- **Multilingual (EN & JA)**: Scalably serves Japanese & Global users. Support bilingual copy (EN & JA dictionary/toggle). Japanese uses Noto Sans JP; English uses Poppins.
- **Forbidden (AI Drift)**: NO over-colored layouts, NO rainbow badges, NO over-rounded 16px/24px bubbles, NO generic AI purple gradients, NO ambient glows.

## Rules
- Prefer listed `@scalably/ui` when Items name them.
- Work in Lab (`src/design-lab/frames` / forks). Never edit `src/cloned-pages`.
- No Reference base → new Lab frame; still anchor to related Scalably UI patterns.
- New flow: **3 Screens** listed — create one Lab frame per Screen (shared language). Reference Base is optional pattern only.
- Read AGENTS.md Product UI parity + Pattern anchoring before designing.
- Multi-variant exploration ("nhiều kiểu / nhiều bản khác nhau"): Must differentiate STRUCTURALLY (wrapper layout, horizontal split vs vertical card vs ticket stub, button placements, information hierarchy) — NEVER reuse the same layout and only swap colors.
- Viewports desktop + tablet + mobile: 1 single responsive component per screen that works seamlessly across all viewports. MUST use 'useArtboardDevice' (src/design-lab/useArtboardDevice.ts) so layout responds to artboard width on Canvas (not window media queries). Multi-column/master-detail layouts must collapse to mobile drill-down with back button on mobile (~390px). Mobile wrapper MUST be w-full max-w-none; side padding must be compact (px-2 to px-3, card p-3 to p-3.5). STRICT MOBILE RULE (~390px): ZERO horizontal scroll (vertical scroll only — NEVER use overflow-x-auto/scroll for tables, tabs, or lists; convert tables to vertical cards and wrap tabs with flex-wrap) and ZERO content outbox or clipping (never mask overflow with overflow-hidden; use min-w-0, flex-wrap, truncate, break-words so 100% of content fits inside 390px width).
- One composition per screen (each Lab frame = one screen); follow playground frontend design rules.

## Done
- 3 Lab frames (one per Screen); UI matches Intent + Items; shared visual language.
- Checked at listed viewports (desktop, tablet, mobile), not desktop-only — verified Mobile (390px) has zero horizontal scroll (scrollWidth <= 390) and zero content outbox/clipping.
- Key controls demoable in Lab (not static-only chrome).
- Do not clear Brief unless asked.
- Optional LAB_STATUS `connectors`: element→element anchors `{ from:{frameId,selector,xPct,yPct}, to:{…}, label? }` (not whole-page links).
