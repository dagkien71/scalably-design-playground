import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'

const latestFile = path.resolve(process.cwd(), 'brief-active/PROMPT_LATEST.json')
const historyFile = path.resolve(process.cwd(), 'brief-active/PROMPT_HISTORY.json')
const ackFile = path.resolve(process.cwd(), 'brief-active/AI_DISPATCH_ACK.json')

let isDispatching = false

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

function writeAck(id, ok, message = '') {
  try {
    fs.writeFileSync(
      ackFile,
      JSON.stringify({ id, ok, message, dispatchedAt: new Date().toISOString() }, null, 2),
      'utf8'
    )
  } catch {
    /* ignore */
  }
}

function triggerAntigravity(prompt, promptId) {
  if (!prompt || typeof prompt !== 'string') return
  if (isDispatching) {
    console.log(`[watch-brief] Already dispatching prompt ${promptId}, skipping concurrent spawn.`)
    return
  }

  isDispatching = true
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

    let stderr = ''
    proc.stderr?.on('data', (d) => {
      stderr += d.toString()
    })

    proc.on('error', (err) => {
      isDispatching = false
      console.error('[watch-brief] Subprocess spawn error:', err)
      writeAck(promptId, false, String(err))
    })

    proc.on('close', (code) => {
      isDispatching = false
      if (code === 0) {
        console.log(`\x1b[32m[watch-brief] Antigravity IDE received prompt ${promptId} successfully.\x1b[0m`)
        writeAck(promptId, true, 'Delivered to Antigravity IDE')
      } else {
        console.warn(`[watch-brief] CLI exited with code ${code}:`, stderr)
        writeAck(promptId, false, stderr || `Exit code ${code}`)
      }
    })

    proc.stdin?.write(prompt)
    proc.stdin?.end()
  } catch (err) {
    isDispatching = false
    console.error('[watch-brief] Error writing prompt to CLI:', err)
    writeAck(promptId, false, String(err))
  }
}

// Initial state: record existing head task so we only trigger on fresh tasks
const initial = readLatest()
let lastSeenId = initial?.id ?? null

console.log('\x1b[36m[AI WATCHER]\x1b[0m Continuous Brief & Inspect Hook started. Listening for prompts...')

// Persistent polling loop — runs continuously alongside Vite dev server
setInterval(() => {
  const current = readLatest()
  if (!current) return

  // Detect fresh task triggered by "Run AI"
  if (
    (current.status === 'active' || current.status === 'queued') &&
    current.id &&
    current.id !== lastSeenId
  ) {
    lastSeenId = current.id
    console.log(`\n\x1b[35m[AI TRIGGER]\x1b[0m New prompt detected: ${current.id} (${current.intent || 'Element Inspect'})`)

    // Extract full prompt from history if not present in latest
    let fullPrompt = current.prompt
    if (!fullPrompt) {
      const hist = readHistory()
      const entry = hist?.entries?.find((e) => e.id === current.id)
      fullPrompt = entry?.prompt
    }

    if (fullPrompt) {
      console.log(`\x1b[36m[AI TRIGGER]\x1b[0m Sending prompt to Antigravity IDE agent session...`)
      triggerAntigravity(fullPrompt, current.id)
    }
  }
}, 500)
