import fs from 'node:fs'
import path from 'node:path'

const latestFile = path.resolve(process.cwd(), 'brief-active/PROMPT_LATEST.json')

function readLatest() {
  try {
    if (!fs.existsSync(latestFile)) return null
    return JSON.parse(fs.readFileSync(latestFile, 'utf8'))
  } catch {
    return null
  }
}

const initial = readLatest()
const lastDoneId = initial?.status === 'done' ? (initial?.id ?? null) : null

// If an active unhandled task is already in the file, exit immediately to trigger Agent
if (initial && (initial.status === 'active' || initial.status === 'queued') && initial.id !== lastDoneId) {
  console.log(`[PROMPT_TRIGGER] Pending active prompt detected: ${initial.id} (${initial.intent || ''})`)
  process.exit(0)
}

console.log(`[PROMPT_WATCHER] Listening for new prompt in brief-active/PROMPT_LATEST.json (lastDone=${lastDoneId})...`)

// Poll every 500ms for instantaneous reaction
const interval = setInterval(() => {
  const current = readLatest()
  if (!current) return

  if (
    (current.status === 'active' || current.status === 'queued') &&
    current.id &&
    current.id !== lastDoneId
  ) {
    console.log(`[PROMPT_TRIGGER] New prompt detected: ${current.id} (${current.intent || ''})`)
    clearInterval(interval)
    process.exit(0)
  }
}, 500)
