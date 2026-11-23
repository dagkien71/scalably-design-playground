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
const initialId = initial?.status === 'active' ? null : (initial?.id ?? null)

console.log(`[watch-and-wake] Standing by for new active prompt (ignoring ${initialId})...`)

// Polling loop: when a fresh active prompt arrives, exit immediately to trigger Reactive Wakeup!
const check = () => {
  const current = readLatest()
  if (
    current &&
    (current.status === 'active' || current.signal === 'active') &&
    current.id &&
    current.id !== initialId
  ) {
    console.log(`[REACTIVE_WAKEUP] New prompt detected: ${current.id} - ${current.intent || 'Element Inspect'}`)
    process.exit(0)
  }
}

// Check every 300ms
setInterval(check, 300)
