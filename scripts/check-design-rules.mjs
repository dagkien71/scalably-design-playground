#!/usr/bin/env node
/**
 * scripts/check-design-rules.mjs
 * 
 * Scalably Design Rule Compliance Linter (Layer 1):
 * 1. ZERO raw HTML form tags: <button>, <input>, <select>, <textarea> -> Must use @scalably/ui
 * 2. ZERO external icon libraries (e.g. lucide-react) for icons available in @scalably/ui
 * 3. Typography weight rule: NO font-bold (700) or font-black (900) - Scalably uses 400-600 max
 * 4. Geometry rule: NO excessive bubble radii (rounded-2xl, rounded-3xl) > 12px
 * 5. Banned palettes: NO generic AI purple/indigo gradients or alien terracotta themes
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

const RULES = [
  {
    id: 'RAW_HTML_BUTTON',
    name: 'Raw <button> tag',
    regex: /<button\b/g,
    message: 'Raw <button> is forbidden. Use `Button` or `IconButton` from @scalably/ui.',
    severity: 'error'
  },
  {
    id: 'RAW_HTML_INPUT',
    name: 'Raw <input> tag',
    regex: /<input\b/g,
    message: 'Raw <input> is forbidden. Use `Input`, `SearchInput`, `PasswordInput`, etc. from @scalably/ui.',
    severity: 'error'
  },
  {
    id: 'RAW_HTML_SELECT',
    name: 'Raw <select> tag',
    regex: /<select\b/g,
    message: 'Raw <select> is forbidden. Use Select components from @scalably/ui.',
    severity: 'error'
  },
  {
    id: 'RAW_HTML_TEXTAREA',
    name: 'Raw <textarea> tag',
    regex: /<textarea\b/g,
    message: 'Raw <textarea> is forbidden. Use Textarea from @scalably/ui.',
    severity: 'error'
  },
  {
    id: 'EXTERNAL_ICON_LIB',
    name: 'External Icon Import',
    regex: /from\s+['"]lucide-react['"]/g,
    message: 'Prefer native SVG icons in @scalably/ui (see SCALABLY_UI_CATALOG.md).',
    severity: 'warn'
  },
  {
    id: 'HEAVY_FONT_WEIGHT',
    name: 'Heavy Font Weight (>=700)',
    regex: /\b(font-bold|font-extrabold|font-black)\b/g,
    message: 'Scalably Japanese minimalist typography forbids font-bold (700+). Use font-normal (400) or font-medium (500) / font-semibold (600).',
    severity: 'error'
  },
  {
    id: 'BUBBLE_OVER_ROUNDED',
    name: 'Excessive Bubble Radius (>12px)',
    regex: /\b(rounded-2xl|rounded-3xl)\b/g,
    message: 'Avoid bubble over-rounding (>12px). Use rounded-md (6px) or rounded-lg (8px-12px).',
    severity: 'warn'
  },
  {
    id: 'FORBIDDEN_PALETTE_GRADIENT',
    name: 'Generic AI Gradient',
    regex: /\b(from-purple-|from-indigo-|to-pink-|from-violet-)\b/g,
    message: 'Generic purple/indigo AI gradients are forbidden in Scalably core system palette.',
    severity: 'error'
  }
]

export function lintFile(filePath) {
  const filename = path.basename(filePath)
  if (IGNORED_FILES.has(filename)) return []

  const content = fs.readFileSync(filePath, 'utf8')
  const lines = content.split('\n')
  const violations = []

  lines.forEach((lineText, idx) => {
    const lineNum = idx + 1
    const trimmed = lineText.trim()
    if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
      return
    }

    for (const rule of RULES) {
      if (rule.regex.test(lineText)) {
        violations.push({
          file: filename,
          line: lineNum,
          ruleId: rule.id,
          name: rule.name,
          message: rule.message,
          severity: rule.severity,
          snippet: trimmed.substring(0, 100)
        })
      }
    }
  })

  return violations
}

export function runDesignLint(options = {}) {
  const { targetFile = null, failOnError = true } = options
  console.log('\x1b[36m%s\x1b[0m', '🔍 [Tầng 1] Scalably Design Rule Compliance Linter')

  let files = []
  if (targetFile) {
    files = [targetFile]
  } else {
    files = fs.readdirSync(FRAMES_DIR).filter(f => f.endsWith('.tsx') && !IGNORED_FILES.has(f))
  }

  let totalErrors = 0
  let totalWarnings = 0
  const reportByFile = {}

  for (const file of files) {
    const filePath = path.resolve(process.cwd(), file.startsWith(FRAMES_DIR) ? file : path.join(FRAMES_DIR, path.basename(file)))
    const violations = lintFile(filePath)
    if (violations.length > 0) {
      reportByFile[file] = violations
      violations.forEach(v => {
        if (v.severity === 'error') totalErrors++
        else totalWarnings++
      })
    }
  }

  // Print results
  const fileKeys = Object.keys(reportByFile)
  if (fileKeys.length === 0) {
    console.log('\x1b[32m✔ 100% Tuân thủ: Tất cả frames đều đạt chuẩn Design System Scalably!\x1b[0m\n')
    return { passed: true, errors: 0, warnings: 0 }
  }

  console.log(`\nTìm thấy \x1b[31m${totalErrors} lỗi nghiêm trọng\x1b[0m và \x1b[33m${totalWarnings} cảnh báo\x1b[0m trong ${fileKeys.length} files:\n`)

  fileKeys.forEach(f => {
    console.log(`\x1b[1m📁 ${f}\x1b[0m:`)
    reportByFile[f].forEach(v => {
      const color = v.severity === 'error' ? '\x1b[31m' : '\x1b[33m'
      console.log(`  ${color}[${v.severity.toUpperCase()}]\x1b[0m Dòng ${v.line}: ${v.message}`)
      console.log(`     \x1b[90m${v.snippet}\x1b[0m`)
    })
    console.log('')
  })

  const passed = totalErrors === 0
  if (!passed && failOnError) {
    console.log('\x1b[31m✖ Thất bại: Vui lòng sửa các lỗi thiết kế trước khi commit code!\x1b[0m\n')
  }

  return { passed, errors: totalErrors, warnings: totalWarnings, report: reportByFile }
}

// Direct execution
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const target = process.argv[2] || null
  const result = runDesignLint({ targetFile: target, failOnError: false })
  // If target specified, exit code based on errors
  if (target && !result.passed) {
    process.exit(1)
  }
}
