# Agent notes — Scalably Design Playground

## Design Brief (core handoff)

Designers collect intent into a **Design Brief** (not a shopping cart): colors, `@scalably/ui` components, page/frame roots, images, notes, and a flow recipe.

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
4. **Base `ref \`pageId\``:** fork into Lab first (Studio **Fork to Lab** / `createFork`), then redesign the fork — not the frozen clone.
5. **Options `interactive`:** if **yes**, wire working controls (modal/form/pagination/search). If **no**, visual mock is enough.
6. If Brief is empty, ask the designer to fill Intent / items instead of guessing.
7. **Scalably look:** read [`src/design-lab/SCALABLY_DESIGN_HABITS.md`](src/design-lab/SCALABLY_DESIGN_HABITS.md) + [`tokens.css`](src/design-lab/tokens.css) before painting. Product screens ≠ marketing landings.

### Prompt history = Brief was copied (not “start” yet)

Copy AI from the Brief tray writes:

- [`brief-active/PROMPT_HISTORY.json`](brief-active/PROMPT_HISTORY.json) — rolling log
- [`brief-active/PROMPT_LATEST.json`](brief-active/PROMPT_LATEST.json) — head signal (`queued` → `active` → `done`)

`queued` = designer only copied — **do not** treat Studio skeleton as already running.

If the paste contains `BRIEF_SIGNAL` / `PROMPT_ID: ph-…`, or `PROMPT_LATEST` is `queued`/`active`, treat this turn as a Brief UI job.

### Live Design Lab (no F5)

1. **When you start:** write [`brief-active/LAB_STATUS.json`](brief-active/LAB_STATUS.json) `{ "status":"generating", "frameId":"gen-…" }` (use `generatingFrameId` from PROMPT_LATEST if present). Studio then shows the % skeleton and opens Design.
2. **First paint fast:** create/register a real Lab frame under `src/design-lab/frames/` + `registry.ts` (HMR — no F5).
3. **When ready:**

```json
{ "status": "ready", "frameId": "your-lab-frame-id", "message": "Done" }
```

Studio fades UI in at the skeleton slot and marks the prompt history entry `done`.
