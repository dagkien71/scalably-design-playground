import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import type { Plugin } from 'vite'
import {
  captureDesignTree,
  diffDesignTrees,
  restoreDesignTree,
  withSnapshotLock,
  type TouchedFile
} from './designSnapshot'

/**
 * Dev-only: POST /__brief writes Brief files OUTSIDE `src/` so Vite watch
 * does not full-reload the app in a loop.
 */
function brainLogsRoot() {
  const home = process.env.USERPROFILE || process.env.HOME || ''
  return path.join(home, '.gemini', 'antigravity', 'brain')
}

function readFileTail(file: string, bytes = 180_000) {
  const st = fs.statSync(file)
  const start = Math.max(0, st.size - bytes)
  const fd = fs.openSync(file, 'r')
  try {
    const buf = Buffer.alloc(st.size - start)
    fs.readSync(fd, buf, 0, buf.length, start)
    return buf.toString('utf8')
  } finally {
    fs.closeSync(fd)
  }
}

let cachedTranscript: { file: string; mtime: number; scannedAt: number } | null = null

function newestBrainTranscript(): { file: string; mtime: number } | null {
  const now = Date.now()
  // Full brain scan is slow on Windows — reuse the last file and only re-stat it.
  if (cachedTranscript && now - cachedTranscript.scannedAt < 20000) {
    try {
      const st = fs.statSync(cachedTranscript.file)
      return { file: cachedTranscript.file, mtime: st.mtimeMs }
    } catch {
      cachedTranscript = null
    }
  }
  const root = brainLogsRoot()
  if (!fs.existsSync(root)) return null
  let best: { file: string; mtime: number } | null = null
  const brains = fs.readdirSync(root, { withFileTypes: true })
  for (const ent of brains) {
    if (!ent.isDirectory()) continue
    const file = path.join(root, ent.name, '.system_generated', 'logs', 'transcript.jsonl')
    try {
      const st = fs.statSync(file)
      if (!best || st.mtimeMs > best.mtime) best = { file, mtime: st.mtimeMs }
    } catch {
      /* ignore */
    }
  }
  cachedTranscript = best ? { ...best, scannedAt: now } : null
  return best
}

function stepLabel(step: {
  tool_calls?: Array<{ args?: { toolSummary?: string } }>
  thinking?: string
}): string | null {
  for (const call of step.tool_calls || []) {
    const raw = call?.args?.toolSummary
    if (!raw) continue
    const text = String(raw).replace(/^"+|"+$/g, '').trim()
    if (text) return text.length > 96 ? `${text.slice(0, 94)}…` : text
  }
  if (step.thinking) {
    const line = String(step.thinking)
      .split('\n')
      .map((s) => s.trim())
      .find(Boolean)
    if (line) return line.length > 96 ? `${line.slice(0, 94)}…` : line
  }
  return null
}

function readAntigravitySteps(sinceMs: number) {
  const hit = newestBrainTranscript()
  if (!hit) return { latest: null, steps: [] as { index: number; text: string; at: string }[] }
  const raw = readFileTail(hit.file)
  const steps: { index: number; text: string; at: string }[] = []
  for (const line of raw.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed.startsWith('{')) continue
    let row: {
      step_index?: number
      type?: string
      created_at?: string
      tool_calls?: Array<{ args?: { toolSummary?: string } }>
      thinking?: string
    }
    try {
      row = JSON.parse(trimmed)
    } catch {
      continue
    }
    if (row.type !== 'PLANNER_RESPONSE') continue
    const at = row.created_at || ''
    const t = at ? Date.parse(at) : NaN
    if (sinceMs > 0 && Number.isFinite(t) && t < sinceMs) continue
    const text = stepLabel(row)
    if (!text) continue
    steps.push({ index: row.step_index || steps.length + 1, text, at })
  }
  const latest = steps.length ? steps[steps.length - 1].text : null
  return { latest, steps: steps.slice(-8), file: path.basename(path.dirname(path.dirname(hit.file))) }
}

export function briefSyncPlugin(): Plugin {
  let root = process.cwd()

  const outDir = () => path.join(root, 'brief-active')
  const mdPath = () => path.join(outDir(), 'ACTIVE_BRIEF.md')
  const jsonPath = () => path.join(outDir(), 'ACTIVE_BRIEF.json')
  const statusPath = () => path.join(outDir(), 'LAB_STATUS.json')
  const historyPath = () => path.join(outDir(), 'PROMPT_HISTORY.json')
  const latestPath = () => path.join(outDir(), 'PROMPT_LATEST.json')
  const jobsPath = () => path.join(outDir(), 'PROMPT_JOBS.json')

  type BriefSnapshot = {
    flow?: string
    intent?: string
    screens?: string[]
    interactive?: boolean
    viewports?: string[]
    thinkingMode?: 'thinking' | 'fast'
  }

  type RevertBackupMeta = {
    at: string
    backupTreeHash: string
    targetPromptId: string
    mode: 'full' | 'scoped'
    targetLabel?: string
  }

  type HistoryEntry = {
    id: string
    at: string
    source: string
    signal: string
    generatingFrameId: string
    intent: string
    status: string
    prompt: string
    promptPreview: string
    labFrameId?: string
    labFrameIds?: string[]
    message?: string
    imagePaths?: string[]
    /** primary = reuse Antigravity chat; parallel = new chat while busy */
    dispatchMode?: 'primary' | 'parallel'
    scope?: 'screen' | 'element' | 'component' | 'webui-sync'
    thinkingMode?: 'thinking' | 'fast'
    preTreeHash?: string
    postTreeHash?: string
    touchedFiles?: TouchedFile[]
    snapshotAt?: string
    activeWorkspaceId?: string
    briefSnapshot?: BriefSnapshot
  }

  type PromptJob = {
    id: string
    mode: 'primary' | 'parallel'
    status: 'active' | 'done'
    scope?: 'screen' | 'element' | 'component' | 'webui-sync'
    generatingFrameId?: string
    intent?: string
    labFrameId?: string
    labFrameIds?: string[]
    message?: string
    imagePaths?: string[]
    activeWorkspaceId?: string
    dispatchedAt?: string
    updatedAt?: string
  }

  type PromptJobsFile = {
    version: 1
    primaryId: string | null
    jobs: PromptJob[]
    updatedAt: string
  }

  const emptyJobs = (): PromptJobsFile => ({
    version: 1,
    primaryId: null,
    jobs: [],
    updatedAt: new Date().toISOString()
  })

  const readJobs = (): PromptJobsFile => {
    try {
      if (!fs.existsSync(jobsPath())) return emptyJobs()
      const parsed = JSON.parse(fs.readFileSync(jobsPath(), 'utf8')) as PromptJobsFile
      if (!parsed || !Array.isArray(parsed.jobs)) return emptyJobs()
      return {
        version: 1,
        primaryId: parsed.primaryId ?? null,
        jobs: parsed.jobs,
        updatedAt: parsed.updatedAt || new Date().toISOString()
      }
    } catch {
      return emptyJobs()
    }
  }

  const writeJobs = (file: PromptJobsFile) => {
    fs.mkdirSync(outDir(), { recursive: true })
    const next: PromptJobsFile = {
      version: 1,
      primaryId: file.primaryId ?? null,
      jobs: file.jobs || [],
      updatedAt: new Date().toISOString()
    }
    fs.writeFileSync(jobsPath(), JSON.stringify(next, null, 2), 'utf8')
    return next
  }

  const hasActiveScreenJob = () =>
    readJobs().jobs.some(
      (j) =>
        j.status === 'active' &&
        j.scope !== 'element' &&
        (j.mode === 'primary' || j.mode === 'parallel')
    )

  const upsertJob = (job: PromptJob) => {
    const file = readJobs()
    const existing = file.jobs.find((j) => j.id === job.id) || ({} as Partial<PromptJob>)
    const rest = file.jobs.filter((j) => j.id !== job.id)
    const nextJob: PromptJob = { ...existing, ...job, updatedAt: new Date().toISOString() }
    const jobs = [nextJob, ...rest].slice(0, 40)
    let primaryId = file.primaryId
    if (nextJob.mode === 'primary' && nextJob.status === 'active') primaryId = nextJob.id
    if (nextJob.status === 'done' && primaryId === nextJob.id) {
      primaryId =
        jobs.find((j) => j.status === 'active' && j.mode === 'primary' && j.scope !== 'element')
          ?.id ?? null
    }
    return writeJobs({ version: 1, primaryId, jobs, updatedAt: new Date().toISOString() })
  }

  const markJobDone = (id: string, extras: Partial<PromptJob> = {}) => {
    const file = readJobs()
    const jobs = file.jobs.map((j) =>
      j.id === id
        ? { ...j, ...extras, status: 'done' as const, updatedAt: new Date().toISOString() }
        : j
    )
    let primaryId = file.primaryId
    if (primaryId === id) {
      primaryId =
        jobs.find((j) => j.status === 'active' && j.mode === 'primary' && j.scope !== 'element')
          ?.id ?? null
    }
    return writeJobs({ version: 1, primaryId, jobs, updatedAt: new Date().toISOString() })
  }

  type HistoryFile = {
    version: 1
    latestId: string | null
    entries: HistoryEntry[]
    lastRevertBackup?: RevertBackupMeta | null
  }

  const emptyHistory = (): HistoryFile => ({
    version: 1,
    latestId: null,
    entries: [],
    lastRevertBackup: null
  })

  const readHistory = (): HistoryFile => {
    try {
      if (!fs.existsSync(historyPath())) return emptyHistory()
      const parsed = JSON.parse(fs.readFileSync(historyPath(), 'utf8')) as HistoryFile
      if (!parsed || !Array.isArray(parsed.entries)) return emptyHistory()
      return {
        version: 1,
        latestId: parsed.latestId ?? parsed.entries[0]?.id ?? null,
        entries: parsed.entries,
        lastRevertBackup: parsed.lastRevertBackup ?? null
      }
    } catch {
      return emptyHistory()
    }
  }

  const readBriefSnapshotFromDisk = (): BriefSnapshot | undefined => {
    try {
      if (!fs.existsSync(jsonPath())) return undefined
      const raw = JSON.parse(fs.readFileSync(jsonPath(), 'utf8')) as Record<string, unknown>
      return {
        flow: typeof raw.flow === 'string' ? raw.flow : undefined,
        intent: typeof raw.intent === 'string' ? raw.intent : undefined,
        screens: Array.isArray(raw.screens) ? raw.screens.map(String) : undefined,
        interactive: typeof raw.interactive === 'boolean' ? raw.interactive : undefined,
        viewports: Array.isArray(raw.viewports) ? raw.viewports.map(String) : undefined,
        thinkingMode:
          raw.thinkingMode === 'fast' || raw.thinkingMode === 'thinking'
            ? raw.thinkingMode
            : undefined
      }
    } catch {
      return undefined
    }
  }

  const finalizeEntrySnapshot = (entryId: string, force = false) => {
    const file = readHistory()
    const target = file.entries.find((e) => e.id === entryId)
    if (!target || (target.postTreeHash && !force)) return
    const post = captureDesignTree(root, `post-${entryId}`)
    if (!post.ok || !post.treeHash) return
    const touchedFiles = diffDesignTrees(root, target.preTreeHash, post.treeHash)
    const nextFile = readHistory()
    const entries = nextFile.entries.map((e) =>
      e.id === entryId
        ? {
          ...e,
          postTreeHash: post.treeHash,
          touchedFiles,
          snapshotAt: new Date().toISOString()
        }
        : e
    )
    writeHistory({
      version: 1,
      latestId: nextFile.latestId,
      entries,
      lastRevertBackup: nextFile.lastRevertBackup ?? null
    })
  }

  const writeHistory = (file: HistoryFile) => {
    fs.mkdirSync(outDir(), { recursive: true })
    fs.writeFileSync(historyPath(), JSON.stringify(file, null, 2), 'utf8')
    const latest = file.entries.find((e) => e.id === file.latestId) ?? file.entries[0] ?? null
    fs.writeFileSync(
      latestPath(),
      JSON.stringify(
        latest
          ? {
            id: latest.id,
            at: latest.at,
            source: latest.source,
            signal: latest.signal,
            generatingFrameId: latest.generatingFrameId,
            intent: latest.intent,
            status: latest.status,
            promptPreview: latest.promptPreview,
            labFrameId: latest.labFrameId,
            labFrameIds: latest.labFrameIds,
            message: latest.message,
            imagePaths: latest.imagePaths,
            dispatchMode: latest.dispatchMode,
            scope: latest.scope,
            activeWorkspaceId: latest.activeWorkspaceId,
            updatedAt: new Date().toISOString()
          }
          : { id: null, status: 'idle', updatedAt: new Date().toISOString() },
        null,
        2
      ),
      'utf8'
    )
  }

  const ACTIVITY_RETENTION_MS = 7 * 24 * 60 * 60 * 1000
  type SyncActivityKind =
    | 'component-added'
    | 'component-updated'
    | 'screen-added'
    | 'screen-updated'
    | 'tokens-updated'
    | 'pushed-to-figma'
  interface SyncActivityEntry {
    id: string
    at: string
    kind: SyncActivityKind
    title: string
    detail?: string
    targetId?: string
    targetName?: string
    targetMode?: 'reference' | 'lab' | 'ui'
    read?: boolean
  }
  const activityLogPath = () => path.join(outDir(), 'sync-activity-log.json')
  const pruneActivityLogs = (list: SyncActivityEntry[]): SyncActivityEntry[] => {
    const cutoff = Date.now() - ACTIVITY_RETENTION_MS
    return list
      .filter((item) => {
        const ts = Date.parse(item.at || '')
        return Number.isFinite(ts) && ts >= cutoff
      })
      .slice(0, 200)
  }
  const readActivityLogs = (): SyncActivityEntry[] => {
    try {
      if (!fs.existsSync(activityLogPath())) return []
      const raw = JSON.parse(fs.readFileSync(activityLogPath(), 'utf8'))
      const list = Array.isArray(raw) ? (raw as SyncActivityEntry[]) : []
      const pruned = pruneActivityLogs(list)
      if (pruned.length !== list.length) {
        fs.mkdirSync(outDir(), { recursive: true })
        fs.writeFileSync(activityLogPath(), JSON.stringify(pruned, null, 2), 'utf8')
      }
      return pruned
    } catch {
      return []
    }
  }
  const writeActivityLogs = (list: SyncActivityEntry[]) => {
    const pruned = pruneActivityLogs(list)
    fs.mkdirSync(outDir(), { recursive: true })
    fs.writeFileSync(activityLogPath(), JSON.stringify(pruned, null, 2), 'utf8')
    return pruned
  }
  const appendSyncActivity = (entry: Omit<SyncActivityEntry, 'id' | 'at' | 'read'>) => {
    const current = readActivityLogs()
    const item: SyncActivityEntry = {
      id: `act-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      at: new Date().toISOString(),
      read: false,
      ...entry
    }
    writeActivityLogs([item, ...current])
    return item
  }

  const webuiStatusPath = () => path.join(outDir(), 'WEBUI_SYNC_STATUS.json')
  const reconcileWebuiSyncCompletion = () => {
    try {
      if (!fs.existsSync(webuiStatusPath())) return
      const ws = JSON.parse(fs.readFileSync(webuiStatusPath(), 'utf8')) as {
        status?: string
        promptId?: string
        message?: string
        currentPageId?: string
      }
      if (!ws?.promptId || (ws.status !== 'done' && ws.status !== 'error')) return
      const targetPromptId = ws.promptId
      const msg = ws.message || (ws.status === 'done' ? 'Web UI 1-1 sync verified' : 'Web UI sync failed')

      const jobsFile = readJobs()
      const job = jobsFile.jobs.find((j) => j.id === targetPromptId)
      if (job && job.status === 'active') {
        markJobDone(targetPromptId, { message: msg })
      }

      const hist = readHistory()
      const histEntry = hist.entries.find((e) => e.id === targetPromptId)
      if (histEntry && histEntry.status !== 'done') {
        const nowIso = new Date().toISOString()
        const updated = hist.entries.map((e) =>
          e.id === targetPromptId ? { ...e, status: 'done', message: msg, updatedAt: nowIso } : e
        )
        writeHistory({ ...hist, entries: updated })
      }
    } catch {
      /* ignore */
    }
  }

  const triggerAntigravityChat = (prompt: string): Promise<{ ok: boolean; message?: string }> => {
    return new Promise((resolve) => {
      const isWin = process.platform === 'win32'
      let proc
      if (isWin) {
        const localApp = path.join(
          process.env.LOCALAPPDATA || 'C:\\Users\\admin\\AppData\\Local',
          'Programs',
          'Antigravity IDE',
          'bin',
          'antigravity-ide.cmd'
        )
        const fullCmd = `""${localApp}" chat -r --mode agent -"`
        proc = spawn('cmd.exe', ['/d', '/s', '/c', fullCmd], {
          windowsVerbatimArguments: true,
          stdio: ['pipe', 'pipe', 'pipe']
        })
      } else {
        proc = spawn('antigravity-ide', ['chat', '-r', '--mode', 'agent', '-'], {
          stdio: ['pipe', 'pipe', 'pipe']
        })
      }

      let stdout = ''
      let stderr = ''
      proc.stdout?.on('data', (d) => {
        stdout += d.toString()
      })
      proc.stderr?.on('data', (d) => {
        stderr += d.toString()
      })

      proc.on('error', (err) => {
        console.error('[Run AI] Spawn error:', err)
        resolve({ ok: false, message: String(err) })
      })

      proc.on('close', (code) => {
        if (code === 0) {
          console.log('[Run AI] Antigravity IDE received prompt successfully.')
          resolve({ ok: true, message: stdout.trim() })
        } else {
          console.warn(`[Run AI] Exited with code ${code}:`, stderr)
          resolve({ ok: false, message: stderr || `Exit code ${code}` })
        }
      })

      try {
        proc.stdin?.write(prompt)
        proc.stdin?.end()
      } catch (e) {
        console.error('[Run AI] Stdin write error:', e)
      }
    })
  }

  return {
    name: 'scalably-brief-sync',
    configResolved(config) {
      root = config.root
    },
    configureServer(server) {
      // Never watch brief output — writing it must not restart the client
      server.watcher.unwatch(outDir())
      server.watcher.addListener?.('add', () => undefined)

      // Live Antigravity planner steps (toolSummary) from the newest brain transcript
      server.middlewares.use('/__ai-steps', (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }
        if (req.method !== 'GET') {
          next()
          return
        }
        try {
          const url = new URL(req.url || '/', 'http://localhost')
          const since = Number(url.searchParams.get('since') || '0')
          const payload = readAntigravitySteps(Number.isFinite(since) ? since : 0)
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify(payload))
        } catch (e) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ latest: null, steps: [], error: String(e) }))
        }
      })

      server.middlewares.use('/__prompt-jobs', (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }
        if (req.method !== 'GET') {
          next()
          return
        }
        try {
          reconcileWebuiSyncCompletion()
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify(readJobs()))
        } catch (e) {
          res.statusCode = 500
          res.end(JSON.stringify({ version: 1, primaryId: null, jobs: [], error: String(e) }))
        }
      })

      server.middlewares.use('/__prompt-history', (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }

        const wantLatest = (req.url || '').includes('latest=1')

        if (req.method === 'GET') {
          try {
            reconcileWebuiSyncCompletion()
            const file = readHistory()
            if (wantLatest) {
              const latest =
                file.entries.find((e) => e.id === file.latestId) ?? file.entries[0] ?? null
              res.setHeader('Content-Type', 'application/json; charset=utf-8')
              res.end(JSON.stringify({ latest }))
              return
            }
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.end(JSON.stringify(file))
          } catch (e) {
            res.statusCode = 500
            res.end(JSON.stringify({ error: String(e) }))
          }
          return
        }

        if (req.method !== 'POST') {
          next()
          return
        }

        const chunks: Buffer[] = []
        req.on('data', (c) => chunks.push(Buffer.from(c)))
        req.on('end', async () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8')
            const body = JSON.parse(raw) as {
              action?: string
              entry?: HistoryEntry
              maxEntries?: number
              id?: string
              status?: string
              labFrameId?: string
              labFrameIds?: string[]
              message?: string
            }
            const file = readHistory()
            const action = body.action || 'append'

            if (action === 'append' && body.entry?.id) {
              await withSnapshotLock(() => {
                const max = Math.min(Math.max(body.maxEntries ?? 30, 5), 50)
                let preTreeHash = body.entry!.preTreeHash
                if (!preTreeHash) {
                  const snap = captureDesignTree(root, `pre-${body.entry!.id}`)
                  if (snap.ok && snap.treeHash) preTreeHash = snap.treeHash
                }
                const nextEntry: HistoryEntry = {
                  ...body.entry!,
                  preTreeHash,
                  briefSnapshot: body.entry!.briefSnapshot ?? readBriefSnapshotFromDisk()
                }
                const fresh = readHistory()
                const nextEntries = [
                  nextEntry,
                  ...fresh.entries.filter((e) => e.id !== nextEntry.id)
                ].slice(0, max)
                writeHistory({
                  version: 1,
                  latestId: nextEntry.id,
                  entries: nextEntries,
                  lastRevertBackup: fresh.lastRevertBackup ?? null
                })
              })
              res.setHeader('Content-Type', 'application/json')
              res.end(
                JSON.stringify({
                  ok: true,
                  path: 'brief-active/PROMPT_HISTORY.json',
                  latest: 'brief-active/PROMPT_LATEST.json',
                  id: body.entry.id
                })
              )
              return
            }

            if (action === 'patch' && body.id && body.status) {
              await withSnapshotLock(() => {
                const fresh = readHistory()
                const entries = fresh.entries.map((e) =>
                  e.id === body.id
                    ? {
                      ...e,
                      status: body.status!,
                      labFrameId: body.labFrameId ?? e.labFrameId,
                      labFrameIds: Array.isArray(body.labFrameIds)
                        ? body.labFrameIds
                        : e.labFrameIds,
                      message: body.message ?? e.message
                    }
                    : e
                )
                writeHistory({
                  version: 1,
                  latestId: fresh.latestId,
                  entries,
                  lastRevertBackup: fresh.lastRevertBackup ?? null
                })
                if (body.status === 'done') {
                  finalizeEntrySnapshot(body.id!)
                }
              })
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true, id: body.id, status: body.status }))
              return
            }

            res.statusCode = 400
            res.end(JSON.stringify({ ok: false, error: 'Invalid prompt-history body' }))
          } catch (e) {
            res.statusCode = 400
            res.end(JSON.stringify({ ok: false, error: String(e) }))
          }
        })
      })

      server.middlewares.use('/__duplicate-frame', (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }

        if (req.method !== 'POST') {
          next()
          return
        }

        const chunks: Buffer[] = []
        req.on('data', (c) => chunks.push(Buffer.from(c)))
        req.on('end', async () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8')
            const body = JSON.parse(raw) as { sourceFrameId?: string }
            const sourceFrameId = body.sourceFrameId?.trim()
            if (!sourceFrameId) {
              res.statusCode = 400
              res.end(JSON.stringify({ ok: false, error: 'Missing sourceFrameId' }))
              return
            }

            const registryPath = path.resolve(root, 'src/design-lab/registry.ts')
            if (!fs.existsSync(registryPath)) {
              res.statusCode = 500
              res.end(JSON.stringify({ ok: false, error: 'registry.ts not found' }))
              return
            }

            let registryContent = fs.readFileSync(registryPath, 'utf8')

            // 1. Locate the frame in registry.ts
            const idRegex = new RegExp(`id:\\s*['"]${sourceFrameId}['"]([\\s\\S]*?)(?:\\n\\s*\\},|\\n\\s*\\})`, 'm')
            const match = registryContent.match(idRegex)

            if (!match) {
              res.statusCode = 404
              res.end(JSON.stringify({ ok: false, error: `Frame ${sourceFrameId} not found in registry.ts` }))
              return
            }

            const frameBlock = match[0]

            // Find Component name
            const compMatch = frameBlock.match(/Component:\s*([A-Za-z0-9_]+)/)
            if (!compMatch) {
              res.statusCode = 400
              res.end(JSON.stringify({ ok: false, error: `Component not found for frame ${sourceFrameId}` }))
              return
            }
            const sourceCompName = compMatch[1]

            // Find import statement for sourceCompName
            const importRegex = new RegExp(`import\\s+${sourceCompName}\\s+from\\s+['"]([^'"]+)['"]`)
            const importMatch = registryContent.match(importRegex)
            if (!importMatch) {
              res.statusCode = 400
              res.end(JSON.stringify({ ok: false, error: `Import statement for ${sourceCompName} not found` }))
              return
            }
            const importRelPath = importMatch[1] // e.g. "./frames/CampaignManagementV2Frame"
            const sourceFileBasename = path.basename(importRelPath)
            const sourceDirPath = path.resolve(root, 'src/design-lab', path.dirname(importRelPath))

            let sourceFilePath = path.join(sourceDirPath, `${sourceFileBasename}.tsx`)
            if (!fs.existsSync(sourceFilePath)) {
              sourceFilePath = path.join(sourceDirPath, `${sourceFileBasename}.ts`)
            }
            if (!fs.existsSync(sourceFilePath)) {
              res.statusCode = 404
              res.end(JSON.stringify({ ok: false, error: `Source file ${sourceFilePath} not found` }))
              return
            }

            // 2. Generate new component & file names
            const timeTag = Date.now().toString(36).slice(-4)
            const cleanSourceBase = sourceCompName.replace(/_Copy_[a-z0-9]+/gi, '')
            const newCompName = `${cleanSourceBase}_Copy_${timeTag}`
            const ext = path.extname(sourceFilePath) || '.tsx'
            const newFileName = `${newCompName}${ext}`
            const newFilePath = path.join(sourceDirPath, newFileName)
            const newFrameId = `${sourceFrameId.replace(/-copy-[a-z0-9]+/gi, '')}-copy-${timeTag}`

            // 3. Read source file and clone with new component name
            let sourceCode = fs.readFileSync(sourceFilePath, 'utf8')
            sourceCode = sourceCode.replace(
              new RegExp(`export\\s+default\\s+function\\s+${sourceCompName}\\b`),
              `export default function ${newCompName}`
            )
            sourceCode = sourceCode.replace(
              new RegExp(`export\\s+default\\s+${sourceCompName}\\b`),
              `export default ${newCompName}`
            )
            fs.writeFileSync(newFilePath, sourceCode, 'utf8')

            // 4. Update registry.ts with new import and new frame entry
            const newImportLine = `import ${newCompName} from '${path.dirname(importRelPath)}/${newCompName}'`
            registryContent = registryContent.replace(importMatch[0], `${importMatch[0]}\n${newImportLine}`)

            const titleMatch = frameBlock.match(/title:\s*['"]([^'"]+)['"]/)
            const shortMatch = frameBlock.match(/shortLabel:\s*['"]([^'"]+)['"]/)
            const groupMatch = frameBlock.match(/group:\s*['"]([^'"]+)['"]/)
            const refMatch = frameBlock.match(/referencePageId:\s*['"]([^'"]+)['"]/)

            const baseTitle = titleMatch ? titleMatch[1].replace(/\s*\(Copy.*?\)/g, '') : 'Frame'
            const baseShort = shortMatch ? shortMatch[1].replace(/\s*copy/g, '') : 'Frame'
            const newTitle = `${baseTitle} (Copy ${timeTag.toUpperCase()})`
            const newShortLabel = `${baseShort} copy`

            const newFrameBlock = `  {
    id: '${newFrameId}',
    title: '${newTitle}',
    shortLabel: '${newShortLabel}',
    version: 'copy',${groupMatch ? `\n    group: '${groupMatch[1]}',` : ''}${refMatch ? `\n    referencePageId: '${refMatch[1]}',` : ''}
    notes: 'Independent component cloned from ${sourceFrameId}',
    Component: ${newCompName}
  },`

            const fullBlockMatch = registryContent.match(new RegExp(`(\\s*\\{[^\\}]*?id:\\s*['"]${sourceFrameId}['"][\\s\\S]*?\\},)`))
            if (fullBlockMatch) {
              registryContent = registryContent.replace(fullBlockMatch[0], `${fullBlockMatch[0]}\n${newFrameBlock}`)
            } else {
              registryContent = registryContent.replace(/(\n\]\s*\n\s*\/\*\*)/, `\n${newFrameBlock}$1`)
            }

            fs.writeFileSync(registryPath, registryContent, 'utf8')

            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({
              ok: true,
              newFrameId,
              title: newTitle,
              shortLabel: newShortLabel,
              newFileName
            }))
          } catch (e) {
            console.error('[__duplicate-frame] Error:', e)
            res.statusCode = 500
            res.end(JSON.stringify({ ok: false, error: String(e) }))
          }
        })
      })

      server.middlewares.use('/__delete-frame', (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }

        if (req.method !== 'POST') {
          next()
          return
        }

        const chunks: Buffer[] = []
        req.on('data', (c) => chunks.push(Buffer.from(c)))
        req.on('end', async () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8')
            const body = JSON.parse(raw) as { frameId?: string; frameIds?: string[] }
            const targetIds = Array.from(
              new Set(
                [
                  ...(Array.isArray(body.frameIds) ? body.frameIds : []),
                  ...(body.frameId ? [body.frameId] : [])
                ]
                  .map((s) => String(s || '').trim())
                  .filter((id) => Boolean(id) && id !== 'welcome')
              )
            )
            if (!targetIds.length) {
              res.statusCode = 400
              res.end(
                JSON.stringify({
                  ok: false,
                  error: 'Missing frameId / frameIds (cannot delete welcome)'
                })
              )
              return
            }

            const registryPath = path.resolve(root, 'src/design-lab/registry.ts')
            if (!fs.existsSync(registryPath)) {
              res.statusCode = 500
              res.end(JSON.stringify({ ok: false, error: 'registry.ts not found' }))
              return
            }

            let registryContent = fs.readFileSync(registryPath, 'utf8')
            const deletedFiles: string[] = []
            const dimPath = path.resolve(root, 'src/design-lab/frameDimensions.json')
            let dims: Record<string, unknown> | null = null
            if (fs.existsSync(dimPath)) {
              try {
                dims = JSON.parse(fs.readFileSync(dimPath, 'utf8')) as Record<string, unknown>
              } catch {
                dims = null
              }
            }
            let dimsChanged = false

            for (const frameId of targetIds) {
              const escId = frameId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
              const blockRegex = new RegExp(
                `\\s*\\{[^\\}]*?id:\\s*['"]${escId}['"][\\s\\S]*?\\},?`,
                'm'
              )
              const blockMatch = registryContent.match(blockRegex)

              if (blockMatch) {
                const frameBlock = blockMatch[0]
                const compMatch = frameBlock.match(/Component:\s*([A-Za-z0-9_]+)/)
                if (compMatch) {
                  const compName = compMatch[1]
                  const staticImportRegex = new RegExp(
                    `import\\s+${compName}\\s+from\\s+['"]([^'"]+)['"]\\s*\\n?`
                  )
                  const lazyImportRegex = new RegExp(
                    `const\\s+${compName}\\s*=\\s*React\\.lazy\\(\\s*\\(\\)\\s*=>\\s*import\\(\\s*['"]([^'"]+)['"]\\s*\\)\\s*\\)\\s*\\n?`,
                    'm'
                  )
                  const importMatch =
                    registryContent.match(staticImportRegex) ||
                    registryContent.match(lazyImportRegex)

                  if (importMatch) {
                    const importRelPath = importMatch[1]
                    let sourceFile = path.resolve(path.dirname(registryPath), importRelPath)
                    if (!sourceFile.endsWith('.tsx') && !sourceFile.endsWith('.ts')) {
                      if (fs.existsSync(`${sourceFile}.tsx`)) sourceFile = `${sourceFile}.tsx`
                      else if (fs.existsSync(`${sourceFile}.ts`)) sourceFile = `${sourceFile}.ts`
                    }

                    // Only delete import & file if no other remaining block references Comp
                    const restRegistry = registryContent.replace(frameBlock, '')
                    const stillUsed = new RegExp(`Component:\\s*${compName}\\b`).test(restRegistry)
                    if (!stillUsed) {
                      registryContent = registryContent.replace(importMatch[0], '')
                      if (
                        sourceFile.includes('/frames/') &&
                        !sourceFile.endsWith('WelcomeFrame.tsx') &&
                        !sourceFile.endsWith('HtmlForkFrame.tsx') &&
                        !sourceFile.endsWith('GeneratingSkeletonFrame.tsx')
                      ) {
                        if (fs.existsSync(sourceFile)) {
                          fs.unlinkSync(sourceFile)
                          deletedFiles.push(path.basename(sourceFile))
                        }
                      }
                    }
                  }
                }

                registryContent = registryContent.replace(blockMatch[0], '')
              }

              if (dims && dims[frameId]) {
                delete dims[frameId]
                dimsChanged = true
              }
            }

            fs.writeFileSync(registryPath, registryContent, 'utf8')
            if (dims && dimsChanged) {
              fs.writeFileSync(dimPath, JSON.stringify(dims, null, 2), 'utf8')
            }

            res.setHeader('Content-Type', 'application/json')
            res.end(
              JSON.stringify({
                ok: true,
                frameId: targetIds[0],
                frameIds: targetIds,
                deletedFile: deletedFiles[0] || null,
                deletedFiles
              })
            )
          } catch (e) {
            console.error('[__delete-frame] Error:', e)
            res.statusCode = 500
            res.end(JSON.stringify({ ok: false, error: String(e) }))
          }
        })
      })

      server.middlewares.use('/__save-dimensions', (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }

        const dimPath = path.resolve(root, 'src/design-lab/frameDimensions.json')

        if (req.method === 'GET') {
          try {
            const data = fs.existsSync(dimPath) ? JSON.parse(fs.readFileSync(dimPath, 'utf8')) : {}
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(data))
          } catch (e) {
            res.statusCode = 500
            res.end(JSON.stringify({}))
          }
          return
        }

        if (req.method !== 'POST') {
          next()
          return
        }

        const chunks: Buffer[] = []
        req.on('data', (c) => chunks.push(Buffer.from(c)))
        req.on('end', async () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8')
            const body = JSON.parse(raw) as {
              frameId?: string
              viewport?: 'desktop' | 'tablet' | 'mobile'
              dimensions?: { width?: number; height?: number; radius?: number }
              reset?: boolean
              resetViewport?: boolean
            }
            const { frameId, dimensions, reset, resetViewport } = body
            const viewport = body.viewport || 'desktop'

            if (!frameId) {
              res.statusCode = 400
              res.end(JSON.stringify({ ok: false, error: 'Missing frameId' }))
              return
            }

            const VIEWPORTS = ['desktop', 'tablet', 'mobile'] as const
            const normalizeEntry = (rawEntry: any) => {
              if (!rawEntry || typeof rawEntry !== 'object') return {} as Record<string, any>
              const hasNested = VIEWPORTS.some((vp) => vp in rawEntry)
              if (!hasNested && ('width' in rawEntry || 'height' in rawEntry || 'radius' in rawEntry)) {
                const w = typeof rawEntry.width === 'number' ? rawEntry.width : 1280
                const bucket = w <= 500 ? 'mobile' : w <= 900 ? 'tablet' : 'desktop'
                return { [bucket]: { ...rawEntry } }
              }
              const out: Record<string, any> = {}
              for (const vp of VIEWPORTS) {
                if (rawEntry[vp] && typeof rawEntry[vp] === 'object') out[vp] = { ...rawEntry[vp] }
              }
              return out
            }

            let currentDims: Record<string, any> = {}
            if (fs.existsSync(dimPath)) {
              try {
                currentDims = JSON.parse(fs.readFileSync(dimPath, 'utf8'))
              } catch {
                currentDims = {}
              }
            }

            if (reset) {
              delete currentDims[frameId]
            } else if (resetViewport) {
              const byVp = normalizeEntry(currentDims[frameId])
              delete byVp[viewport]
              if (Object.keys(byVp).length === 0) delete currentDims[frameId]
              else currentDims[frameId] = byVp
            } else if (dimensions) {
              const byVp = normalizeEntry(currentDims[frameId])
              byVp[viewport] = { ...(byVp[viewport] || {}), ...dimensions }
              currentDims[frameId] = byVp
            }

            fs.writeFileSync(dimPath, JSON.stringify(currentDims, null, 2) + '\n', 'utf8')
            res.setHeader('Content-Type', 'application/json')
            res.end(
              JSON.stringify({
                ok: true,
                frameId,
                viewport,
                dimensions: currentDims[frameId]?.[viewport] ?? null,
                all: currentDims[frameId] ?? null
              })
            )
          } catch (e) {
            console.error('[__save-dimensions] Error:', e)
            res.statusCode = 500
            res.end(JSON.stringify({ ok: false, error: String(e) }))
          }
        })
      })

      /** Persist element visual overrides from localStorage → Git-tracked JSON */
      server.middlewares.use('/__save-overrides', (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }

        const overridesPath = path.resolve(root, 'src/design-lab/frameOverrides.json')

        if (req.method === 'GET') {
          try {
            const data = fs.existsSync(overridesPath)
              ? JSON.parse(fs.readFileSync(overridesPath, 'utf8'))
              : {}
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(data))
          } catch {
            res.statusCode = 500
            res.end(JSON.stringify({}))
          }
          return
        }

        if (req.method !== 'POST') {
          next()
          return
        }

        const chunks: Buffer[] = []
        req.on('data', (c) => chunks.push(Buffer.from(c)))
        req.on('end', async () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8')
            const body = JSON.parse(raw) as {
              frameId?: string
              viewport?: 'desktop' | 'tablet' | 'mobile'
              overrides?: Record<
                string,
                { cssText?: string; textContent?: string; updatedAt?: number }
              >
              allBuckets?: Record<string, any>
              reset?: boolean
            }
            const { frameId, overrides, allBuckets, reset } = body
            const viewport = body.viewport || 'desktop'
            const VIEWPORTS = ['desktop', 'tablet', 'mobile'] as const

            if (!frameId) {
              res.statusCode = 400
              res.end(JSON.stringify({ ok: false, error: 'Missing frameId' }))
              return
            }

            const normalizeBuckets = (rawEntry: any) => {
              if (!rawEntry || typeof rawEntry !== 'object') return {} as Record<string, any>
              const hasNested =
                VIEWPORTS.some((vp) => vp in rawEntry) || '_legacy' in rawEntry
              if (!hasNested) {
                // Legacy flat element map
                return { _legacy: { ...rawEntry } }
              }
              const out: Record<string, any> = {}
              for (const vp of VIEWPORTS) {
                if (rawEntry[vp] && typeof rawEntry[vp] === 'object') {
                  out[vp] = { ...rawEntry[vp] }
                }
              }
              if (rawEntry._legacy && typeof rawEntry._legacy === 'object') {
                out._legacy = { ...rawEntry._legacy }
              }
              return out
            }

            let current: Record<string, any> = {}
            if (fs.existsSync(overridesPath)) {
              try {
                current = JSON.parse(fs.readFileSync(overridesPath, 'utf8'))
              } catch {
                current = {}
              }
            }

            if (reset) {
              delete current[frameId]
            } else if (allBuckets && typeof allBuckets === 'object') {
              const buckets = normalizeBuckets(current[frameId])
              for (const vp of [...VIEWPORTS, '_legacy']) {
                const incoming = allBuckets[vp]
                if (incoming && typeof incoming === 'object') {
                  if (!buckets[vp]) buckets[vp] = {}
                  for (const [key, record] of Object.entries(incoming)) {
                    const rec = record as { cssText?: string; textContent?: string; updatedAt?: number }
                    const hasCss = Boolean(rec?.cssText && String(rec.cssText).trim())
                    const hasText = rec != null && 'textContent' in rec
                    if (!rec || (!hasCss && !hasText)) {
                      delete buckets[vp][key]
                    } else {
                      const next: {
                        cssText: string
                        textContent?: string
                        updatedAt: number
                      } = {
                        cssText: hasCss ? String(rec.cssText) : '',
                        updatedAt: typeof rec.updatedAt === 'number' ? rec.updatedAt : Date.now()
                      }
                      if (hasText) next.textContent = String(rec.textContent ?? '')
                      buckets[vp][key] = next
                    }
                  }
                  if (Object.keys(buckets[vp]).length === 0) delete buckets[vp]
                }
              }
              const empty =
                !buckets._legacy &&
                VIEWPORTS.every((vp) => !buckets[vp] || Object.keys(buckets[vp]).length === 0)
              if (empty) delete current[frameId]
              else current[frameId] = buckets
            } else if (overrides && typeof overrides === 'object') {
              const buckets = normalizeBuckets(current[frameId])
              const merged = { ...(buckets[viewport] || {}) }
              for (const [key, record] of Object.entries(overrides)) {
                const hasCss = Boolean(record?.cssText && String(record.cssText).trim())
                const hasText = record != null && 'textContent' in record
                if (!record || (!hasCss && !hasText)) {
                  delete merged[key]
                } else {
                  const next: {
                    cssText: string
                    textContent?: string
                    updatedAt: number
                  } = {
                    cssText: hasCss ? String(record.cssText) : '',
                    updatedAt: typeof record.updatedAt === 'number' ? record.updatedAt : Date.now()
                  }
                  if (hasText) next.textContent = String(record.textContent ?? '')
                  merged[key] = next
                }
              }
              if (Object.keys(merged).length === 0) delete buckets[viewport]
              else buckets[viewport] = merged
              const empty =
                !buckets._legacy &&
                VIEWPORTS.every((vp) => !buckets[vp] || Object.keys(buckets[vp]).length === 0)
              if (empty) delete current[frameId]
              else current[frameId] = buckets
            } else {
              res.statusCode = 400
              res.end(JSON.stringify({ ok: false, error: 'Missing overrides or reset' }))
              return
            }

            fs.writeFileSync(overridesPath, JSON.stringify(current, null, 2) + '\n', 'utf8')
            res.setHeader('Content-Type', 'application/json')
            res.end(
              JSON.stringify({
                ok: true,
                frameId,
                viewport,
                count: Object.keys(current[frameId]?.[viewport] || {}).length,
                overrides: current[frameId]?.[viewport] || null
              })
            )
          } catch (e) {
            console.error('[__save-overrides] Error:', e)
            res.statusCode = 500
            res.end(JSON.stringify({ ok: false, error: String(e) }))
          }
        })
      })

      server.middlewares.use('/__lab-status', (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }

        if (req.method === 'GET') {
          try {
            const status = fs.existsSync(statusPath())
              ? (JSON.parse(fs.readFileSync(statusPath(), 'utf8')) as Record<string, unknown>)
              : { status: 'idle' }
            if ((status.status === 'ready' || status.status === 'idle') && typeof status.promptId === 'string' && status.promptId) {
              const targetPid = status.promptId
              const existingEntry = readHistory().entries.find((e) => e.id === targetPid)
              const frameIdsArr = Array.isArray(status.frameIds)
                ? (status.frameIds as string[]).filter((x) => typeof x === 'string')
                : undefined
              if (!status.activeWorkspaceId && existingEntry?.activeWorkspaceId) {
                status.activeWorkspaceId = existingEntry.activeWorkspaceId
              }
              markJobDone(targetPid, {
                labFrameId: typeof status.frameId === 'string' ? status.frameId : undefined,
                labFrameIds: frameIdsArr,
                message: typeof status.message === 'string' ? status.message : undefined
              })
              if (status.status === 'ready') {
                if (existingEntry && !existingEntry.postTreeHash) {
                  void withSnapshotLock(() => finalizeEntrySnapshot(targetPid))
                }
              }
            }
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.end(JSON.stringify(status))
          } catch (e) {
            res.statusCode = 500
            res.end(JSON.stringify({ status: 'idle', error: String(e) }))
          }
          return
        }

        if (req.method !== 'POST') {
          next()
          return
        }

        const chunks: Buffer[] = []
        req.on('data', (c) => chunks.push(Buffer.from(c)))
        req.on('end', async () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8')
            const body = JSON.parse(raw) as Record<string, unknown>
            fs.mkdirSync(outDir(), { recursive: true })
            const readyPromptId =
              (typeof body.promptId === 'string' && body.promptId) ||
              (typeof body.jobId === 'string' && body.jobId) ||
              ''
            const fileForWs = readHistory()
            const matchedForWs =
              (readyPromptId && fileForWs.entries.find((e) => e.id === readyPromptId)) ||
              (typeof body.generatingFrameId === 'string'
                ? fileForWs.entries.find((e) => e.generatingFrameId === body.generatingFrameId)
                : undefined) ||
              (fileForWs.latestId
                ? fileForWs.entries.find((e) => e.id === fileForWs.latestId)
                : undefined)
            const payload = {
              ...body,
              ...(!body.activeWorkspaceId && matchedForWs?.activeWorkspaceId
                ? { activeWorkspaceId: matchedForWs.activeWorkspaceId }
                : {}),
              updatedAt: new Date().toISOString()
            }
            fs.writeFileSync(statusPath(), JSON.stringify(payload, null, 2), 'utf8')

            if (body.status === 'ready') {
              const file = fileForWs
              const matchId =
                readyPromptId ||
                (typeof body.generatingFrameId === 'string'
                  ? file.entries.find((e) => e.generatingFrameId === body.generatingFrameId)?.id
                  : '') ||
                file.latestId
              if (matchId) {
                const entries = file.entries.map((e) =>
                  e.id === matchId
                    ? {
                      ...e,
                      status: 'done',
                      labFrameId: (body.frameId as string) ?? e.labFrameId,
                      labFrameIds: Array.isArray(body.frameIds)
                        ? (body.frameIds as string[]).filter((x) => typeof x === 'string')
                        : e.labFrameIds,
                      message: (body.message as string) ?? e.message
                    }
                    : e
                )
                // Keep latestId ONLY on genuinely active jobs tracked in PROMPT_JOBS (never resurrect stale legacy active entries)
                const activeJobIds = new Set(
                  readJobs()
                    .jobs.filter((j) => j.status === 'active')
                    .map((j) => j.id)
                )
                const stillActive = entries.find(
                  (e) => e.status === 'active' && activeJobIds.has(e.id)
                )
                writeHistory({
                  version: 1,
                  latestId: stillActive?.id ?? matchId,
                  entries,
                  lastRevertBackup: file.lastRevertBackup ?? null
                })
                await withSnapshotLock(() => finalizeEntrySnapshot(matchId, true))
                markJobDone(matchId, {
                  labFrameId: body.frameId as string | undefined,
                  message: body.message as string | undefined
                })
              }
            } else if (body.status === 'idle') {
              const jobs = readJobs()
              const pid = typeof body.promptId === 'string' ? body.promptId : ''
              let changed = false
              for (const j of jobs.jobs) {
                if (j.status === 'active' && (!pid || j.id === pid)) {
                  j.status = 'done'
                  j.updatedAt = new Date().toISOString()
                  changed = true
                }
              }
              if (changed) writeJobs(jobs)
            }

            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: true, path: 'brief-active/LAB_STATUS.json' }))
          } catch (e) {
            res.statusCode = 400
            res.end(JSON.stringify({ ok: false, error: String(e) }))
          }
        })
      })

      const saveImagesToDisk = (
        images:
          | Array<{ id?: string; name?: string; filename?: string; dataUrl?: string }>
          | undefined,
        defaultPrefix: 'brief' | 'inspect'
      ): Array<{ id?: string; workspacePath: string }> => {
        if (!Array.isArray(images) || images.length === 0) return []
        const imgDir = path.join(outDir(), 'images')
        fs.mkdirSync(imgDir, { recursive: true })
        const saved: Array<{ id?: string; workspacePath: string }> = []
        images.forEach((img, idx) => {
          if (!img?.dataUrl || !img.dataUrl.includes(',')) return
          try {
            const base64Data = img.dataUrl.split(',')[1]
            const rawTarget = img.filename || img.name || 'image.png'
            const safeName = rawTarget.replace(/[^a-zA-Z0-9._-]/g, '_')
            const filename =
              safeName.startsWith('brief-') ||
                safeName.startsWith('inspect-') ||
                safeName.startsWith('img-')
                ? safeName
                : `${defaultPrefix}-${Date.now()}-${idx + 1}-${safeName}`
            fs.writeFileSync(path.join(imgDir, filename), Buffer.from(base64Data, 'base64'))
            saved.push({
              id: img.id,
              workspacePath: `brief-active/images/${filename}`
            })
          } catch (err) {
            console.error('[brief-sync] Failed to save image:', err)
          }
        })
        return saved
      }

      // Serve brief-active/images so Brief tray can rehydrate after IndexedDB wipe/reload
      server.middlewares.use('/brief-active/images', (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          next()
          return
        }
        try {
          const urlPath = (req.url || '/').split('?')[0] || '/'
          const name = path.basename(decodeURIComponent(urlPath))
          if (!name || name === '.' || name === '..' || name.includes('..')) {
            res.statusCode = 400
            res.end('bad name')
            return
          }
          const file = path.join(outDir(), 'images', name)
          if (!file.startsWith(path.join(outDir(), 'images')) || !fs.existsSync(file)) {
            res.statusCode = 404
            res.end('not found')
            return
          }
          const ext = path.extname(name).toLowerCase()
          const type =
            ext === '.png'
              ? 'image/png'
              : ext === '.jpg' || ext === '.jpeg'
                ? 'image/jpeg'
                : ext === '.webp'
                  ? 'image/webp'
                  : ext === '.gif'
                    ? 'image/gif'
                    : 'application/octet-stream'
          res.setHeader('Content-Type', type)
          res.setHeader('Cache-Control', 'no-store')
          if (req.method === 'HEAD') {
            res.end()
            return
          }
          fs.createReadStream(file).pipe(res)
        } catch (e) {
          res.statusCode = 500
          res.end(String(e))
        }
      })

      server.middlewares.use('/__brief', (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }

        const wantJson =
          (req.url || '').includes('format=json') ||
          (req.headers.accept || '').includes('application/json')

        if (req.method === 'GET') {
          try {
            if (wantJson) {
              const brief = fs.existsSync(jsonPath())
                ? JSON.parse(fs.readFileSync(jsonPath(), 'utf8'))
                : null
              res.setHeader('Content-Type', 'application/json; charset=utf-8')
              res.end(JSON.stringify({ brief }))
              return
            }
            const md = fs.existsSync(mdPath())
              ? fs.readFileSync(mdPath(), 'utf8')
              : '# Design Brief\n\n_Empty._\n'
            res.setHeader('Content-Type', 'text/markdown; charset=utf-8')
            res.end(md)
          } catch (e) {
            res.statusCode = 500
            res.end(String(e))
          }
          return
        }

        if (req.method !== 'POST') {
          next()
          return
        }

        const chunks: Buffer[] = []
        req.on('data', (c) => chunks.push(Buffer.from(c)))
        req.on('end', async () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8')
            const body = JSON.parse(raw) as {
              markdown?: string
              brief?: { items?: Array<Record<string, unknown>> } & Record<string, unknown>
              images?: Array<{ id?: string; name?: string; filename?: string; dataUrl?: string }>
            }
            const markdown =
              typeof body.markdown === 'string' && body.markdown.trim()
                ? body.markdown
                : '# Design Brief\n\n_Empty._\n'

            fs.mkdirSync(outDir(), { recursive: true })
            const savedImages = saveImagesToDisk(body.images, 'brief')
            fs.writeFileSync(mdPath(), markdown, 'utf8')

            if (body.brief) {
              if (savedImages.length > 0 && Array.isArray(body.brief.items)) {
                const pathById = new Map(
                  savedImages.filter((s) => s.id).map((s) => [s.id as string, s.workspacePath])
                )
                body.brief.items = body.brief.items.map((item) => {
                  const id = typeof item.id === 'string' ? item.id : ''
                  const workspacePath = pathById.get(id)
                  return workspacePath ? { ...item, workspacePath } : item
                })
              }
              fs.writeFileSync(jsonPath(), JSON.stringify(body.brief, null, 2), 'utf8')
            }

            res.setHeader('Content-Type', 'application/json')
            res.end(
              JSON.stringify({
                ok: true,
                path: 'brief-active/ACTIVE_BRIEF.md',
                savedImages
              })
            )
          } catch (e) {
            res.statusCode = 400
            res.end(JSON.stringify({ ok: false, error: String(e) }))
          }
        })
      })

      server.middlewares.use('/__run-ai', (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }

        if (req.method !== 'POST') {
          next()
          return
        }

        const chunks: Buffer[] = []
        req.on('data', (c) => chunks.push(Buffer.from(c)))
        req.on('end', async () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8')
            const body = JSON.parse(raw) as {
              prompt: string
              images?: Array<{ id?: string; name?: string; filename?: string; dataUrl?: string }>
              id?: string
              generatingFrameId?: string
              intent?: string
              scope?: 'screen' | 'element' | 'component'
              thinkingMode?: 'thinking' | 'fast'
              activeWorkspaceId?: string
              briefSnapshot?: BriefSnapshot
            }

            const promptId = body.id || `ph-${Date.now()}`
            const reservedGenId = body.generatingFrameId || `gen-${Date.now().toString(36)}`
            const isElementEdit = body.scope === 'element'
            const thinkingMode =
              body.thinkingMode === 'fast' || (isElementEdit && !body.thinkingMode)
                ? 'fast'
                : 'thinking'
            // Busy screen/Brief job → parallel chat (including Inspector element prompts).
            // Idle → primary reuse. Element parallel still skips Lab skeleton (below).
            const dispatchMode: 'primary' | 'parallel' = hasActiveScreenJob()
              ? 'parallel'
              : 'primary'

            // Save any pasted/attached images directly to brief-active/images/
            const savedImages = saveImagesToDisk(body.images, 'inspect')
            const imagePaths = savedImages.map((s) => s.workspacePath)

            // 1. Only write LAB_STATUS.json when generating a new screen or full page redesign.
            // Parallel jobs MERGE frameIds so existing skeletons stay visible.
            if (!isElementEdit) {
              fs.mkdirSync(outDir(), { recursive: true })
              let genFrameIds = [reservedGenId]
              try {
                if (fs.existsSync(jsonPath())) {
                  const activeBrief = JSON.parse(fs.readFileSync(jsonPath(), 'utf8'))
                  const frameItems = activeBrief?.items?.filter((i: any) => i.kind === 'frame') || []
                  if (frameItems.length > 1) {
                    genFrameIds = frameItems.map((_: any, idx: number) =>
                      idx === 0 ? reservedGenId : `${reservedGenId}-${idx}`
                    )
                  } else if (Array.isArray(activeBrief?.screens) && activeBrief.screens.length > 1) {
                    genFrameIds = activeBrief.screens.map((_: any, idx: number) =>
                      idx === 0 ? reservedGenId : `${reservedGenId}-${idx}`
                    )
                  }
                }
              } catch {
                /* ignore */
              }

              // Only keep gens from still-active jobs (+ this request). Do not accumulate stale smoke ids.
              const activeJobGens = readJobs()
                .jobs.filter((j) => j.status === 'active' && j.generatingFrameId)
                .map((j) => j.generatingFrameId as string)
              const mergedFrameIds = [...new Set([...activeJobGens, ...genFrameIds])]

              fs.writeFileSync(
                statusPath(),
                JSON.stringify(
                  {
                    status: 'generating',
                    frameId: reservedGenId,
                    frameIds: mergedFrameIds,
                    promptId,
                    dispatchMode,
                    jobFrameIds: genFrameIds,
                    ...(body.activeWorkspaceId ? { activeWorkspaceId: body.activeWorkspaceId } : {}),
                    message:
                      dispatchMode === 'parallel'
                        ? `Parallel AI job ${promptId}…`
                        : `AI agent is updating ${body.scope === 'screen' ? 'screen' : 'UI'}...`,
                    updatedAt: new Date().toISOString()
                  },
                  null,
                  2
                ),
                'utf8'
              )
            }

            // 2. Append to prompt history as active (include saved disk image paths universally for all web inputs)
            const parallelHint =
              dispatchMode === 'parallel'
                ? isElementEdit
                  ? `\n\n[PARALLEL_JOB][ELEMENT] PROMPT_ID: ${promptId}\nMain agent is busy — you are a PARALLEL Antigravity chat for an ELEMENT edit. Edit the target element/frame in place. Do NOT spawn a new Lab skeleton/screen. When done mark prompt ${promptId} done (LAB_STATUS scope element / ready with promptId if needed).\n`
                  : `\n\n[PARALLEL_JOB] PROMPT_ID: ${promptId} · generatingFrameId: ${reservedGenId}\nMain agent is already busy — you are a PARALLEL Antigravity chat. Use unique Lab frameId(s). When done write LAB_STATUS ready with promptId \"${promptId}\".\n`
                : `\n\n[PRIMARY_JOB] PROMPT_ID: ${promptId} · generatingFrameId: ${reservedGenId}\n`
            const hasModeMarker =
              String(body.prompt || '').includes('[AI_MODE:') ||
              String(body.prompt || '').includes('[SCALABLY_IMPLICIT_GUARDRAILS]')
            const implicitReuseBanner = hasModeMarker
              ? ''
              : thinkingMode === 'fast'
                ? '\n\n[AI_MODE: FAST / NO_THINKING]\n' +
                'Rapid direct edit requested — do NOT read multiple UI Root screenshots or run Puppeteer Visual QA. ' +
                'Use `@scalably/ui` primitives & Scalably tokens directly, preserve Mobile 390px zero horizontal scroll, run `npx tsc -p . --noEmit` only, and finish immediately.'
                : '\n\n[AI_MODE: THINKING / DEEP_ARCHITECT]\n[SCALABLY_IMPLICIT_GUARDRAILS]\n' +
                'Auto-enforced Scalably Reuse & Keep-vs-New Rules (apply even if user prompt did not mention them):\n' +
                '1. STEP 0 — MANDATORY UI ROOT CHECK BEFORE CODING: NEVER design in a vacuum. Before writing any UI `.tsx`, ALWAYS open & view 1–2 matching Live UI Root screenshots via `read_file` in `src/cloned-pages/` (`auth-community-147.png`, `auth-community-project-create-pass.png`, `auth-community-project-pass-detail.png`, `auth-access-limited-cards.png`, `auth-community-settings.png`, `auth-dashboard-147.png`, etc.) + `src/design-lab/SCALABLY_REUSE_RULES.md` + `SCALABLY_UI_CATALOG.md` so layout, card proportions, tables, buttons, and sidebar match live Scalably 100%.\n' +
                '2. KEEP & REUSE (DO NOT REINVENT): `ScalablyProjectShell.tsx` (`ScalablyProjectSidebarShell`, `ScalablyProjectTabs`, `ScalablyProjectSearch`, `ScalablyProjectCard`), and ALL matching `@scalably/ui` components (`Sidebar`, `Button`, `IconButton`, `Input`, `SearchInput`, `Textarea`, `Select`, `DatePicker`, `QuantityInput`, `CheckBox`, `Radio`, `Switch`, `OtpInput`, `Card`, `Table`, `List`, `Tabs`, `TabItem`, `Accordion`, `Badge`, `StatusBadge`, `Tag`, `Avatar`, `EmptyState`, `Pagination`, `Alert`, `Toast`, `Tooltip`, `Popover`, `DropdownMenu`, `FileUpload`, `LoadingSpinner`, `AppLogo`, and native `@scalably/ui` SVG icons). Wrap overlays in `LabModal`. Use `useLabLocale()` (never inline EN/JA toggles) and `useArtboardDevice()` (390px: zero horizontal scroll / zero outbox).\n' +
                '3. FORBIDDEN: raw `<button>`, `<input>`, `<select>`, `<textarea>`, `lucide-react`, custom `*Sidebar` rebuilds.\n' +
                '4. INNOVATE ONLY ON: business logic flow, domain IA/layout, new screen composition built from those canonical bricks.\n' +
                '5. If any URL/link is present, read/inspect it first (Figma MCP / Chrome / web doc) before designing.'
            const promptWithImages =
              imagePaths.length > 0 && !String(body.prompt || '').includes('brief-active/images/')
                ? `${body.prompt || ''}\n\n[ATTACHED_IMAGE_FILES — Read with read_file and design matching the image(s)]:\n${imagePaths
                  .map((p) => `- ${p}`)
                  .join('\n')}`
                : body.prompt || ''
            const finalPrompt = `${promptWithImages}${implicitReuseBanner}${parallelHint}`
            await withSnapshotLock(() => {
              const preSnap = captureDesignTree(root, `pre-${promptId}`)
              const file = readHistory()
              const entry: HistoryEntry = {
                id: promptId,
                at: new Date().toISOString(),
                source: isElementEdit
                  ? 'inspect-element'
                  : body.scope === 'screen'
                    ? 'inspect-screen'
                    : 'brief-run-btn',
                signal: 'active',
                generatingFrameId: reservedGenId,
                intent: body.intent || '',
                status: 'active',
                prompt: finalPrompt,
                promptPreview: finalPrompt.slice(0, 120),
                dispatchMode,
                thinkingMode,
                scope: isElementEdit ? 'element' : 'screen',
                preTreeHash: preSnap.ok ? preSnap.treeHash : undefined,
                activeWorkspaceId: body.activeWorkspaceId,
                briefSnapshot: body.briefSnapshot ?? readBriefSnapshotFromDisk(),
                ...(imagePaths.length > 0 ? { imagePaths } : {})
              }
              const nextEntries = [entry, ...file.entries.filter((e) => e.id !== entry.id)].slice(
                0,
                30
              )
              writeHistory({
                version: 1,
                latestId: entry.id,
                entries: nextEntries,
                lastRevertBackup: file.lastRevertBackup ?? null
              })
            })

            upsertJob({
              id: promptId,
              mode: dispatchMode,
              status: 'active',
              scope: isElementEdit ? 'element' : 'screen',
              generatingFrameId: isElementEdit ? undefined : reservedGenId,
              intent: body.intent || '',
              activeWorkspaceId: body.activeWorkspaceId,
              updatedAt: new Date().toISOString()
            })

            // 3. watch-brief daemon dispatches: primary → chat -r, parallel → new chat

            res.setHeader('Content-Type', 'application/json')
            res.end(
              JSON.stringify({
                ok: true,
                id: promptId,
                generatingFrameId: reservedGenId,
                dispatchMode,
                parallel: dispatchMode === 'parallel'
              })
            )
          } catch (e) {
            res.statusCode = 400
            res.end(JSON.stringify({ ok: false, error: String(e) }))
          }
        })
      })

      // Save a manual Design Lab checkpoint into PROMPT_HISTORY
      server.middlewares.use('/__design-snapshot', (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }
        if (req.method !== 'POST') {
          next()
          return
        }
        const chunks: Buffer[] = []
        req.on('data', (c) => chunks.push(Buffer.from(c)))
        req.on('end', async () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8')
            const body = (raw ? JSON.parse(raw) : {}) as {
              intent?: string
              labFrameId?: string
              activeWorkspaceId?: string
              briefSnapshot?: BriefSnapshot
            }
            const id = `cp-${Date.now().toString(36)}`
            const result = await withSnapshotLock(() => {
              const snap = captureDesignTree(root, `cp-${id}`)
              if (!snap.ok || !snap.treeHash) {
                return { ok: false as const, error: snap.error || 'Snapshot failed' }
              }
              const file = readHistory()
              const prevLatestPost = file.entries.find((e) => e.postTreeHash)?.postTreeHash
              const touchedFiles = prevLatestPost
                ? diffDesignTrees(root, prevLatestPost, snap.treeHash)
                : []
              const label =
                (body.intent || '').trim() ||
                `Checkpoint · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
              const entry: HistoryEntry = {
                id,
                at: new Date().toISOString(),
                source: 'manual-checkpoint',
                signal: 'checkpoint',
                generatingFrameId: body.labFrameId || id,
                labFrameId: body.labFrameId,
                intent: label,
                status: 'done',
                prompt: label,
                promptPreview: label,
                preTreeHash: prevLatestPost || snap.treeHash,
                postTreeHash: snap.treeHash,
                touchedFiles,
                snapshotAt: new Date().toISOString(),
                activeWorkspaceId: body.activeWorkspaceId,
                briefSnapshot: body.briefSnapshot ?? readBriefSnapshotFromDisk()
              }
              const nextEntries = [entry, ...file.entries].slice(0, 30)
              writeHistory({
                version: 1,
                latestId: file.latestId || entry.id,
                entries: nextEntries,
                lastRevertBackup: file.lastRevertBackup ?? null
              })
              return { ok: true as const, entry }
            })
            res.setHeader('Content-Type', 'application/json')
            if (!result.ok) {
              res.statusCode = 500
              res.end(JSON.stringify(result))
              return
            }
            res.end(JSON.stringify(result))
          } catch (e) {
            res.statusCode = 400
            res.end(JSON.stringify({ ok: false, error: String(e) }))
          }
        })
      })

      // Safe Design Lab Revert & Undo-Revert
      server.middlewares.use('/__design-revert', (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }
        if (req.method !== 'POST') {
          next()
          return
        }
        const chunks: Buffer[] = []
        req.on('data', (c) => chunks.push(Buffer.from(c)))
        req.on('end', async () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8')
            const body = JSON.parse(raw) as {
              action?: 'revert' | 'undo-revert'
              id?: string
              mode?: 'full' | 'scoped'
              target?: 'post' | 'pre'
              force?: boolean
            }

            if (hasActiveScreenJob() && !body.force) {
              res.statusCode = 409
              res.setHeader('Content-Type', 'application/json')
              res.end(
                JSON.stringify({
                  ok: false,
                  error:
                    'AI đang tạo UI (generating). Hãy đợi job hiện tại hoàn tất rồi mới Revert để tránh xung đột ghi đè file.'
                })
              )
              return
            }

            const result = await withSnapshotLock(() => {
              const file = readHistory()

              if (body.action === 'undo-revert') {
                const backup = file.lastRevertBackup
                if (!backup?.backupTreeHash) {
                  return { status: 404, body: { ok: false, error: 'Không có bản backup Undo Revert.' } }
                }
                const restored = restoreDesignTree(root, backup.backupTreeHash, {
                  mode: 'full',
                  backupLabel: `before-undo-${Date.now()}`
                })
                if (!restored.ok) {
                  return { status: 422, body: restored }
                }
                writeHistory({
                  version: 1,
                  latestId: file.latestId,
                  entries: file.entries,
                  lastRevertBackup: null
                })
                return {
                  status: 200,
                  body: {
                    ...restored,
                    undone: true,
                    restoredFromBackupOf: backup.targetPromptId
                  }
                }
              }

              const entry = file.entries.find((e) => e.id === body.id)
              if (!entry) {
                return { status: 404, body: { ok: false, error: 'Không tìm thấy mốc prompt trong lịch sử.' } }
              }

              const mode: 'full' | 'scoped' = body.mode === 'scoped' ? 'scoped' : 'full'
              const wantTarget = body.target || (mode === 'scoped' ? 'pre' : 'post')
              const targetHash =
                wantTarget === 'pre'
                  ? entry.preTreeHash
                  : entry.postTreeHash || entry.preTreeHash

              if (!targetHash) {
                return {
                  status: 400,
                  body: {
                    ok: false,
                    error: 'Mốc prompt này chưa có dữ liệu snapshot trên đĩa (được tạo trước khi bật tính năng Snapshot).'
                  }
                }
              }

              const restored = restoreDesignTree(root, targetHash, {
                mode,
                touchedFiles: entry.touchedFiles,
                backupLabel: `pre-revert-${entry.id}`
              })
              if (!restored.ok) {
                return { status: 422, body: restored }
              }

              const lastRevertBackup: RevertBackupMeta | null = restored.backupTreeHash
                ? {
                  at: new Date().toISOString(),
                  backupTreeHash: restored.backupTreeHash,
                  targetPromptId: entry.id,
                  mode,
                  targetLabel: entry.intent || entry.promptPreview
                }
                : null

              writeHistory({
                version: 1,
                latestId: file.latestId,
                entries: file.entries,
                lastRevertBackup
              })

              if (entry.labFrameId) {
                try {
                  fs.writeFileSync(
                    statusPath(),
                    JSON.stringify(
                      {
                        status: 'idle',
                        frameId: entry.labFrameId,
                        message: 'Reverted Design Lab checkpoint',
                        updatedAt: new Date().toISOString()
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

              return {
                status: 200,
                body: {
                  ...restored,
                  id: entry.id,
                  labFrameId: entry.labFrameId,
                  activeWorkspaceId: entry.activeWorkspaceId,
                  briefSnapshot: entry.briefSnapshot,
                  lastRevertBackup
                }
              }
            })

            res.statusCode = result.status
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(result.body))
          } catch (e) {
            res.statusCode = 400
            res.end(JSON.stringify({ ok: false, error: String(e) }))
          }
        })
      })

      // Local 1-Click Auto-Sync Bridge: Studio (Lab) ↔ Vite ↔ Figma Desktop Plugin
      type FigmaSyncJob = {
        id: string
        targetName: string
        payload: unknown
        createdAt: number
      }
      type FigmaSyncResult = {
        jobId: string
        ok: boolean
        mode?: string
        name?: string
        instanceCount?: number
        createdMainsCount?: number
        fileName?: string
        pageName?: string
        error?: string
        at: number
      }
      const figmaSyncState: {
        pluginFileName: string
        pluginPageName: string
        pluginLastSeenAt: number
        pendingJobs: FigmaSyncJob[]
        lastResult: FigmaSyncResult | null
      } = {
        pluginFileName: '',
        pluginPageName: '',
        pluginLastSeenAt: 0,
        pendingJobs: [],
        lastResult: null
      }

      const runOsascript = (script: string): Promise<{ ok: boolean; error?: string }> =>
        new Promise((resolve) => {
          if (process.platform !== 'darwin') {
            resolve({ ok: false, error: 'macOS only' })
            return
          }
          const child = spawn('osascript', ['-e', script])
          let errText = ''
          child.stderr.on('data', (d) => {
            errText += d.toString()
          })
          child.on('error', (err) => resolve({ ok: false, error: String(err) }))
          child.on('close', (code) => {
            resolve(code === 0 ? { ok: true } : { ok: false, error: errText.trim() || `exit ${code}` })
          })
        })

      const getPluginMenuName = (): string => {
        try {
          const mfPath = path.join(root, 'figma-plugin', 'scalably-lab-component', 'manifest.json')
          if (fs.existsSync(mfPath)) {
            const mf = JSON.parse(fs.readFileSync(mfPath, 'utf8')) as { name?: string }
            if (mf.name) return mf.name
          }
        } catch {
          /* ignore */
        }
        return 'Import'
      }

      server.middlewares.use('/__figma-sync', (req, res, next) => {
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
        res.setHeader('Cache-Control', 'no-store')

        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }

        const parsedUrl = new URL(req.url || '/', 'http://localhost')

        if (req.method === 'GET') {
          const role = parsedUrl.searchParams.get('role') || 'studio'
          if (role === 'activity-log') {
            reconcileWebuiSyncCompletion()
            const logs = readActivityLogs()
            const unreadCount = logs.filter((l) => !l.read).length
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: true, logs, unreadCount, retentionDays: 7 }))
            return
          }
          if (role === 'figma-components') {
            const figmaCompsPath = path.join(root, 'src', 'design-lab', 'figma-components.json')
            let items: unknown[] = []
            try {
              if (fs.existsSync(figmaCompsPath)) {
                items = JSON.parse(fs.readFileSync(figmaCompsPath, 'utf8'))
              }
            } catch {
              items = []
            }
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: true, items }))
            return
          }
          if (role === 'plugin') {
            figmaSyncState.pluginLastSeenAt = Date.now()
            const fn = parsedUrl.searchParams.get('fileName')
            const pn = parsedUrl.searchParams.get('pageName')
            if (fn !== null) figmaSyncState.pluginFileName = fn
            if (pn !== null) figmaSyncState.pluginPageName = pn
            const job = figmaSyncState.pendingJobs.shift() || null
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: true, job }))
            return
          }

          const pluginOnline = Date.now() - figmaSyncState.pluginLastSeenAt < 5000
          res.setHeader('Content-Type', 'application/json')
          res.end(
            JSON.stringify({
              ok: true,
              pluginOnline,
              pluginTarget: pluginOnline
                ? {
                  fileName: figmaSyncState.pluginFileName || 'Figma File',
                  pageName: figmaSyncState.pluginPageName || 'Current Page'
                }
                : null,
              pendingCount: figmaSyncState.pendingJobs.length,
              lastResult: figmaSyncState.lastResult
            })
          )
          return
        }

        if (req.method !== 'POST') {
          next()
          return
        }

        const chunks: Buffer[] = []
        req.on('data', (c) => chunks.push(Buffer.from(c)))
        req.on('end', async () => {
          try {
            const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as {
              action?:
              | 'push'
              | 'clear-queue'
              | 'ack'
              | 'sync-tokens'
              | 'push-figma-components'
              | 'sync-workspace-components'
              | 'delete-figma-component'
              | 'sync-screen-drop'
              | 'sync-component-drop'
              | 'mark-activity-read'
              | 'clear-activity-log'
              screen?: {
                id: string
                name: string
                width: number
                height: number
                fileName?: string
                pageName?: string
                sig?: string
                pngBase64?: string
                tree?: unknown
              }
              component?: {
                id: string
                name: string
                nodeType?: string
                width: number
                height: number
                fileName?: string
                pageName?: string
                sig?: string
                pngBase64?: string
                svg?: string
                styles?: Record<string, unknown>
                tree?: unknown
              }
              targetName?: string
              payload?: unknown
              id?: string
              items?: Array<{
                id: string
                figmaNodeId: string
                name: string
                nodeType?: string
                key?: string | null
                width: number
                height: number
                fileName?: string
                pageName?: string
                zoneName?: string
                svg: string
                updatedAt: string
              }>
              tokens?: {
                primaryBg?: string
                primaryText?: string
                btnRadius?: number
                inputBg?: string
                inputBorder?: string
                inputRadius?: number
                badgeBg?: string
                badgeText?: string
                badgeRadius?: number
                cardBg?: string
                cardBorder?: string
                cardRadius?: number
                styles?: Record<
                  string,
                  {
                    bg?: string
                    border?: string
                    borderWidth?: number
                    borderStyle?: string
                    radius?: number
                    radiusCss?: string
                    height?: number
                    width?: number
                    padding?: string
                    gap?: number
                    opacity?: number
                    shadow?: string
                    textColor?: string
                    fontSize?: number
                    fontWeight?: number
                    letterSpacing?: string
                    showIcon?: boolean
                    showDot?: boolean
                    showShortcut?: boolean
                    disabled?: boolean
                    componentProperties?: Record<string, { type: string; value: string | boolean }>
                  }
                >
              }
              jobId?: string
              ok?: boolean
              mode?: string
              name?: string
              instanceCount?: number
              createdMainsCount?: number
              fileName?: string
              pageName?: string
              error?: string
            }

            if (body.action === 'sync-tokens' && body.tokens) {
              const t = body.tokens
              const isHex = (v: unknown): v is string =>
                typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v)
              const isPxList = (v: unknown): v is string =>
                typeof v === 'string' && /^(\d+px)(\s+\d+px){0,3}$/.test(v.trim())
              const isSafeShadow = (v: unknown): v is string =>
                typeof v === 'string' && /^[a-zA-Z0-9\s.,()#%-]+$/.test(v) && v.length < 300
              const isSafeLetterSpacing = (v: unknown): v is string =>
                typeof v === 'string' && /^-?\d+(\.\d+)?(px|em)$/.test(v.trim())

              const lines: string[] = [
                `/* Auto-synced from Figma (${body.fileName || 'Figma'} / ${body.pageName || 'Page'}) at ${new Date().toISOString()} */`
              ]
              const rootVars: string[] = []
              if (isHex(t.primaryBg)) rootVars.push(`  --lab-primary: ${t.primaryBg};`)
              if (rootVars.length) {
                lines.push(`:root {\n${rootVars.join('\n')}\n}`)
              }

              const SLOT_SELECTORS: Record<
                string,
                { target: string; textTarget?: string; iconTarget?: string; dotTarget?: string; isCard?: boolean }
              > = {
                'btn-primary': {
                  target: '.design-lab-root [data-figma-component="Scalably / Button / Primary"] button',
                  textTarget: '.design-lab-root [data-figma-component="Scalably / Button / Primary"] button, .design-lab-root [data-figma-component="Scalably / Button / Primary"] button svg',
                  iconTarget: '.design-lab-root [data-figma-component="Scalably / Button / Primary"] button svg'
                },
                'btn-secondary': {
                  target: '.design-lab-root [data-figma-component="Scalably / Button / Secondary"] button',
                  textTarget: '.design-lab-root [data-figma-component="Scalably / Button / Secondary"] button, .design-lab-root [data-figma-component="Scalably / Button / Secondary"] button svg',
                  iconTarget: '.design-lab-root [data-figma-component="Scalably / Button / Secondary"] button svg'
                },
                input: {
                  target: '.design-lab-root [data-figma-component="Scalably / Input / Text"] input, .design-lab-root [data-figma-component="Scalably / Input / Text"] textarea'
                },
                search: {
                  target: '.design-lab-root [data-figma-component="Scalably / Search / Field"] input',
                  iconTarget: '.design-lab-root [data-figma-component="Scalably / Search / Field"] svg'
                },
                badge: {
                  target: '.design-lab-root [data-figma-component="Scalably / Badge / Status"] > span, .design-lab-root [data-figma-component="Scalably / Badge / Status"] > div',
                  dotTarget: '.design-lab-root [data-figma-component="Scalably / Badge / Status"] svg, .design-lab-root [data-figma-component="Scalably / Badge / Status"] .rounded-full'
                },
                card: {
                  target: '.design-lab-root [data-figma-component="Scalably / Card / Item"] > div, .design-lab-root [data-figma-component="Scalably / Card / Item"] > article',
                  isCard: true
                }
              }

              const stylesMap = t.styles && typeof t.styles === 'object' ? t.styles : {}
              // Merge legacy flat fields into stylesMap if styles[kind] was omitted
              const effectiveStyles: Record<string, NonNullable<typeof t.styles>[string]> = { ...stylesMap }
              if (!effectiveStyles['btn-primary'] && (t.primaryBg || t.primaryText || t.btnRadius !== undefined)) {
                effectiveStyles['btn-primary'] = {
                  bg: t.primaryBg,
                  border: t.primaryBg,
                  textColor: t.primaryText,
                  radius: t.btnRadius
                }
              }
              if (!effectiveStyles.input && (t.inputBg || t.inputBorder || t.inputRadius !== undefined)) {
                effectiveStyles.input = {
                  bg: t.inputBg,
                  border: t.inputBorder,
                  radius: t.inputRadius
                }
              }
              if (!effectiveStyles.badge && (t.badgeBg || t.badgeText || t.badgeRadius !== undefined)) {
                effectiveStyles.badge = {
                  bg: t.badgeBg,
                  textColor: t.badgeText,
                  radius: t.badgeRadius
                }
              }
              if (!effectiveStyles.card && (t.cardBg || t.cardBorder || t.cardRadius !== undefined)) {
                effectiveStyles.card = {
                  bg: t.cardBg,
                  border: t.cardBorder,
                  radius: t.cardRadius
                }
              }

              for (const [kind, meta] of Object.entries(SLOT_SELECTORS)) {
                const st = effectiveStyles[kind]
                if (!st) continue
                const decls: string[] = []
                if (st.bg === 'transparent') decls.push('background-color: transparent !important;')
                else if (isHex(st.bg)) decls.push(`background-color: ${st.bg} !important;`)

                if (isHex(st.border)) decls.push(`border-color: ${st.border} !important;`)
                if (typeof st.borderWidth === 'number' && st.borderWidth >= 0 && st.borderWidth <= 24) {
                  decls.push(`border-width: ${st.borderWidth}px !important;`)
                  if (st.borderWidth > 0) {
                    decls.push(`border-style: ${st.borderStyle === 'dashed' ? 'dashed' : 'solid'} !important;`)
                  }
                }
                if (isPxList(st.radiusCss)) {
                  decls.push(`border-radius: ${st.radiusCss.trim()} !important;`)
                } else if (typeof st.radius === 'number' && st.radius >= 0 && st.radius <= 999) {
                  decls.push(`border-radius: ${st.radius}px !important;`)
                }
                if (typeof st.height === 'number' && st.height >= 16 && st.height <= 600) {
                  if (meta.isCard) {
                    decls.push(`min-height: ${st.height}px !important;`)
                  } else {
                    decls.push(`min-height: ${st.height}px !important; height: ${st.height}px !important;`)
                  }
                }
                if (isPxList(st.padding)) {
                  decls.push(`padding: ${st.padding.trim()} !important;`)
                }
                if (typeof st.gap === 'number' && st.gap >= 0 && st.gap <= 120) {
                  decls.push(`gap: ${st.gap}px !important;`)
                }
                if (typeof st.opacity === 'number' && st.opacity >= 0 && st.opacity < 1) {
                  decls.push(`opacity: ${st.opacity} !important;`)
                }
                if (isSafeShadow(st.shadow)) {
                  decls.push(`box-shadow: ${st.shadow} !important;`)
                }
                if (typeof st.fontSize === 'number' && st.fontSize >= 8 && st.fontSize <= 72) {
                  decls.push(`font-size: ${st.fontSize}px !important;`)
                }
                if (typeof st.fontWeight === 'number' && st.fontWeight >= 100 && st.fontWeight <= 900) {
                  decls.push(`font-weight: ${st.fontWeight} !important;`)
                }
                if (isSafeLetterSpacing(st.letterSpacing)) {
                  decls.push(`letter-spacing: ${st.letterSpacing.trim()} !important;`)
                }
                if (!meta.textTarget && isHex(st.textColor)) {
                  decls.push(`color: ${st.textColor} !important;`)
                }

                if (decls.length > 0) {
                  lines.push(`${meta.target} { ${decls.join(' ')} }`)
                }
                if (meta.textTarget && isHex(st.textColor)) {
                  lines.push(`${meta.textTarget} { color: ${st.textColor} !important; }`)
                }
                if (meta.iconTarget && st.showIcon === false) {
                  lines.push(`${meta.iconTarget} { display: none !important; }`)
                }
                if (meta.dotTarget && st.showDot === false) {
                  lines.push(`${meta.dotTarget} { display: none !important; }`)
                }
                if (st.disabled === true) {
                  lines.push(`${meta.target} { opacity: 0.5 !important; pointer-events: none !important; }`)
                }
              }

              const nextCss = lines.join('\n') + '\n'
              const cssPath = path.join(root, 'src', 'design-lab', 'figma-tokens.css')
              const prevCss = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : ''
              // Only rewrite if CSS rules actually changed (avoid timestamp-only HMR churn)
              const stripComment = (s: string) => s.replace(/^\/\*[\s\S]*?\*\/\n?/, '')
              if (stripComment(prevCss) !== stripComment(nextCss)) {
                fs.writeFileSync(cssPath, nextCss, 'utf8')
                const extractSlotRules = (cssText: string) => {
                  const map = new Map<string, string>()
                  for (const ln of cssText.split('\n')) {
                    const m = ln.match(/data-figma-component="([^"]+)"/)
                    if (m) {
                      const slot = m[1]
                      map.set(slot, (map.get(slot) || '') + '\n' + ln)
                    }
                  }
                  return map
                }
                const prevMapCss = extractSlotRules(stripComment(prevCss))
                const nextMapCss = extractSlotRules(stripComment(nextCss))
                const allSlotNames = new Set([...prevMapCss.keys(), ...nextMapCss.keys()])
                const diffSlots: string[] = []
                for (const sName of allSlotNames) {
                  if ((prevMapCss.get(sName) || '') !== (nextMapCss.get(sName) || '')) {
                    diffSlots.push(sName)
                  }
                }
                const changedList = diffSlots.length ? diffSlots : ['Scalably / Button / Primary']
                appendSyncActivity({
                  kind: 'tokens-updated',
                  title:
                    changedList.length === 1
                      ? `Cập nhật style: ${changedList[0]}`
                      : `Cập nhật style (${changedList.length} components)`,
                  detail: `${body.fileName || 'Figma'} · ${changedList.join(', ')}`,
                  targetName: changedList[0]
                })
              }

              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true, tokens: t }))
              return
            }

            if (body.action === 'push-figma-components' && Array.isArray(body.items)) {
              const figmaCompsPath = path.join(root, 'src', 'design-lab', 'figma-components.json')
              let existing: Array<Record<string, unknown>> = []
              try {
                if (fs.existsSync(figmaCompsPath)) {
                  existing = JSON.parse(fs.readFileSync(figmaCompsPath, 'utf8'))
                }
              } catch {
                existing = []
              }
              const byKey = new Map<string, Record<string, unknown>>()
              for (const ex of existing) {
                const k = String(ex.id || `${ex.fileName || ''}:${ex.figmaNodeId || ex.name}`)
                byKey.set(k, ex)
              }
              const addedNames: string[] = []
              const updatedNames: string[] = []
              for (const item of body.items) {
                const k = String(item.id || `${item.fileName || ''}:${item.figmaNodeId || item.name}`)
                const prev = byKey.get(k)
                if (!prev) {
                  addedNames.push(item.name)
                } else if (
                  prev.svg !== item.svg ||
                  prev.width !== item.width ||
                  prev.height !== item.height ||
                  prev.name !== item.name
                ) {
                  updatedNames.push(item.name)
                }
                byKey.set(k, item)
              }
              const merged = Array.from(byKey.values()).slice(0, 120)
              fs.writeFileSync(figmaCompsPath, JSON.stringify(merged, null, 2), 'utf8')
              for (const nm of addedNames.slice(0, 3)) {
                appendSyncActivity({
                  kind: 'component-added',
                  title: `Component mới: ${nm}`,
                  detail: 'Đã thêm từ Figma Selection vào Figma Library',
                  targetName: nm
                })
              }
              for (const nm of updatedNames.slice(0, 3)) {
                appendSyncActivity({
                  kind: 'component-updated',
                  title: `Cập nhật component: ${nm}`,
                  detail: 'Thay đổi SVG / kích thước từ Figma Selection',
                  targetName: nm
                })
              }
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true, count: body.items.length, total: merged.length }))
              return
            }

            if (body.action === 'sync-workspace-components' && Array.isArray(body.items)) {
              const figmaCompsPath = path.join(root, 'src', 'design-lab', 'figma-components.json')
              let existing: Array<Record<string, unknown>> = []
              try {
                if (fs.existsSync(figmaCompsPath)) {
                  existing = JSON.parse(fs.readFileSync(figmaCompsPath, 'utf8'))
                }
              } catch {
                existing = []
              }
              const prevMap = new Map<string, Record<string, unknown>>()
              for (const ex of existing) {
                prevMap.set(String(ex.id || `${ex.fileName || ''}:${ex.figmaNodeId || ex.name}`), ex)
              }
              const addedNames: string[] = []
              const updatedNames: string[] = []
              for (const item of body.items) {
                const k = String(item.id || `${item.fileName || ''}:${item.figmaNodeId || item.name}`)
                const prev = prevMap.get(k)
                if (!prev) addedNames.push(item.name)
                else if (prev.svg !== item.svg || prev.width !== item.width || prev.height !== item.height) {
                  updatedNames.push(item.name)
                }
              }
              const fileScope = String(body.fileName || '')
              const hadExistingForFile = existing.some(
                (x) => x.source === 'workspace' && (!fileScope || String(x.fileName || '') === fileScope)
              )
              // Keep manual pushes + workspace items from other files; replace workspace items of current file
              const kept = existing.filter((x) => {
                if (x.source !== 'workspace') return true
                return fileScope && String(x.fileName || '') !== fileScope
              })
              const merged = [...body.items, ...kept].slice(0, 300)
              fs.writeFileSync(figmaCompsPath, JSON.stringify(merged, null, 2), 'utf8')
              if (hadExistingForFile && addedNames.length > 0) {
                appendSyncActivity({
                  kind: 'component-added',
                  title:
                    addedNames.length === 1
                      ? `Component mới trong Lab Components: ${addedNames[0]}`
                      : `Thêm ${addedNames.length} component mới trong Lab Components`,
                  detail: addedNames.slice(0, 4).join(', '),
                  targetName: addedNames[0]
                })
              }
              if (updatedNames.length > 0) {
                const recentLogs = readActivityLogs()
                const nowMs = Date.now()
                const dedupedUpdated = updatedNames.filter((nm) => {
                  const hasRecentTokenNotif = recentLogs.some(
                    (l) =>
                      l.kind === 'tokens-updated' &&
                      l.targetName === nm &&
                      nowMs - Date.parse(l.at || '') < 8000
                  )
                  return !hasRecentTokenNotif
                })
                if (dedupedUpdated.length > 0) {
                  appendSyncActivity({
                    kind: 'component-updated',
                    title:
                      dedupedUpdated.length === 1
                        ? `Cập nhật component: ${dedupedUpdated[0]}`
                        : `Cập nhật ${dedupedUpdated.length} component trong Lab Components`,
                    detail: dedupedUpdated.slice(0, 4).join(', '),
                    targetName: dedupedUpdated[0]
                  })
                }
              }
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true, count: body.items.length, total: merged.length }))
              return
            }

            if (body.action === 'delete-figma-component' && body.id) {
              const figmaCompsPath = path.join(root, 'src', 'design-lab', 'figma-components.json')
              let existing: Array<Record<string, unknown>> = []
              try {
                if (fs.existsSync(figmaCompsPath)) {
                  existing = JSON.parse(fs.readFileSync(figmaCompsPath, 'utf8'))
                }
              } catch {
                existing = []
              }
              const filtered = existing.filter((x) => String(x.id) !== String(body.id))
              fs.writeFileSync(figmaCompsPath, JSON.stringify(filtered, null, 2), 'utf8')
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true, total: filtered.length }))
              return
            }

            if (body.action === 'sync-screen-drop' && body.screen) {
              const scr = body.screen
              const dropCachePath = path.join(outDir(), 'figma-screen-drops.json')
              let dropCache: Record<string, string> = {}
              try {
                if (fs.existsSync(dropCachePath)) {
                  dropCache = JSON.parse(fs.readFileSync(dropCachePath, 'utf8')) || {}
                }
              } catch {
                dropCache = {}
              }
              if (scr.id && scr.sig && dropCache[scr.id] === scr.sig) {
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify({ ok: true, skipped: true, reason: 'unchanged' }))
                return
              }
              const isUpdate = Boolean(scr.id && dropCache[scr.id])
              if (scr.id && scr.sig) {
                dropCache[scr.id] = scr.sig
                fs.mkdirSync(outDir(), { recursive: true })
                fs.writeFileSync(dropCachePath, JSON.stringify(dropCache, null, 2), 'utf8')
              }

              const slug = String(scr.name || 'figma-screen')
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '')
                .slice(0, 40) || 'figma-screen'
              const nodeSlug = String(scr.id || 'node').replace(/[^a-zA-Z0-9_-]+/g, '_')
              const frameId = `figma-screen-${slug}`
              const imgDir = path.join(outDir(), 'images')
              fs.mkdirSync(imgDir, { recursive: true })
              const imgFilename = `figma-screen-${nodeSlug}-${Date.now()}.png`
              const relImgPath = `brief-active/images/${imgFilename}`
              if (scr.pngBase64) {
                fs.writeFileSync(path.join(imgDir, imgFilename), Buffer.from(scr.pngBase64, 'base64'))
              }
              const treeFilename = `figma-screen-${nodeSlug}.json`
              const relTreePath = `brief-active/${treeFilename}`
              if (scr.tree) {
                fs.writeFileSync(path.join(outDir(), treeFilename), JSON.stringify(scr.tree, null, 2), 'utf8')
              }

              const promptId = `figma-drop-${Date.now()}`
              const generatingFrameId = `gen-figma-${slug.slice(0, 24)}-${Date.now().toString(36)}`
              const nowIso = new Date().toISOString()
              const promptText = [
                `Auto-Code Figma Screen from "Lab Screens": "${scr.name}" (${scr.width}×${scr.height}px)`,
                `Source: ${scr.fileName || 'Figma'} / ${scr.pageName || 'Lab Screens'} (nodeId: ${scr.id})`,
                `Reference screenshot: ${relImgPath}`,
                scr.tree ? `Layer/Token tree JSON: ${relTreePath}` : '',
                `Requirements:`,
                `1. Read ${relImgPath} (and ${relTreePath}) carefully.`,
                `2. Create or update a responsive Lab frame component for "${scr.name}" (frameId: "${frameId}") using useArtboardDevice (Mobile 390 / Tablet 768 / Desktop 1280) and @scalably/ui.`,
                `3. Register it in src/design-lab/registry.ts, verify with tsc + visual screenshot check, then mark brief-active/LAB_STATUS.json ready with frameId "${frameId}".`
              ]
                .filter(Boolean)
                .join('\n')

              fs.writeFileSync(
                statusPath(),
                JSON.stringify(
                  {
                    status: 'generating',
                    frameId: generatingFrameId,
                    generatingFrameId,
                    promptId,
                    title: scr.name,
                    updatedAt: nowIso
                  },
                  null,
                  2
                ),
                'utf8'
              )

              upsertJob({
                id: promptId,
                mode: 'primary',
                status: 'active',
                scope: 'screen',
                generatingFrameId,
                intent: `Auto-code Figma screen "${scr.name}"`,
                dispatchedAt: nowIso,
                updatedAt: nowIso
              })

              const file = readHistory()
              const entry: HistoryEntry = {
                id: promptId,
                at: nowIso,
                source: 'figma-screen-drop',
                signal: 'figma-screen-drop',
                generatingFrameId,
                intent: `Auto-code Figma screen "${scr.name}"`,
                status: 'active',
                prompt: promptText,
                promptPreview: `Auto-code Figma screen "${scr.name}" (${scr.width}×${scr.height})`,
                imagePaths: scr.pngBase64 ? [relImgPath] : []
              }
              writeHistory({
                version: 1,
                latestId: promptId,
                entries: [entry, ...file.entries.filter((e) => e.id !== promptId)].slice(0, 30)
              })

              appendSyncActivity({
                kind: isUpdate ? 'screen-updated' : 'screen-added',
                title: isUpdate
                  ? `Cập nhật màn hình từ Figma: ${scr.name}`
                  : `Màn hình mới từ Figma: ${scr.name}`,
                detail: `${scr.width}×${scr.height}px · ${scr.pageName || 'Lab Screens'}`,
                targetId: frameId,
                targetName: scr.name
              })

              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true, promptId, frameId, imagePath: relImgPath }))
              return
            }

            if (body.action === 'sync-component-drop' && body.component) {
              const comp = body.component
              const dropCachePath = path.join(outDir(), 'figma-component-drops.json')
              let dropCache: Record<string, string> = {}
              try {
                if (fs.existsSync(dropCachePath)) {
                  dropCache = JSON.parse(fs.readFileSync(dropCachePath, 'utf8')) || {}
                }
              } catch {
                dropCache = {}
              }
              if (comp.id && comp.sig && dropCache[comp.id] === comp.sig) {
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify({ ok: true, skipped: true, reason: 'unchanged' }))
                return
              }
              const isCompUpdate = Boolean(comp.id && dropCache[comp.id])
              if (comp.id && comp.sig) {
                dropCache[comp.id] = comp.sig
                fs.mkdirSync(outDir(), { recursive: true })
                fs.writeFileSync(dropCachePath, JSON.stringify(dropCache, null, 2), 'utf8')
              }

              const slug =
                String(comp.name || 'figma-component')
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, '-')
                  .replace(/^-+|-+$/g, '')
                  .slice(0, 40) || 'figma-component'
              const nodeSlug = String(comp.id || 'node').replace(/[^a-zA-Z0-9_-]+/g, '_')
              const frameId = `figma-comp-${slug}`
              const imgDir = path.join(outDir(), 'images')
              fs.mkdirSync(imgDir, { recursive: true })
              const imgFilename = `figma-comp-${nodeSlug}-${Date.now()}.png`
              const relImgPath = `brief-active/images/${imgFilename}`
              if (comp.pngBase64) {
                fs.writeFileSync(path.join(imgDir, imgFilename), Buffer.from(comp.pngBase64, 'base64'))
              }
              const treeFilename = `figma-comp-${nodeSlug}.json`
              const relTreePath = `brief-active/${treeFilename}`
              fs.writeFileSync(
                path.join(outDir(), treeFilename),
                JSON.stringify(
                  {
                    id: comp.id,
                    name: comp.name,
                    width: comp.width,
                    height: comp.height,
                    styles: comp.styles || null,
                    tree: comp.tree || null
                  },
                  null,
                  2
                ),
                'utf8'
              )

              const promptId = `figma-comp-drop-${Date.now()}`
              const generatingFrameId = `gen-comp-${slug.slice(0, 24)}-${Date.now().toString(36)}`
              const nowIso = new Date().toISOString()
              const promptText = [
                `Auto-Code Figma Component from "Lab Components": "${comp.name}" (${comp.width}×${comp.height}px)`,
                `Source: ${comp.fileName || 'Figma'} / ${comp.pageName || 'Lab Components'} (nodeId: ${comp.id})`,
                `Reference screenshot: ${relImgPath}`,
                `Extracted styles & layer tree JSON: ${relTreePath}`,
                `Requirements:`,
                `1. Read ${relImgPath} and ${relTreePath} carefully.`,
                `2. Build or update an isolated component showcase (frameId: "${frameId}") wrapped in LabComponentStage (group: 'components') matching the exact Figma layout, sizing, borders, spacing, typography, and colors.`,
                `3. If this component matches a [data-figma-component="${comp.name}"] slot used in Lab screens, update its shared component / styles too.`,
                `4. Register in src/design-lab/registry.ts, verify with tsc + visual screenshot check, then mark brief-active/LAB_STATUS.json ready with frameId "${frameId}".`
              ]
                .filter(Boolean)
                .join('\n')

              fs.writeFileSync(
                statusPath(),
                JSON.stringify(
                  {
                    status: 'generating',
                    frameId: generatingFrameId,
                    generatingFrameId,
                    promptId,
                    title: comp.name,
                    updatedAt: nowIso
                  },
                  null,
                  2
                ),
                'utf8'
              )

              upsertJob({
                id: promptId,
                mode: 'primary',
                status: 'active',
                scope: 'component',
                generatingFrameId,
                intent: `Auto-code Figma component "${comp.name}"`,
                dispatchedAt: nowIso,
                updatedAt: nowIso
              })

              const file = readHistory()
              const entry: HistoryEntry = {
                id: promptId,
                at: nowIso,
                source: 'figma-component-drop',
                signal: 'figma-component-drop',
                generatingFrameId,
                intent: `Auto-code Figma component "${comp.name}"`,
                status: 'active',
                prompt: promptText,
                promptPreview: `Auto-code Figma component "${comp.name}" (${comp.width}×${comp.height})`,
                imagePaths: comp.pngBase64 ? [relImgPath] : []
              }
              writeHistory({
                version: 1,
                latestId: promptId,
                entries: [entry, ...file.entries.filter((e) => e.id !== promptId)].slice(0, 30)
              })

              appendSyncActivity({
                kind: isCompUpdate ? 'component-updated' : 'component-added',
                title: isCompUpdate
                  ? `Cập nhật cấu trúc component: ${comp.name}`
                  : `Component cấu trúc mới: ${comp.name}`,
                detail: `${comp.width}×${comp.height}px · Auto-code từ Lab Components`,
                targetId: frameId,
                targetName: comp.name
              })

              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true, promptId, frameId, imagePath: relImgPath }))
              return
            }

            if (body.action === 'mark-activity-read') {
              const logs = readActivityLogs()
              const next = logs.map((l) => (!body.id || l.id === body.id ? { ...l, read: true } : l))
              const saved = writeActivityLogs(next)
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true, unreadCount: saved.filter((l) => !l.read).length }))
              return
            }

            if (body.action === 'clear-activity-log') {
              writeActivityLogs([])
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true, logs: [], unreadCount: 0 }))
              return
            }

            if (body.action === 'clear-queue') {
              const cleared = figmaSyncState.pendingJobs.length
              figmaSyncState.pendingJobs.length = 0
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true, cleared }))
              return
            }

            if (body.action === 'ack' && body.jobId) {
              figmaSyncState.pluginLastSeenAt = Date.now()
              if (body.fileName) figmaSyncState.pluginFileName = body.fileName
              if (body.pageName) figmaSyncState.pluginPageName = body.pageName
              figmaSyncState.lastResult = {
                jobId: body.jobId,
                ok: body.ok !== false,
                mode: body.mode,
                name: body.name,
                instanceCount: body.instanceCount,
                createdMainsCount: body.createdMainsCount,
                fileName: body.fileName,
                pageName: body.pageName,
                error: body.error,
                at: Date.now()
              }
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true }))
              return
            }

            const jobId = `fig-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
            figmaSyncState.pendingJobs.push({
              id: jobId,
              targetName: body.targetName || 'Lab Screen',
              payload: body.payload,
              createdAt: Date.now()
            })
            appendSyncActivity({
              kind: 'pushed-to-figma',
              title: `Đã đẩy sang Figma: ${body.targetName || 'Lab Screen'}`,
              detail: 'Web → Figma Desktop sync job',
              targetName: body.targetName || 'Lab Screen'
            })
            if (figmaSyncState.pendingJobs.length > 50) {
              figmaSyncState.pendingJobs.shift()
            }
            const pluginOnline = Date.now() - figmaSyncState.pluginLastSeenAt < 5000
            let autoLaunched = false
            let needsAccessibility = false
            let launchError: string | undefined

            if (process.platform === 'darwin') {
              if (pluginOnline) {
                // Bring Figma Desktop to foreground cleanly without needing Accessibility permission
                await runOsascript('tell application "Figma" to activate')
              } else {
                const pluginName = getPluginMenuName().replace(/"/g, '\\"')
                const launchScript = `
tell application "Figma" to activate
delay 0.25
tell application "System Events"
  if not (exists process "Figma") then error "Figma Desktop is not running"
  tell process "Figma"
    set frontmost to true
    click menu item "${pluginName}" of menu 1 of menu item "Development" of menu 1 of menu bar item "Plugins" of menu bar 1
  end tell
end tell`
                const launched = await runOsascript(launchScript)
                if (launched.ok) {
                  autoLaunched = true
                } else {
                  launchError = launched.error
                  if (launchError && (launchError.includes('-1719') || launchError.includes('assistive'))) {
                    needsAccessibility = true
                  }
                }
              }
            } else if (process.platform === 'win32' && figmaSyncState.pendingJobs.length === 1) {
              const psScript = pluginOnline
                ? `
$wshell = New-Object -ComObject WScript.Shell
$null = $wshell.AppActivate('Figma')
`
                : `
$wshell = New-Object -ComObject WScript.Shell
if ($wshell.AppActivate('Figma')) {
  Start-Sleep -Milliseconds 250
  $wshell.SendKeys('^%p')
} else {
  throw 'Figma Desktop is not running'
}
`
              const launched = await new Promise<{ ok: boolean; error?: string }>((resolve) => {
                const child = spawn('powershell', ['-NoProfile', '-NonInteractive', '-Command', psScript])
                let errText = ''
                child.stderr.on('data', (d) => {
                  errText += d.toString()
                })
                child.on('error', (err) => resolve({ ok: false, error: String(err) }))
                child.on('close', (code) => {
                  resolve(code === 0 ? { ok: true } : { ok: false, error: errText.trim() || `exit ${code}` })
                })
              })
              if (launched.ok && !pluginOnline) {
                autoLaunched = true
              } else if (!launched.ok) {
                launchError = launched.error
              }
            }

            res.setHeader('Content-Type', 'application/json')
            res.end(
              JSON.stringify({
                ok: true,
                jobId,
                pluginOnline,
                autoLaunched,
                needsAccessibility,
                launchError,
                pluginTarget: pluginOnline
                  ? {
                    fileName: figmaSyncState.pluginFileName || 'Figma File',
                    pageName: figmaSyncState.pluginPageName || 'Current Page'
                  }
                  : null
              })
            )
          } catch (e) {
            res.statusCode = 400
            res.end(JSON.stringify({ ok: false, error: String(e) }))
          }
        })
      })

      // -----------------------------------------------------------------------
      // Swagger / OpenAPI Sync (`/__swagger`) & CORS-free API Proxy (`/__api-proxy`)
      // -----------------------------------------------------------------------
      const swaggerCachePath = () => path.join(outDir(), 'swagger-cache.json')

      const resolveSchemaRef = (
        doc: Record<string, unknown>,
        schema: unknown,
        depth = 0
      ): unknown => {
        if (!schema || typeof schema !== 'object' || depth > 3) return schema
        const s = schema as Record<string, unknown>
        if (typeof s.$ref === 'string') {
          const parts = s.$ref.replace(/^#\//, '').split('/')
          let cur: unknown = doc
          for (const p of parts) {
            if (cur && typeof cur === 'object' && p in (cur as Record<string, unknown>)) {
              cur = (cur as Record<string, unknown>)[p]
            } else {
              cur = null
              break
            }
          }
          return cur ? resolveSchemaRef(doc, cur, depth + 1) : { $ref: s.$ref }
        }
        if (s.type === 'array' && s.items) {
          return { ...s, items: resolveSchemaRef(doc, s.items, depth + 1) }
        }
        if (s.properties && typeof s.properties === 'object') {
          const resolvedProps: Record<string, unknown> = {}
          for (const [k, v] of Object.entries(s.properties as Record<string, unknown>).slice(0, 24)) {
            resolvedProps[k] = resolveSchemaRef(doc, v, depth + 1)
          }
          return { ...s, properties: resolvedProps }
        }
        return s
      }

      const fetchOpenApiDoc = async (rawUrl: string) => {
        const clean = rawUrl.split('#')[0].replace(/\/+$/, '')
        const parsedUrl = new URL(clean)
        const origin = parsedUrl.origin
        const candidates = [
          clean,
          `${clean}-json`,
          `${clean}/swagger.json`,
          `${origin}/api-docs-json`,
          `${origin}/v3/api-docs`,
          `${origin}/swagger.json`,
          `${origin}/openapi.json`
        ]
        for (const candidate of candidates) {
          try {
            const r = await fetch(candidate, { headers: { Accept: 'application/json' } })
            if (!r.ok) continue
            const text = await r.text()
            if (!text.trim().startsWith('{')) continue
            const json = JSON.parse(text) as Record<string, unknown>
            if (json && (json.paths || json.openapi || json.swagger)) {
              return { doc: json, resolvedUrl: candidate, origin }
            }
          } catch {
            /* try next candidate */
          }
        }
        // Fallback: Swagger UI swagger-ui-init.js
        try {
          const initUrl = `${clean}/swagger-ui-init.js`
          const r = await fetch(initUrl)
          if (r.ok) {
            const js = await r.text()
            const m = js.match(/"swaggerDoc"\s*:\s*(\{[\s\S]*?\})\s*,\s*"customOptions"/)
            if (m && m[1]) {
              const json = JSON.parse(m[1]) as Record<string, unknown>
              if (json && json.paths) return { doc: json, resolvedUrl: initUrl, origin }
            }
          }
        } catch {
          /* ignore */
        }
        throw new Error(`Could not resolve OpenAPI/Swagger JSON from ${rawUrl}`)
      }

      server.middlewares.use('/__swagger', async (req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }
        if (req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json')
          try {
            if (fs.existsSync(swaggerCachePath())) {
              res.end(fs.readFileSync(swaggerCachePath(), 'utf8'))
              return
            }
          } catch {
            /* ignore */
          }
          res.end(JSON.stringify({ ok: true, catalog: null }))
          return
        }
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end('Method not allowed')
          return
        }
        const chunks: Buffer[] = []
        req.on('data', (c) => chunks.push(Buffer.from(c)))
        req.on('end', async () => {
          try {
            const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as { url?: string }
            const targetUrl = String(body.url || '').trim()
            if (!targetUrl) throw new Error('Missing Swagger URL')
            const { doc, resolvedUrl, origin } = await fetchOpenApiDoc(targetUrl)
            const info = (doc.info || {}) as Record<string, unknown>
            const servers = Array.isArray(doc.servers) ? (doc.servers as Array<{ url?: string }>) : []
            let baseUrl = origin
            if (servers[0]?.url) {
              baseUrl = servers[0].url.startsWith('http')
                ? servers[0].url.replace(/\/+$/, '')
                : `${origin}${servers[0].url.startsWith('/') ? '' : '/'}${servers[0].url}`.replace(/\/+$/, '')
            }

            const pathsObj = (doc.paths || {}) as Record<string, Record<string, unknown>>
            const HTTP_METHODS = ['get', 'post', 'put', 'patch', 'delete']
            const endpoints: Array<Record<string, unknown>> = []

            for (const [p, ops] of Object.entries(pathsObj)) {
              if (!ops || typeof ops !== 'object') continue
              for (const method of HTTP_METHODS) {
                const op = ops[method] as Record<string, unknown> | undefined
                if (!op) continue
                const tags = Array.isArray(op.tags) ? op.tags : ['Default']
                const params = Array.isArray(op.parameters)
                  ? op.parameters.map((prm) => {
                    const pr = prm as Record<string, unknown>
                    return {
                      name: pr.name,
                      in: pr.in,
                      required: !!pr.required,
                      schema: resolveSchemaRef(doc, pr.schema, 0)
                    }
                  })
                  : []
                const reqContent = ((op.requestBody as Record<string, unknown> | undefined)?.content || {}) as Record<
                  string,
                  { schema?: unknown }
                >
                const reqJsonSchema = reqContent['application/json']?.schema
                  ? resolveSchemaRef(doc, reqContent['application/json'].schema, 0)
                  : null
                const responses = (op.responses || {}) as Record<string, Record<string, unknown>>
                const okResp = responses['200'] || responses['201'] || responses['default']
                const okContent = (okResp?.content || {}) as Record<string, { schema?: unknown }>
                const resJsonSchema = okContent['application/json']?.schema
                  ? resolveSchemaRef(doc, okContent['application/json'].schema, 0)
                  : null

                endpoints.push({
                  id: `${method.toUpperCase()} ${p}`,
                  method: method.toUpperCase(),
                  path: p,
                  tag: String(tags[0] || 'Default'),
                  summary: String(op.summary || op.operationId || p),
                  description: String(op.description || ''),
                  operationId: String(op.operationId || ''),
                  parameters: params,
                  requestBodySchema: reqJsonSchema,
                  responseSchema: resJsonSchema
                })
              }
            }

            const catalog = {
              swaggerUrl: targetUrl,
              resolvedUrl,
              title: String(info.title || 'Swagger API'),
              version: String(info.version || '1.0.0'),
              baseUrl,
              syncedAt: new Date().toISOString(),
              count: endpoints.length,
              endpoints
            }
            fs.mkdirSync(outDir(), { recursive: true })
            fs.writeFileSync(swaggerCachePath(), JSON.stringify({ ok: true, catalog }, null, 2), 'utf8')
            // Auto-regenerate strongly-typed SDK (`src/design-lab/api/generated.ts`)
            try {
              const genChild = spawn('node', [path.join(root, 'scripts', 'gen-swagger-sdk.mjs')], { cwd: root })
              genChild.on('error', () => { })
            } catch {
              /* ignore */
            }
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: true, catalog }))
          } catch (e) {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: false, error: String(e) }))
          }
        })
      })

      server.middlewares.use('/__api-proxy', (req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end('Method not allowed')
          return
        }
        const chunks: Buffer[] = []
        req.on('data', (c) => chunks.push(Buffer.from(c)))
        req.on('end', async () => {
          const startedAt = Date.now()
          try {
            const payload = JSON.parse(Buffer.concat(chunks).toString('utf8')) as {
              baseUrl?: string
              method?: string
              path?: string
              query?: Record<string, string | number | boolean>
              headers?: Record<string, string>
              body?: unknown
              authToken?: string
            }
            const base = String(payload.baseUrl || '').replace(/\/+$/, '')
            const apiPath = String(payload.path || '/')
            if (!base.startsWith('http')) throw new Error('Invalid baseUrl')
            const urlObj = new URL(`${base}${apiPath.startsWith('/') ? '' : '/'}${apiPath}`)
            if (payload.query && typeof payload.query === 'object') {
              for (const [k, v] of Object.entries(payload.query)) {
                if (v !== undefined && v !== null && v !== '') urlObj.searchParams.set(k, String(v))
              }
            }
            const method = String(payload.method || 'GET').toUpperCase()
            const reqHeaders: Record<string, string> = {
              Accept: 'application/json',
              ...(payload.headers || {})
            }
            if (payload.authToken && !reqHeaders.Authorization) {
              reqHeaders.Authorization = payload.authToken.startsWith('Bearer ')
                ? payload.authToken
                : `Bearer ${payload.authToken}`
            }
            let reqBody: string | undefined
            if (method !== 'GET' && method !== 'HEAD' && payload.body !== undefined) {
              reqHeaders['Content-Type'] = reqHeaders['Content-Type'] || 'application/json'
              reqBody = typeof payload.body === 'string' ? payload.body : JSON.stringify(payload.body)
            }
            const upstream = await fetch(urlObj.toString(), { method, headers: reqHeaders, body: reqBody })
            const text = await upstream.text()
            let data: unknown = text
            try {
              data = JSON.parse(text)
            } catch {
              /* keep text */
            }
            res.setHeader('Content-Type', 'application/json')
            res.end(
              JSON.stringify({
                ok: upstream.ok,
                status: upstream.status,
                statusText: upstream.statusText,
                elapsedMs: Date.now() - startedAt,
                url: urlObj.toString(),
                data
              })
            )
          } catch (e) {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json')
            res.end(
              JSON.stringify({
                ok: false,
                status: 0,
                elapsedMs: Date.now() - startedAt,
                error: String(e)
              })
            )
          }
        })
      })

      // -----------------------------------------------------------------------
      // CORS-free Image/Asset Proxy for Figma SVG Export (`/__asset-proxy`)
      // -----------------------------------------------------------------------
      server.middlewares.use('/__asset-proxy', async (req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*')
        if (req.method !== 'GET') {
          res.statusCode = 405
          res.end('Method not allowed')
          return
        }
        try {
          const urlObj = new URL(req.url || '/', 'http://localhost')
          const target = urlObj.searchParams.get('url') || ''
          if (!/^https?:\/\//i.test(target)) {
            res.statusCode = 400
            res.end('Invalid asset URL')
            return
          }
          const upstream = await fetch(target)
          if (!upstream.ok) {
            res.statusCode = upstream.status
            res.end(`Upstream ${upstream.status}`)
            return
          }
          const contentType = upstream.headers.get('content-type') || 'application/octet-stream'
          const buf = Buffer.from(await upstream.arrayBuffer())
          res.setHeader('Content-Type', contentType)
          res.setHeader('Cache-Control', 'public, max-age=300')
          res.end(buf)
        } catch (e) {
          res.statusCode = 502
          res.end(String(e))
        }
      })

      // -----------------------------------------------------------------------
      // Per-Screen API Bindings & Logic Notes (`/__screen-apis`)
      // -----------------------------------------------------------------------
      const screenApisPath = () => path.join(outDir(), 'screen-apis.json')

      const readScreenApis = (): Record<string, Array<Record<string, unknown>>> => {
        try {
          if (!fs.existsSync(screenApisPath())) return {}
          const parsed = JSON.parse(fs.readFileSync(screenApisPath(), 'utf8'))
          return parsed && typeof parsed === 'object' ? parsed : {}
        } catch {
          return {}
        }
      }

      const writeScreenApis = (data: Record<string, Array<Record<string, unknown>>>) => {
        fs.mkdirSync(outDir(), { recursive: true })
        fs.writeFileSync(screenApisPath(), JSON.stringify(data, null, 2), 'utf8')
      }

      server.middlewares.use('/__screen-apis', (req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }
        if (req.method === 'GET') {
          const urlObj = new URL(req.url || '/', 'http://localhost')
          const frameId = urlObj.searchParams.get('frameId') || ''
          const all = readScreenApis()
          res.setHeader('Content-Type', 'application/json')
          res.end(
            JSON.stringify({
              ok: true,
              items: frameId ? all[frameId] || [] : all
            })
          )
          return
        }
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end('Method not allowed')
          return
        }
        const chunks: Buffer[] = []
        req.on('data', (c) => chunks.push(Buffer.from(c)))
        req.on('end', () => {
          try {
            const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as {
              action?: 'add' | 'update' | 'delete' | 'run'
              frameId?: string
              frameTitle?: string
              id?: string
              item?: Record<string, unknown>
              note?: string
              status?: string
            }
            const frameId = String(body.frameId || '').trim()
            if (!frameId) throw new Error('Missing frameId')
            const all = readScreenApis()
            const list = Array.isArray(all[frameId]) ? [...all[frameId]] : []

            if (body.action === 'add' && body.item) {
              const entry = {
                ...body.item,
                id: String(body.item.id || `api-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`),
                frameId,
                status: body.item.status || 'pending',
                updatedAt: new Date().toISOString()
              }
              all[frameId] = [entry, ...list]
              writeScreenApis(all)
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true, item: entry, items: all[frameId] }))
              return
            }

            if (body.action === 'update' && body.id) {
              all[frameId] = list.map((x) =>
                String(x.id) === String(body.id)
                  ? {
                    ...x,
                    ...(body.note !== undefined ? { note: body.note } : {}),
                    ...(body.status !== undefined ? { status: body.status } : {}),
                    updatedAt: new Date().toISOString()
                  }
                  : x
              )
              writeScreenApis(all)
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true, items: all[frameId] }))
              return
            }

            if (body.action === 'delete' && body.id) {
              all[frameId] = list.filter((x) => String(x.id) !== String(body.id))
              writeScreenApis(all)
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true, items: all[frameId] }))
              return
            }

            if (body.action === 'run') {
              const targets = body.id
                ? list.filter((x) => String(x.id) === String(body.id))
                : list.filter((x) => x.status !== 'wired')
              if (!targets.length) throw new Error('No API bindings to run')

              const nowIso = new Date().toISOString()
              const promptId = `api-wire-${Date.now()}`
              const apiSpecText = targets
                .map((t, idx) => {
                  const reqSchema = t.requestBodySchema ? `\n  Request Schema: ${JSON.stringify(t.requestBodySchema).slice(0, 500)}` : ''
                  const resSchema = t.responseSchema ? `\n  Response Schema: ${JSON.stringify(t.responseSchema).slice(0, 500)}` : ''
                  return `${idx + 1}. **${t.method} ${t.path}** (${t.summary || ''})\n  Logic Note: ${t.note || '(Wire endpoint cleanly)'}${reqSchema}${resSchema}`
                })
                .join('\n')

              const promptText = [
                `Wire Swagger APIs into Screen "${body.frameTitle || frameId}" (frameId: "${frameId}")`,
                `1. Read SCALABLY_BUSINESS_LOGIC.md first for exact domain rules, inventory/order/auth guards.`,
                `2. Keep Mock data as default on Board; only call live APIs when useScreenDataMode("${frameId}").isRealData === true via callApi(...) (/__api-proxy).`,
                `3. APIs & Logic Notes to implement:\n${apiSpecText}`,
                `4. Verify with npx tsc -p . --noEmit, then mark LAB_STATUS.json ready with frameId "${frameId}" and promptId "${promptId}".`
              ].join('\n\n')

              const targetIds = new Set(targets.map((t) => String(t.id)))
              all[frameId] = list.map((x) =>
                targetIds.has(String(x.id)) ? { ...x, status: 'wired', updatedAt: nowIso } : x
              )
              writeScreenApis(all)

              fs.writeFileSync(
                statusPath(),
                JSON.stringify(
                  {
                    status: 'generating',
                    frameId,
                    generatingFrameId: frameId,
                    promptId,
                    scope: 'element',
                    title: `Wire API: ${body.frameTitle || frameId}`,
                    updatedAt: nowIso
                  },
                  null,
                  2
                ),
                'utf8'
              )

              upsertJob({
                id: promptId,
                mode: 'primary',
                status: 'active',
                scope: 'element',
                generatingFrameId: frameId,
                intent: `Wire ${targets.length} API(s) on ${frameId}`,
                dispatchedAt: nowIso,
                updatedAt: nowIso
              })

              const file = readHistory()
              const entry: HistoryEntry = {
                id: promptId,
                at: nowIso,
                source: 'screen-api-binding',
                signal: 'active',
                generatingFrameId: frameId,
                intent: `Wire ${targets.length} API(s): ${targets.map((t) => `${t.method} ${t.path}`).join(', ')}`,
                status: 'active',
                prompt: promptText,
                promptPreview: `Wire ${targets.length} API(s) on ${frameId}`,
                scope: 'element'
              }
              writeHistory({
                version: 1,
                latestId: promptId,
                entries: [entry, ...file.entries.filter((e) => e.id !== promptId)].slice(0, 30)
              })

              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true, promptId, items: all[frameId] }))
              return
            }

            throw new Error('Unknown action')
          } catch (e) {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: false, error: String(e) }))
          }
        })
      })

      // Live 1-1 Web UI Sync from https://test-membership.scalably.com
      const webuiResultPath = () => path.join(outDir(), 'WEBUI_SYNC_RESULT.json')
      const webuiShotsPath = () => path.join(outDir(), 'WEBUI_SYNC_SHOTS.json')
      let activeWebuiCrawlProc: ReturnType<typeof spawn> | null = null

      const readWebuiSyncStatus = () => {
        try {
          if (!fs.existsSync(webuiStatusPath())) {
            return { status: 'idle', updatedAt: null }
          }
          return JSON.parse(fs.readFileSync(webuiStatusPath(), 'utf8'))
        } catch {
          return { status: 'idle', updatedAt: null }
        }
      }

      const writeWebuiSyncStatus = (patch: Record<string, unknown>) => {
        fs.mkdirSync(outDir(), { recursive: true })
        const prev = readWebuiSyncStatus()
        const next = {
          ...prev,
          ...patch,
          updatedAt: new Date().toISOString()
        }
        fs.writeFileSync(webuiStatusPath(), JSON.stringify(next, null, 2), 'utf8')
        return next
      }

      server.middlewares.use('/__sync-webui', (req, res, next) => {
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
        res.setHeader('Cache-Control', 'no-store')

        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }

        if (req.method === 'GET') {
          reconcileWebuiSyncCompletion()
          const status = readWebuiSyncStatus()
          let result = null
          let shots: Record<string, unknown> = {}
          try {
            if (fs.existsSync(webuiResultPath())) {
              result = JSON.parse(fs.readFileSync(webuiResultPath(), 'utf8'))
            }
          } catch {
            result = null
          }
          try {
            if (fs.existsSync(webuiShotsPath())) {
              shots = JSON.parse(fs.readFileSync(webuiShotsPath(), 'utf8')) || {}
            }
          } catch {
            shots = {}
          }
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: true, status, result, shots }))
          return
        }

        if (req.method !== 'POST') {
          next()
          return
        }

        const chunks: Buffer[] = []
        req.on('data', (c) => chunks.push(Buffer.from(c)))
        req.on('end', () => {
          try {
            const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') as {
              action?: 'sync' | 'complete' | 'error' | 'reset'
              mode?: 'ai' | 'crawl-only'
              scope?: 'current' | 'custom' | 'all'
              pageId?: string
              pageTitle?: string
              route?: string
              viewport?: 'desktop' | 'tablet' | 'mobile' | 'both' | 'all'
              customUrl?: string
              newPageTitle?: string
              promptId?: string
              message?: string
            }

            const action = body.action || 'sync'

            if (action === 'reset') {
              if (activeWebuiCrawlProc) {
                try {
                  activeWebuiCrawlProc.kill('SIGTERM')
                } catch {
                  /* ignore */
                }
                activeWebuiCrawlProc = null
              }
              const nextStatus = writeWebuiSyncStatus({
                status: 'idle',
                error: undefined,
                message: 'Reset to idle'
              })
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true, status: nextStatus }))
              return
            }

            if (action === 'complete') {
              const nowIso = new Date().toISOString()
              if (body.promptId) {
                markJobDone(body.promptId, {
                  message: body.message || 'Web UI 1-1 sync verified'
                })
                const hist = readHistory()
                const updated = hist.entries.map((e) =>
                  e.id === body.promptId
                    ? { ...e, status: 'done', message: body.message || 'Web UI 1-1 sync verified', updatedAt: nowIso }
                    : e
                )
                writeHistory({ ...hist, entries: updated })
              } else {
                appendSyncActivity({
                  kind: 'screen-updated',
                  title: `Web UI 1-1 Synced: ${body.pageTitle || body.pageId || 'test-membership'}`,
                  detail: body.message || body.route || '1-1 UI & CSS verified',
                  targetId: body.pageId,
                  targetName: body.pageTitle || body.pageId,
                  targetMode: 'reference'
                })
              }
              const nextStatus = writeWebuiSyncStatus({
                status: 'done',
                completedAt: nowIso,
                message: body.message || `Synced 1-1: ${body.pageTitle || body.pageId || 'Web UI'}`
              })
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true, status: nextStatus }))
              return
            }

            if (action === 'error') {
              const nextStatus = writeWebuiSyncStatus({
                status: 'error',
                error: body.message || 'Sync error',
                message: body.message || 'Sync error'
              })
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true, status: nextStatus }))
              return
            }

            // action === 'sync'
            if (activeWebuiCrawlProc) {
              res.statusCode = 409
              res.setHeader('Content-Type', 'application/json')
              res.end(
                JSON.stringify({
                  ok: false,
                  error: 'A live crawl is already running. Please wait for it to finish.'
                })
              )
              return
            }

            const mode: 'ai' | 'crawl-only' = body.mode === 'crawl-only' ? 'crawl-only' : 'ai'
            const scope: 'current' | 'custom' | 'all' = body.scope || 'current'
            const viewport = body.viewport || 'desktop'
            const jobId = `webui-sync-${Date.now()}`
            const scriptPath = path.join(root, 'scripts', 'sync-live-webui.mjs')

            const args = [
              scriptPath,
              `--viewport=${viewport}`,
              `--mode=${mode}`,
              `--job-id=${jobId}`,
              `--status-file=brief-active/WEBUI_SYNC_STATUS.json`
            ]

            if (scope === 'all') {
              args.push('--all')
            } else if (scope === 'custom' && body.customUrl?.trim()) {
              args.push(`--url=${body.customUrl.trim()}`)
              if (body.newPageTitle?.trim()) {
                const slug = body.newPageTitle
                  .trim()
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, '-')
                  .replace(/^-+|-+$/g, '')
                if (slug) args.push(`--slug=${slug}`)
              }
            } else if (body.pageId) {
              args.push(`--page=${body.pageId}`)
            } else if (body.route) {
              args.push(`--url=${body.route}`)
            } else {
              throw new Error('Missing pageId or customUrl for Web UI sync')
            }

            const initialStatus = writeWebuiSyncStatus({
              status: 'crawling',
              jobId,
              mode,
              scope,
              currentPageId: body.pageId || 'custom',
              currentRoute: body.customUrl || body.route || '',
              viewport,
              error: undefined,
              startedAt: new Date().toISOString(),
              message: `Launching headless Chrome to crawl ${body.pageTitle || body.customUrl || body.pageId || 'Web UI'}...`
            })

            const child = spawn(process.execPath, args, {
              cwd: root,
              stdio: ['ignore', 'pipe', 'pipe']
            })
            activeWebuiCrawlProc = child

            let stderrBuf = ''
            child.stderr?.on('data', (d) => {
              stderrBuf += d.toString()
            })

            child.on('error', (err) => {
              if (activeWebuiCrawlProc === child) activeWebuiCrawlProc = null
              writeWebuiSyncStatus({
                status: 'error',
                error: String(err),
                message: `Crawler failed to start: ${String(err)}`
              })
            })

            child.on('close', (code) => {
              if (activeWebuiCrawlProc === child) activeWebuiCrawlProc = null
              if (code !== 0) {
                const current = readWebuiSyncStatus()
                if (current.status !== 'error') {
                  writeWebuiSyncStatus({
                    status: 'error',
                    error: stderrBuf.trim() || `Crawler exited with code ${code}`,
                    message: `Crawl failed (exit ${code})`
                  })
                }
                return
              }

              let crawlSummary: {
                count?: number
                results?: Array<{
                  id: string
                  title?: string
                  route: string
                  finalUrl: string
                  viewport: string
                  htmlPath: string
                  screenshotPath: string
                  cssPath?: string
                  sizeKb: number
                }>
              } | null = null
              try {
                if (fs.existsSync(webuiResultPath())) {
                  crawlSummary = JSON.parse(fs.readFileSync(webuiResultPath(), 'utf8'))
                }
              } catch {
                crawlSummary = null
              }

              const results = crawlSummary?.results || []
              const primaryResult = results[0]
              const displayLabel =
                scope === 'all'
                  ? `All Web UI pages (${results.length})`
                  : body.newPageTitle || body.pageTitle || primaryResult?.title || body.pageId || 'Web UI'

              if (mode === 'crawl-only') {
                appendSyncActivity({
                  kind: 'screen-updated',
                  title: `Web UI Synced: ${displayLabel}`,
                  detail: `${results.length} snapshot(s) crawled 1-1 from test-membership.scalably.com`,
                  targetId: primaryResult?.id || body.pageId,
                  targetName: displayLabel,
                  targetMode: 'reference'
                })
                return
              }

              // mode === 'ai': wake AI agent via PROMPT_LATEST / PROMPT_HISTORY / PROMPT_JOBS
              const nowIso = new Date().toISOString()
              const promptId = jobId
              const dispatchMode: 'primary' | 'parallel' = hasActiveScreenJob() ? 'parallel' : 'primary'
              const imagePaths = results.map((r) => r.screenshotPath).filter(Boolean)
              const cssPath = results.find((r) => r.cssPath)?.cssPath || 'brief-active/webui-sync-latest.css'
              const targetSummaryLines = results
                .map(
                  (r, idx) =>
                    `${idx + 1}. \`${r.id}\` (${r.viewport}) — Live URL: ${r.finalUrl}\n   - Crawled HTML: \`${r.htmlPath}\` (${r.sizeKb} KB)\n   - Live Screenshot: \`${r.screenshotPath}\``
                )
                .join('\n')

              const promptText = [
                `[WEBUI_SYNC_1_1] Sync Studio Web UI 1-1 with live https://test-membership.scalably.com`,
                `Target: ${displayLabel} (scope: ${scope}, viewport: ${viewport})`,
                ``,
                `Freshly crawled snapshots:`,
                targetSummaryLines || '- Check brief-active/WEBUI_SYNC_RESULT.json',
                `Extracted live CSS bundle: \`${cssPath}\``,
                ``,
                `Requirements for 1-1 Sync:`,
                `1. Inspect the live screenshot(s) using \`read_file\` and compare with the crawled HTML & \`${cssPath}\`.`,
                `2. Check if any CSS classes/styles from \`${cssPath}\` are missing or outdated in \`src/styles/index.css\` or route-specific \`src/styles/*-exact.css\` (or \`src/components/ClonedHtmlView.tsx\`), and update them so \`http://localhost:5173/#${primaryResult?.id || body.pageId || 'community-147'}\` matches the live screenshot 1-1.`,
                `3. Special cases:`,
                `   - If syncing \`home\` (\`/en\`), update \`src/components/LiveOriginalHome.tsx\` (and \`src/styles/live-exact.css\`) 1-1 from the crawled HTML & screenshot.`,
                `   - If syncing a custom/new route not yet in \`src/types/pages.ts\` and \`src/App.tsx\`, register its \`PageId\`, metadata, and HTML import cleanly so it appears in Studio Web UI.`,
                `4. Verify visual parity by capturing \`http://localhost:5173/#${primaryResult?.id || body.pageId || 'community-147'}\` via Puppeteer, comparing against the live screenshot, and deleting temporary verification screenshots after checking.`,
                `5. IMPORTANT: Do NOT spawn Design Lab skeletons or modify \`brief-active/LAB_STATUS.json\`. When finished, mark this sync complete by POSTing \`{ "action": "complete", "promptId": "${promptId}", "pageId": "${primaryResult?.id || body.pageId || ''}", "pageTitle": "${displayLabel}", "message": "Synced 1-1 with test-membership" }\` to \`http://localhost:5173/__sync-webui\` (or updating \`brief-active/WEBUI_SYNC_STATUS.json\` & \`PROMPT_HISTORY.json\` / \`PROMPT_LATEST.json\` to \`done\`).`
              ].join('\n')

              writeWebuiSyncStatus({
                status: 'ai-syncing',
                promptId,
                dispatchMode,
                results,
                message: `Crawled ${results.length} snapshot(s). AI is verifying CSS & 1-1 UI parity...`
              })

              upsertJob({
                id: promptId,
                mode: dispatchMode,
                status: 'active',
                scope: 'webui-sync',
                generatingFrameId: primaryResult?.id || body.pageId || 'webui-sync',
                intent: `Sync Web UI 1-1: ${displayLabel}`,
                dispatchedAt: nowIso,
                updatedAt: nowIso
              })

              const file = readHistory()
              const entry: HistoryEntry = {
                id: promptId,
                at: nowIso,
                source: 'webui-sync',
                signal: 'active',
                generatingFrameId: primaryResult?.id || body.pageId || 'webui-sync',
                intent: `Sync Web UI 1-1: ${displayLabel}`,
                status: 'active',
                prompt: promptText,
                promptPreview: `Sync Web UI 1-1: ${displayLabel} (${viewport})`,
                dispatchMode,
                scope: 'webui-sync',
                ...(imagePaths.length > 0 ? { imagePaths } : {})
              }
              writeHistory({
                version: 1,
                latestId: promptId,
                entries: [entry, ...file.entries.filter((e) => e.id !== promptId)].slice(0, 30)
              })
            })

            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: true, jobId, status: initialStatus }))
          } catch (e) {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: false, error: String(e) }))
          }
        })
      })

      // Shared Team Lab State (connectors, comments, overrides) synced across LAN peers
      const sharedLabStatePath = () => path.join(outDir(), 'lab-shared-state.json')
      const readSharedLabState = () => {
        try {
          if (!fs.existsSync(sharedLabStatePath())) {
            return { version: 1, updatedAt: null }
          }
          return JSON.parse(fs.readFileSync(sharedLabStatePath(), 'utf8')) as {
            version?: number
            updatedAt?: string | null
            connectors?: unknown[]
            commentsByFrame?: Record<string, unknown[]>
            overrides?: Record<string, unknown>
          }
        } catch {
          return { version: 1, updatedAt: null }
        }
      }

      server.middlewares.use('/__lab-state', (req, res, next) => {
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
        res.setHeader('Cache-Control', 'no-store')

        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }

        if (req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: true, state: readSharedLabState() }))
          return
        }

        if (req.method !== 'POST') {
          next()
          return
        }

        const chunks: Buffer[] = []
        req.on('data', (c) => chunks.push(Buffer.from(c)))
        req.on('end', () => {
          try {
            const patch = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') as {
              connectors?: unknown[]
              commentsByFrame?: Record<string, unknown[]>
              overrides?: Record<string, unknown>
            }
            const prev = readSharedLabState()
            const next = {
              version: 1,
              connectors: Array.isArray(patch.connectors) ? patch.connectors : prev.connectors,
              commentsByFrame:
                patch.commentsByFrame && typeof patch.commentsByFrame === 'object'
                  ? { ...(prev.commentsByFrame || {}), ...patch.commentsByFrame }
                  : prev.commentsByFrame,
              overrides:
                patch.overrides && typeof patch.overrides === 'object'
                  ? patch.overrides
                  : prev.overrides,
              updatedAt: new Date().toISOString()
            }
            fs.mkdirSync(outDir(), { recursive: true })
            fs.writeFileSync(sharedLabStatePath(), JSON.stringify(next, null, 2), 'utf8')
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: true, state: next }))
          } catch (e) {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: false, error: String(e) }))
          }
        })
      })
    }
  }
}
