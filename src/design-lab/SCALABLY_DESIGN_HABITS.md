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
- Component & Asset reuse: **BẮT BUỘC 100%** sử dụng component và icon từ `@scalably/ui` theo hướng dẫn tại [`SCALABLY_UI_CATALOG.md`](SCALABLY_UI_CATALOG.md).
  - **CẤM HOÀN TOÀN** viết thẻ `<button>`, `<input>`, `<select>`, `<textarea>` thô. Bắt buộc dùng `Button`, `Input`, `OtpInput`, `CheckBox`, `Switch`...
  - **CẤM HOÀN TOÀN** import icon từ thư viện ngoài (`lucide-react`) khi `@scalably/ui` đã có sẵn hơn 120+ SVG icons (`LineIcon`, `GoogleIcon`, `CheckIcon`, `CloseIcon`, `FlagJaIcon`, `FlagEnIcon`, `ArrowLeftIcon`, v.v.).
- Radius (Gọn gàng, thanh thoát, KHÔNG bo tròn quá mức):
  - Buttons, Inputs & OTP boxes: **4px–6px** (`rounded-md`). Tuyệt đối tránh `rounded-xl`, `rounded-2xl` hay `rounded-full` dạng viên thuốc.
  - Containers & Panels: **8px–10px** (`rounded-lg`), tối đa `12px` cho modal. Không dùng `rounded-2xl` (16px) hay `rounded-3xl` gây cảm giác bầu bĩnh trẻ con.
- Low-color density (Cực kỳ ít màu, đơn sắc thanh lịch): 90% diện tích là nền trắng `#FFFFFF`, viền xám mỏng `#E6E8EC`/`#E5E7EB`, chữ `#232323` và `#777E90`. Chỉ dùng DUY NHẤT 1 màu nhấn Primary `#36499B` cho CTA chính. Không dùng badge cầu vồng, không nền icon nhiều màu pastel.
- Shadow: Flat hoặc siêu nhẹ (`shadow-xs` / `0 1px 3px rgba(0,0,0,0.04)`). Không đổ bóng đậm, không neon/ambient glow.

## Composition habits (product screens)

1. **One job per screen** — Settings = account management; list = browse/filter; detail = one entity.
2. **Sticky compact header** (~56px) with context label (community / Account), not a marketing hero.
3. **Page title block**: one H1 + one short support line — then content. No stat strips in the first fold.
4. **White panels** with `1px` `#E6E8EC` borders — cards are for **interaction groups**, not decoration.
5. **Row patterns** (Settings / lists): label + value + `Edit` / `Connect` outline button on the right.
6. **Primary CTA** = filled `#36499B`; secondary = outline or primary-soft.
7. **Tabs** via `@scalably/ui` `TabItem` / `Tabs` — underline/product tabs, not pill clusters.
8. **Modals** = `LabModal` only (stay inside artboard). Confirm destructive actions.
9. **Loading** = `LoadingSpinner` in the content area (not full-studio overlay).
10. **Interactive Brief** → real state (search, pagination, toggles, forms). Visual-only if interactive=no.
11. **Mobile padding & wrapper efficiency** — Mobile screens (~390px) có diện tích rất hạn hẹp. Tuyệt đối tránh sai wrapper và không dùng padding 2 bên quá nhiều:
    - Wrapper: luôn dùng `w-full max-w-none` trên mobile (không dùng `max-w-6xl` hay fixed width).
    - Outer padding: chỉ dùng `px-3` (12px) hoặc tối đa `px-4` (16px). CẤM dùng `px-6` hay `px-8`.
    - Inner card padding: `p-3` hoặc `p-3.5` (12px–14px). CẤM dùng `p-6` hay `p-8` trong card.
    - Tránh lồng Card trong Card gây mất diện tích nội dung lõi.
    - Gaps: giảm xuống `gap-2.5` – `gap-3.5` và `space-y-3`.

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

## Implementation checklist

- [ ] CSS variables from `.design-lab-root` / `tokens.css` (or Brief colors mapped onto them)
- [ ] `@scalably/ui` components listed in Brief Items
- [ ] `LabModal` for dialogs; `lockScroll={false}` already in LabModal
- [ ] Registered in `registry.ts`; work under `src/design-lab/frames/`
- [ ] Desktop + narrow artboard readable (container / stack)
- [ ] LIVE: `LAB_STATUS` generating → ready; HMR; no F5 ask

## After build — self-test

Open Design Lab artboard, exercise every control, compare to Reference clone IA + this palette.
Stop only when it reads as **Scalably product**, not a generic AI mock.
