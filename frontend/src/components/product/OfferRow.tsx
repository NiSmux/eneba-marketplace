import { Check, ShoppingCart, Star } from 'lucide-react'
import { Link } from 'react-router'
import { useCart } from '../../features/cart/hooks'
import type { Offer } from '../../features/product/types'
import { formatMoney } from '../../lib/money'

/** One seller's offer: seller, rating, stock, price and the add-to-cart action. */
export function OfferRow({ offer, currency, slug, highlighted = false }: { offer: Offer; currency: string; slug: string; highlighted?: boolean }) {
  const cart = useCart()
  const soldOut = offer.stock === 0
  const lowStock = !soldOut && offer.stock <= 3
  const quantity = cart.quantityOf(offer.id)
  const inCart = quantity > 0

  return (
    <li
      data-testid="offer-row"
      className={`flex flex-wrap items-center gap-x-4 gap-y-3 p-4 ${highlighted ? 'border-2 border-mint bg-mint/10' : 'bg-surface'} ${soldOut ? 'opacity-60' : ''}`}
    >
      <div className="min-w-[160px] flex-1">
        <span className="block font-bold">{offer.seller.name}</span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <Star size={12} aria-hidden className="fill-cta text-cta" />
            <span aria-label={`Rating ${offer.seller.rating} out of 5`}>{offer.seller.rating.toFixed(1)}</span>
          </span>
          <span>{offer.seller.sales_count.toLocaleString('en-IE')} sales</span>
          <span className={soldOut ? 'font-bold text-pink' : lowStock ? 'font-bold text-pink' : 'text-lime'}>
            {soldOut ? 'Sold out' : lowStock ? `Only ${offer.stock} left` : 'In stock'}
          </span>
        </span>
      </div>

      <span className="whitespace-nowrap text-lg font-extrabold">{formatMoney(offer.price_cents, currency)}</span>

      {soldOut ? (
        <button type="button" disabled className="inline-flex cursor-not-allowed items-center gap-1.5 border border-white/30 px-4 py-2 text-sm font-bold text-muted">
          Sold out
        </button>
      ) : inCart ? (
        <Link to="/cart" className="inline-flex items-center gap-1.5 border border-mint px-4 py-2 text-sm font-bold text-mint">
          <Check size={16} aria-hidden />
          In cart{quantity > 1 ? ` (${quantity})` : ''}
        </Link>
      ) : (
        <button
          type="button"
          onClick={() => cart.add({ offerId: offer.id, priceCents: offer.price_cents, slug })}
          aria-label={`Add the offer from ${offer.seller.name} to the cart`}
          className="inline-flex cursor-pointer items-center gap-1.5 bg-cta px-4 py-2 text-sm font-bold text-surface hover:brightness-95"
        >
          <ShoppingCart size={16} aria-hidden />
          Add to cart
        </button>
      )}
    </li>
  )
}
