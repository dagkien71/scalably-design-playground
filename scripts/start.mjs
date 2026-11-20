import { spawn } from 'node:child_process'

const isWin = process.platform === 'win32'
const npxCmd = isWin ? 'npx.cmd' : 'npx'
const nodeCmd = process.execPath

console.log('\x1b[36m%s\x1b[0m', '==================================================')
console.log('\x1b[36m%s\x1b[0m', '  🚀 Starting Scalably Design Playground')
console.log('\x1b[36m%s\x1b[0m', '  - Vite Dev Server (http://localhost:5173/)')
console.log('\x1b[36m%s\x1b[0m', '  - Brief Event Watcher (AI Sync & Auto-Detection)')
console.log('\x1b[36m%s\x1b[0m', '==================================================\n')

let stopping = false

// 1. Spawn Vite dev server
const vite = spawn(npxCmd, ['vite', '--host'], {
  stdio: 'inherit',
  shell: isWin
})

vite.on('exit', (code) => {
  if (!stopping) {
    console.log(`[vite] Exited with code ${code}`)
    cleanup()
  }
})

// 2. Spawn Brief Watcher with auto-restart on task trigger
let watcher = null

function startWatcher() {
  if (stopping) return
  watcher = spawn(nodeCmd, ['scripts/watch-brief.mjs'], {
    stdio: 'inherit',
    shell: false
  })

  watcher.on('exit', () => {
    if (!stopping) {
      // Auto-restart after brief event so watcher stays permanently active
      setTimeout(startWatcher, 1500)
    }
  })
}

startWatcher()

// Graceful cleanup on Ctrl+C (SIGINT / SIGTERM)
function cleanup() {
  if (stopping) return
  stopping = true
  console.log('\n\x1b[33m%s\x1b[0m', '👋 Shutting down all processes gracefully...')

  if (watcher) {
    try {
      watcher.kill('SIGTERM')
    } catch {
      /* ignore */
    }
  }

  if (vite) {
    try {
      vite.kill('SIGTERM')
    } catch {
      /* ignore */
    }
  }

  setTimeout(() => process.exit(0), 400)
}

process.on('SIGINT', cleanup)
process.on('SIGTERM', cleanup)
