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

// Initial state: record existing head task so we only trigger on fresh tasks
const initial = readLatest()
let lastSeenId = initial?.id ?? null

console.log('Brief watcher started. Waiting for new active brief task...')

const interval = setInterval(() => {
  const current = readLatest()
  if (!current) return

  // Detect new task triggered by "Run AI"
  if (
    (current.status === 'active' || current.status === 'queued') &&
    current.id &&
    current.id !== lastSeenId
  ) {
    console.log(`NEW_TASK_ARRIVED:${current.id}:${current.generatingFrameId || ''}`)
    clearInterval(interval)
    process.exit(0)
  }
}, 1500)
