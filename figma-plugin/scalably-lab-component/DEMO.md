# Demo: Lab Screen → Figma Frame + synced Instances

Goal: Export a **full Lab screen**. Chrome becomes a Figma Frame (SVG). Every
element marked `data-figma-component` becomes an **Instance** of the existing
Main (same sync as the 4 demo screens). Edit Main → Instances update.

## Install plugin (once)

1. Open **Figma Desktop** → open a design file
2. **Plugins → Development → Import plugin from manifest…**
3. Pick: `figma-plugin/scalably-lab-component/manifest.json`
4. Run: **Plugins → Development → Scalably Lab → Figma Component**

## Screen + Instances flow

File: [Scalably UI · 10 Components Visual](https://www.figma.com/design/rLNqaRqGeaRIEKvY6pNdNx/)  
Main: `Scalably / Button / Primary` (node `6:20`) on page `Demo · 1 Component → 4 Screens`.

> **Ctrl+V JSON lên canvas Figma = FAIL.** Canvas chỉ nhận SVG. JSON phải vào **plugin panel**.

1. Lab → open frame **Figma Sync · Button Primary** (`#lab/figma-sync-button`).
2. **Export Figma → Copy Screen + Instances (plugin)**  
   JSON kind `scalably-lab-figma-screen`: full SVG + `instances[]` (node `6:20`, x/y/label).
3. Figma Desktop → run plugin → **Paste from clipboard** → **Create Screen / Instance**.
4. Result: 1 Frame (screen) + N Instances of Main.
5. Edit Main fill → all Instances on this screen (and the 4 demos) update.

Mark any Lab button:

```tsx
<div data-figma-component="Scalably / Button / Primary" data-figma-label="Claim Pass">
  <Button>Claim Pass</Button>
</div>
```

Map lives in `src/design-lab/figmaComponentMap.ts` (`FIGMA_COMPONENTS_BY_NAME`).

## What “sync” means

| Action | Result |
|--------|--------|
| Lab export with `data-figma-component` | Frame + Instances linked to Main |
| Edit Main in Figma | All Instances update |
| Plain SVG copy (Ctrl+V canvas) | Flat vectors — **no** Instance sync |
| Lab code change | Does **not** auto-rewrite Figma Main |

`@scalably/ui` in Lab is visual parity — Figma linkage is via `componentNodeId` / name.
