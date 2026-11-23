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
const initialActive = initial?.status === 'active'
const initialId = initial?.id ?? null

console.log(
  `[watch-and-wake] Standing by for new active prompt (ignoring ${initialId}${initialActive ? ' already active' : ' until it turns active'})...`
)

// Exit when a prompt becomes active. Ignore the one already active at startup.
const check = () => {
  const current = readLatest()
  if (!current?.id) return
  // Chỉ status active mới đánh thức. signal còn sót sau timeout không được tính.
  const active = current.status === 'active'
  if (!active) return
  if (current.id === initialId && initialActive) return
  console.log(`[REACTIVE_WAKEUP] New prompt detected: ${current.id} - ${current.intent || 'Element Inspect'}`)
  process.exit(0)
}

// Check every 300ms
setInterval(check, 300)
