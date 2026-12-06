import { useState } from 'react'
import { StatePanel } from '../StatePanel'
import type { ProductDetail } from '../../features/product/types'
import { OfferRow } from './OfferRow'

const INITIAL_VISIBLE = 5
const LOAD_STEP = 5

/**
 * The best in-stock offer is shown on its own as "Recommended"; the rest follow as rows, five at a
 * time. Sold-out offers sit at the end, disabled, so buyers see the full picture.
 */
export function OffersSection({ product }: { product: ProductDetail }) {
  const [visible, setVisible] = useState(INITIAL_VISIBLE)
  const { offers, currency } = product

  const recommended = offers.find((offer) => offer.stock > 0)
  const others = offers.filter((offer) => offer !== recommended)
  const shown = others.slice(0, visible)
  const remaining = others.length - shown.length

  return (
    <section id="offers" aria-labelledby="offers-heading" className="scroll-mt-4">
      <h2 id="offers-heading" className="text-xl font-extrabold">Offers</h2>

      {offers.length === 0 && (
        <div className="mt-4">
          <StatePanel title="No offers yet" message="No seller has listed this product right now." />
        </div>
      )}

      {recommended && (
        <div className="mt-4">
          <h3 className="mb-2 text-sm font-extrabold uppercase text-mint">Recommended offer</h3>
          <ul aria-label="Recommended offer">
            <OfferRow offer={recommended} currency={currency} slug={product.slug} highlighted />
          </ul>
        </div>
      )}

      {others.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-2 text-sm font-extrabold uppercase text-muted">
            {others.length} other {others.length === 1 ? 'offer' : 'offers'}
          </h3>
          <ul aria-label="Other offers" className="space-y-2">
            {shown.map((offer) => (
              <OfferRow key={offer.id} offer={offer} currency={currency} slug={product.slug} />
            ))}
          </ul>

          {remaining > 0 && (
            <button
              type="button"
              onClick={() => setVisible((count) => count + LOAD_STEP)}
              className="mt-3 w-full cursor-pointer border border-white/40 px-4 py-3 text-sm font-bold hover:bg-white/5"
            >
              Load {Math.min(LOAD_STEP, remaining)} more {Math.min(LOAD_STEP, remaining) === 1 ? 'offer' : 'offers'}
            </button>
          )}
        </div>
      )}
    </section>
  )
}
