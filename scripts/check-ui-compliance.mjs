#!/usr/bin/env node
/**
 * scripts/check-ui-compliance.mjs
 * 
 * Verifies that all Lab design frames in `src/design-lab/frames/` strictly comply
 * with Scalably Design rules:
 * 1. Must import from `@scalably/ui`.
 * 2. NO raw `<button>` tags (use `Button` or `IconButton` from `@scalably/ui`).
 * 3. NO raw `<input>` tags (use `Input`, `OtpInput`, `CheckBox`, etc. from `@scalably/ui`).
 * 4. NO raw `<select>` or `<textarea>` tags.
 * 5. NO redundant icon imports from external libraries (e.g. `lucide-react`) when `@scalably/ui` has native SVGs.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const FRAMES_DIR = path.resolve(__dirname, '../src/design-lab/frames')

const IGNORED_FILES = new Set([
  'GeneratingSkeletonFrame.tsx',
  'HtmlForkFrame.tsx',
  'TokensShowcaseFrame.tsx',
  'WelcomeFrame.tsx'
])

const RAW_TAG_PATTERNS = [
  { tag: '<button', replacement: 'Button / IconButton from @scalably/ui', regex: /<button\b/g },
  { tag: '<input', replacement: 'Input / OtpInput / CheckBox / Radio from @scalably/ui', regex: /<input\b/g },
  { tag: '<select', replacement: 'Select from @scalably/ui', regex: /<select\b/g },
  { tag: '<textarea', replacement: 'Textarea from @scalably/ui', regex: /<textarea\b/g }
]

function checkFrame(filePath) {
  const filename = path.basename(filePath)
  if (IGNORED_FILES.has(filename)) return []

  const content = fs.readFileSync(filePath, 'utf8')
  const lines = content.split('\n')
  const violations = []

  // 1. Check for @scalably/ui import
  if (!content.includes('@scalably/ui')) {
    violations.push({
      line: 1,
      rule: 'MISSING_SCALABLY_UI',
      message: 'Frame must import and use components from `@scalably/ui`'
    })
  }

  // 2. Check for raw HTML form tags
  lines.forEach((lineText, idx) => {
    const lineNum = idx + 1
    const trimmed = lineText.trim()
    if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
      return
    }

    for (const { tag, replacement, regex } of RAW_TAG_PATTERNS) {
      if (regex.test(lineText)) {
        violations.push({
          line: lineNum,
          rule: 'RAW_HTML_TAG',
          message: `Forbidden raw tag '${tag}'. Replace with '${replacement}'`
        })
      }
    }

    // 3. Check for external icon imports from lucide-react when scalably/ui has icons
    if (/from\s+['"]lucide-react['"]/.test(lineText)) {
      violations.push({
        line: lineNum,
        rule: 'EXTERNAL_ICON_LIB',
        message: `Importing from 'lucide-react'. Prefer native icons in '@scalably/ui' (see src/design-lab/SCALABLY_UI_CATALOG.md)`
      })
    }
  })

  return violations
}

function run() {
  console.log('\x1b[36m%s\x1b[0m', '🔍 Checking Scalably UI Compliance in src/design-lab/frames/...\n')
  
  if (!fs.existsSync(FRAMES_DIR)) {
    console.error('Frames directory not found:', FRAMES_DIR)
    process.exit(1)
  }

  const files = fs.readdirSync(FRAMES_DIR).filter(f => f.endsWith('.tsx'))
  let totalViolations = 0
  let failedFiles = 0

  for (const file of files) {
    const filePath = path.join(FRAMES_DIR, file)
    const violations = checkFrame(filePath)

    if (violations.length > 0) {
      failedFiles++
      totalViolations += violations.length
      console.log(`\x1b[31m✖ ${file}\x1b[0m (${violations.length} violations):`)
      violations.forEach(v => {
        console.log(`  \x1b[33mLine ${v.line}\x1b[0m [${v.rule}]: ${v.message}`)
      })
      console.log('')
    }
  }

  if (totalViolations === 0) {
    console.log('\x1b[32m✔ All frames strictly comply with Scalably UI component & icon standards!\x1b[0m\n')
    process.exit(0)
  } else {
    console.log(`\x1b[31mFound ${totalViolations} compliance violations across ${failedFiles} file(s).\x1b[0m`)
    console.log('Refer to `src/design-lab/SCALABLY_UI_CATALOG.md` for proper @scalably/ui replacements.\n')
    process.exit(1)
  }
}

run()
