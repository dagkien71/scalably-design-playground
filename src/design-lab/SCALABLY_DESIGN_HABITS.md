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
- Titles: weight **500**, `letter-spacing: -0.02em`, ~20–28px.
- Body: **14px**, line-height ~150%, muted for support copy.
- Radius: **8 / 12 / 16** (`--lab-radius-sm/md/lg`). Avoid `rounded-full` pills for primary chrome.
- Shadow: soft only (`0 4px 16px rgba(3,7,18,0.06)`). No multi-layer glow.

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
