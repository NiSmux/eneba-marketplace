import { Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { PrimaryButton, StatePanel } from '../components/StatePanel'
import { useCart, useCartOffers } from '../features/cart/hooks'
import { isActivatableRegion } from '../features/catalog/title'
import { formatMoney } from '../lib/money'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function CartPage() {
  useDocumentTitle('Cart | Eneba')
  const cart = useCart()
  const { data: offers, isPending, isError, error, refetch } = useCartOffers(cart.ids)

  if (cart.count === 0) {
    return (
      <div className="page-container py-10">
        <StatePanel
          title="Your cart is empty"
          message="Pick a seller's offer on a product page to add it here."
          action={
            <Link to="/store" className="mt-2 bg-cta px-6 py-2.5 text-sm font-bold text-surface">
              Browse the store
            </Link>
          }
        />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="page-container py-10">
        <StatePanel
          title="Could not load your cart"
          message={error.message}
          action={<PrimaryButton onClick={() => void refetch()}>Try again</PrimaryButton>}
        />
      </div>
    )
  }

  if (isPending) {
    return <div className="page-container py-10"><div className="h-48 animate-pulse bg-surface" aria-busy="true" aria-label="Loading cart" /></div>
  }

  // The server is the source of truth: ids it doesn't know (deleted offers) and offers that sold
  // out can't be bought. They are listed, flagged, and left out of the total.
  const byId = new Map(offers.map((offer) => [offer.id, offer]))
  const lines = cart.ids.map((id) => ({ id, offer: byId.get(id) }))
  const buyable = lines.flatMap((line) => (line.offer && line.offer.stock > 0 ? [line.offer] : []))
  const totalCents = buyable.reduce((sum, offer) => sum + offer.price_cents, 0)

  return (
    <div className="page-container py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold">Cart</h1>
        <button type="button" onClick={cart.clear} className="cursor-pointer text-sm text-muted underline hover:text-mint">
          Clear cart
        </button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <ul className="space-y-3">
          {lines.map(({ id, offer }) => {
            const unavailable = !offer || offer.stock === 0
            return (
              <li key={id} className="flex items-center gap-4 bg-surface p-3 sm:p-4">
                {offer ? (
                  <div className="min-w-0 flex-1">
                    <Link to={`/product/${offer.product.slug}`} className="line-clamp-2 font-bold hover:text-mint">
                      {offer.product.name} ({offer.product.platform}) Key
                    </Link>
                    <p className="mt-0.5 text-xs text-muted">
                      <span className={isActivatableRegion(offer.product.region) ? 'font-bold text-mint' : 'font-bold text-pink'}>
                        {offer.product.region}
                      </span>
                      {' · '}Sold by {offer.seller.name}
                    </p>
                    {unavailable && <p className="mt-1 text-xs font-bold text-pink">Sold out — remove it to continue</p>}
                  </div>
                ) : (
                  <p className="min-w-0 flex-1 text-sm font-bold text-pink">This offer is no longer available</p>
                )}

                {offer && (
                  <span className={`whitespace-nowrap text-lg font-extrabold ${unavailable ? 'text-muted line-through' : ''}`}>
                    {formatMoney(offer.price_cents, offer.currency)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => cart.remove(id)}
                  aria-label={`Remove ${offer ? offer.product.name : 'this offer'} from the cart`}
                  className="cursor-pointer p-2 text-muted hover:text-pink"
                >
                  <Trash2 size={18} aria-hidden />
                </button>
              </li>
            )
          })}
        </ul>

        <aside className="h-fit bg-surface p-5">
          <h2 className="text-lg font-extrabold">Summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Keys</dt>
              <dd className="font-semibold">{buyable.length}</dd>
            </div>
            <div className="flex justify-between border-t border-white/15 pt-3 text-base">
              <dt className="font-bold">Total</dt>
              <dd className="text-xl font-extrabold">{formatMoney(totalCents)}</dd>
            </div>
          </dl>
          {/* Wired up in the checkout step. */}
          <button
            type="button"
            disabled
            className="mt-5 w-full cursor-not-allowed bg-cta px-6 py-3 text-sm font-bold text-surface opacity-50"
          >
            Checkout (coming next)
          </button>
        </aside>
      </div>
    </div>
  )
}
