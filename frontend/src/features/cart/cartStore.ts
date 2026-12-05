/**
 * The cart is a list of offer ids kept in localStorage (quantity is always 1 per offer: every
 * purchase delivers one unique key). Only ids are stored, never prices: the cart page and checkout
 * ask the server for the current price and stock, so a stale cart can't be used to buy cheaper.
 *
 * It is a tiny external store so React can subscribe with useSyncExternalStore: every component
 * showing the cart (header badge, buttons, cart page) re-renders together, also across browser tabs.
 */
const STORAGE_KEY = 'eneba.cart.v1'

type Listener = () => void
const listeners = new Set<Listener>()

function read(): number[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(parsed)) return []
    return [...new Set(parsed.filter((id): id is number => Number.isInteger(id) && id > 0))]
  } catch {
    return [] // storage blocked or corrupted JSON: behave like an empty cart
  }
}

// useSyncExternalStore needs getSnapshot to return the same reference until something changes.
let snapshot: number[] = read()

function commit(next: number[]) {
  snapshot = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Storage full or blocked: the cart still works for this page view, it just won't persist.
  }
  listeners.forEach((listener) => listener())
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// Another tab changed the cart.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return
    snapshot = read()
    listeners.forEach((listener) => listener())
  })
}

export const getSnapshot = (): number[] => snapshot

export function addToCart(offerId: number) {
  if (!snapshot.includes(offerId)) commit([...snapshot, offerId])
}

export function removeFromCart(offerId: number) {
  commit(snapshot.filter((id) => id !== offerId))
}

export function clearCart() {
  commit([])
}
