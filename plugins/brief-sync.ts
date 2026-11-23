import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import type { Plugin } from 'vite'

/**
 * Dev-only: POST /__brief writes Brief files OUTSIDE `src/` so Vite watch
 * does not full-reload the app in a loop.
 */
export function briefSyncPlugin(): Plugin {
  let root = process.cwd()

  const outDir = () => path.join(root, 'brief-active')
  const mdPath = () => path.join(outDir(), 'ACTIVE_BRIEF.md')
  const jsonPath = () => path.join(outDir(), 'ACTIVE_BRIEF.json')
  const statusPath = () => path.join(outDir(), 'LAB_STATUS.json')
  const historyPath = () => path.join(outDir(), 'PROMPT_HISTORY.json')
  const latestPath = () => path.join(outDir(), 'PROMPT_LATEST.json')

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
    message?: string
  }

  type HistoryFile = {
    version: 1
    latestId: string | null
    entries: HistoryEntry[]
  }

  const emptyHistory = (): HistoryFile => ({ version: 1, latestId: null, entries: [] })

  const readHistory = (): HistoryFile => {
    try {
      if (!fs.existsSync(historyPath())) return emptyHistory()
      const parsed = JSON.parse(fs.readFileSync(historyPath(), 'utf8')) as HistoryFile
      if (!parsed || !Array.isArray(parsed.entries)) return emptyHistory()
      return {
        version: 1,
        latestId: parsed.latestId ?? parsed.entries[0]?.id ?? null,
        entries: parsed.entries
      }
    } catch {
      return emptyHistory()
    }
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
              message: latest.message,
              updatedAt: new Date().toISOString()
            }
          : { id: null, status: 'idle', updatedAt: new Date().toISOString() },
        null,
        2
      ),
      'utf8'
    )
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

      server.middlewares.use('/__prompt-history', (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }

        const wantLatest = (req.url || '').includes('latest=1')

        if (req.method === 'GET') {
          try {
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
        req.on('end', () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8')
            const body = JSON.parse(raw) as {
              action?: string
              entry?: HistoryEntry
              maxEntries?: number
              id?: string
              status?: string
              labFrameId?: string
              message?: string
            }
            const file = readHistory()
            const action = body.action || 'append'

            if (action === 'append' && body.entry?.id) {
              const max = Math.min(Math.max(body.maxEntries ?? 30, 5), 50)
              const nextEntries = [body.entry, ...file.entries.filter((e) => e.id !== body.entry!.id)].slice(
                0,
                max
              )
              writeHistory({ version: 1, latestId: body.entry.id, entries: nextEntries })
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
              const entries = file.entries.map((e) =>
                e.id === body.id
                  ? {
                      ...e,
                      status: body.status!,
                      labFrameId: body.labFrameId ?? e.labFrameId,
                      message: body.message ?? e.message
                    }
                  : e
              )
              writeHistory({
                version: 1,
                latestId: file.latestId,
                entries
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
        req.on('end', () => {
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
        req.on('end', () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8')
            const body = JSON.parse(raw) as { frameId?: string }
            const frameId = body.frameId?.trim()
            if (!frameId) {
              res.statusCode = 400
              res.end(JSON.stringify({ ok: false, error: 'Missing frameId' }))
              return
            }

            if (frameId === 'welcome') {
              res.statusCode = 400
              res.end(JSON.stringify({ ok: false, error: 'Cannot delete default welcome frame' }))
              return
            }

            const registryPath = path.resolve(root, 'src/design-lab/registry.ts')
            if (!fs.existsSync(registryPath)) {
              res.statusCode = 500
              res.end(JSON.stringify({ ok: false, error: 'registry.ts not found' }))
              return
            }

            let registryContent = fs.readFileSync(registryPath, 'utf8')

            // Locate frame block in registry.ts
            const blockRegex = new RegExp(`\\s*\\{[^\\}]*?id:\\s*['"]${frameId}['"][\\s\\S]*?\\},?`, 'm')
            const blockMatch = registryContent.match(blockRegex)
            let deletedFile: string | null = null

            if (blockMatch) {
              const frameBlock = blockMatch[0]
              const compMatch = frameBlock.match(/Component:\s*([A-Za-z0-9_]+)/)
              if (compMatch) {
                const compName = compMatch[1]
                const importRegex = new RegExp(`import\\s+${compName}\\s+from\\s+['"]([^'"]+)['"]\\s*\\n?`)
                const importMatch = registryContent.match(importRegex)

                if (importMatch) {
                  const importRelPath = importMatch[1]
                  let sourceFile = path.resolve(path.dirname(registryPath), importRelPath)
                  if (!sourceFile.endsWith('.tsx') && !sourceFile.endsWith('.ts')) {
                    if (fs.existsSync(`${sourceFile}.tsx`)) sourceFile = `${sourceFile}.tsx`
                    else if (fs.existsSync(`${sourceFile}.ts`)) sourceFile = `${sourceFile}.ts`
                  }

                  // Remove import statement
                  registryContent = registryContent.replace(importMatch[0], '')

                  // Delete file if it's a generated or standalone frame
                  if (
                    sourceFile.includes('/frames/') &&
                    !sourceFile.endsWith('WelcomeFrame.tsx') &&
                    !sourceFile.endsWith('HtmlForkFrame.tsx') &&
                    !sourceFile.endsWith('GeneratingSkeletonFrame.tsx')
                  ) {
                    if (fs.existsSync(sourceFile)) {
                      fs.unlinkSync(sourceFile)
                      deletedFile = path.basename(sourceFile)
                    }
                  }
                }
              }

              // Remove frame block from registry.ts
              registryContent = registryContent.replace(blockMatch[0], '')
              fs.writeFileSync(registryPath, registryContent, 'utf8')
            }

            // Also clean up frameDimensions.json
            const dimPath = path.resolve(root, 'src/design-lab/frameDimensions.json')
            if (fs.existsSync(dimPath)) {
              try {
                const dims = JSON.parse(fs.readFileSync(dimPath, 'utf8'))
                if (dims[frameId]) {
                  delete dims[frameId]
                  fs.writeFileSync(dimPath, JSON.stringify(dims, null, 2), 'utf8')
                }
              } catch {
                /* ignore */
              }
            }

            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: true, frameId, deletedFile }))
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
        req.on('end', () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8')
            const body = JSON.parse(raw) as {
              frameId?: string
              dimensions?: { width?: number; height?: number; radius?: number }
              reset?: boolean
            }
            const { frameId, dimensions, reset } = body

            if (!frameId) {
              res.statusCode = 400
              res.end(JSON.stringify({ ok: false, error: 'Missing frameId' }))
              return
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
            } else if (dimensions) {
              currentDims[frameId] = { ...(currentDims[frameId] || {}), ...dimensions }
            }

            fs.writeFileSync(dimPath, JSON.stringify(currentDims, null, 2), 'utf8')
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: true, frameId, dimensions: currentDims[frameId] }))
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
        req.on('end', () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8')
            const body = JSON.parse(raw) as {
              frameId?: string
              overrides?: Record<string, { cssText?: string; updatedAt?: number }>
              reset?: boolean
            }
            const { frameId, overrides, reset } = body

            if (!frameId) {
              res.statusCode = 400
              res.end(JSON.stringify({ ok: false, error: 'Missing frameId' }))
              return
            }

            let current: Record<string, Record<string, { cssText: string; updatedAt: number }>> = {}
            if (fs.existsSync(overridesPath)) {
              try {
                current = JSON.parse(fs.readFileSync(overridesPath, 'utf8'))
              } catch {
                current = {}
              }
            }

            if (reset) {
              delete current[frameId]
            } else if (overrides && typeof overrides === 'object') {
              const merged = { ...(current[frameId] || {}) }
              for (const [key, record] of Object.entries(overrides)) {
                if (!record || !record.cssText || !String(record.cssText).trim()) {
                  delete merged[key]
                } else {
                  merged[key] = {
                    cssText: String(record.cssText),
                    updatedAt: typeof record.updatedAt === 'number' ? record.updatedAt : Date.now()
                  }
                }
              }
              if (Object.keys(merged).length === 0) delete current[frameId]
              else current[frameId] = merged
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
                count: Object.keys(current[frameId] || {}).length,
                overrides: current[frameId] || null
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
              ? JSON.parse(fs.readFileSync(statusPath(), 'utf8'))
              : { status: 'idle' }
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
        req.on('end', () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8')
            const body = JSON.parse(raw) as Record<string, unknown>
            fs.mkdirSync(outDir(), { recursive: true })
            const payload = {
              ...body,
              updatedAt: new Date().toISOString()
            }
            fs.writeFileSync(statusPath(), JSON.stringify(payload, null, 2), 'utf8')

            if (body.status === 'ready') {
              const file = readHistory()
              if (file.latestId) {
                const entries = file.entries.map((e) =>
                  e.id === file.latestId
                    ? {
                        ...e,
                        status: 'done',
                        labFrameId: (body.frameId as string) ?? e.labFrameId,
                        message: (body.message as string) ?? e.message
                      }
                    : e
                )
                writeHistory({ version: 1, latestId: file.latestId, entries })
              }
            }

            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: true, path: 'brief-active/LAB_STATUS.json' }))
          } catch (e) {
            res.statusCode = 400
            res.end(JSON.stringify({ ok: false, error: String(e) }))
          }
        })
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
        req.on('end', () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8')
            const body = JSON.parse(raw) as { markdown?: string; brief?: unknown }
            const markdown =
              typeof body.markdown === 'string' && body.markdown.trim()
                ? body.markdown
                : '# Design Brief\n\n_Empty._\n'

            fs.mkdirSync(outDir(), { recursive: true })
            fs.writeFileSync(mdPath(), markdown, 'utf8')

            if (body.brief) {
              fs.writeFileSync(jsonPath(), JSON.stringify(body.brief, null, 2), 'utf8')
            }

            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: true, path: 'brief-active/ACTIVE_BRIEF.md' }))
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
              images?: Array<{ name?: string; dataUrl?: string }>
              id?: string
              generatingFrameId?: string
              intent?: string
              scope?: 'screen' | 'element'
            }

            const promptId = body.id || `ph-${Date.now()}`
            const reservedGenId = body.generatingFrameId || `gen-${Date.now().toString(36)}`
            const isElementEdit = body.scope === 'element'

            // Save any pasted/attached images directly to brief-active/images/
            if (Array.isArray(body.images) && body.images.length > 0) {
              const imgDir = path.resolve('brief-active/images')
              fs.mkdirSync(imgDir, { recursive: true })
              body.images.forEach((img, idx) => {
                if (img.dataUrl && img.dataUrl.includes(',')) {
                  try {
                    const base64Data = img.dataUrl.split(',')[1]
                    const safeName = img.name ? img.name.replace(/[^a-zA-Z0-9._-]/g, '_') : 'image.png'
                    const filename = safeName.startsWith('inspect-') || safeName.startsWith('img-')
                      ? safeName
                      : `inspect-${Date.now()}-${idx + 1}-${safeName}`
                    fs.writeFileSync(path.join(imgDir, filename), Buffer.from(base64Data, 'base64'))
                  } catch (err) {
                    console.error('[brief-sync] Failed to save image:', err)
                  }
                }
              })
            }

            // 1. Only write LAB_STATUS.json when generating a new screen or full page redesign.
            // DO NOT write LAB_STATUS.json for scoped element edits (so no phantom screen skeletons are created on the board)!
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

              fs.writeFileSync(
                statusPath(),
                JSON.stringify(
                  {
                    status: 'generating',
                    frameId: reservedGenId,
                    frameIds: genFrameIds,
                    message: `AI agent is updating ${body.scope === 'screen' ? 'screen' : 'UI'}...`,
                    updatedAt: new Date().toISOString()
                  },
                  null,
                  2
                ),
                'utf8'
              )
            }

            // 2. Append to prompt history as active
            const file = readHistory()
            const entry: HistoryEntry = {
              id: promptId,
              at: new Date().toISOString(),
              source: isElementEdit ? 'inspect-element' : (body.scope === 'screen' ? 'inspect-screen' : 'brief-run-btn'),
              signal: 'active',
              generatingFrameId: isElementEdit ? undefined : reservedGenId,
              intent: body.intent || '',
              status: 'active',
              prompt: body.prompt || '',
              promptPreview: (body.prompt || '').slice(0, 120)
            }
            const nextEntries = [entry, ...file.entries.filter((e) => e.id !== entry.id)].slice(0, 30)
            writeHistory({ version: 1, latestId: entry.id, entries: nextEntries })

            // 3. Prompt file is written — watch-brief daemon handles single-owner CLI dispatch
            // (Avoiding duplicate CLI spawn collision between Vite server and background daemon)

            res.setHeader('Content-Type', 'application/json')
            res.end(
              JSON.stringify({
                ok: true,
                id: promptId,
                generatingFrameId: reservedGenId
              })
            )
          } catch (e) {
            res.statusCode = 400
            res.end(JSON.stringify({ ok: false, error: String(e) }))
          }
        })
      })
    }
  }
}
