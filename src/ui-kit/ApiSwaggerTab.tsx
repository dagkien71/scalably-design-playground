import React, { useEffect, useMemo, useState } from 'react'
import {
  Check,
  ChevronDown,
  ChevronRight,
  Database,
  KeyRound,
  Play,
  Plus,
  RefreshCw,
  Search
} from 'lucide-react'
import { useBrief } from '../brief/BriefContext'
import { showPlaygroundToast } from '../utils/toast'
import {
  callSwaggerApi,
  loadSwaggerConfig,
  saveSwaggerConfig
} from '../design-lab/ScreenDataModeContext'

interface SwaggerParam {
  name: string
  in: string
  required?: boolean
  schema?: unknown
}

interface SwaggerEndpoint {
  id: string
  method: string
  path: string
  tag: string
  summary: string
  description: string
  operationId: string
  parameters: SwaggerParam[]
  requestBodySchema: unknown
  responseSchema: unknown
}

interface SwaggerCatalog {
  swaggerUrl: string
  resolvedUrl: string
  title: string
  version: string
  baseUrl: string
  syncedAt: string
  count: number
  endpoints: SwaggerEndpoint[]
}

const METHOD_BADGE: Record<string, string> = {
  GET: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
  POST: 'bg-[#EEF2FF] text-[#36499B] border-[#C7D2FE]',
  PUT: 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]',
  PATCH: 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]',
  DELETE: 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]'
}

export default function ApiSwaggerTab() {
  const brief = useBrief()
  const initialCfg = useMemo(() => loadSwaggerConfig(), [])
  const [swaggerUrl, setSwaggerUrl] = useState(initialCfg.swaggerUrl)
  const [baseUrl, setBaseUrl] = useState(initialCfg.baseUrl)
  const [authToken, setAuthToken] = useState(initialCfg.authToken)
  const [catalog, setCatalog] = useState<SwaggerCatalog | null>(null)
  const [syncing, setSyncing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [activeTag, setActiveTag] = useState<string>('ALL')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({})
  const [showQuickLogin, setShowQuickLogin] = useState(false)
  const [loginPath, setLoginPath] = useState('/auth/login')
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)
  const [testBodyById, setTestBodyById] = useState<Record<string, string>>({})
  const [testResultById, setTestResultById] = useState<
    Record<string, { loading?: boolean; status?: number; elapsedMs?: number; data?: unknown; error?: string }>
  >({})

  useEffect(() => {
    fetch('/__swagger')
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d.catalog) {
          setCatalog(d.catalog)
          if (!initialCfg.baseUrl && d.catalog.baseUrl) {
            setBaseUrl(d.catalog.baseUrl)
            saveSwaggerConfig({ baseUrl: d.catalog.baseUrl })
          }
        }
      })
      .catch(() => {})
  }, [initialCfg.baseUrl])

  const handleSyncSwagger = async () => {
    const url = swaggerUrl.trim()
    if (!url) return
    setSyncing(true)
    setError(null)
    try {
      const res = await fetch('/__swagger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      })
      const data = await res.json()
      if (!data.ok || !data.catalog) {
        throw new Error(data.error || 'Failed to parse Swagger/OpenAPI')
      }
      setCatalog(data.catalog)
      const nextBase = data.catalog.baseUrl || baseUrl
      setBaseUrl(nextBase)
      saveSwaggerConfig({ swaggerUrl: url, baseUrl: nextBase })
      showPlaygroundToast(`Synced ${data.catalog.count} endpoints from ${data.catalog.title}`, 'success')
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setSyncing(false)
    }
  }

  const tags = useMemo(() => {
    if (!catalog) return []
    const set = new Set<string>()
    catalog.endpoints.forEach((ep) => set.add(ep.tag || 'Default'))
    return ['ALL', ...Array.from(set)]
  }, [catalog])

  const filtered = useMemo(() => {
    if (!catalog) return []
    const q = search.trim().toLowerCase()
    return catalog.endpoints.filter((ep) => {
      if (activeTag !== 'ALL' && ep.tag !== activeTag) return false
      if (!q) return true
      return (
        ep.path.toLowerCase().includes(q) ||
        ep.method.toLowerCase().includes(q) ||
        ep.summary.toLowerCase().includes(q) ||
        ep.tag.toLowerCase().includes(q)
      )
    })
  }, [catalog, activeTag, search])

  const handleAddToBrief = (ep: SwaggerEndpoint) => {
    const paramNames = ep.parameters.map((p) => `${p.name}(${p.in})`).join(', ')
    const reqSchema = ep.requestBodySchema ? JSON.stringify(ep.requestBodySchema).slice(0, 500) : ''
    const resSchema = ep.responseSchema ? JSON.stringify(ep.responseSchema).slice(0, 500) : ''
    const detail = [
      `Base URL: ${baseUrl} (proxy via /__api-proxy + useScreenDataMode)`,
      paramNames ? `Params: ${paramNames}` : '',
      reqSchema ? `Request Schema: ${reqSchema}` : '',
      resSchema ? `Response Schema: ${resSchema}` : ''
    ]
      .filter(Boolean)
      .join(' | ')

    brief.addItem({
      kind: 'component',
      packageName: 'API',
      componentName: `${ep.method} ${ep.path}`,
      title: `${ep.method} ${ep.path}`,
      detail
    })
    setAddedIds((prev) => ({ ...prev, [ep.id]: true }))
    showPlaygroundToast(`Đã thêm API "${ep.method} ${ep.path}" vào Brief!`, 'success')
  }

  const extractToken = (obj: unknown, depth = 0): string | null => {
    if (!obj || typeof obj !== 'object' || depth > 4) return null
    const rec = obj as Record<string, unknown>
    for (const k of ['accessToken', 'access_token', 'token', 'jwt', 'idToken']) {
      if (typeof rec[k] === 'string' && rec[k]) return rec[k] as string
    }
    for (const v of Object.values(rec)) {
      if (v && typeof v === 'object') {
        const nested = extractToken(v, depth + 1)
        if (nested) return nested
      }
    }
    return null
  }

  const handleQuickLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!loginEmail.trim() || !loginPassword) return
    setLoggingIn(true)
    setError(null)
    try {
      const res = await callSwaggerApi({
        baseUrl,
        authToken: '',
        method: 'POST',
        path: loginPath,
        body: { email: loginEmail.trim(), password: loginPassword }
      })
      if (!res.ok) {
        throw new Error(
          typeof res.data === 'object' && res.data && 'message' in res.data
            ? String((res.data as { message: unknown }).message)
            : `Login failed (HTTP ${res.status})`
        )
      }
      const token = extractToken(res.data)
      if (!token) {
        throw new Error('Login succeeded but no accessToken found in response.')
      }
      setAuthToken(token)
      saveSwaggerConfig({ authToken: token, baseUrl })
      setShowQuickLogin(false)
      setLoginPassword('')
      showPlaygroundToast(`Đã lấy AccessToken từ ${loginPath}!`, 'success')
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoggingIn(false)
    }
  }

  const handleTestLive = async (ep: SwaggerEndpoint) => {
    setTestResultById((prev) => ({ ...prev, [ep.id]: { loading: true } }))
    try {
      let body: unknown = undefined
      if (ep.method !== 'GET' && ep.method !== 'HEAD') {
        const raw = (testBodyById[ep.id] || '').trim()
        if (raw) {
          body = JSON.parse(raw)
        }
      }
      const res = await callSwaggerApi({
        baseUrl,
        authToken,
        method: ep.method as 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
        path: ep.path,
        body
      })
      setTestResultById((prev) => ({
        ...prev,
        [ep.id]: {
          loading: false,
          status: res.status,
          elapsedMs: res.elapsedMs,
          data: res.data,
          error: res.error
        }
      }))
    } catch (e) {
      setTestResultById((prev) => ({
        ...prev,
        [ep.id]: { loading: false, error: e instanceof Error ? e.message : String(e) }
      }))
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-6 space-y-4">
      {/* Header & Swagger URL Bar */}
      <div className="bg-white border border-[#E6E8EC] rounded-lg p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-[#36499B]" />
              <h1 className="text-[16px] font-semibold text-[#232323]">
                Swagger / OpenAPI Explorer
              </h1>
              {catalog && (
                <span className="px-2 py-0.5 rounded bg-[#EEF2FF] text-[#36499B] text-[11px] font-medium">
                  {catalog.title} · {catalog.count} endpoints
                </span>
              )}
            </div>
            <p className="text-[12px] text-[#7D848F] mt-0.5">
              Chọn API từ Swagger và bấm <strong>+ Brief</strong> để AI gắn thẳng vào Screen (mặc định Mock toàn Board, chỉ gọi Real Data khi bật trên từng Screen).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="md:col-span-6 flex gap-2">
            <input
              type="text"
              value={swaggerUrl}
              onChange={(e) => setSwaggerUrl(e.target.value)}
              placeholder="https://api-test-membership.scalably.com/api-docs#/"
              className="flex-1 h-9 px-3 rounded-md border border-[#E6E8EC] bg-white text-[12px] text-[#232323] outline-none focus:border-[#36499B]"
            />
            <button
              type="button"
              onClick={handleSyncSwagger}
              disabled={syncing}
              className="h-9 px-3.5 rounded-md bg-[#36499B] hover:bg-[#2E3E84] text-white text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Syncing…' : 'Sync Swagger'}</span>
            </button>
          </div>

          <div className="md:col-span-3">
            <input
              type="text"
              value={baseUrl}
              onChange={(e) => {
                setBaseUrl(e.target.value)
                saveSwaggerConfig({ baseUrl: e.target.value })
              }}
              placeholder="Base API URL (e.g. https://...)"
              className="w-full h-9 px-3 rounded-md border border-[#E6E8EC] bg-[#F8FAFF] text-[12px] text-[#232323] outline-none focus:border-[#36499B]"
            />
          </div>

          <div className="md:col-span-3 flex gap-1.5">
            <div className="relative flex-1 min-w-0">
              <KeyRound className="w-3.5 h-3.5 text-[#7D848F] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="password"
                value={authToken}
                onChange={(e) => {
                  setAuthToken(e.target.value)
                  saveSwaggerConfig({ authToken: e.target.value })
                }}
                placeholder="Bearer Token…"
                className="w-full h-9 pl-8 pr-2.5 rounded-md border border-[#E6E8EC] bg-[#F8FAFF] text-[12px] text-[#232323] outline-none focus:border-[#36499B]"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowQuickLogin((v) => !v)}
              className={`h-9 px-2.5 rounded-md border text-[11px] font-medium cursor-pointer shrink-0 ${
                showQuickLogin || authToken
                  ? 'border-[#36499B] bg-[#EEF2FF] text-[#36499B]'
                  : 'border-[#E6E8EC] bg-white hover:bg-[#F8FAFF] text-[#232323]'
              }`}
              title="Login nhanh để tự động lấy AccessToken"
            >
              {authToken ? 'Re-Login' : 'Quick Login'}
            </button>
          </div>
        </div>

        {showQuickLogin && (
          <form
            onSubmit={handleQuickLogin}
            className="p-3 rounded-md bg-[#F8FAFF] border border-[#E6E8EC] flex flex-wrap items-center gap-2"
          >
            <select
              value={loginPath}
              onChange={(e) => setLoginPath(e.target.value)}
              className="h-8 px-2 rounded-md border border-[#E6E8EC] bg-white text-[11px] font-medium text-[#232323] outline-none focus:border-[#36499B]"
            >
              <option value="/auth/login">User (/auth/login)</option>
              <option value="/auth/admin/login">Admin (/auth/admin/login)</option>
            </select>
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="Email (e.g. admin@gmail.com)"
              className="h-8 px-2.5 rounded-md border border-[#E6E8EC] bg-white text-[12px] text-[#232323] outline-none focus:border-[#36499B] flex-1 min-w-[180px]"
            />
            <input
              type="password"
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="Password"
              className="h-8 px-2.5 rounded-md border border-[#E6E8EC] bg-white text-[12px] text-[#232323] outline-none focus:border-[#36499B] w-44"
            />
            <button
              type="submit"
              disabled={loggingIn}
              className="h-8 px-3 rounded-md bg-[#36499B] hover:bg-[#2E3E84] text-white text-[11px] font-medium cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? 'Logging in…' : 'Login & Get Token'}
            </button>
          </form>
        )}

        {error && (
          <div className="p-2.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] text-[12px]">
            {error}
          </div>
        )}
      </div>

      {/* Filter & Endpoints */}
      {catalog ? (
        <div className="bg-white border border-[#E6E8EC] rounded-lg overflow-hidden">
          <div className="p-3 border-b border-[#E6E8EC] flex flex-wrap items-center justify-between gap-2.5 bg-[#F8FAFF]">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="w-3.5 h-3.5 text-[#7D848F] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm endpoint theo path, method, summary…"
                className="w-full h-8 pl-8 pr-3 rounded-md border border-[#E6E8EC] bg-white text-[12px] outline-none focus:border-[#36499B]"
              />
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {tags.slice(0, 12).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setActiveTag(t)}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium border cursor-pointer transition-colors ${
                    activeTag === t
                      ? 'bg-[#36499B] text-white border-[#36499B]'
                      : 'bg-white text-[#5B6370] border-[#E6E8EC] hover:border-[#36499B]/40'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#E6E8EC]">
            {filtered.slice(0, 100).map((ep) => {
              const expanded = expandedId === ep.id
              const added = !!addedIds[ep.id]
              const testRes = testResultById[ep.id]
              return (
                <div key={ep.id} className="bg-white">
                  <div className="px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-[#F8FAFF]">
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : ep.id)}
                      className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      {expanded ? (
                        <ChevronDown className="w-3.5 h-3.5 text-[#7D848F] shrink-0" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-[#7D848F] shrink-0" />
                      )}
                      <span
                        className={`px-2 py-0.5 rounded border text-[10px] font-bold w-[60px] text-center shrink-0 ${
                          METHOD_BADGE[ep.method] || 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {ep.method}
                      </span>
                      <code className="text-[12px] font-mono font-semibold text-[#232323] truncate">
                        {ep.path}
                      </code>
                      <span className="text-[11px] text-[#7D848F] truncate hidden sm:inline">
                        {ep.summary}
                      </span>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="px-2 py-0.5 rounded bg-[#F8FAFF] border border-[#E6E8EC] text-[10px] text-[#5B6370] hidden md:inline">
                        {ep.tag}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAddToBrief(ep)}
                        className={`h-7 px-2.5 rounded-md text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer ${
                          added
                            ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]'
                            : 'bg-[#36499B] hover:bg-[#2E3E84] text-white'
                        }`}
                      >
                        {added ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                        <span>{added ? 'Added' : 'Brief'}</span>
                      </button>
                    </div>
                  </div>

                  {expanded && (
                    <div className="px-4 pb-3 pt-2 bg-[#F8FAFF] border-t border-[#E6E8EC] space-y-2.5 text-[11px]">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="bg-white border border-[#E6E8EC] rounded-md p-2.5 space-y-1">
                          <div className="font-semibold text-[#232323]">Parameters / Request Body</div>
                          {ep.parameters.length > 0 && (
                            <div className="space-y-1">
                              {ep.parameters.map((p) => (
                                <div key={`${p.in}:${p.name}`} className="flex items-center gap-2 font-mono text-[10px]">
                                  <span className="text-[#36499B]">{p.name}</span>
                                  <span className="text-[#7D848F]">({p.in})</span>
                                  {p.required && <span className="text-[#DC2626]">*required</span>}
                                </div>
                              ))}
                            </div>
                          )}
                          {ep.requestBodySchema ? (
                            <pre className="text-[10px] font-mono text-[#4B5563] overflow-auto max-h-40 whitespace-pre-wrap">
                              {JSON.stringify(ep.requestBodySchema, null, 2)}
                            </pre>
                          ) : (
                            ep.parameters.length === 0 && (
                              <div className="text-[#7D848F]">No parameters</div>
                            )
                          )}
                        </div>

                        <div className="bg-white border border-[#E6E8EC] rounded-md p-2.5 space-y-1">
                          <div className="font-semibold text-[#232323]">Response Schema (200)</div>
                          {ep.responseSchema ? (
                            <pre className="text-[10px] font-mono text-[#4B5563] overflow-auto max-h-40 whitespace-pre-wrap">
                              {JSON.stringify(ep.responseSchema, null, 2)}
                            </pre>
                          ) : (
                            <div className="text-[#7D848F]">No JSON schema documented</div>
                          )}
                        </div>
                      </div>

                      {ep.method !== 'GET' && ep.method !== 'HEAD' && (
                        <textarea
                          value={testBodyById[ep.id] || ''}
                          onChange={(e) =>
                            setTestBodyById((prev) => ({ ...prev, [ep.id]: e.target.value }))
                          }
                          rows={3}
                          placeholder='Optional JSON body for Test Live, e.g. {"email":"..."}'
                          className="w-full p-2 rounded-md border border-[#E6E8EC] bg-white font-mono text-[11px] outline-none focus:border-[#36499B]"
                        />
                      )}

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleTestLive(ep)}
                          disabled={!!testRes?.loading}
                          className="h-7 px-3 rounded-md border border-[#36499B] bg-white hover:bg-[#EEF2FF] text-[#36499B] text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Play className="w-3 h-3" />
                          <span>{testRes?.loading ? 'Calling via Proxy…' : 'Test Live (Proxy)'}</span>
                        </button>
                        {testRes && !testRes.loading && (
                          <span
                            className={`text-[11px] font-medium ${
                              testRes.status && testRes.status < 400
                                ? 'text-[#059669]'
                                : 'text-[#DC2626]'
                            }`}
                          >
                            Status {testRes.status ?? 'ERR'} · {testRes.elapsedMs ?? 0}ms
                          </span>
                        )}
                      </div>

                      {testRes && !testRes.loading && (testRes.data !== undefined || testRes.error) && (
                        <pre className="p-2.5 rounded-md bg-[#0F172A] text-[#E2E8F0] font-mono text-[10px] overflow-auto max-h-48 whitespace-pre-wrap">
                          {testRes.error
                            ? testRes.error
                            : JSON.stringify(testRes.data, null, 2)}
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#E6E8EC] rounded-lg p-8 text-center text-[13px] text-[#7D848F]">
          Dán URL Swagger của Backend ở trên rồi bấm <strong>Sync Swagger</strong> để nạp danh sách API.
        </div>
      )}
    </div>
  )
}
