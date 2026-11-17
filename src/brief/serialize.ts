import { BRIEF_FLOW_META, type BriefItem, type DesignBrief } from './types'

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
      const srcLabel = local ? 'local' : item.src
      return `- image ${item.alt || item.title}: ${srcLabel}${item.detail ? ` — ${item.detail}` : ''}`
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
  const pinned = brief.items.filter((i) => i.pinned)
  const rest = brief.items.filter((i) => !i.pinned)
  return [...pinned, ...rest]
}

/** Compact markdown Brief — only sections that have content (no empty Intent noise). */
export function serializeBriefMarkdown(brief: DesignBrief): string {
  const flow = BRIEF_FLOW_META[brief.flow]
  const ordered = orderedItems(brief)
  const bases = ordered.filter((i) => i.kind === 'page' || i.kind === 'frame')
  const rest = ordered.filter((i) => i.kind !== 'page' && i.kind !== 'frame')
  const hasRef = bases.some((i) => i.kind === 'page')
  const intent = brief.intent.trim()
  const interactive = Boolean(brief.interactive)

  const lines: string[] = ['# Design Brief', '']

  if (intent) {
    lines.push('## Intent', intent, '')
  }

  lines.push('## Flow', `${brief.flow}: ${flow.promptLead}`, '')

  if (interactive) {
    lines.push(
      '## Options',
      '- interactive: **yes** — wire working controls (open modal, form state, pagination, search, toggles).',
      ''
    )
  }

  if (bases.length) {
    lines.push('## Base')
    for (const b of bases) lines.push(itemLine(b))
    lines.push('')
  }

  if (rest.length) {
    lines.push('## Items', rest.map(itemLine).join('\n'), '')
  }

  const matchBits = [
    intent ? 'Intent' : null,
    bases.length ? 'Base' : null,
    rest.length ? 'Items' : null
  ].filter(Boolean)
  const matchLabel = matchBits.length ? matchBits.join(' + ') : 'Brief'

  lines.push(
    '## Rules',
    '- Prefer listed `@scalably/ui` when Items name them.',
    '- Work in Lab (`src/design-lab/frames` / forks). Never edit `src/cloned-pages`.',
    hasRef
      ? '- Reference base present → fork Lab first (Studio **Fork to Lab** / `createFork`), then redesign the fork.'
      : '- No Reference base → new Lab frame is fine.',
    '- One composition per screen; follow playground frontend design rules.',
    '',
    '## Done',
    hasRef
      ? `- Lab fork or frame exists for the base screen; UI matches ${matchLabel}.`
      : `- UI visible in Lab; matches ${matchLabel}.`,
    interactive
      ? '- Key flows demoable in Lab (not static-only chrome).'
      : '- Visual fidelity first; interaction optional.',
    '- Do not clear Brief unless asked.',
    ''
  )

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
      ? `LIVE: Prompt mới được copy (chưa chạy skeleton). Khi BẮT ĐẦU làm: ghi \`brief-active/LAB_STATUS.json\` { "status":"generating", "frameId":"${genId}" } để Studio hiện skeleton. Ghi UI sớm (HMR, không F5). Xong: { "status":"ready", "frameId":"<lab-frame-id>" }.`
      : 'LIVE: Khi bắt đầu làm ghi LAB_STATUS generating; xong thì ready. Ưu tiên HMR, tránh F5.',
    '',
    '```markdown',
    md,
    '```'
  ].join('\n')
}
