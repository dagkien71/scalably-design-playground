import React, { createContext, useCallback, useContext, useState } from 'react'

const SWAGGER_CONFIG_KEY = 'scalably-swagger-config-v1'

export interface SwaggerConfig {
  swaggerUrl: string
  baseUrl: string
  authToken: string
}

export function loadSwaggerConfig(): SwaggerConfig {
  try {
    const raw = localStorage.getItem(SWAGGER_CONFIG_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SwaggerConfig>
      return {
        swaggerUrl: parsed.swaggerUrl || 'https://api-test-membership.scalably.com/api-docs#/',
        baseUrl: parsed.baseUrl || 'https://api-test-membership.scalably.com',
        authToken: parsed.authToken || ''
      }
    }
  } catch {
    /* ignore */
  }
  return {
    swaggerUrl: 'https://api-test-membership.scalably.com/api-docs#/',
    baseUrl: 'https://api-test-membership.scalably.com',
    authToken: ''
  }
}

export function saveSwaggerConfig(patch: Partial<SwaggerConfig>): SwaggerConfig {
  const next = { ...loadSwaggerConfig(), ...patch }
  try {
    localStorage.setItem(SWAGGER_CONFIG_KEY, JSON.stringify(next))
  } catch {
    /* ignore */
  }
  return next
}

export interface ProxyApiRequest {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  path: string
  query?: Record<string, string | number | boolean>
  body?: unknown
  headers?: Record<string, string>
  baseUrl?: string
  authToken?: string
}

export interface ProxyApiResponse<T = unknown> {
  ok: boolean
  status: number
  statusText?: string
  elapsedMs: number
  url?: string
  data?: T
  error?: string
}

/** Execute an API call through Vite's CORS-free `/__api-proxy` using saved Swagger baseUrl + authToken. */
export async function callSwaggerApi<T = unknown>(
  req: ProxyApiRequest
): Promise<ProxyApiResponse<T>> {
  const cfg = loadSwaggerConfig()
  const res = await fetch('/__api-proxy', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      baseUrl: req.baseUrl || cfg.baseUrl,
      method: req.method || 'GET',
      path: req.path,
      query: req.query,
      body: req.body,
      headers: req.headers,
      authToken: req.authToken !== undefined ? req.authToken : cfg.authToken
    })
  })
  return (await res.json()) as ProxyApiResponse<T>
}

interface ScreenDataModeContextValue {
  /** Global Real Data (Live API) toggle — stays active across all screens until turned off. */
  isGlobalRealData: boolean
  activeRealFrameId: string | null
  setRealDataFrame: (frameId: string | null) => void
  toggleFrameRealData: (frameId: string) => void
}

const ScreenDataModeContext = createContext<ScreenDataModeContextValue>({
  isGlobalRealData: false,
  activeRealFrameId: null,
  setRealDataFrame: () => {},
  toggleFrameRealData: () => {}
})

export function ScreenDataModeProvider({ children }: { children: React.ReactNode }) {
  const [isGlobalRealData, setIsGlobalRealData] = useState(false)
  const [activeRealFrameId, setActiveRealFrameId] = useState<string | null>(null)

  const setRealDataFrame = useCallback((frameId: string | null) => {
    setIsGlobalRealData(frameId !== null)
    setActiveRealFrameId(frameId)
  }, [])

  const toggleFrameRealData = useCallback((frameId: string) => {
    setIsGlobalRealData((prev) => {
      const next = !prev
      setActiveRealFrameId(next ? frameId : null)
      return next
    })
  }, [])

  return (
    <ScreenDataModeContext.Provider
      value={{ isGlobalRealData, activeRealFrameId, setRealDataFrame, toggleFrameRealData }}
    >
      {children}
    </ScreenDataModeContext.Provider>
  )
}

export function useScreenDataMode(_frameId?: string) {
  const ctx = useContext(ScreenDataModeContext)
  const isRealData = ctx.isGlobalRealData
  return {
    ...ctx,
    isRealData,
    callApi: callSwaggerApi
  }
}
