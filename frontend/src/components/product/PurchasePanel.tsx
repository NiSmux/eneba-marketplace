import { Check, ShoppingCart, Star } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { useCart } from '../../features/cart/hooks'
import type { ProductDetail } from '../../features/product/types'
import { formatMoney } from '../../lib/money'

/**
 * Sticky purchase box showing the best in-stock offer. "Buy now" puts it in the cart and goes
 * straight to checkout; a signed-out visitor is sent to log in first and brought back to checkout.
 */
export function PurchasePanel({ product, className = '' }: { product: ProductDetail; className?: string }) {
  const cart = useCart()
  const navigate = useNavigate()

  const inStock = product.offers.filter((offer) => offer.stock > 0)
  const best = inStock[0]
  const next = inStock[1] // cheapest of the remaining offers
  const moreCount = inStock.length - 1

  if (!best) {
    return (
      <aside aria-label="Purchase" className={`bg-surface p-5 ${className}`}>
        <p className="text-xl font-extrabold">Out of stock</p>
        <p className="mt-1 text-sm text-muted">No seller has keys for this product right now. Check back later.</p>
        <button type="button" disabled className="mt-4 w-full cursor-not-allowed bg-cta px-6 py-3 text-sm font-bold text-surface opacity-50">
          Buy now
        </button>
      </aside>
    )
  }

  const inCart = cart.has(best.id)
  const item = { offerId: best.id, priceCents: best.price_cents, slug: product.slug }

  return (
    <aside aria-label="Purchase" className={`bg-surface p-5 ${className}`}>
      <p className="text-xs font-bold uppercase text-mint">Best price</p>
      <p className="mt-1 text-3xl font-extrabold">{formatMoney(best.price_cents, product.currency)}</p>
      <p className="mt-2 flex flex-wrap items-center gap-x-3 text-xs text-muted">
        <span>Sold by <strong className="text-white">{best.seller.name}</strong></span>
        <span className="inline-flex items-center gap-1">
          <Star size={12} aria-hidden className="fill-cta text-cta" />
          {best.seller.rating.toFixed(1)}
        </span>
      </p>

      <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={() => {
            // Already in the cart? Just go: "Buy now" must not raise the quantity a second time.
            if (!inCart) cart.add(item)
            void navigate('/checkout')
          }}
          className="h-12 flex-1 cursor-pointer bg-cta px-6 text-base font-extrabold text-surface hover:brightness-95"
        >
          Buy now
        </button>

        {inCart ? (
          <Link to="/cart" aria-label="In your cart. View cart" className="flex size-12 shrink-0 items-center justify-center border border-mint text-mint">
            <Check size={22} aria-hidden />
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => cart.add(item)}
            aria-label="Add to cart"
            className="flex size-12 shrink-0 cursor-pointer items-center justify-center border border-white/60 hover:bg-white/10"
          >
            <ShoppingCart size={22} aria-hidden />
          </button>
        )}
      </div>

      {moreCount > 0 && next && (
        <button
          type="button"
          onClick={() => document.getElementById('offers')?.scrollIntoView({ behavior: 'smooth' })}
          className="mt-4 w-full cursor-pointer text-left text-sm font-bold text-mint hover:underline"
        >
          +{moreCount} {moreCount === 1 ? 'offer' : 'offers'} from {formatMoney(next.price_cents, product.currency)}
        </button>
      )}
    </aside>
  )
}
