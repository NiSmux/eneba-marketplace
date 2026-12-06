import { clearToken, getToken } from './authToken'

// Base URL of the Laravel API (with the /api prefix). Set VITE_API_URL per environment.
const API_URL = (import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api').replace(/\/+$/, '')

/** Error shape returned by the backend for every failed /api request. */
interface ErrorBody {
  message?: string
  errors?: Record<string, string[]>
}

export class ApiError extends Error {
  status: number
  errors?: Record<string, string[]>

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

async function request<T>(method: 'GET' | 'POST', path: string, options: { params?: URLSearchParams; body?: unknown; signal?: AbortSignal; headers?: Record<string, string> }): Promise<T> {
  const { params, body, signal, headers: extraHeaders } = options
  const query = params && params.size > 0 ? `?${params.toString()}` : ''

  const headers: Record<string, string> = { Accept: 'application/json', ...extraHeaders }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  // Sent on every request when signed in: public endpoints simply ignore it.
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}${query}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    // A cancelled request (TanStack Query aborts stale ones) is not a failure: re-throw untouched.
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    // fetch only rejects on network problems (server down, CORS blocked, offline).
    throw new ApiError('Could not reach the server. Please try again in a moment.', 0)
  }

  if (!response.ok) {
    // We sent a token and the server said it isn't valid (expired or revoked): sign out locally.
    if (response.status === 401 && token) clearToken()
    const errorBody = (await response.json().catch(() => null)) as ErrorBody | null
    throw new ApiError(errorBody?.message ?? `Request failed (${response.status}).`, response.status, errorBody?.errors)
  }

  return (await response.json()) as T
}

export function apiGet<T>(path: string, params?: URLSearchParams, signal?: AbortSignal): Promise<T> {
  return request<T>('GET', path, { params, signal })
}

export function apiPost<T>(path: string, body?: unknown, options?: { signal?: AbortSignal; headers?: Record<string, string> }): Promise<T> {
  return request<T>('POST', path, { body: body ?? {}, signal: options?.signal, headers: options?.headers })
}
