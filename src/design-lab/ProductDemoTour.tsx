/**
 * Product Demo Tour — flow thiết kế bằng AI (thật).
 * Clear Brief trước → điền Brief → Run AI thật.
 * Không caption dài: tip ngắn cạnh con trỏ.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play, X } from 'lucide-react'
import { useBrief } from '../brief'
import type { BriefFlowId, BriefViewportId } from '../brief/types'
import { fetchLabStatus, loadGeneratingSessions } from './generating'
import type { LabPresetId } from './presets'
import type { LabFrameId } from './types'
import {
  addArtboardSlot,
  findClearRowOrigin,
  setActiveTargetSlotId
} from './slots'
import { setActiveWorkspaceId } from './workspaces'
import {
  DEMO_COMPLEX_PAGE_ID,
  dashboardDemoRedesignIntent,
  prepareForkRedesignFromId
} from './prepareRedesignWithAi'
import type { ForkToLabOptions } from './LabBridgeContext'

export type DemoViewMode = 'board' | 'focus'
export type DemoTourPack = 'new-flow' | 'fork-redesign'

export interface DemoTourActions {
  setViewMode: (mode: DemoViewMode) => void
  selectPreset: (id: LabPresetId) => void
  setInspectMode: (on: boolean) => void
  setInspectorOpen: (on: boolean) => void
  setZoom: (z: number) => void
  selectFrame: (id: LabFrameId) => void
  openBrief: () => void
  closeBrief: () => void
  enterFocus?: (frameId?: LabFrameId) => void
  fitFocus?: () => void
  openReferencePage?: (pageId: string) => void
  forkPageToLab?: (pageId: string, opts?: ForkToLabOptions) => string | null
}

/** Mỗi lần bấm Demo → tag riêng để không đè frameId/file của lần trước */
let demoRunTag = ''

function beginDemoRun() {
  demoRunTag = Date.now().toString(36).slice(-5)
}

function demoFlowScreens(): string[] {
  const t = demoRunTag || 'demo'
  return [`Check-in · Scan · ${t}`, `Check-in · Confirm · ${t}`, `Check-in · Done · ${t}`]
}

function demoIntentNewFlow(): string {
  const t = demoRunTag || 'demo'
  return [
    `Thiết kế flow Check-in Pass 3 màn (new-screen) — RUN ${t}:`,
    '1) Scan QR / nhập mã',
    '2) Confirm guest + pass info',
    '3) Done / ticket ready.',
    'UI Scalably product, @scalably/ui, EN/JA, primary #36499B.',
    'Interactive, 3 viewport (desktop/tablet/mobile), useArtboardDevice.',
    `BẮT BUỘC tạo frameId MỚI: flow-checkin-scan-${t}, flow-checkin-confirm-${t}, flow-checkin-done-${t}; group: flow:check-in-${t}.`,
    'CỨNG — OUTPUT PHẢI TỰ CODE MỚI: Intent/input có thể giống lần demo trước, nhưng JSX/layout lần này PHẢI viết fresh (composition khác rõ).',
    'CẤM clone/copy-paste/rename từ FlowCheckin*Frame / checkinFlow*Shared / CheckinSidebarFlowKit của run cũ. CẤM chỉ đổi id/tag rồi tái dùng cùng markup.',
    'Vẫn Scalably tokens + @scalably/ui (pattern language), nhưng cấu trúc UI lần này phải khác lần trước (vd: split panel vs stacked sheet vs ticket stub vs denser desk table).',
    'Sidebar-first trên web; Title/Back trong content; không sticky page header + Logo; không stepper.',
    'Back: ghost text đen #232323, không border, ArrowLeftIcon + Back/戻る.'
  ].join(' ')
}

interface Scene {
  id: string
  /** Tip ngắn cạnh con trỏ — 1 câu, đúng tính năng */
  tip: string
  holdMs: number
  spotlight?: string
  act: (ctx: ActCtx) => Promise<void>
}

interface ActCtx {
  actions: DemoTourActions
  moveTo: (el: HTMLElement | null) => Promise<void>
  click: (el: HTMLElement | null) => Promise<void>
  pointAnd: (el: HTMLElement | null, fn: () => void) => Promise<void>
  clearBrief: () => void
  setIntent: (s: string) => void
  setFlow: (flow: BriefFlowId) => void
  setInteractive: (on: boolean) => void
  setViewports: (v: BriefViewportId[]) => void
  clearScreens: () => void
  ensureColor: (hex: string, title: string, role: string) => void
  ensureComponent: (name: string) => void
  ensureBaseFrame: (frameId: string, title: string) => void
  typeIntent: (text: string) => Promise<void>
  typeAndAddScreen: (title: string) => Promise<void>
  showFilledBrief: () => Promise<void>
  /** Cập nhật tip cạnh con trỏ (working AI live) */
  setWorkTip: (tip: string | null) => void
  hold: (ms: number) => Promise<void>
}

function q(sel: string): HTMLElement | null {
  const el = document.querySelector(sel)
  return el instanceof HTMLElement ? el : null
}

function sleep(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms))
}

function clickBriefSection(titleIncludes: string) {
  const heads = Array.from(document.querySelectorAll('.brief-acc-head'))
  const head = heads.find((el) => (el.textContent || '').includes(titleIncludes))
  if (!(head instanceof HTMLElement)) return
  if (head.getAttribute('aria-expanded') === 'true') return
  head.click()
}

function readBriefIntent(): string {
  const field = q('[data-demo="brief-intent"]') as HTMLTextAreaElement | null
  return (field?.value || '').trim()
}

/** Mốc Run AI — chỉ lấy step Antigravity sinh sau lúc bấm */
let demoAiSince = 0
/** Frame Lab thật của flow vừa generate */
let demoFlowFrames: string[] = []
/** Màn QA đánh giá chưa đạt — đưa vào Redesign */
let demoWeakId = ''
let demoWeakReason = 'QA mobile: hierarchy CTA chưa rõ'

const INTENT_ELEMENT = 'Giảm padding CTA còn px-3, font-medium 13px, màu #36499B. Giữ nguyên chữ.'

function panBoardToRect(rect: { x: number; y: number; width: number; height: number }) {
  window.dispatchEvent(
    new CustomEvent('scalably-lab-pan-to-rect', {
      detail: rect
    })
  )
}

/** Hàng slot mới ở CUỐI board — tạo từng ô, đủ chậm để nhìn thấy */
async function placeDemoSlotRowVisible(
  titles: string[],
  hold: (ms: number) => Promise<void>
) {
  setActiveTargetSlotId(null)
  const count = Math.max(1, titles.length)
  const width = 1280
  const height = 800
  const gap = 80
  const origin = findClearRowOrigin(count, width, height)
  const created: { id: string; x: number; y: number; width: number; height: number }[] = []

  // Zoom out + pan xuống vùng trống trước khi thả slot
  panBoardToRect({
    x: origin.x,
    y: origin.y,
    width: count * width + Math.max(0, count - 1) * gap,
    height
  })
  await hold(900)

  for (let i = 0; i < count; i++) {
    const x = Math.round(origin.x + i * (width + gap))
    const y = origin.y
    const slot = {
      id: `slot-${Date.now().toString(36)}-${i}`,
      title: titles[i]?.trim() || `Screen ${i + 1}`,
      x,
      y,
      width,
      height,
      preset: 'desktop' as const,
      createdAt: new Date().toISOString()
    }
    addArtboardSlot(slot)
    created.push(slot)
    panBoardToRect(slot)
    await hold(i === 0 ? 1100 : 850)
  }

  if (created[0]) setActiveTargetSlotId(created[0].id)
  // Giữ góc nhìn cả hàng ở cuối
  panBoardToRect({
    x: origin.x,
    y: origin.y,
    width: count * width + Math.max(0, count - 1) * gap,
    height
  })
  await hold(1200)
  return created
}

/** QA theo rule Lab: tràn ngang, scroll ngang mobile, content outbox/bị cắt, font-bold, bo góc quá lớn. */
function auditArtboard(): string[] {
  const root =
    document.querySelector('[data-lab-frame-root]') ||
    document.querySelector('.design-lab-root') ||
    document.querySelector('[data-frame-id]')
  if (!(root instanceof HTMLElement)) return []
  const issues = new Set<string>()
  if (root.scrollWidth > root.clientWidth + 4) issues.add('tràn ngang')
  const rootRect = root.getBoundingClientRect()
  const isMobileArtboard = root.clientWidth > 0 && root.clientWidth <= 460
  let bold = 0
  root.querySelectorAll('*').forEach((node) => {
    if (!(node instanceof HTMLElement)) return
    if (node.closest('[data-inspect-ui]')) return
    const rect = node.getBoundingClientRect()
    if (rect.width > 0 && rect.height > 0) {
      const st = getComputedStyle(node)
      if (st.position !== 'fixed') {
        const isScrollableX = st.overflowX === 'auto' || st.overflowX === 'scroll'
        if (isMobileArtboard && isScrollableX && node.scrollWidth > node.clientWidth + 4) {
          issues.add('scroll ngang trên mobile')
        }
        if (!isScrollableX && rect.right > rootRect.right + 4) {
          issues.add('content out khỏi màn hình')
        }
        const tag = node.tagName.toLowerCase()
        if (
          isMobileArtboard &&
          st.overflowX === 'hidden' &&
          st.textOverflow !== 'ellipsis' &&
          ['p', 'span', 'h1', 'h2', 'h3', 'h4', 'button', 'a', 'label', 'td', 'th'].includes(tag) &&
          node.scrollWidth > node.clientWidth + 4
        ) {
          issues.add('bị cắt nội dung ngang')
        }
      }
    }
    const text = (node.childNodes.length === 1 && node.childNodes[0].nodeType === Node.TEXT_NODE
      ? node.textContent
      : '') || ''
    if (!text.trim()) return
    if (Number(getComputedStyle(node).fontWeight) >= 700) bold += 1
  })
  if (bold >= 3) issues.add('font-bold')
  if (root.querySelector('.rounded-xl, .rounded-2xl, .rounded-3xl')) issues.add('bo góc quá lớn')
  return [...issues]
}

/** Step thật từ transcript Antigravity (toolSummary), không phải milestone skeleton */
async function readAiWorking(): Promise<string | null> {
  try {
    const res = await fetch(`/__ai-steps?since=${demoAiSince || 0}`)
    if (res.ok) {
      const data = (await res.json()) as { latest?: string | null; steps?: { text: string }[] }
      const recent = (data.steps || []).slice(-3).map((s) => s.text).filter(Boolean)
      if (recent.length) return recent.join(' → ')
      if (data.latest) return data.latest
    }
  } catch {
    /* ignore */
  }
  return null
}

function requestFocusFit() {
  window.dispatchEvent(new Event('scalably-lab-focus-fit'))
}

/** Chờ LAB_STATUS ready — không cắt sớm. Trả frame thật (bỏ skeleton gen-). */
async function waitUntilFlowReady(ctx: ActCtx, maxMs = 6 * 60 * 1000): Promise<string[]> {
  const start = performance.now()
  ctx.setWorkTip('Chờ step Antigravity…')
  while (performance.now() - start < maxMs) {
    const line = await readAiWorking()
    ctx.setWorkTip(line || 'Chờ Antigravity xong…')
    const status = await fetchLabStatus()
    const updated = status?.updatedAt ? Date.parse(status.updatedAt) : 0
    const fresh = demoAiSince > 0 && updated >= demoAiSince - 1500
    if (status?.status === 'ready' && fresh) {
      const ids = (status.frameIds?.length ? status.frameIds : status.frameId ? [status.frameId] : []).filter(
        (id) => id && !String(id).startsWith('gen-')
      )
      if (ids.length) {
        ctx.setWorkTip('Xong')
        ctx.actions.selectFrame(ids[0] as LabFrameId)
        return ids
      }
    }
    await ctx.hold(900)
  }
  ctx.setWorkTip('Hết thời gian chờ')
  return []
}

async function clickRunAi(ctx: ActCtx) {
  const runBtn = q('[data-demo="brief-run-ai"]')
  runBtn?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  await ctx.hold(350)
  demoAiSince = Date.now()
  if (runBtn && !(runBtn as HTMLButtonElement).disabled) await ctx.click(runBtn)
  await ctx.hold(500)
  ctx.actions.closeBrief()
}

/** Demo pack: complex Reference → Fork → redesign Brief (stops before Run AI). */
function buildForkRedesignScenes(): Scene[] {
  let forkedId = ''
  return [
    {
      id: 'fork-clear',
      tip: 'Clear Brief — fork redesign pack',
      holdMs: 900,
      spotlight: '[data-demo="brief"]',
      act: async ({ actions, clearBrief, pointAnd, hold }) => {
        forkedId = ''
        setActiveWorkspaceId('ws-demo')
        actions.setInspectMode(false)
        actions.setInspectorOpen(false)
        actions.selectPreset('desktop-1280')
        await pointAnd(q('[data-demo="brief"]'), () => actions.openBrief())
        await hold(280)
        clearBrief()
        await hold(400)
        actions.closeBrief()
      }
    },
    {
      id: 'fork-to-lab',
      tip: 'Fork Creator Dashboard (dense Reference → Lab)',
      holdMs: 1600,
      act: async ({ actions, hold, setWorkTip }) => {
        // Stay in Lab so the tour host stays mounted; fork pulls cloned HTML via resolvePageHtml.
        actions.setViewMode('board')
        actions.setZoom(36)
        const id = actions.forkPageToLab?.(DEMO_COMPLEX_PAGE_ID, {
          skipPrompt: true,
          showToast: false,
          intent: dashboardDemoRedesignIntent()
        })
        forkedId = id || ''
        if (!forkedId) {
          setWorkTip('Fork failed — check auth-dashboard clone exists')
          await hold(1200)
          return
        }
        actions.selectFrame(forkedId as LabFrameId)
        actions.setZoom(40)
        await hold(900)
      }
    },
    {
      id: 'fork-focus',
      tip: 'Focus fork · Redesign with AI CTA',
      holdMs: 1200,
      spotlight: '[data-demo="fork-redesign-ai"]',
      act: async ({ actions, hold }) => {
        if (!forkedId) return
        if (actions.enterFocus) actions.enterFocus(forkedId as LabFrameId)
        else actions.selectFrame(forkedId as LabFrameId)
        await hold(600)
      }
    },
    {
      id: 'fork-prepare-brief',
      tip: 'Redesign with AI → fill Brief pack',
      holdMs: 1800,
      spotlight: '[data-demo="fork-redesign-ai"]',
      act: async ({ click, hold, showFilledBrief }) => {
        if (!forkedId) return
        const cta = q('[data-demo="fork-redesign-ai"]')
        if (cta) await click(cta)
        else prepareForkRedesignFromId(forkedId, { replace: true, intent: dashboardDemoRedesignIntent() })
        await hold(500)
        await showFilledBrief()
      }
    },
    {
      id: 'fork-ready-run',
      tip: 'Ready — hit Run AI for full React Lab redesign',
      holdMs: 2800,
      spotlight: '[data-demo="brief-run-ai"]',
      act: async ({ actions, moveTo, hold, setWorkTip }) => {
        actions.openBrief()
        clickBriefSection('Intent')
        await hold(200)
        const runBtn = q('[data-demo="brief-run-ai"]')
        runBtn?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
        await moveTo(runBtn)
        setWorkTip('Stops here — designer/agent runs AI')
        await hold(1600)
      }
    }
  ]
}

function buildScenes(pack: DemoTourPack = 'new-flow'): Scene[] {
  if (pack === 'fork-redesign') return buildForkRedesignScenes()
  return [
    {
      id: 'clear-brief',
      tip: 'Clear Brief — bắt đầu sạch',
      holdMs: 1600,
      spotlight: '[data-demo="brief"]',
      act: async ({ actions, clearBrief, pointAnd, hold }) => {
        beginDemoRun()
        demoFlowFrames = []
        demoWeakId = ''
        setActiveWorkspaceId('ws-demo')
        actions.setViewMode('board')
        actions.setZoom(34)
        actions.setInspectMode(false)
        actions.setInspectorOpen(false)
        actions.selectPreset('desktop-1280')
        await pointAnd(q('[data-demo="brief"]'), () => actions.openBrief())
        await hold(350)
        clearBrief()
        await hold(700)
      }
    },
    {
      id: 'workspace',
      tip: 'Workspace Demo',
      holdMs: 1400,
      spotlight: '[data-demo="workspace-switcher"]',
      act: async ({ click, hold }) => {
        await click(q('[data-demo="workspace-switcher"] button'))
        await hold(300)
        const demo = q('[data-demo="workspace-ws-demo"]')
        if (demo) await click(demo)
        else setActiveWorkspaceId('ws-demo')
        await hold(350)
      }
    },
    {
      id: 'tool-slot-hint',
      tip: 'Tool Slot — sẽ đặt ở cuối Board',
      holdMs: 1600,
      spotlight: '[data-demo="tool-slot"]',
      act: async ({ actions, click, moveTo, hold }) => {
        actions.setViewMode('board')
        actions.setZoom(26)
        actions.closeBrief()
        await click(q('[data-demo="tool-slot"]'))
        await moveTo(q('[data-demo="canvas"]'))
        // Chưa tạo slot ở đây — tạo chậm ở bước cuối hàng dưới
        await hold(900)
      }
    },
    {
      id: 'flow-new',
      tip: 'Flow = New (nhiều màn)',
      holdMs: 1600,
      spotlight: '[data-demo="brief-flow-new"]',
      act: async ({ actions, setFlow, clearScreens, pointAnd, hold }) => {
        actions.openBrief()
        clickBriefSection('Flow')
        await hold(200)
        await pointAnd(q('[data-demo="brief-flow-new"]'), () => setFlow('new-screen'))
        clearScreens()
        await hold(300)
      }
    },
    {
      id: 'intent',
      tip: 'Intent — mô tả flow',
      holdMs: 2200,
      spotlight: '[data-demo="brief-intent"]',
      act: async ({ typeIntent }) => {
        await typeIntent(demoIntentNewFlow())
      }
    },
    {
      id: 'screens',
      tip: 'Thêm từng Screen',
      holdMs: 1800,
      spotlight: '[data-demo="brief-screen-input"]',
      act: async ({ typeAndAddScreen, hold }) => {
        for (const title of demoFlowScreens()) {
          await typeAndAddScreen(title)
          await hold(280)
        }
      }
    },
    {
      id: 'options',
      tip: 'Interactive · 3 device · UI kit',
      holdMs: 2000,
      spotlight: '[data-demo="brief-viewports"]',
      act: async ({
        setInteractive,
        setViewports,
        ensureColor,
        ensureComponent,
        pointAnd,
        hold
      }) => {
        await pointAnd(q('[data-demo="brief-interactive"]'), () => setInteractive(true))
        await pointAnd(q('[data-demo="brief-viewports"]'), () =>
          setViewports(['desktop', 'tablet', 'mobile'])
        )
        clickBriefSection('Scalably colors')
        await sleep(160)
        ensureColor('#36499B', 'Primary', 'primary')
        ensureColor('#2772F0', 'Info', 'info')
        clickBriefSection('Components')
        await sleep(160)
        ensureComponent('Button')
        ensureComponent('Card')
        ensureComponent('Badge')
        ensureComponent('Input')
        await hold(400)
      }
    },
    {
      id: 'slot-row',
      tip: '3 slot ở cuối Board — từng ô một',
      holdMs: 4200,
      spotlight: '[data-artboard-slot="1"]',
      act: async ({ actions, hold }) => {
        actions.setViewMode('board')
        actions.closeBrief()
        actions.setZoom(24)
        const screens = demoFlowScreens()
        await placeDemoSlotRowVisible(screens, hold)
      }
    },
    {
      id: 'run-ai',
      tip: 'Run AI — loading trên từng slot',
      holdMs: 1800,
      spotlight: '[data-demo="brief-run-ai"]',
      act: async ({ actions, click, showFilledBrief, hold }) => {
        actions.setViewMode('board')
        actions.setZoom(34)
        actions.openBrief()
        await showFilledBrief()
        if (!readBriefIntent()) return
        const runBtn = q('[data-demo="brief-run-ai"]')
        runBtn?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
        await hold(400)
        demoAiSince = Date.now()
        if (runBtn && !(runBtn as HTMLButtonElement).disabled) {
          await click(runBtn)
        }
        await hold(700)
        actions.closeBrief()
      }
    },
    {
      id: 'wait-new',
      tip: 'Chờ flow mới xong',
      holdMs: 600,
      spotlight: '[data-demo="ai-working"]',
      act: async (ctx) => {
        const sessions = loadGeneratingSessions()
        if (sessions[0]) ctx.actions.selectFrame(sessions[0].id as LabFrameId)
        ctx.actions.setZoom(42)
        await ctx.hold(400)
        const pill = q('[data-demo="ai-working"]')
        if (pill) await ctx.moveTo(pill)
        demoFlowFrames = await waitUntilFlowReady(ctx)
        if (demoFlowFrames[0]) {
          ctx.actions.setViewMode('board')
          ctx.actions.selectFrame(demoFlowFrames[0] as LabFrameId)
          ctx.actions.setZoom(40)
        }
      }
    },
    {
      id: 'devices',
      tip: 'Test 390 · 768 · 1280',
      holdMs: 400,
      spotlight: '[data-demo="size-presets"]',
      act: async (ctx) => {
        const frames = demoFlowFrames.filter(Boolean)
        if (!frames.length) return
        ctx.actions.setInspectMode(false)
        ctx.actions.closeBrief()
        let worst = frames[Math.min(1, frames.length - 1)]
        let worstScore = -1
        for (const id of frames) {
          if (ctx.actions.enterFocus) ctx.actions.enterFocus(id as LabFrameId)
          else ctx.actions.selectFrame(id as LabFrameId)
          await ctx.hold(350)
          for (const label of ['390', '768', '1280']) {
            const root = q('[data-demo="size-presets"]')
            const btn = root
              ? Array.from(root.querySelectorAll('button')).find((b) => (b.textContent || '').trim() === label)
              : null
            if (btn instanceof HTMLElement) await ctx.click(btn)
            requestFocusFit()
            await ctx.hold(700)
            if (label === '390') {
              const issues = auditArtboard()
              if (issues.length > worstScore) {
                worstScore = issues.length
                worst = id
                demoWeakReason = issues.join(', ')
              }
            }
          }
        }
        demoWeakId = worst
        if (worstScore <= 0) demoWeakReason = 'QA mobile: hierarchy CTA chưa rõ'
        ctx.setWorkTip(`Chưa đạt · ${demoWeakReason}`)
        ctx.actions.selectFrame(worst as LabFrameId)
        await ctx.hold(400)
      }
    },
    {
      id: 'redesign',
      tip: 'Redesign màn QA chưa đạt',
      holdMs: 400,
      spotlight: '[data-demo="brief-flow-redesign"]',
      act: async (ctx) => {
        const base = demoWeakId || demoFlowFrames[0]
        if (!base) return
        ctx.actions.setViewMode('board')
        ctx.actions.selectFrame(base as LabFrameId)
        ctx.clearBrief()
        ctx.actions.openBrief()
        await ctx.hold(250)
        await ctx.typeIntent(
          `Redesign màn này vì QA: ${demoWeakReason}. Giữ đủ field và CTA, Scalably #36499B, không font-bold, không bo góc xl. Mobile single gutter.`
        )
        clickBriefSection('Flow')
        await ctx.pointAnd(q('[data-demo="brief-flow-redesign"]'), () => ctx.setFlow('redesign-page'))
        clickBriefSection('Base')
        await ctx.hold(180)
        ctx.ensureBaseFrame(base, 'Check-in · QA')
        await ctx.showFilledBrief()
        await clickRunAi(ctx)
        const next = await waitUntilFlowReady(ctx)
        if (next[0]) demoWeakId = next[0]
      }
    },
    {
      id: 'element',
      tip: 'Select element · sửa chi tiết',
      holdMs: 500,
      spotlight: '[data-demo="inspector-ai-prompt"]',
      act: async (ctx) => {
        const frame = (demoWeakId || demoFlowFrames[0] || '') as LabFrameId
        if (!frame) return
        ctx.actions.selectPreset('desktop-1280')
        ctx.actions.setInspectorOpen(true)
        if (ctx.actions.enterFocus) ctx.actions.enterFocus(frame)
        else ctx.actions.selectFrame(frame)
        await ctx.hold(400)
        await ctx.click(q('[data-demo="tool-inspect"]'))
        ctx.actions.setInspectMode(true)
        await ctx.hold(300)
        const root =
          document.querySelector('[data-lab-frame-root]') ||
          document.querySelector('.design-lab-root')
        const cta = root?.querySelector('button')
        if (cta instanceof HTMLElement) {
          await ctx.click(cta)
          await ctx.hold(400)
        }
        const promptBox = q('[data-demo="inspector-ai-prompt"]') as HTMLTextAreaElement | null
        await ctx.moveTo(promptBox)
        if (promptBox) {
          promptBox.focus()
          const proto = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set
          proto?.call(promptBox, INTENT_ELEMENT)
          promptBox.dispatchEvent(new Event('input', { bubbles: true }))
          await ctx.hold(500)
        }
        const runBtn = q('[data-demo="inspector-run-ai"]')
        if (runBtn && !(runBtn as HTMLButtonElement).disabled) {
          demoAiSince = Date.now()
          await ctx.click(runBtn)
        }
        await ctx.hold(800)
      }
    }
  ]
}

interface Props {
  open: boolean
  onClose: () => void
  actions: DemoTourActions
  preferredFrameId?: LabFrameId
  pack?: DemoTourPack
}

export function ProductDemoTour({ open, onClose, actions, pack = 'new-flow' }: Props) {
  const briefApi = useBrief()
  const [playing, setPlaying] = useState(true)
  const [sceneIndex, setSceneIndex] = useState(0)
  const [cursor, setCursor] = useState({ x: 48, y: 120, visible: false, clicking: false })
  const [ring, setRing] = useState<DOMRect | null>(null)
  const [workTip, setWorkTip] = useState<string | null>(null)

  const actionsRef = useRef(actions)
  actionsRef.current = actions
  const abortRef = useRef(false)
  const playingRef = useRef(true)

  const scenes = buildScenes(pack)
  const scene = scenes[Math.min(sceneIndex, scenes.length - 1)]
  const total = scenes.length

  const moveTo = useCallback(async (el: HTMLElement | null) => {
    if (!el) return
    const r = el.getBoundingClientRect()
    setCursor((c) => ({
      ...c,
      x: r.left + r.width / 2,
      y: r.top + Math.min(r.height / 2, 28),
      visible: true,
      clicking: false
    }))
    await sleep(420)
  }, [])

  const click = useCallback(
    async (el: HTMLElement | null) => {
      if (!el || abortRef.current) return
      await moveTo(el)
      setCursor((c) => ({ ...c, clicking: true }))
      await sleep(120)
      el.click()
      await sleep(180)
      setCursor((c) => ({ ...c, clicking: false }))
    },
    [moveTo]
  )

  const pointAnd = useCallback(
    async (el: HTMLElement | null, fn: () => void) => {
      if (abortRef.current) return
      await moveTo(el)
      setCursor((c) => ({ ...c, clicking: true }))
      await sleep(120)
      fn()
      await sleep(180)
      setCursor((c) => ({ ...c, clicking: false }))
    },
    [moveTo]
  )

  async function holdWhilePlaying(ms: number) {
    const start = performance.now()
    while (performance.now() - start < ms) {
      if (abortRef.current) return
      while (!playingRef.current && !abortRef.current) await sleep(100)
      await sleep(40)
    }
  }

  useEffect(() => {
    if (!open || !scene?.spotlight) {
      setRing(null)
      return
    }
    const measure = () => {
      const el = document.querySelector(scene.spotlight!)
      if (el) setRing(el.getBoundingClientRect())
      else setRing(null)
    }
    measure()
    const id = window.setInterval(measure, 250)
    return () => clearInterval(id)
  }, [open, scene?.spotlight, sceneIndex])

  useEffect(() => {
    if (!open) {
      setCursor((c) => ({ ...c, visible: false }))
      return
    }

    abortRef.current = false
    playingRef.current = true
    setPlaying(true)
    setSceneIndex(0)

    // Clear Brief ngay khi mở demo (trước mọi bước)
    briefApi.clearAll()
    briefApi.setFlow('redesign-page')

    const list = buildScenes(pack)

    ;(async () => {
      for (let i = 0; i < list.length; i++) {
        if (abortRef.current) return
        while (!playingRef.current && !abortRef.current) await sleep(100)
        if (abortRef.current) return

        setSceneIndex(i)
        setWorkTip(null)
        await sleep(120)
        if (abortRef.current) return

        await list[i].act({
          actions: actionsRef.current,
          moveTo,
          click,
          pointAnd,
          clearBrief: () => {
            briefApi.clearAll()
            briefApi.setFlow('redesign-page')
          },
          setIntent: briefApi.setIntent,
          setFlow: briefApi.setFlow,
          setInteractive: briefApi.setInteractive,
          setViewports: briefApi.setViewports,
          clearScreens: () => {
            for (const t of [...(briefApi.brief.screens || [])]) {
              briefApi.removeScreen(t)
            }
          },
          ensureColor: (hex, title, role) => {
            const exists = briefApi.brief.items.some(
              (it) => it.kind === 'color' && it.hex.toUpperCase() === hex.toUpperCase()
            )
            if (exists) return
            briefApi.addItem({ kind: 'color', title, hex: hex.toUpperCase(), role })
          },
          ensureBaseFrame: (frameId, title) => {
            const exists = briefApi.brief.items.some((it) => it.kind === 'frame' && it.frameId === frameId)
            if (exists) return
            briefApi.addItem({ kind: 'frame', frameId, title, detail: 'Base · demo' })
          },
          ensureComponent: (name) => {
            const exists = briefApi.brief.items.some(
              (it) => it.kind === 'component' && it.componentName === name
            )
            if (exists) return
            briefApi.addItem({
              kind: 'component',
              packageName: '@scalably/ui',
              componentName: name,
              title: name
            })
          },
          typeIntent: async (text) => {
            clickBriefSection('Intent')
            await sleep(220)
            const field = q('[data-demo="brief-intent"]') as HTMLTextAreaElement | null
            await moveTo(field)
            field?.focus()
            field?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
            briefApi.setIntent('')
            await sleep(140)
            const words = text.split(/(\s+)/)
            let acc = ''
            for (const w of words) {
              if (abortRef.current) return
              acc += w
              briefApi.setIntent(acc)
              await holdWhilePlaying(w.trim() ? 42 : 18)
            }
            briefApi.setIntent(text)
            await holdWhilePlaying(400)
          },
          typeAndAddScreen: async (title) => {
            clickBriefSection('Flow')
            await sleep(160)
            const input = q('[data-demo="brief-screen-input"]') as HTMLInputElement | null
            await moveTo(input)
            if (input) {
              input.focus()
              const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
              let acc = ''
              for (const ch of title) {
                if (abortRef.current) return
                acc += ch
                proto?.call(input, acc)
                input.dispatchEvent(new Event('input', { bubbles: true }))
                await holdWhilePlaying(36)
              }
              await holdWhilePlaying(180)
            }
            const addBtn = q('[data-demo="brief-screen-add"]')
            if (addBtn) await click(addBtn)
            if (!(briefApi.brief.screens || []).includes(title)) {
              briefApi.addScreen(title)
            }
            await holdWhilePlaying(300)
          },
          setWorkTip,
          showFilledBrief: async () => {
            actionsRef.current.openBrief()
            clickBriefSection('Intent')
            await sleep(180)
            const field = q('[data-demo="brief-intent"]') as HTMLTextAreaElement | null
            field?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
            await moveTo(field)
            await holdWhilePlaying(700)
          },
          hold: holdWhilePlaying
        })
        if (abortRef.current) return

        await holdWhilePlaying(list[i].holdMs)
        if (abortRef.current) return
      }

      setCursor((c) => ({ ...c, visible: false }))
      await holdWhilePlaying(800)
      if (!abortRef.current) onClose()
    })()

    return () => {
      abortRef.current = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, pack])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        abortRef.current = true
        onClose()
      }
      if (e.key === 'p' || e.key === 'P') {
        setPlaying((p) => {
          playingRef.current = !p
          return !p
        })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const pad = 6
  const tip = workTip || scene?.tip || ''

  return (
    <>
      {ring && (
        <div
          className="fixed z-[19990] pointer-events-none rounded-md border-2 border-[#36499B]/50 transition-all duration-400 ease-out"
          style={{
            top: Math.max(0, ring.top - pad),
            left: Math.max(0, ring.left - pad),
            width: ring.width + pad * 2,
            height: ring.height + pad * 2,
            boxShadow: '0 0 0 3px rgba(54,73,155,0.10)'
          }}
          aria-hidden
        />
      )}

      {/* Cursor + tip cạnh trỏ */}
      {cursor.visible && (
        <div
          className="fixed z-[20001] pointer-events-none transition-transform duration-[420ms] ease-out"
          style={{
            left: 0,
            top: 0,
            transform: `translate(${cursor.x}px, ${cursor.y}px)`
          }}
          aria-hidden
        >
          <div
            className="relative"
            style={{ transform: `translate(-18%, -8%) scale(${cursor.clicking ? 0.9 : 1})` }}
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <path
                d="M5.5 3.5L19 12.2l-6.1 1.4L10.2 20.5 5.5 3.5Z"
                fill="#232323"
                stroke="#fff"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
            {cursor.clicking && (
              <span className="absolute left-0.5 top-0.5 w-4 h-4 rounded-full border-2 border-[#36499B]/60 animate-ping" />
            )}
          </div>
          {tip ? (
            <div className="absolute left-5 top-5 w-max min-w-[220px] max-w-[420px] px-3 py-1.5 rounded-md bg-[#232323] text-white text-[12px] font-medium leading-snug shadow-md whitespace-nowrap">
              {tip}
            </div>
          ) : null}
        </div>
      )}

      {/* Controls gọn — không caption */}
      <div className="fixed z-[20000] top-3 right-3 flex items-center gap-1 rounded-md border border-[#E6E8EC] bg-white/95 backdrop-blur-sm shadow-sm px-1 py-0.5 pointer-events-auto">
        <span className="px-1.5 text-[10px] tabular-nums text-[#777E90] font-medium">
          {sceneIndex + 1}/{total}
        </span>
        <button
          type="button"
          onClick={() => {
            setPlaying((p) => {
              playingRef.current = !p
              return !p
            })
          }}
          className="p-1.5 rounded text-[#777E90] hover:bg-[#F2F6FC] hover:text-[#232323] cursor-pointer"
          title={playing ? 'Pause (P)' : 'Play (P)'}
        >
          {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>
        <button
          type="button"
          onClick={() => {
            abortRef.current = true
            onClose()
          }}
          className="p-1.5 rounded text-[#777E90] hover:bg-[#F2F6FC] hover:text-[#232323] cursor-pointer"
          title="Stop (Esc)"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </>
  )
}
