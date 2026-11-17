# Design Brief

## Flow
redesign-page: Fork Reference→Lab if base listed, then redesign. Keep product intent.

## Options
- interactive: **yes** — wire working controls (open modal, form state, pagination, search, toggles).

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
- One composition per screen; follow playground frontend design rules.

## Done
- Lab fork or frame exists for the base screen; UI matches Base + Items.
- Key flows demoable in Lab (not static-only chrome).
- Do not clear Brief unless asked.
