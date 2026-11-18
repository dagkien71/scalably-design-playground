# Design Brief

## Intent
làm một popup thông báo claim thẻ pass thành công

## Flow
redesign-page: Fork Reference→Lab if base listed, then redesign close to the original. Full product parity — do not drop titles, copy, fields, or controls. Apply Brief Items on the existing structure. Prefer one base screen unless Intent asks for a pair.

## Options
- interactive: **yes** — wire working controls (open modal, form state, pagination, search, toggles).
- viewports: **desktop** (~1280), **mobile** (~390) — cover every listed size (one responsive composition and/or Lab artboards per width). Do not desktop-only.

## Base
- lab `project-detail-v2` · Project Detail v2

## Scalably Style & Tokens (Mandatory for ALL flows)
- **Brand Palette**: Primary `#36499B` (hover `#2E3E84`, soft `#E1EAF8`), Link/Info `#2772F0`, Success `#22BC4D`, Danger `#EA3540`, Surface `#FFFFFF`, Page Bg `#F8FAFF`/`#F2F6FC`, Border `#E6E8EC`, Text `#232323`, Muted `#777E90`.
- **Typography**: Font family `Poppins`, `Noto Sans JP`, sans-serif. Headings font-weight 500, letter-spacing -0.02em. Body text 14px, line-height 150%.
- **Shape & Elevation**: Radius 8px / 12px / 16px (`--lab-radius-sm/md/lg`). Soft shadows `0 4px 16px rgba(3,7,18,0.06)`. Avoid full pill-buttons for primary actions.
- **Components & Modals**: Use `@scalably/ui` (`Button`, `Card`, `Badge`, `Tabs`, `Table`). For all popups/modals in Lab, ALWAYS use `LabModal` (`src/design-lab/labPortal.tsx`) — never bare Modal.
- **Forbidden (AI Drift)**: NO generic purple/indigo AI themes, NO neon glows, NO marketing hero banners on product screens.

## Rules
- Prefer listed `@scalably/ui` when Items name them.
- Work in Lab (`src/design-lab/frames` / forks). Never edit `src/cloned-pages`.
- No Reference base → new Lab frame; still anchor to related Scalably UI patterns.
- Redesign = restyle near the original. Full product parity — keep every title, copy, field, and control from the base. Prefer a single base unless Intent asks for a pair.
- Read AGENTS.md Product UI parity + Pattern anchoring before designing.
- Viewports desktop + mobile: responsive layout that works at each listed width (verify in Lab Size presets).
- One composition per screen (each Lab frame = one screen); follow playground frontend design rules.

## Done
- UI visible in Lab; matches Intent + Base; patterns anchored to Scalably UI.
- Checked at listed viewports (desktop, mobile), not desktop-only.
- Key controls demoable in Lab (not static-only chrome).
- Do not clear Brief unless asked.
