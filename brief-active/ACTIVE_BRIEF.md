# Design Brief

## Intent
Redesign Creator Dashboard (auth-dashboard) after Fork to Lab. Dense product admin surface: keep stats strip, charts/tables, filters, date range, export, and primary CTAs — full parity. Restyle with Scalably tokens + @scalably/ui (Button, Card, Table, Tabs, Badge, StatusBadge, SearchInput, Avatar). useArtboardDevice for 3 viewports; interactive; EN/JA; Lab frame in registry. Stay close to Reference IA — presentation upgrade, not a new product scope. Designer notes: Redesign Creator Dashboard via Antigravity — full parity restyle

## Flow
redesign-page: Fork Reference→Lab if base listed, then redesign close to the original. Full product parity — do not drop titles, copy, fields, or controls. Apply Brief Items on the existing structure. Prefer one base screen unless Intent asks for a pair.

## Options
- interactive: **yes** — wire working controls (open modal, form state, pagination, search, toggles).
- viewports: **desktop** (~1280), **tablet** (~768), **mobile** (~390) — cover every listed size (one responsive composition and/or Lab artboards per width). Do not desktop-only.

## Base screens
- lab `fork-auth-dashboard-mwur6i8x` · Creator Dashboard · fork
- ref `auth-dashboard` · /en/community/147/dashboard · Creator Dashboard

## Items
- color primary `#36499B`
- color info `#2772F0`
- color text `#232323`
- color muted `#777E90`
- color border `#E6E8EC`
- color surface `#F8FAFF`
- color surface `#FFFFFF`
- color success `#22BC4D`
- ui `Button`
- ui `Card`
- ui `Table`
- ui `Tabs`
- ui `Badge`
- ui `StatusBadge`
- ui `SearchInput`
- ui `Input`
- ui `Avatar`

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
- Reference base present → fork Lab first (Studio **Fork to Lab** / `createFork`), then redesign the fork.
- Redesign = restyle near the original. Full product parity — keep every title, copy, field, and control from the base. Prefer a single base unless Intent asks for a pair.
- Read AGENTS.md Product UI parity + Pattern anchoring before designing.
- Multi-variant exploration ("nhiều kiểu / nhiều bản khác nhau"): Must differentiate STRUCTURALLY (wrapper layout, horizontal split vs vertical card vs ticket stub, button placements, information hierarchy) — NEVER reuse the same layout and only swap colors.
- Viewports desktop + tablet + mobile: 1 single responsive component per screen that works seamlessly across all viewports. MUST use 'useArtboardDevice' (src/design-lab/useArtboardDevice.ts) so layout responds to artboard width on Canvas (not window media queries). Multi-column/master-detail layouts must collapse to mobile drill-down with back button on mobile (~390px). Mobile wrapper MUST be w-full max-w-none; side padding must be compact (px-3 to px-4, card p-3 to p-3.5) to avoid squishing content.
- One composition per screen (each Lab frame = one screen); follow playground frontend design rules.

## Done
- Lab fork or frame exists for the base screen; UI matches Intent + Base screens + Items; parity with base controls/copy.
- Checked at listed viewports (desktop, tablet, mobile), not desktop-only.
- Key controls demoable in Lab (not static-only chrome).
- Do not clear Brief unless asked.
