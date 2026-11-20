# Design Brief

## Intent
thiết kế cho tôi ba bản popup claim pass khác nhau

## Flow
ui-component: Component-only design: Focus EXCLUSIVELY on coding the requested UI component/popup itself. Do NOT code a full page, mock background, or fake dashboard around it. Render the component centered on a clean canvas with interactive states (open/close/variants). Register in registry.ts with group: "components".

## Options
- interactive: **yes** — wire working controls (open modal, form state, pagination, search, toggles).
- viewports: **desktop** (~1280), **mobile** (~390) — cover every listed size (one responsive composition and/or Lab artboards per width). Do not desktop-only.

## Base
- lab `claim-pass-modal` · Claim Pass Popup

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
- UI Component / Modal: Focus EXCLUSIVELY on coding the component/popup itself. Do NOT code a full page, mock background, or fake dashboard around it. Render the component directly in the center with interactive controls (open/close/variants).
- Read AGENTS.md Product UI parity + Pattern anchoring before designing.
- Multi-variant exploration ("nhiều kiểu / nhiều bản khác nhau"): Must differentiate STRUCTURALLY (wrapper layout, horizontal split vs vertical card vs ticket stub, button placements, information hierarchy) — NEVER reuse the same layout and only swap colors.
- Viewports desktop + mobile: responsive layout that works at each listed width (verify in Lab Size presets).
- One composition per screen (each Lab frame = one screen); follow playground frontend design rules.

## Done
- Isolated component/modal in Lab registered with group: 'components'; focused purely on the component (no fake surrounding page); interactive states working; matches Intent + Base.
- Checked at listed viewports (desktop, mobile), not desktop-only.
- Key controls demoable in Lab (not static-only chrome).
- Do not clear Brief unless asked.
