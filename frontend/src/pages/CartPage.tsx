import { Link } from 'react-router'
import { CartLineCard } from '../components/cart/CartLineCard'
import { PrimaryButton, StatePanel } from '../components/StatePanel'
import { useCart, useCartOffers } from '../features/cart/hooks'
import { summarize } from '../features/cart/validation'
import { formatMoney } from '../lib/money'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function CartPage() {
  useDocumentTitle('Cart | Eneba')
  const cart = useCart()
  // The server is the source of truth: this fetches fresh prices and stock every time the page opens.
  const { data: offers, isPending, isError, error, refetch } = useCartOffers(cart.lines.map((line) => line.offerId))

  if (cart.lines.length === 0) {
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
        <StatePanel title="Could not load your cart" message={error.message} action={<PrimaryButton onClick={() => void refetch()}>Try again</PrimaryButton>} />
      </div>
    )
  }

  if (isPending) {
    return <div className="page-container py-10"><div className="h-48 animate-pulse bg-surface" aria-busy="true" aria-label="Loading cart" /></div>
  }

  const summary = summarize(cart.lines, offers)
  const problems = summary.views.filter((view) => view.status !== 'ok').length

  return (
    <div className="page-container py-8">
      <h1 className="text-2xl font-extrabold">Cart</h1>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <ul className="space-y-3">
          {summary.views.map((view) => (
            <CartLineCard
              key={view.line.offerId}
              view={view}
              onQuantity={(quantity) => cart.setQuantity(view.line.offerId, quantity)}
              onRemove={() => cart.remove(view.line.offerId)}
              onAcknowledgePrice={(price) => cart.acknowledgePrice(view.line.offerId, price)}
            />
          ))}
        </ul>

        <aside aria-label="Summary" className="bg-surface p-5 lg:sticky lg:top-4">
          <h2 className="text-lg font-extrabold">Summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Items</dt>
              <dd data-testid="summary-count" className="font-semibold">{summary.itemCount}</dd>
            </div>
            <div className="flex justify-between border-t border-white/15 pt-3 text-base">
              <dt className="font-bold">Total</dt>
              <dd data-testid="summary-total" className="text-xl font-extrabold">{formatMoney(summary.totalCents)}</dd>
            </div>
          </dl>

          {summary.canCheckout ? (
            // A plain link: a signed-out visitor is bounced to login by the route guard and returned here.
            <Link to="/checkout" className="mt-5 block w-full bg-cta px-6 py-3 text-center text-sm font-extrabold text-surface hover:brightness-95">
              Proceed to checkout
            </Link>
          ) : (
            <>
              <button type="button" disabled className="mt-5 block w-full cursor-not-allowed bg-cta px-6 py-3 text-center text-sm font-extrabold text-surface opacity-50">
                Proceed to checkout
              </button>
              <p role="status" className="mt-3 text-sm text-pink">
                {problems === 1 ? 'Fix the item marked above' : `Fix the ${problems} items marked above`} to continue.
              </p>
            </>
          )}

          <button type="button" onClick={cart.clear} className="mt-4 w-full cursor-pointer text-center text-sm text-muted underline hover:text-mint">
            Clear cart
          </button>
        </aside>
      </div>
    </div>
  )
}
