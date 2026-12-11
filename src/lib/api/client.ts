export type ApiQueryValue = string | number | boolean | null | undefined
export type ApiQuery = Record<string, ApiQueryValue | ApiQueryValue[]>

export type ApiErrorKind =
  | "config"
  | "network"
  | "timeout"
  | "cancelled"
  | "unauthorized"
  | "forbidden"
  | "validation"
  | "not_found"
  | "server"
  | "client"
  | "unsupported"
  | "invalid_response"

export type ApiError = {
  code: string
  message: string
  kind: ApiErrorKind
  status?: number
  details?: Record<string, unknown>
  validationErrors?: string[]
}

export type ApiMeta = {
  page?: number
  limit?: number
  total?: number
  hasMore?: boolean
}

export type ApiSuccess<T> = {
  ok: true
  data: T
  meta?: ApiMeta
}

export type ApiFailure = {
  ok: false
  error: ApiError
}

export type ApiResult<T> = ApiSuccess<T> | ApiFailure

export type ApiRequestOptions = {
  query?: ApiQuery
  body?: unknown
  headers?: HeadersInit
  cache?: RequestCache
  signal?: AbortSignal
  timeoutMs?: number
}

type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE"

const REQUEST_TIMEOUT_MS = 10_000

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined
}

function readNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined
}

function readStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined

  const items = value.filter(
    (item): item is string => typeof item === "string" && item.trim().length > 0
  )

  return items.length > 0 ? items : undefined
}

function parseMeta(value: unknown): ApiMeta | undefined {
  if (!isRecord(value)) return undefined

  const meta: ApiMeta = {}
  const page = readNumber(value.page)
  const limit = readNumber(value.limit)
  const total = readNumber(value.total)

  if (page !== undefined) meta.page = page
  if (limit !== undefined) meta.limit = limit
  if (total !== undefined) meta.total = total
  if (typeof value.hasMore === "boolean") meta.hasMore = value.hasMore

  return Object.keys(meta).length > 0 ? meta : undefined
}

function kindForStatus(status: number): ApiErrorKind {
  if (status === 400) return "validation"
  if (status === 401) return "unauthorized"
  if (status === 403) return "forbidden"
  if (status === 404) return "not_found"
  if (status >= 500) return "server"
  return "client"
}

function parseApiError(payload: unknown, status: number, statusText: string): ApiError {
  const fallbackMessage = statusText || "The request could not be completed."
  const kind = kindForStatus(status)

  if (isRecord(payload)) {
    const errorValue = isRecord(payload.error) ? payload.error : payload
    const code = readString(errorValue.code) ?? `HTTP_${status}`
    const message =
      readString(errorValue.message) ?? readString(payload.message) ?? fallbackMessage
    const details = isRecord(errorValue.details) ? errorValue.details : undefined
    const validationErrors =
      readStringArray(errorValue.errors) ?? readStringArray(payload.errors)

    return { code, message, kind, status, details, validationErrors }
  }

  return { code: `HTTP_${status}`, message: fallbackMessage, kind, status }
}

function parseSuccessPayload<T>(
  payload: unknown,
  status: number
): { data: T; meta?: ApiMeta } | undefined {
  if (payload === null) {
    return status === 204 ? { data: undefined as T } : undefined
  }

  if (Array.isArray(payload)) {
    return { data: payload as T }
  }

  if (!isRecord(payload)) return undefined
  if (payload.ok === false || payload.success === false) return undefined
  if (isRecord(payload.error)) return undefined

  if ("data" in payload) {
    const meta = parseMeta(payload.meta)
    return meta ? { data: payload.data as T, meta } : { data: payload.data as T }
  }

  return { data: payload as T }
}

function normalizeApiBaseUrl(value: string): string {
  const trimmed = value.trim().replace(/\/+$/, "")
  if (!trimmed) return ""

  try {
    const url = new URL(trimmed)
    if (url.pathname === "" || url.pathname === "/") {
      url.pathname = "/api"
    }
    return url.toString().replace(/\/+$/, "")
  } catch {
    return trimmed
  }
}

function getApiBaseUrl(): string | null {
  const value = process.env.NEXT_PUBLIC_API_URL

  if (!value) return null

  const normalized = normalizeApiBaseUrl(value)

  return normalized.length > 0 ? normalized : null
}

function buildUrl(baseUrl: string, path: string, query: ApiQuery = {}): string | null {
  try {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`
    const url = new URL(`${baseUrl}${normalizedPath}`)

    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null) continue

      const values = Array.isArray(value) ? value : [value]

      for (const item of values) {
        if (item === undefined || item === null || item === "") continue
        url.searchParams.append(key, String(item))
      }
    }

    return url.toString()
  } catch {
    return null
  }
}

async function readPayload(response: Response): Promise<unknown> {
  if (response.status === 204) return null

  const text = await response.text()

  if (!text) return null

  try {
    return JSON.parse(text) as unknown
  } catch {
    return undefined
  }
}

function failure(error: ApiError): ApiFailure {
  return { ok: false, error }
}

export function invalidResponse<T>(message: string): ApiResult<T> {
  return failure({
    code: "INVALID_RESPONSE",
    kind: "invalid_response",
    message,
  })
}

async function request<T>(
  method: HttpMethod,
  path: string,
  options: ApiRequestOptions = {}
): Promise<ApiResult<T>> {
  const baseUrl = getApiBaseUrl()

  if (!baseUrl) {
    return failure({
      code: "API_URL_MISSING",
      kind: "config",
      message: "The API is not configured. Set NEXT_PUBLIC_API_URL to connect the Express backend.",
    })
  }

  const url = buildUrl(baseUrl, path, options.query)

  if (!url) {
    return failure({
      code: "INVALID_API_URL",
      kind: "config",
      message: "The API URL is invalid. Check NEXT_PUBLIC_API_URL.",
    })
  }

  const headers = new Headers(options.headers)
  let body: FormData | string | undefined

  if (options.body !== undefined) {
    if (typeof FormData !== "undefined" && options.body instanceof FormData) {
      body = options.body
    } else {
      headers.set("Content-Type", "application/json")
      body = JSON.stringify(options.body)
    }
  }

  const controller = new AbortController()
  let timedOut = false
  const timeout = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, options.timeoutMs ?? REQUEST_TIMEOUT_MS)
  const abort = () => controller.abort()

  if (options.signal?.aborted) {
    controller.abort()
  } else {
    options.signal?.addEventListener("abort", abort, { once: true })
  }

  try {
    const response = await fetch(url, {
      method,
      headers,
      body,
      credentials: "include",
      cache: options.cache ?? "no-store",
      signal: controller.signal,
    })
    const payload = await readPayload(response)

    if (!response.ok) {
      return failure(parseApiError(payload, response.status, response.statusText))
    }

    const parsed = parseSuccessPayload<T>(payload, response.status)

    if (!parsed) {
      return failure({
        code: "INVALID_RESPONSE",
        kind: "invalid_response",
        message: "The API returned an unexpected response.",
        status: response.status,
      })
    }

    return parsed.meta
      ? { ok: true, data: parsed.data, meta: parsed.meta }
      : { ok: true, data: parsed.data }
  } catch (error) {
    const isAbort = error instanceof Error && error.name === "AbortError"

    if (isAbort && !timedOut) {
      return failure({
        code: "REQUEST_CANCELLED",
        kind: "cancelled",
        message: "The request was cancelled.",
      })
    }

    return failure({
      code: isAbort ? "TIMEOUT" : "NETWORK_ERROR",
      kind: isAbort ? "timeout" : "network",
      message: isAbort
        ? "The API took too long to respond."
        : "The API could not be reached.",
    })
  } finally {
    clearTimeout(timeout)
    options.signal?.removeEventListener("abort", abort)
  }
}

export const apiClient = {
  get: <T>(path: string, options: ApiRequestOptions = {}) =>
    request<T>("GET", path, options),
  post: <T>(path: string, body?: unknown, options: ApiRequestOptions = {}) =>
    request<T>("POST", path, { ...options, body }),
  patch: <T>(path: string, body?: unknown, options: ApiRequestOptions = {}) =>
    request<T>("PATCH", path, { ...options, body }),
  delete: <T>(path: string, options: ApiRequestOptions = {}) =>
    request<T>("DELETE", path, options),
}
