import { Check, Copy } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { PrimaryButton, StatePanel } from '../components/StatePanel'
import { isActivatableRegion, productTitle } from '../features/catalog/title'
import { useOrder } from '../features/orders/hooks'
import type { OrderItem } from '../features/orders/types'
import { ApiError } from '../lib/api'
import { formatDateTime } from '../lib/formatDate'
import { formatMoney } from '../lib/money'
import { useCopyToClipboard } from '../lib/useCopyToClipboard'
import { useDocumentTitle } from '../lib/useDocumentTitle'

/** `confirmation`: shown right after paying (route /checkout/success/:id) with a thank-you banner. */
export function OrderPage({ confirmation = false }: { confirmation?: boolean }) {
  const { id = '' } = useParams()
  const { data: order, isPending, isError, error, refetch } = useOrder(id)
  useDocumentTitle(order ? `Order #${order.id} | Eneba` : 'Order | Eneba')

  if (isPending) return <div className="page-container py-10"><div aria-busy="true" aria-label="Loading order" className="h-48 animate-pulse bg-surface" /></div>

  if (isError) {
    const notFound = error instanceof ApiError && error.status === 404
    return (
      <div className="page-container py-10">
        <StatePanel
          title={notFound ? 'Order not found' : 'Something went wrong'}
          message={notFound ? 'This order does not exist or belongs to another account.' : error.message}
          action={notFound ? <Link to="/orders" className="mt-2 bg-cta px-6 py-2.5 text-sm font-bold text-surface">My orders</Link> : <PrimaryButton onClick={() => void refetch()}>Try again</PrimaryButton>}
        />
      </div>
    )
  }

  return (
    <div className="page-container py-8">
      {!confirmation && (
        <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
          <Link to="/orders" className="hover:text-mint">My orders</Link>
          <span className="px-2">/</span>
          Order #{order.id}
        </nav>
      )}

      {confirmation && (
        <div role="status" className="mb-6 border border-mint bg-mint/10 p-4">
          <p className="text-lg font-extrabold text-mint">Thank you for your purchase!</p>
          <p className="mt-1 text-sm text-muted">Your keys are below. You can find them in <Link to="/orders" className="font-bold text-mint underline">My orders</Link> at any time.</p>
        </div>
      )}

      <h1 className="text-2xl font-extrabold">Order #{order.id}</h1>
      <p className="mt-1 text-sm text-muted">{formatDateTime(order.created_at)} · Paid</p>

      <ul className="mt-6 space-y-3">
        {order.items.map((item) => (
          <KeyCard key={item.id} item={item} currency={order.currency} />
        ))}
      </ul>

      <p className="mt-6 flex justify-end gap-6 text-lg">
        <span className="font-bold">Total</span>
        <span className="font-extrabold">{formatMoney(order.total_cents, order.currency)}</span>
      </p>
    </div>
  )
}

function KeyCard({ item, currency }: { item: OrderItem; currency: string }) {
  const title = productTitle({ name: item.product_name, type: item.product_type, platform: item.platform })

  return (
    <li className="bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          {item.product_slug ? (
            <Link to={`/product/${item.product_slug}`} className="font-bold hover:text-mint">{title}</Link>
          ) : (
            <span className="font-bold">{title}</span>
          )}
          <p className="mt-0.5 text-xs text-muted">
            <span className={isActivatableRegion(item.region) ? 'font-bold text-mint' : 'font-bold text-pink'}>{item.region}</span> · Sold by {item.seller_name}
          </p>
        </div>
        <span className="text-right">
          <span className="block font-extrabold">{formatMoney(item.unit_price_cents * item.quantity, currency)}</span>
          {item.quantity > 1 && <span className="block text-xs text-muted">{item.quantity} × {formatMoney(item.unit_price_cents, currency)}</span>}
        </span>
      </div>

      {item.keys.map((code) => (
        <KeyRow key={code} code={code} />
      ))}
    </li>
  )
}

function KeyRow({ code }: { code: string }) {
  const { copied, copy } = useCopyToClipboard()
  return (
    <div className="mt-3 flex items-center gap-3 border border-white/20 bg-black/20 p-3">
      <code aria-label="Game key" className="min-w-0 flex-1 select-all break-all font-mono text-base font-bold tracking-wider">{code}</code>
      <button
        type="button"
        onClick={() => void copy(code)}
        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-mint px-3 py-1.5 text-sm font-bold text-mint hover:bg-mint/10"
      >
        {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  )
}
