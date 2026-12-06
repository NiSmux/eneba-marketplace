import type { CartOffer } from '../product/types'
import { MAX_QUANTITY } from './cartStore'
import type { CartLine } from './cartStore'

/** At or below this many keys left we warn the buyer. */
export const LOW_STOCK = 5

export type LineStatus =
  /** Can be bought as it is. */
  | 'ok'
  /** The offer is gone or sold out. */
  | 'unavailable'
  /** Fewer keys are left than the quantity in the cart. */
  | 'limited'

export interface LineView {
  line: CartLine
  /** undefined: the server no longer knows this offer. */
  offer: CartOffer | undefined
  status: LineStatus
  /** Most the buyer can choose for this line: the smaller of the cart maximum and the stock. */
  maxQuantity: number
  /** Set when the price differs from the one the buyer last saw. */
  priceChange: { from: number; to: number } | null
  /** Price x quantity at the current server price (0 for unavailable lines). */
  lineTotalCents: number
}

/** Compares one cart line with the current server data. Pure, so it is easy to test. */
export function describeLine(line: CartLine, offer: CartOffer | undefined): LineView {
  const stock = offer?.stock ?? 0
  const maxQuantity = Math.min(MAX_QUANTITY, stock)
  const status: LineStatus = !offer || stock === 0 ? 'unavailable' : line.quantity > maxQuantity ? 'limited' : 'ok'
  const priceChange = offer && line.priceCents > 0 && offer.price_cents !== line.priceCents ? { from: line.priceCents, to: offer.price_cents } : null

  return { line, offer, status, maxQuantity, priceChange, lineTotalCents: offer && status !== 'unavailable' ? offer.price_cents * line.quantity : 0 }
}

export interface CartSummary {
  views: LineView[]
  /** Keys that would be bought (quantity of the lines that are ok). */
  itemCount: number
  totalCents: number
  /** False while any line is unavailable or over the stock: the buyer must fix it first. */
  canCheckout: boolean
}

export function summarize(lines: CartLine[], offers: CartOffer[]): CartSummary {
  const byId = new Map(offers.map((offer) => [offer.id, offer]))
  const views = lines.map((line) => describeLine(line, byId.get(line.offerId)))
  const ok = views.filter((view) => view.status === 'ok')

  return {
    views,
    itemCount: ok.reduce((sum, view) => sum + view.line.quantity, 0),
    totalCents: ok.reduce((sum, view) => sum + view.lineTotalCents, 0),
    canCheckout: views.length > 0 && views.every((view) => view.status === 'ok'),
  }
}
