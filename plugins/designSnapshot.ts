import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

export type TouchedFile = {
  status: 'A' | 'M' | 'D'
  path: string
}

export type SnapshotCaptureResult = {
  ok: boolean
  treeHash?: string
  error?: string
}

export type RestoreResult = {
  ok: boolean
  mode: 'full' | 'scoped'
  targetTreeHash: string
  backupTreeHash?: string
  restoredCount: number
  removedCount: number
  brokenImports: string[]
  rolledBack?: boolean
  error?: string
}

const DESIGN_SCOPE_REL = 'src/design-lab'
const SNAPSHOT_REF_PREFIX = 'refs/scalably-brief/'
const MAX_PINNED_REFS = 80

let lockTail: Promise<unknown> = Promise.resolve()

export function withSnapshotLock<T>(fn: () => T | Promise<T>): Promise<T> {
  const next = lockTail.then(fn, fn)
  lockTail = next.catch(() => undefined)
  return next
}

function runGit(root: string, args: string[], envExtra?: Record<string, string>): string {
  return execFileSync('git', args, {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
    env: envExtra ? { ...process.env, ...envExtra } : process.env,
    stdio: ['ignore', 'pipe', 'pipe']
  }).trim()
}

function runGitBuffer(root: string, args: string[], envExtra?: Record<string, string>): Buffer {
  return execFileSync('git', args, {
    cwd: root,
    maxBuffer: 16 * 1024 * 1024,
    env: envExtra ? { ...process.env, ...envExtra } : process.env,
    stdio: ['ignore', 'pipe', 'pipe']
  })
}

function safeRefSuffix(label: string): string {
  return label.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 64) || `snap-${Date.now()}`
}

function cleanupTempIndex(tmpIndexPath: string) {
  for (const p of [tmpIndexPath, `${tmpIndexPath}.lock`]) {
    try {
      if (fs.existsSync(p)) fs.unlinkSync(p)
    } catch {
      /* ignore */
    }
  }
}

function pruneOldPinnedRefs(root: string) {
  try {
    const out = runGit(root, [
      'for-each-ref',
      '--sort=-creatordate',
      '--format=%(refname)',
      SNAPSHOT_REF_PREFIX
    ])
    if (!out) return
    const refs = out.split('\n').filter(Boolean)
    if (refs.length <= MAX_PINNED_REFS) return
    for (const ref of refs.slice(MAX_PINNED_REFS)) {
      try {
        runGit(root, ['update-ref', '-d', ref])
      } catch {
        /* ignore */
      }
    }
  } catch {
    /* ignore */
  }
}

function walkDesignLabFiles(root: string): string[] {
  const base = path.join(root, DESIGN_SCOPE_REL)
  if (!fs.existsSync(base)) return []
  const out: string[] = []
  const stack = [base]
  while (stack.length > 0) {
    const dir = stack.pop()!
    let entries: fs.Dirent[]
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true })
    } catch {
      continue
    }
    for (const ent of entries) {
      if (ent.name === '.DS_Store' || ent.name === 'node_modules') continue
      const abs = path.join(dir, ent.name)
      if (ent.isDirectory()) {
        stack.push(abs)
      } else if (ent.isFile()) {
        out.push(path.relative(root, abs).split(path.sep).join('/'))
      }
    }
  }
  return out
}

function pruneEmptyDirs(dir: string, stopAt: string) {
  let cur = dir
  while (cur.startsWith(stopAt) && cur !== stopAt) {
    try {
      const items = fs.readdirSync(cur).filter((n) => n !== '.DS_Store')
      if (items.length > 0) break
      fs.rmdirSync(cur)
      cur = path.dirname(cur)
    } catch {
      break
    }
  }
}

/**
 * Capture a deduplicated Git tree of `src/design-lab` using an isolated temp
 * index file (`GIT_INDEX_FILE`), leaving the user's real Git index untouched.
 */
export function captureDesignTree(root: string, label?: string): SnapshotCaptureResult {
  const outDir = path.join(root, 'brief-active')
  fs.mkdirSync(outDir, { recursive: true })
  const tmpIndex = path.join(outDir, `.snapshot-index-${process.pid}`)
  cleanupTempIndex(tmpIndex)

  try {
    const env = { GIT_INDEX_FILE: tmpIndex }
    runGit(root, ['add', '-A', '--', DESIGN_SCOPE_REL], env)
    const treeHash = runGit(root, ['write-tree'], env)
    if (!/^[0-9a-f]{40}$/i.test(treeHash)) {
      return { ok: false, error: `Invalid tree hash returned: ${treeHash}` }
    }

    if (label) {
      try {
        const msg = `scalably-brief snapshot ${label}`
        const commitHash = runGit(root, ['commit-tree', treeHash, '-m', msg])
        if (/^[0-9a-f]{40}$/i.test(commitHash)) {
          runGit(root, ['update-ref', `${SNAPSHOT_REF_PREFIX}${safeRefSuffix(label)}`, commitHash])
          pruneOldPinnedRefs(root)
        }
      } catch {
        /* Pinning ref is best-effort; tree object already sits in .git/objects */
      }
    }

    return { ok: true, treeHash }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) }
  } finally {
    cleanupTempIndex(tmpIndex)
  }
}

export function diffDesignTrees(root: string, preTree?: string, postTree?: string): TouchedFile[] {
  if (!preTree || !postTree || preTree === postTree) return []
  try {
    const raw = runGit(root, [
      'diff-tree',
      '-r',
      '--no-commit-id',
      '--name-status',
      preTree,
      postTree,
      '--',
      DESIGN_SCOPE_REL
    ])
    if (!raw) return []
    const files: TouchedFile[] = []
    for (const line of raw.split('\n')) {
      const parts = line.split('\t')
      if (parts.length < 2) continue
      const statusChar = parts[0].trim().charAt(0).toUpperCase()
      const filePath = (parts[parts.length - 1] || '').trim()
      if (!filePath.startsWith(`${DESIGN_SCOPE_REL}/`)) continue
      const status: TouchedFile['status'] =
        statusChar === 'A' ? 'A' : statusChar === 'D' ? 'D' : 'M'
      files.push({ status, path: filePath })
      if (files.length >= 200) break
    }
    return files
  } catch {
    return []
  }
}

function resolveRelativeImport(fromFileAbs: string, spec: string): boolean {
  const dir = path.dirname(fromFileAbs)
  const cleanSpec = spec.split('?')[0].split('#')[0]
  const base = path.resolve(dir, cleanSpec)
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.js`,
    `${base}.jsx`,
    `${base}.css`,
    `${base}.json`,
    path.join(base, 'index.ts'),
    path.join(base, 'index.tsx')
  ]
  return candidates.some((c) => {
    try {
      return fs.existsSync(c) && fs.statSync(c).isFile()
    } catch {
      return false
    }
  })
}

export function findBrokenDesignLabImports(root: string): string[] {
  const broken: string[] = []
  const checkFiles = [
    path.join(root, DESIGN_SCOPE_REL, 'registry.ts'),
    path.join(root, DESIGN_SCOPE_REL, 'workspaces.ts')
  ]
  const importRegex = /(?:from\s+['"](\.[^'"]+)['"]|import\(\s*['"](\.[^'"]+)['"]\s*\))/g

  for (const absFile of checkFiles) {
    if (!fs.existsSync(absFile)) continue
    let src = ''
    try {
      src = fs.readFileSync(absFile, 'utf8')
    } catch {
      continue
    }
    let m: RegExpExecArray | null
    importRegex.lastIndex = 0
    while ((m = importRegex.exec(src)) !== null) {
      const spec = m[1] || m[2]
      if (!spec) continue
      if (!resolveRelativeImport(absFile, spec)) {
        broken.push(`${path.basename(absFile)} -> ${spec}`)
      }
    }
  }
  return broken
}

function treeHasPath(root: string, treeHash: string, relPath: string): boolean {
  try {
    runGit(root, ['cat-file', '-e', `${treeHash}:${relPath}`])
    return true
  } catch {
    return false
  }
}

function readBlobFromTree(root: string, treeHash: string, relPath: string): Buffer {
  return runGitBuffer(root, ['show', `${treeHash}:${relPath}`])
}

/**
 * Restore `src/design-lab` either fully (`full` checkpoint) or selectively (`scoped`
 * turn files only), capturing an `auto-backup` snapshot beforehand and verifying imports.
 */
export function restoreDesignTree(
  root: string,
  targetTreeHash: string,
  options?: {
    mode?: 'full' | 'scoped'
    touchedFiles?: TouchedFile[]
    backupLabel?: string
  }
): RestoreResult {
  const mode = options?.mode === 'scoped' ? 'scoped' : 'full'

  if (!/^[0-9a-f]{40}$/i.test(targetTreeHash)) {
    return {
      ok: false,
      mode,
      targetTreeHash,
      restoredCount: 0,
      removedCount: 0,
      brokenImports: [],
      error: 'Invalid snapshot tree hash.'
    }
  }

  try {
    const objType = runGit(root, ['cat-file', '-t', targetTreeHash])
    if (objType !== 'tree') {
      return {
        ok: false,
        mode,
        targetTreeHash,
        restoredCount: 0,
        removedCount: 0,
        brokenImports: [],
        error: `Snapshot object is not a git tree (${objType}).`
      }
    }
  } catch (err) {
    return {
      ok: false,
      mode,
      targetTreeHash,
      restoredCount: 0,
      removedCount: 0,
      brokenImports: [],
      error: `Snapshot tree missing in git store: ${err instanceof Error ? err.message : String(err)}`
    }
  }

  const backup = captureDesignTree(
    root,
    options?.backupLabel || `auto-backup-${Date.now()}`
  )
  if (!backup.ok || !backup.treeHash) {
    return {
      ok: false,
      mode,
      targetTreeHash,
      restoredCount: 0,
      removedCount: 0,
      brokenImports: [],
      error: `Failed to capture pre-revert safety backup: ${backup.error || 'unknown error'}`
    }
  }

  const designRootAbs = path.join(root, DESIGN_SCOPE_REL)
  let restoredCount = 0
  let removedCount = 0

  if (mode === 'scoped' && options?.touchedFiles && options.touchedFiles.length > 0) {
    const seen = new Set<string>()
    for (const item of options.touchedFiles) {
      const rel = item.path.replace(/\\/g, '/').replace(/^\/+/, '')
      if (!rel.startsWith(`${DESIGN_SCOPE_REL}/`) || rel.includes('..') || seen.has(rel)) continue
      seen.add(rel)

      const abs = path.join(root, rel)
      if (treeHasPath(root, targetTreeHash, rel)) {
        fs.mkdirSync(path.dirname(abs), { recursive: true })
        fs.writeFileSync(abs, readBlobFromTree(root, targetTreeHash, rel))
        restoredCount++
      } else if (fs.existsSync(abs)) {
        fs.unlinkSync(abs)
        pruneEmptyDirs(path.dirname(abs), designRootAbs)
        removedCount++
      }
    }

    const broken = findBrokenDesignLabImports(root)
    if (broken.length > 0) {
      // Scoped restore broke registry/workspace imports — roll back safely to backup!
      const rollback = restoreDesignTree(root, backup.treeHash, { mode: 'full' })
      return {
        ok: false,
        mode,
        targetTreeHash,
        backupTreeHash: backup.treeHash,
        restoredCount: 0,
        removedCount: 0,
        brokenImports: broken,
        rolledBack: rollback.ok,
        error: `Scoped undo would leave broken imports (${broken.slice(0, 3).join(', ')}). Auto-rolled back; use full checkpoint revert instead.`
      }
    }

    return {
      ok: true,
      mode,
      targetTreeHash,
      backupTreeHash: backup.treeHash,
      restoredCount,
      removedCount,
      brokenImports: []
    }
  }

  // Full checkpoint restore for `src/design-lab`
  const outDir = path.join(root, 'brief-active')
  const tmpIndex = path.join(outDir, `.snapshot-restore-${process.pid}`)
  cleanupTempIndex(tmpIndex)

  try {
    const currentFiles = walkDesignLabFiles(root)
    const rawTargetList = runGitBuffer(root, [
      'ls-tree',
      '-r',
      '-z',
      '--name-only',
      targetTreeHash,
      '--',
      DESIGN_SCOPE_REL
    ])
    const targetFiles = rawTargetList
      .toString('utf8')
      .split('\0')
      .filter((p) => p.startsWith(`${DESIGN_SCOPE_REL}/`))
    const targetSet = new Set(targetFiles)

    // 1. Delete files created after targetTreeHash
    for (const rel of currentFiles) {
      if (!targetSet.has(rel)) {
        const abs = path.join(root, rel)
        if (fs.existsSync(abs)) {
          fs.unlinkSync(abs)
          pruneEmptyDirs(path.dirname(abs), designRootAbs)
          removedCount++
        }
      }
    }

    // 2. Materialize targetTreeHash files via isolated index
    const env = { GIT_INDEX_FILE: tmpIndex }
    runGit(root, ['read-tree', targetTreeHash], env)
    runGit(root, ['checkout-index', '-a', '-f', '--prefix=./'], env)
    restoredCount = targetFiles.length
  } catch (err) {
    // Attempt emergency rollback
    restoreDesignTree(root, backup.treeHash, { mode: 'full' })
    return {
      ok: false,
      mode,
      targetTreeHash,
      backupTreeHash: backup.treeHash,
      restoredCount: 0,
      removedCount: 0,
      brokenImports: [],
      rolledBack: true,
      error: `Failed during restore (rolled back cleanly): ${err instanceof Error ? err.message : String(err)}`
    }
  } finally {
    cleanupTempIndex(tmpIndex)
  }

  const broken = findBrokenDesignLabImports(root)
  return {
    ok: true,
    mode,
    targetTreeHash,
    backupTreeHash: backup.treeHash,
    restoredCount,
    removedCount,
    brokenImports: broken
  }
}
