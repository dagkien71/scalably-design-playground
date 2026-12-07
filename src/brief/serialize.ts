import {
  BRIEF_FLOW_META,
  BRIEF_VIEWPORT_META,
  normalizeBriefFlow,
  normalizeBriefScreens,
  normalizeBriefThinkingMode,
  normalizeBriefViewports,
  type BriefItem,
  type DesignBrief
} from './types'
import { briefImageFilename } from './imageDb'

/** Intent quá mỏng → AI phải đoán scope. */
export function isWeakBriefIntent(intent: string): boolean {
  const t = intent.trim()
  if (!t) return true
  if (t.length < 24) return true
  return /^(làm lại( giúp)?|redo( it)?|fix|help|please (redo|fix)|update( ui)?)\.?$/i.test(t)
}

/** Drop boilerplate detail that only wastes tokens. */
function usefulDetail(detail: string | undefined, ...echo: string[]): string {
  const d = (detail || '').trim()
  if (!d) return ''
  const noise = /^(scalably palette|base screen from reference|from reference|from lab|@scalably\/ui)$/i
  if (noise.test(d)) return ''
  if (echo.some((e) => e && e.trim().toLowerCase() === d.toLowerCase())) return ''
  return d
}

function colorLine(item: Extract<BriefItem, { kind: 'color' }>): string {
  const role = item.role || (item.title && !item.title.startsWith('#') ? item.title : '')
  const use = usefulDetail(item.detail, role, item.title, item.hex)
  if (role && use) return `- color ${role} \`${item.hex}\` — ${use}`
  if (role) return `- color ${role} \`${item.hex}\``
  return `- color \`${item.hex}\`${use ? ` — ${use}` : ''}`
}

function componentLine(item: Extract<BriefItem, { kind: 'component' }>): string {
  const use = usefulDetail(item.detail, item.componentName, item.title)
  return `- ui \`${item.componentName}\`${use ? ` — ${use}` : ''}`
}

function itemLine(item: BriefItem): string {
  switch (item.kind) {
    case 'goal':
      return `- goal: ${item.title}${item.detail ? ` — ${item.detail}` : ''}`
    case 'color':
      return colorLine(item)
    case 'component':
      return componentLine(item)
    case 'page':
      return `- ref \`${item.pageId}\`${item.route ? ` · ${item.route}` : ''} · ${item.title}`
    case 'frame':
      return `- lab \`${item.frameId}\` · ${item.title}`
    case 'image': {
      const local =
        item.src.startsWith('idb:') ||
        item.src.startsWith('blob:') ||
        item.src.startsWith('data:')
      const diskPath =
        item.workspacePath ||
        (local ? `brief-active/images/${briefImageFilename(item.id, item.title)}` : '')
      const srcLabel = diskPath || item.src
      // Never echo stale "missing / prefer public URL" hints when a disk path exists —
      // those confused designers into thinking image→design was broken.
      const rawDetail = (item.detail || '')
        .replace(/\s*\(image missing from local store\)/gi, '')
        .replace(/\s*Prefer a public URL[^.]*(?:\.|$)/gi, '')
        .replace(/\s*Large image \(session blob\)\.?/gi, '')
        .trim()
      const detail =
        diskPath
          ? rawDetail || 'Local reference — AI must read_file this path before coding.'
          : rawDetail
      return `- image ${item.alt || item.title}: ${srcLabel}${detail ? ` — ${detail}` : ''}`
    }
    case 'token':
      return `- token \`${item.tokenKey}\`=\`${item.tokenValue}\``
    case 'link':
      return `- link ${item.title}: ${item.url}`
    case 'note':
      return `- note: ${item.title}${item.detail ? ` — ${item.detail}` : ''}`
  }
}

function orderedItems(brief: DesignBrief): BriefItem[] {
  const usable = brief.items.filter((i) => i.kind !== 'note')
  const pinned = usable.filter((i) => i.pinned)
  const rest = usable.filter((i) => !i.pinned)
  return [...pinned, ...rest]
}

const URL_EXTRACT_RE = /https?:\/\/[^\s)>"'\]]+/gi

function extractBriefLinks(brief: DesignBrief, ordered: BriefItem[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  const add = (raw: string) => {
    const cleaned = raw.trim().replace(/[.,;:!?]+$/, '')
    if (!cleaned || seen.has(cleaned)) return
    seen.add(cleaned)
    out.push(cleaned)
  }
  for (const item of ordered) {
    if (item.kind === 'link') add(item.url)
  }
  for (const match of brief.intent.matchAll(URL_EXTRACT_RE)) {
    if (match[0]) add(match[0])
  }
  return out
}

/** Compact markdown Brief — only sections that have content (no empty Intent noise). */
export function serializeBriefMarkdown(brief: DesignBrief): string {
  const flowId = normalizeBriefFlow(brief.flow)
  const flow = BRIEF_FLOW_META[flowId]
  const thinkingMode = normalizeBriefThinkingMode(brief.thinkingMode)
  const ordered = orderedItems(brief)
  const bases = ordered.filter((i) => i.kind === 'page' || i.kind === 'frame')
  const rest = ordered.filter((i) => i.kind !== 'page' && i.kind !== 'frame')
  const hasRef = bases.some((i) => i.kind === 'page')
  const hasImages = ordered.some((i) => i.kind === 'image')
  const externalLinks = extractBriefLinks(brief, ordered)
  const intent = brief.intent.trim()
  const interactive = Boolean(brief.interactive)

  const lines: string[] = ['# Design Brief', '']

  if (intent) {
    lines.push('## Intent', intent, '')
  }

  lines.push('## Flow', `${flowId}: ${flow.promptLead}`, '')

  const viewports = normalizeBriefViewports(brief.viewports)
  const optionLines: string[] = []
  if (interactive) {
    optionLines.push(
      '- interactive: **yes** — wire working controls (open modal, form state, pagination, search, toggles).'
    )
  }
  if (viewports.length) {
    const labels = viewports
      .map((v) => `**${v}** (${BRIEF_VIEWPORT_META[v].labHint})`)
      .join(', ')
    optionLines.push(
      viewports.length > 1
        ? `- viewports: ${labels} — cover every listed size (one responsive composition and/or Lab artboards per width). Do not desktop-only.`
        : `- viewports: ${labels} — optimize for this size.`
    )
  }
  if (optionLines.length) {
    lines.push('## Options', ...optionLines, '')
  }

  const screens = normalizeBriefScreens(brief.screens)
  if (screens.length) {
    lines.push('## Screens')
    screens.forEach((title, i) => {
      lines.push(`- ${i + 1}. ${title}`)
    })
    lines.push('')
  }

  if (brief.targetSlot) {
    lines.push(
      `## Target Slot: ${brief.targetSlot.title} (${brief.targetSlot.width}×${brief.targetSlot.height})`,
      '- **QUY TẮC BẮT BUỘC KHI CÓ TARGET SLOT (PRESERVE BASE & GENERATE NEW FRAME)**:',
      '  - Người dùng đã chỉ định Slot mục tiêu riêng trên Canvas để chứa phiên bản mới.',
      '  - **BẢN GỐC PHẢI GIỮ NGUYÊN 100%**: Mọi màn hình Base trong Brief chỉ dùng làm bản mẫu/tham khảo. Tuyệt đối KHÔNG sửa đè lên file component cũ của Base.',
      '  - **TẠO COMPONENT MỚI**: Tạo file frame mới độc lập (ví dụ: `<Name>V3Frame.tsx` hoặc `<Name>MobileFrame.tsx`), đăng ký vào `src/design-lab/registry.ts` với id mới.',
      '  - Ghi `LAB_STATUS.json` với `frameId` là id mới tạo đó để Studio gắn kết quả vào đúng tọa độ của Slot.',
      ''
    )
  }

  const multiBase = bases.length > 1

  if (bases.length) {
    lines.push(multiBase ? '## Base screens' : '## Base')
    for (const b of bases) lines.push(itemLine(b))
    lines.push('')
  }

  if (rest.length) {
    lines.push('## Items', rest.map(itemLine).join('\n'), '')
  }

  const matchBits = [
    intent ? 'Intent' : null,
    bases.length ? (multiBase ? 'Base screens' : 'Base') : null,
    rest.length ? 'Items' : null
  ].filter(Boolean)
  const matchLabel = matchBits.length ? matchBits.join(' + ') : 'Brief'

  lines.push(
    thinkingMode === 'fast'
      ? [
          '## [AI_MODE: FAST / NO_THINKING]',
          '- **Fast / Direct Mode Active**: Nhiệm vụ sửa/tạo nhanh UI nhỏ — KHÔNG dành nhiều bước đọc doc/planning dài dòng và BỎ QUA vòng chạy Playwright/Puppeteer Visual QA tự động.',
          '- Thực hiện sửa trực tiếp trong `src/design-lab/frames/` (dùng `@scalably/ui`, `ScalablyProjectShell.tsx`, `#36499B` / `#E6E8EC`, 0 `<button>/<input>/<select>/<textarea>` thô, 0 `lucide-react`, Mobile 390px không scroll ngang), chạy nhanh `npx tsc -p . --noEmit` rồi báo hoàn tất ngay.',
          ''
        ].join('\n')
      : [
          '## [AI_MODE: THINKING / DEEP_ARCHITECT]',
          '- **Deep Thinking Mode Active**: BẮT BUỘC đọc kỹ UI Root (`src/cloned-pages/*.png`), `src/design-lab/SCALABLY_REUSE_RULES.md`, phân rã toàn bộ flow/states (Loading/Empty/Error/Success) & chạy Visual QA `scripts/visual-qa-audit.mjs` cho Desktop 1280px + Mobile 390px trước khi báo xong.',
          ''
        ].join('\n'),
    '## Scalably Style & Tokens (Mandatory for ALL flows)',
    '- **Brand Palette & Color Density**: Cực kỳ ít màu, tối giản, thanh lịch. 90% là nền trắng `#FFFFFF`, viền xám siêu mỏng `#E5E7EB`, chữ `#232323`/`#777E90`. Chỉ dùng DUY NHẤT 1 màu Primary `#36499B` cho CTA chính. Tuyệt đối KHÔNG phối nhiều màu sắc, không dùng badge cầu vồng, không nền icon nhiều màu pastel, không ambient glow.',
    '- **Typography**: Font family `Poppins`, `Noto Sans JP`. KHÔNG lạm dụng font-bold (700) hay chữ to thô. Tiêu đề H1/H2 font-weight 500 (18px–22px), labels 12px–13px, body 13px–14px, helper 12px muted `#777E90`.',
    '- **Geometry & Bo góc (Anti Over-rounded)**: Nút bấm, ô input, OTP boxes bo góc nhỏ gọn `4px–6px` (`rounded` hoặc `rounded-md`). KHÔNG dùng `rounded-xl`, `rounded-2xl` hay pill `rounded-full` cho nút bấm/input. Containers/Cards bo góc `8px–10px` (`rounded-lg`), tối đa `12px` cho modal. Shadow phẳng hoặc `shadow-xs`.',
    '- **Bố cục thoáng đãng & Tối giản**: Không trang trí rườm rà, không thêm hero tags, không sparkles, không lồng card trong card. Chỉ gồm Logo -> Title -> Subtitle -> Form fields -> 1 CTA chính -> link/nút phụ -> Footnote.',
    ...(thinkingMode === 'thinking'
      ? [
          '- **STEP 0 — BẮT BUỘC MỞ XEM UI ROOT (`src/cloned-pages/*.png`) TRƯỚC KHI CODE**: Dù Brief không chọn Reference base hay chỉ gửi link spec, AI **TUYỆT ĐỐI KHÔNG ĐƯỢC THIẾT KẾ MÙ**. Trước khi viết code UI, phải dùng `read_file` mở xem tối thiểu 1–2 ảnh UI Root cùng phân hệ trong `src/cloned-pages/` (`auth-community-147.png`, `auth-community-project-create-pass.png`, `auth-community-project-pass-detail.png`, `auth-access-limited-cards.png`, `auth-community-settings.png`, `auth-dashboard-147.png`, `auth-community-147-members.png`…) để bám sát 100% ngôn ngữ thị giác, bố cục thẻ/bảng/sidebar/nút bấm của sản phẩm thật.',
          '- **Canonical Project Reuse & Implicit Keep-vs-New Rule (`src/design-lab/SCALABLY_REUSE_RULES.md` + `[SCALABLY_IMPLICIT_GUARDRAILS]`)**: Dù đề bài không liệt kê từng component, **BẮT BUỘC phân tách rõ CÁI NÀO GIỮ vs CÁI NÀO LÀM MỚI**:',
          '  - **PHẢI GIỮ & IMPORT TÁI SỬ DỤNG 100% (KHÔNG tự code lại)**:',
          '    - Shell & Nav: `ScalablyProjectSidebarShell` (`src/design-lab/ScalablyProjectShell.tsx`) hoặc `E2eFlowShell` / `@scalably/ui` `Sidebar`, `Breadcrumb`, `BottomNavigation`, `Drawer`, `DropdownMenu`.',
          '    - Tabs & View Controls: `ScalablyProjectTabs` (`TabItem`, `Tabs`), `ViewToggle`, `Pagination`.',
          '    - Data Display & Surface: `ScalablyProjectCard` (`Card`), `GalleryCard`, `Table` (`TableRoot`, `TableHeader`, `TableRow`, `TableHead`, `TableCell`, `TableEmpty`), `List`/`ListItem`, `Accordion`, `EmptyState`, `Skeleton`, `Avatar`/`AvatarGroup`, `Badge`, `StatusBadge`, `Tag`, `VerifiedBadge`, `Countdown`, `Rating`, `Divider`.',
          '    - Search, Inputs & Controls: `ScalablyProjectSearch` (`SearchInput`), `Button`, `IconButton`, `Input`, `PasswordInput`, `Textarea`, `Select`, `TagInput`, `DatePicker`/`DateInput`, `TimePicker`, `QuantityInput`, `CheckBox`, `Radio`, `Switch`, `OtpInput`/`CodeInput`/`PinInput`, `Slider`, `FileUpload`, `DragableList`.',
          '    - Overlays, Feedback & Media: `LabModal` (`src/design-lab/labPortal.tsx`), `Alert`, `Toast`, `Tooltip`, `Popover`, `ConfirmDialog`, `LoadingSpinner`, `ProgressBar`, `AppLogo`/`Logo`, và **100% icon SVG từ `@scalably/ui`** (xem `SCALABLY_UI_CATALOG.md`).',
          '    - **CẤM TUYỆT ĐỐI**: tự dựng `*Sidebar` mới, `<button>/<input>/<select>/<textarea>` HTML thô, `lucide-react`, inline `[EN | JA]` toggle trong màn hình con (dùng `useLabLocale()`), `md:/lg:` media queries (dùng `useArtboardDevice()`).',
          '  - **ĐƯỢC LÀM MỚI (Sáng tạo trên nền gạch chuẩn)**: cấu trúc nghiệp vụ mới, flow đa bước/trạng thái, domain layout, filter/table columns, preview & tương tác mới — **lắp ghép từ các `@scalably/ui` primitives & `ScalablyProjectShell` ở trên**.'
        ]
      : [
          '- **Canonical `@scalably/ui` & Reuse (`[SCALABLY_IMPLICIT_GUARDRAILS]`)**: Dùng component từ `@scalably/ui` (`Button`, `Input`, `SearchInput`, `Select`, `Card`, `TabItem`, `StatusBadge`, SVG icons) + `ScalablyProjectShell.tsx` + `LabModal` + `useLabLocale()` + `useArtboardDevice()`. Cấm raw `<button>/<input>/<select>/<textarea>`, cấm `lucide-react`.'
        ]),
    '- **Multilingual (EN & JA)**: Scalably serves Japanese & Global users. Support bilingual copy (EN & JA via `useLabLocale()` only, NEVER per-screen locale toggle). Japanese uses Noto Sans JP; English uses Poppins.',
    '- **Forbidden (AI Drift)**: NO rebuilding canonical Sidebar/Card/Tabs/SearchInput, NO `lucide-react`, NO inline `[EN | JA]` header toggles, NO over-colored layouts, NO rainbow badges, NO over-rounded 16px/24px bubbles, NO generic AI purple gradients, NO ambient glows.',
    '',
    ...(externalLinks.length > 0
      ? [
          '## Linked Task / Spec Docs (READ & DECOMPOSE BEFORE CODING)',
          'External URL(s) detected in Brief/Intent — **MANDATORY** workflow before writing UI:',
          ...externalLinks.map((u) => `- Link: ${u}`),
          '1. **Inspect every link first**: If Figma URL → call Figma MCP (`get_design_context` / `get_metadata` after loading required `figma-design-to-code` skill). If Jira / Notion / GitHub / Google Docs / web spec URL → read via appropriate tool (`search_web` or Chrome `browser` subagent if interactive/authenticated) or ask user if access/login is blocked. **NEVER guess unseen spec requirements.**',
          '2. **Decompose full task pack**: Extract every screen, user role, state (empty/loading/error/success), field validation, and acceptance criteria into a complete `new-screen` flow while keeping Scalably canonical shell (`ScalablyProjectShell.tsx`) & `@scalably/ui` primitives intact.',
          ''
        ]
      : []),
    '## Rules',
    '- Read `src/design-lab/SCALABLY_REUSE_RULES.md` + `src/design-lab/SCALABLY_UI_CATALOG.md` BEFORE creating any file.',
    '- Prefer listed `@scalably/ui` when Items name them.',
    '- Work in Lab (`src/design-lab/frames` / forks). Never edit `src/cloned-pages`.',
    hasRef
      ? '- Reference base present → fork Lab first (Studio **Fork to Lab** / `createFork`), then redesign the fork.'
      : '- No Reference base → new Lab frame; still anchor to related Scalably UI patterns.',
    flowId === 'redesign-page'
      ? '- Redesign = restyle near the original. Full product parity — keep every title, copy, field, and control from the base. Prefer a single base unless Intent asks for a pair.'
      : flowId === 'ui-component'
        ? '- UI Component / Modal: Focus EXCLUSIVELY on the component/popup. MUST wrap with `LabComponentStage` (`src/design-lab/LabComponentStage.tsx`). Stage canvas stays Desktop (~1280) centered `#F8FAFF`. Mobile/Tablet/Desktop presets ONLY resize the inner shell via `width={{ mobile, tablet, desktop }}` (toast ~360–380, card ~400–420, modal ~480–560, split ~620) — NEVER stretch the component `w-full` to the artboard. Short components: no page scroll (`h-full` + center, no `min-h-screen`). Padding moderate (stage px-3…5 / py-4…5; inner px-3 py-3). Interactive open/close/variants OK. Register `group: \'components\'`.'
        : screens.length > 1
          ? `- New flow: **${screens.length} Screens** listed — create one Lab frame per Screen (shared language). Reference Base is optional pattern only.`
          : '- New screen/flow: follow Screens (or Intent). Reference Base is optional. Anchor to existing Scalably patterns (cards, tables, buttons, type).',
    '- Read AGENTS.md Product UI parity + Pattern anchoring before designing.',
    ...(hasImages
      ? [
          '- Reference image(s) attached: Read every local image file listed under Items (`brief-active/images/...`) with `read_file` first, then build/update the UI faithfully matching the layout, theme, hierarchy, and visual details of ANY attached screenshot.'
        ]
      : []),
    '- Multi-variant exploration ("nhiều kiểu / nhiều bản khác nhau"): Must differentiate STRUCTURALLY (wrapper layout, horizontal split vs vertical card vs ticket stub, button placements, information hierarchy) — NEVER reuse the same layout and only swap colors.',
    viewports.length > 1
      ? `- Viewports ${viewports.join(' + ')}: 1 single responsive component per screen that works seamlessly across all viewports. MUST use 'useArtboardDevice' (src/design-lab/useArtboardDevice.ts) so layout responds to artboard width on Canvas (not window media queries). Multi-column/master-detail layouts must collapse to mobile drill-down with back button on mobile (~390px). Mobile wrapper MUST be w-full max-w-none; side padding must be compact (px-2 to px-3, card p-3 to p-3.5). STRICT MOBILE RULE (~390px): ZERO horizontal scroll (vertical scroll only — NEVER use overflow-x-auto/scroll for tables, tabs, or lists; convert tables to vertical cards and wrap tabs with flex-wrap) and ZERO content outbox or clipping (never mask overflow with overflow-hidden; use min-w-0, flex-wrap, truncate, break-words so 100% of content fits inside 390px width).`
      : `- Viewport ${viewports[0] || 'desktop'}: layout optimized for this width (on mobile ~390px: avoid wide wrapper and heavy padding; use px-2/px-3 and card p-3/p-3.5; ZERO horizontal scroll and ZERO content outbox or hidden clipping — all content must fit cleanly inside 390px).`,
    '- One composition per screen (each Lab frame = one screen); follow playground frontend design rules.',
    '',
    '## Done',
    flowId === 'ui-component'
      ? `- Isolated component in Lab via LabComponentStage; group: 'components'; desktop stage + fixed shell width; no fake page; no empty scroll; interactive states working; matches ${matchLabel}.`
      : screens.length > 1
        ? `- ${screens.length} Lab frames (one per Screen); UI matches ${matchLabel}; shared visual language.`
        : flowId === 'new-screen'
          ? `- Lab frame(s) for Screens / Intent; UI matches ${matchLabel}; shared visual language across the flow.`
          : hasRef
            ? `- Lab fork or frame exists for the base screen; UI matches ${matchLabel}; parity with base controls/copy.`
            : `- UI visible in Lab; matches ${matchLabel}; patterns anchored to Scalably UI.`,
    viewports.length > 1
      ? `- Checked at listed viewports (${viewports.join(', ')}), not desktop-only — verified Mobile (390px) has zero horizontal scroll (scrollWidth <= 390) and zero content outbox/clipping.`
      : `- Layout fits ${viewports[0] || 'desktop'} with zero horizontal overflow or clipping.`,
    interactive
      ? '- Key controls demoable in Lab (not static-only chrome).'
      : '- Visual fidelity first; interaction optional.',
    '- Do not clear Brief unless asked.',
    ''
  )

  if (screens.length > 1) {
    lines.splice(
      lines.length - 1,
      0,
      '- Optional LAB_STATUS `connectors`: element→element anchors `{ from:{frameId,selector,xPct,yPct}, to:{…}, label? }` (not whole-page links).'
    )
  }

  return lines.join('\n')
}

function promptPriorityLine(brief: DesignBrief): string {
  const hasIntent = Boolean(brief.intent.trim()) && !isWeakBriefIntent(brief.intent)
  const hasBase = brief.items.some((i) => i.kind === 'page' || i.kind === 'frame')
  const hasItems = brief.items.some((i) => i.kind !== 'page' && i.kind !== 'frame')
  const parts: string[] = []
  if (hasIntent) parts.push('Intent')
  if (hasBase) parts.push('Base')
  if (hasItems) parts.push('Items')
  if (!parts.length) return 'Làm UI theo Design Brief dưới đây.'
  if (parts.length === 1) return `Ưu tiên ${parts[0]}.`
  if (parts.length === 2) return `Ưu tiên ${parts[0]}, rồi ${parts[1]}.`
  return `Ưu tiên ${parts[0]}, rồi ${parts.slice(1).join(' / ')}.`
}

/** Pasteable chat prompt — no rule duplication outside the markdown body. */
export function serializeBriefPrompt(
  brief: DesignBrief,
  opts?: { generatingFrameId?: string; promptHistoryId?: string }
): string {
  const md = serializeBriefMarkdown(brief).trim()
  const genId = opts?.generatingFrameId
  const phId = opts?.promptHistoryId
  return [
    'Làm UI theo Design Brief dưới đây.',
    promptPriorityLine(brief),
    phId
      ? `BRIEF_SIGNAL: brief-active/PROMPT_LATEST.json · PROMPT_ID: ${phId} · status: queued · source: brief-copy`
      : 'BRIEF_SIGNAL: brief-active/PROMPT_LATEST.json · source: brief-copy',
    genId
      ? `LIVE: Prompt mới được copy (chưa chạy skeleton). Khi BẮT ĐẦU làm: ghi \`brief-active/LAB_STATUS.json\` { "status":"generating", "frameId":"${genId}", "promptId":"${phId || ''}" } — Studio spawn skeleton theo số **Screens** trong Brief. Ghi UI sớm (HMR). Xong: { "status":"ready", "frameId":"<primary>", "frameIds":["…"], "promptId":"${phId || ''}" }. Nếu thấy [PARALLEL_JOB] thì đây là chat song song — dùng frameId riêng, không đụng job khác.`
      : 'LIVE: generating → skeleton = Screens count; ready kèm frameIds. HMR, tránh F5.',
    '',
    '```markdown',
    md,
    '```'
  ].join('\n')
}
