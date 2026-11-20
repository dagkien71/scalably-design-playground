import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'

const latestFile = path.resolve(process.cwd(), 'brief-active/PROMPT_LATEST.json')
const historyFile = path.resolve(process.cwd(), 'brief-active/PROMPT_HISTORY.json')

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

function triggerAntigravity(prompt) {
  if (!prompt || typeof prompt !== 'string') return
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

  proc.on('close', (code) => {
    if (code === 0) {
      console.log('\x1b[32m[watch-brief] Antigravity IDE chat triggered successfully.\x1b[0m')
    }
  })

  try {
    proc.stdin?.write(prompt)
    proc.stdin?.end()
  } catch (err) {
    console.error('[watch-brief] Error writing prompt to CLI:', err)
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
      triggerAntigravity(fullPrompt)
    }
  }
}, 600)
