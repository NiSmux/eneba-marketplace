import { Lock } from 'lucide-react'
import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { StatePanel } from '../components/StatePanel'
import { useCart, useCartOffers } from '../features/cart/hooks'
import { summarize } from '../features/cart/validation'
import { productTitle } from '../features/catalog/title'
import { useCheckout } from '../features/orders/hooks'
import { ApiError } from '../lib/api'
import { formatMoney } from '../lib/money'
import { useDocumentTitle } from '../lib/useDocumentTitle'

/** "4242424242424242" -> "4242 4242 4242 4242" while typing. */
const formatCardNumber = (value: string) =>
  value.replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim()

/** "1228" -> "12/28" while typing. */
function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

export function CheckoutPage() {
  useDocumentTitle('Checkout | Eneba')
  const cart = useCart()
  const navigate = useNavigate()
  const { data: offers, isPending, isError, error: loadError } = useCartOffers(cart.lines.map((line) => line.offerId))
  const checkout = useCheckout()

  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  // One key per visit to this page: a double click or a retry after a timeout can't buy twice.
  const idempotencyKey = useRef(crypto.randomUUID())
  // Set while we navigate to the confirmation, so the cart emptying doesn't flash "cart is empty".
  const [done, setDone] = useState(false)

  if (cart.lines.length === 0 && !done) {
    return (
      <div className="page-container py-10">
        <StatePanel
          title="Your cart is empty"
          message="Add something to the cart before checking out."
          action={<Link to="/store" className="mt-2 bg-cta px-6 py-2.5 text-sm font-bold text-surface">Browse the store</Link>}
        />
      </div>
    )
  }
  // Purchase done: we are already navigating to the order page, so show nothing that could flash.
  if (done) return <div className="page-container py-10"><div aria-busy="true" aria-label="Opening your order" className="h-48 animate-pulse bg-surface" /></div>

  if (isError) {
    return (
      <div className="page-container py-10">
        <StatePanel title="Could not load your cart" message={loadError.message} action={<Link to="/cart" className="mt-2 bg-cta px-6 py-2.5 text-sm font-bold text-surface">Back to cart</Link>} />
      </div>
    )
  }
  if (isPending) {
    return <div className="page-container py-10"><div className="h-48 animate-pulse bg-surface" aria-busy="true" aria-label="Loading checkout" /></div>
  }

  const summary = summarize(cart.lines, offers)
  const unavailable = !summary.canCheckout
  const totalCents = summary.totalCents

  const fieldErrors = checkout.error instanceof ApiError ? (checkout.error.errors ?? {}) : {}
  const generalError = checkout.error && Object.keys(fieldErrors).length === 0 ? checkout.error.message : null

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (unavailable || checkout.isPending) return
    const data = new FormData(event.currentTarget)
    checkout.mutate(
      {
        input: {
          items: cart.lines.map((line) => ({ offer_id: line.offerId, quantity: line.quantity })),
          card_name: String(data.get('card_name') ?? ''),
          card_number: cardNumber,
          card_expiry: expiry,
          card_cvc: String(data.get('card_cvc') ?? ''),
        },
        idempotencyKey: idempotencyKey.current,
      },
      {
        onSuccess: (order) => {
          setDone(true)
          cart.clear()
          void navigate(`/checkout/success/${order.id}`, { replace: true })
        },
      },
    )
  }

  return (
    <div className="page-container py-8">
      <h1 className="text-2xl font-extrabold">Checkout</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <form onSubmit={handleSubmit} noValidate className="bg-surface p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <Lock size={18} aria-hidden /> Payment
          </h2>

          <p className="mt-3 border border-cta/60 bg-cta/10 p-3 text-xs leading-relaxed text-muted">
            <strong className="text-white">Demo payment, no real money is charged.</strong> Test cards: <code>4242 4242 4242 4242</code> succeeds,{' '}
            <code>4000 0000 0000 0002</code> is declined, <code>4000 0000 0000 9995</code> has insufficient funds. Any future expiry and any CVC.
          </p>

          <div className="mt-5 space-y-4">
            <Field id="card_name" label="Name on card" error={fieldErrors.card_name?.[0]}>
              <input id="card_name" name="card_name" autoComplete="cc-name" required className={inputClass} aria-invalid={!!fieldErrors.card_name} />
            </Field>
            <Field id="card_number" label="Card number" error={fieldErrors.card_number?.[0]}>
              <input
                id="card_number"
                name="card_number"
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="1234 5678 9012 3456"
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                required
                className={inputClass}
                aria-invalid={!!fieldErrors.card_number}
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field id="card_expiry" label="Expiry (MM/YY)" error={fieldErrors.card_expiry?.[0]}>
                <input
                  id="card_expiry"
                  name="card_expiry"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  placeholder="MM/YY"
                  value={expiry}
                  onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                  required
                  className={inputClass}
                  aria-invalid={!!fieldErrors.card_expiry}
                />
              </Field>
              <Field id="card_cvc" label="CVC" error={fieldErrors.card_cvc?.[0]}>
                <input id="card_cvc" name="card_cvc" inputMode="numeric" autoComplete="cc-csc" maxLength={4} placeholder="123" required className={inputClass} aria-invalid={!!fieldErrors.card_cvc} />
              </Field>
            </div>
          </div>

          {unavailable && (
            <p role="alert" className="mt-4 text-sm font-semibold text-pink">
              Something in your cart is sold out or has fewer keys left than you chose. <Link to="/cart" className="underline">Go back to the cart</Link> to fix it.
            </p>
          )}
          {generalError && (
            <p role="alert" className="mt-4 text-sm font-semibold text-pink">
              {generalError}{' '}
              {checkout.error instanceof ApiError && checkout.error.status === 409 && <Link to="/cart" className="underline">Review your cart</Link>}
            </p>
          )}

          <button
            type="submit"
            disabled={checkout.isPending || unavailable}
            className="mt-6 w-full cursor-pointer bg-cta px-6 py-3 text-sm font-bold text-surface hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {checkout.isPending ? 'Processing…' : `Pay ${formatMoney(totalCents)}`}
          </button>
        </form>

        <aside className="h-fit bg-surface p-5">
          <h2 className="text-lg font-extrabold">Order summary</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {summary.views.map(({ line, offer, status, lineTotalCents }) =>
              offer ? (
                <li key={offer.id} className="flex justify-between gap-3">
                  <span className="min-w-0">
                    <span className="line-clamp-2 font-semibold">
                      {productTitle({ name: offer.product.name, type: offer.product.type ?? 'Game', platform: offer.product.platform })}
                    </span>
                    <span className="block text-xs text-muted">Sold by {offer.seller.name} · Qty {line.quantity}</span>
                  </span>
                  <span className={`whitespace-nowrap font-bold ${status === 'ok' ? '' : 'text-muted line-through'}`}>
                    {formatMoney(status === 'ok' ? lineTotalCents : offer.price_cents * line.quantity, offer.currency)}
                  </span>
                </li>
              ) : (
                <li key={`gone-${line.offerId}`} className="text-pink">An offer is no longer available</li>
              ),
            )}
          </ul>
          <div className="mt-4 flex justify-between border-t border-white/15 pt-3">
            <span className="font-bold">Total</span>
            <span className="text-xl font-extrabold">{formatMoney(totalCents)}</span>
          </div>
        </aside>
      </div>
    </div>
  )
}

const inputClass = 'h-11 w-full border border-white/40 bg-transparent px-3 text-sm font-semibold placeholder:text-subtle'

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">{label}</label>
      {children}
      {error && <p role="alert" className="mt-1 text-sm font-semibold text-pink">{error}</p>}
    </div>
  )
}
