# Design Brief

## Flow
redesign-page: Fork Reference→Lab if base listed, then redesign close to the original. Full product parity — do not drop titles, copy, fields, or controls. Apply Brief Items on the existing structure. Prefer one base screen unless Intent asks for a pair.

## Options
- interactive: **yes** — wire working controls (open modal, form state, pagination, search, toggles).
- viewports: **desktop** (~1280), **mobile** (~390) — cover every listed size (one responsive composition and/or Lab artboards per width). Do not desktop-only.

## Base
- ref `auth-settings` · /en/profile/camtu187?tab=settings · Account Settings

## Items
- color primary `#36499B`
- color info `#2772F0`
- color surface `#FFFFFF`
- color primary `#18181B`
- ui `Button`
- ui `Tabs`
- ui `TabItem`
- color primary `#059669`
- ui `Card`
- ui `AvatarGroup`
- ui `LoadingSpinner`
- ui `Modal`

## Rules
- Prefer listed `@scalably/ui` when Items name them.
- Work in Lab (`src/design-lab/frames` / forks). Never edit `src/cloned-pages`.
- Reference base present → fork Lab first (Studio **Fork to Lab** / `createFork`), then redesign the fork.
- Redesign = restyle near the original. Full product parity — keep every title, copy, field, and control from the base. Prefer a single base unless Intent asks for a pair.
- Read AGENTS.md Product UI parity + Pattern anchoring before designing.
- Viewports desktop + mobile: responsive layout that works at each listed width (verify in Lab Size presets).
- One composition per screen (each Lab frame = one screen); follow playground frontend design rules.

## Done
- Lab fork or frame exists for the base screen; UI matches Base + Items; parity with base controls/copy.
- Checked at listed viewports (desktop, mobile), not desktop-only.
- Key controls demoable in Lab (not static-only chrome).
- Do not clear Brief unless asked.
