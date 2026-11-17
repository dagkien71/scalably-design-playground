# Design Lab

Figma-like preview for **new** Scalably UI. Frozen clones stay in `src/cloned-pages/` — **never edit them for redesign work**.

## Workflow

1. Studio tab **Lab** (not Reference)
2. Prompt AI, e.g.  
   `Tạo frame Checkout v2 trong design-lab, dùng tokens Scalably, referencePageId=auth-community-checkout`
3. AI adds:
   - `src/design-lab/frames/YourFrame.tsx`
   - entry in `src/design-lab/registry.ts`
4. Artboard **Size** presets (Fluid / 1440 / 1280 / 1024 / 768 / 430 / 390 / 360), custom width, zoom
5. **Inspect** — click element → tự copy `#id` hoặc `.class` (toast gọn, không panel)

## Rules for AI

- Read `DESIGN_SYSTEM.md` + `src/design-lab/tokens.css` before designing
- Use `.lab-*` helpers / CSS variables — keep brand blue `#36499B`, Poppins
- Do **not** invent purple-on-white / cream+serif defaults
- Do **not** modify `cloned-pages/`
- Version frames as `v1`, `v2` via `version` field (new file if major rethink)

## Hash

- Lab: `#lab/welcome`, `#lab/tokens-showcase`, …
- Reference: existing `#community-147`, …
