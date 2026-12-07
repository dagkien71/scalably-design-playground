import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { markJobDone, readJobs, upsertJob } from './prompt-jobs.mjs'

const latestFile = path.resolve(process.cwd(), 'brief-active/PROMPT_LATEST.json')
const historyFile = path.resolve(process.cwd(), 'brief-active/PROMPT_HISTORY.json')
const ackFile = path.resolve(process.cwd(), 'brief-active/AI_DISPATCH_ACK.json')

/** promptIds currently being handed to Antigravity CLI */
const inFlight = new Set()
/** promptIds already delivered this watcher lifetime */
const delivered = new Set()

function readLatest() {
  try {
    if (!fs.existsSync(latestFile)) return null
    return JSON.parse(fs.readFileSync(latestFile, 'utf8'))
  } catch {
    return null
  }
}

function readHistory() {
  try {
    if (!fs.existsSync(historyFile)) return null
    return JSON.parse(fs.readFileSync(historyFile, 'utf8'))
  } catch {
    return null
  }
}

function writeAck(id, ok, message = '', extras = {}) {
  try {
    fs.writeFileSync(
      ackFile,
      JSON.stringify(
        {
          id,
          ok,
          message,
          ...extras,
          dispatchedAt: new Date().toISOString()
        },
        null,
        2
      ),
      'utf8'
    )
  } catch {
    /* ignore */
  }
}

/**
 * @param {string} prompt
 * @param {string} promptId
 * @param {{ parallel?: boolean }} opts
 * parallel=false → reuse last Antigravity window (-r)
 * parallel=true  → new chat session (no -r) so main agent keeps working
 */
function triggerAntigravity(prompt, promptId, opts = {}) {
  if (!prompt || typeof prompt !== 'string') return
  if (inFlight.has(promptId) || delivered.has(promptId)) {
    return
  }

  const parallel = Boolean(opts.parallel)
  const scope = opts.scope || 'screen'
  const thinkingMode =
    opts.thinkingMode === 'fast' || prompt.includes('[AI_MODE: FAST') ? 'fast' : 'thinking'
  inFlight.add(promptId)

  const isWin = process.platform === 'win32'
  let proc

  try {
    if (isWin) {
      const localApp = path.join(
        process.env.LOCALAPPDATA || 'C:\\Users\\admin\\AppData\\Local',
        'Programs',
        'Antigravity IDE',
        'bin',
        'antigravity-ide.cmd'
      )
      const reuseFlag = parallel ? '' : ' -r'
      const fullCmd = `""${localApp}" chat${reuseFlag} --mode agent -"`
      proc = spawn('cmd.exe', ['/d', '/s', '/c', fullCmd], {
        windowsVerbatimArguments: true,
        stdio: ['pipe', 'pipe', 'pipe']
      })
    } else {
      const args = parallel
        ? ['chat', '--mode', 'agent', '-']
        : ['chat', '-r', '--mode', 'agent', '-']
      proc = spawn('antigravity-ide', args, {
        stdio: ['pipe', 'pipe', 'pipe']
      })
    }

    let stderr = ''
    proc.stderr?.on('data', (d) => {
      stderr += d.toString()
    })

    proc.on('error', (err) => {
      inFlight.delete(promptId)
      console.error('[watch-brief] Subprocess spawn error:', err)
      writeAck(promptId, false, String(err), { parallel })
    })

    proc.on('close', (code) => {
      inFlight.delete(promptId)
      if (code === 0) {
        delivered.add(promptId)
        console.log(
          `\x1b[32m[watch-brief] Antigravity IDE received prompt ${promptId} (${parallel ? 'parallel/new chat' : 'primary/reuse'}).\x1b[0m`
        )
        writeAck(promptId, true, parallel ? 'Delivered as parallel chat' : 'Delivered to primary chat', {
          parallel
        })
        upsertJob({
          id: promptId,
          mode: parallel ? 'parallel' : 'primary',
          status: 'active',
          dispatchedAt: new Date().toISOString()
        })
      } else {
        console.warn(`[watch-brief] CLI exited with code ${code}:`, stderr)
        writeAck(promptId, false, stderr || `Exit code ${code}`, { parallel })
      }
    })

    const hasModeMarker =
      prompt.includes('[AI_MODE:') || prompt.includes('[SCALABLY_IMPLICIT_GUARDRAILS]')
    const implicitGuardrails =
      scope !== 'webui-sync' && !hasModeMarker
        ? thinkingMode === 'fast'
          ? `\n[AI_MODE: FAST / NO_THINKING] Rapid surgical edit — skip UI Root screenshot sweeps & Puppeteer QA; edit target with @scalably/ui tokens + quick tsc only.\n\n`
          : `\n[AI_MODE: THINKING / DEEP_ARCHITECT]\n[SCALABLY_IMPLICIT_GUARDRAILS] Auto-enforced even if prompt omitted it: STEP 0 READ UI ROOT FIRST via read_file on 1-2 matching screenshots in src/cloned-pages/*.png (e.g. auth-community-147.png, auth-community-project-create-pass.png, auth-community-project-pass-detail.png, auth-access-limited-cards.png, auth-community-settings.png, auth-dashboard-147.png) + read src/design-lab/SCALABLY_REUSE_RULES.md + SCALABLY_UI_CATALOG.md. KEEP & REUSE ScalablyProjectShell.tsx (ScalablyProjectSidebarShell, ScalablyProjectTabs, ScalablyProjectSearch, ScalablyProjectCard) + ALL matching @scalably/ui components (Sidebar, Button, IconButton, Input, SearchInput, Select, DatePicker, QuantityInput, CheckBox, Radio, Switch, OtpInput, Card, Table, List, Tabs, TabItem, Accordion, Badge, StatusBadge, Tag, Avatar, EmptyState, Pagination, Alert, Toast, Tooltip, Popover, DropdownMenu, FileUpload, LoadingSpinner, AppLogo, native @scalably/ui SVG icons) + LabModal + useLabLocale() + useArtboardDevice(). FORBIDDEN: raw <button>/<input>/<select>/<textarea>, lucide-react, custom *Sidebar rebuilds, inline [EN|JA] toggle. INNOVATE ONLY ON business flow & domain layout composed from those bricks matching live UI root aesthetics. If links exist, inspect them first.\n\n`
        : ''

    const banner = parallel
      ? scope === 'webui-sync'
        ? `[PARALLEL_JOB][WEBUI_SYNC] PROMPT_ID: ${promptId}\nThis is a PARALLEL Web UI 1-1 Sync job. Do NOT spawn Lab skeletons or modify LAB_STATUS.json. When done complete via /__sync-webui.\n\n`
        : `[PARALLEL_JOB] PROMPT_ID: ${promptId}\nThis is a PARALLEL Studio Run AI job. Do NOT wait on other agents. Use a unique Lab frameId. When done write LAB_STATUS ready with promptId \"${promptId}\".\n` +
          implicitGuardrails +
          `\n`
      : `[PRIMARY_JOB] PROMPT_ID: ${promptId}\n` + implicitGuardrails + `\n`

    proc.stdin?.write(banner + prompt)
    proc.stdin?.end()
  } catch (err) {
    inFlight.delete(promptId)
    console.error('[watch-brief] Error writing prompt to CLI:', err)
    writeAck(promptId, false, String(err), { parallel })
  }
}

function resolveEntryPrompt(entry) {
  if (entry?.prompt) return entry.prompt
  const hist = readHistory()
  const found = hist?.entries?.find((e) => e.id === entry?.id)
  return found?.prompt || ''
}

function shouldParallel(entry) {
  if (!entry) return false
  // Explicit mode from /__run-ai wins (element can be parallel while a screen job is busy)
  if (entry.dispatchMode === 'parallel') return true
  if (entry.dispatchMode === 'primary') return false
  const jobs = readJobs()
  return jobs.jobs.some(
    (j) =>
      j.id !== entry.id &&
      j.status === 'active' &&
      j.scope !== 'element' &&
      (j.mode === 'primary' || j.mode === 'parallel')
  )
}

function considerEntry(entry) {
  if (!entry?.id) return
  if (!(entry.status === 'active' || entry.status === 'queued')) return
  if (delivered.has(entry.id) || inFlight.has(entry.id)) return

  const fullPrompt = resolveEntryPrompt(entry)
  if (!fullPrompt) return

  const parallel = shouldParallel(entry)
  console.log(
    `\n\x1b[35m[AI TRIGGER]\x1b[0m ${entry.id} (${entry.intent || 'Element Inspect'}) → ${parallel ? 'PARALLEL new chat' : 'PRIMARY reuse'}`
  )
  triggerAntigravity(fullPrompt, entry.id, {
    parallel,
    scope: entry.scope,
    thinkingMode: entry.thinkingMode
  })
}

// Seed delivered with EVERY known id at boot — never re-fire stale history
const initial = readLatest()
if (initial?.id) delivered.add(initial.id)
const bootHist = readHistory()
for (const e of bootHist?.entries || []) {
  if (e?.id) delivered.add(e.id)
}
const bootJobs = readJobs()
for (const j of bootJobs.jobs) {
  if (j?.id) delivered.add(j.id)
}

console.log(
  `\x1b[36m[AI WATCHER]\x1b[0m Continuous Brief & Inspect Hook started (primary + parallel). Ignoring ${delivered.size} existing prompt id(s)...`
)

setInterval(() => {
  const hist = readHistory()
  const latest = readLatest()

  // Prefer history active entries so parallel jobs aren't lost when LATEST moves
  const actives = (hist?.entries || []).filter(
    (e) => e && (e.status === 'active' || e.status === 'queued') && e.id && !delivered.has(e.id)
  )
  if (actives.length) {
    // Oldest first so the first Run AI stays primary when both appear in same tick
    const ordered = [...actives].sort((a, b) => String(a.at).localeCompare(String(b.at)))
    for (const entry of ordered) considerEntry(entry)
    return
  }

  if (latest?.id && !delivered.has(latest.id)) considerEntry(latest)
}, 500)

// Optional: if a job is marked done via LAB_STATUS or WEBUI_SYNC_STATUS elsewhere, keep ledger tidy
setInterval(() => {
  try {
    const statusPath = path.resolve(process.cwd(), 'brief-active/LAB_STATUS.json')
    if (fs.existsSync(statusPath)) {
      const status = JSON.parse(fs.readFileSync(statusPath, 'utf8'))
      if (status?.status === 'ready' && status.promptId) {
        markJobDone(status.promptId, {
          labFrameId: status.frameId,
          message: status.message
        })
      }
    }
    const webuiStatusPath = path.resolve(process.cwd(), 'brief-active/WEBUI_SYNC_STATUS.json')
    if (fs.existsSync(webuiStatusPath)) {
      const ws = JSON.parse(fs.readFileSync(webuiStatusPath, 'utf8'))
      if ((ws?.status === 'done' || ws?.status === 'error') && ws.promptId) {
        markJobDone(ws.promptId, {
          message: ws.message
        })
      }
    }
  } catch {
    /* ignore */
  }
}, 2000)
