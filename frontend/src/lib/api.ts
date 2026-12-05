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

export async function apiGet<T>(
  path: string,
  params?: URLSearchParams,
  signal?: AbortSignal,
): Promise<T> {
  const query = params && params.size > 0 ? `?${params.toString()}` : ''

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}${query}`, {
      headers: { Accept: 'application/json' },
      signal,
    })
  } catch (error) {
    // A cancelled request (TanStack Query aborts stale ones) is not a failure: re-throw untouched.
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    // fetch only rejects on network problems (server down, CORS blocked, offline).
    throw new ApiError('Could not reach the server. Please try again in a moment.', 0)
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ErrorBody | null
    throw new ApiError(
      body?.message ?? `Request failed (${response.status}).`,
      response.status,
      body?.errors,
    )
  }

  return (await response.json()) as T
}
