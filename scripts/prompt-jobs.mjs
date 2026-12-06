/**
 * Parallel Run AI job ledger — brief-active/PROMPT_JOBS.json
 * primary = first busy screen job (reuse Antigravity window)
 * parallel = overflow while primary still active (new Antigravity chat)
 */
import fs from 'node:fs'
import path from 'node:path'

const jobsFile = path.resolve(process.cwd(), 'brief-active/PROMPT_JOBS.json')

export function emptyJobs() {
  return { version: 1, primaryId: null, jobs: [], updatedAt: new Date().toISOString() }
}

export function readJobs() {
  try {
    if (!fs.existsSync(jobsFile)) return emptyJobs()
    const parsed = JSON.parse(fs.readFileSync(jobsFile, 'utf8'))
    if (!parsed || !Array.isArray(parsed.jobs)) return emptyJobs()
    return {
      version: 1,
      primaryId: parsed.primaryId ?? null,
      jobs: parsed.jobs,
      updatedAt: parsed.updatedAt || new Date().toISOString()
    }
  } catch {
    return emptyJobs()
  }
}

export function writeJobs(file) {
  const next = {
    version: 1,
    primaryId: file.primaryId ?? null,
    jobs: Array.isArray(file.jobs) ? file.jobs : [],
    updatedAt: new Date().toISOString()
  }
  fs.mkdirSync(path.dirname(jobsFile), { recursive: true })
  fs.writeFileSync(jobsFile, JSON.stringify(next, null, 2), 'utf8')
  return next
}

export function hasActiveScreenJob(file = readJobs()) {
  return file.jobs.some(
    (j) =>
      j &&
      j.status === 'active' &&
      j.scope !== 'element' &&
      (j.mode === 'primary' || j.mode === 'parallel')
  )
}

export function upsertJob(job) {
  const file = readJobs()
  const id = job.id
  const existing = file.jobs.find((j) => j.id === id) || {}
  const rest = file.jobs.filter((j) => j.id !== id)
  const nextJob = {
    ...existing,
    ...job,
    updatedAt: new Date().toISOString()
  }
  const jobs = [nextJob, ...rest].slice(0, 40)
  let primaryId = file.primaryId
  if (nextJob.mode === 'primary' && nextJob.status === 'active') {
    primaryId = nextJob.id
  }
  if (nextJob.status === 'done' && primaryId === nextJob.id) {
    const nextPrimary = jobs.find(
      (j) => j.status === 'active' && j.mode === 'primary' && j.scope !== 'element'
    )
    primaryId = nextPrimary?.id ?? null
  }
  return writeJobs({ primaryId, jobs })
}

export function markJobDone(id, extras = {}) {
  const file = readJobs()
  const jobs = file.jobs.map((j) =>
    j.id === id
      ? {
          ...j,
          status: 'done',
          ...extras,
          updatedAt: new Date().toISOString()
        }
      : j
  )
  let primaryId = file.primaryId
  if (primaryId === id) {
    primaryId =
      jobs.find((j) => j.status === 'active' && j.mode === 'primary' && j.scope !== 'element')
        ?.id ?? null
  }
  return writeJobs({ primaryId, jobs })
}

export function resolveDispatchMode({ scope, forceParallel } = {}) {
  if (scope === 'element') return 'primary'
  if (forceParallel) return 'parallel'
  return hasActiveScreenJob() ? 'parallel' : 'primary'
}
