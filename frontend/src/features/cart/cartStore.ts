/**
 * The cart lives in localStorage: one line per offer with a quantity.
 *
 * A line also keeps a snapshot of the price the visitor saw and the product's slug. The snapshot is
 * only used for messages ("price changed from X to Y", a link back to the product); every real price
 * comes from the server when the cart is opened and again at checkout, so a stale or edited cart can
 * never be used to pay less.
 *
 * It is a tiny external store so React can subscribe with useSyncExternalStore: every component
 * showing the cart (header badge, buttons, cart page) re-renders together, also across browser tabs.
 */
export const MAX_QUANTITY = 10

export interface CartLine {
  offerId: number
  quantity: number
  /** Price (cents) when the visitor last saw it. 0 = unknown (carts saved before snapshots existed). */
  priceCents: number
  /** Product slug, for the "see other offers" link. Empty when unknown. */
  slug: string
}

const STORAGE_KEY = 'eneba.cart.v2'
const LEGACY_KEY = 'eneba.cart.v1' // a plain list of offer ids, quantity 1 each

type Listener = () => void
const listeners = new Set<Listener>()

const clamp = (quantity: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.trunc(quantity)))

function isLine(value: unknown): value is CartLine {
  if (typeof value !== 'object' || value === null) return false
  const line = value as Record<string, unknown>
  return Number.isInteger(line.offerId) && (line.offerId as number) > 0 && Number.isInteger(line.quantity) && Number.isInteger(line.priceCents) && typeof line.slug === 'string'
}

function read(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw !== null) {
      const parsed: unknown = JSON.parse(raw)
      if (!Array.isArray(parsed)) return []
      const seen = new Set<number>()
      return parsed.filter(isLine).flatMap((line) => {
        if (seen.has(line.offerId)) return [] // never two lines for one offer
        seen.add(line.offerId)
        return [{ ...line, quantity: clamp(line.quantity) }]
      })
    }

    // First visit since the quantity update: carry over an old cart.
    const legacy: unknown = JSON.parse(localStorage.getItem(LEGACY_KEY) ?? '[]')
    if (!Array.isArray(legacy)) return []
    return [...new Set(legacy.filter((id): id is number => Number.isInteger(id) && id > 0))].map((offerId) => ({ offerId, quantity: 1, priceCents: 0, slug: '' }))
  } catch {
    return [] // storage blocked or corrupted JSON: behave like an empty cart
  }
}

// useSyncExternalStore needs getSnapshot to return the same reference until something changes.
let snapshot: CartLine[] = read()

function commit(next: CartLine[]) {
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

export const getSnapshot = (): CartLine[] => snapshot

export interface CartItemInput {
  offerId: number
  priceCents: number
  slug: string
}

/** Adding an offer that is already in the cart raises its quantity (up to the maximum) instead of adding a second line. */
export function addToCart(item: CartItemInput, quantity = 1) {
  const existing = snapshot.find((line) => line.offerId === item.offerId)
  if (existing) {
    commit(snapshot.map((line) => (line === existing ? { ...line, quantity: clamp(line.quantity + quantity), priceCents: item.priceCents, slug: item.slug } : line)))
  } else {
    commit([...snapshot, { offerId: item.offerId, quantity: clamp(quantity), priceCents: item.priceCents, slug: item.slug }])
  }
}

export function setQuantity(offerId: number, quantity: number) {
  commit(snapshot.map((line) => (line.offerId === offerId ? { ...line, quantity: clamp(quantity) } : line)))
}

/** The visitor has seen the new price: remember it so the "price changed" message goes away. */
export function acknowledgePrice(offerId: number, priceCents: number) {
  commit(snapshot.map((line) => (line.offerId === offerId ? { ...line, priceCents } : line)))
}

export function removeFromCart(offerId: number) {
  commit(snapshot.filter((line) => line.offerId !== offerId))
}

export function clearCart() {
  commit([])
}
