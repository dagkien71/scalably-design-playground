import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { briefSyncPlugin } from './plugins/brief-sync'
import { presencePlugin } from './plugins/presence'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), briefSyncPlugin(), presencePlugin()],
  server: {
    port: 5173,
    host: true,
    watch: {
      // Brief sync writes here — must not trigger full page reload loops
      ignored: [
        '**/brief-active/**',
        '**/src/brief/ACTIVE_BRIEF.md',
        '**/src/brief/ACTIVE_BRIEF.json'
      ]
    }
  },
  resolve: {
    alias: {
      // Optional convenience for docs paths
      '@brief-active': path.resolve(__dirname, 'brief-active')
    }
  }
})
