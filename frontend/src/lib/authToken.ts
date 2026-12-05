/**
 * The Sanctum bearer token, kept in localStorage so a refresh keeps you signed in.
 *
 * Trade-off (also in DECISIONS.md): a token in localStorage can be read by any script running on the
 * page, so an XSS bug would leak it; an httpOnly cookie would not. We chose tokens because the frontend
 * and API are on different domains, and React escapes output by default. The token can be revoked
 * server-side at any time (sign out deletes it).
 *
 * Same tiny external-store pattern as the cart: components subscribe with useSyncExternalStore.
 */
const STORAGE_KEY = 'eneba.token.v1'

type Listener = () => void
const listeners = new Set<Listener>()

function read(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null // storage blocked: behave as signed out
  }
}

let snapshot: string | null = read()

function commit(next: string | null) {
  snapshot = next
  try {
    if (next === null) localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Can't persist: the session lasts until the tab is closed.
  }
  listeners.forEach((listener) => listener())
}

export const subscribeToken = (listener: Listener): (() => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// Signing in or out in another tab updates this one too.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return
    snapshot = read()
    listeners.forEach((listener) => listener())
  })
}

export const getToken = (): string | null => snapshot
export const setToken = (token: string) => commit(token)
export const clearToken = () => commit(null)
