import { Link } from 'react-router'
import { PrimaryButton, StatePanel } from '../components/StatePanel'
import { productTitle } from '../features/catalog/title'
import { useOrders } from '../features/orders/hooks'
import { formatDateTime } from '../lib/formatDate'
import { formatMoney } from '../lib/money'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function OrdersPage() {
  useDocumentTitle('My orders | Eneba')
  const { data: orders, isPending, isError, error, refetch } = useOrders()

  return (
    <div className="page-container py-8">
      <h1 className="text-2xl font-extrabold">My orders</h1>

      <div className="mt-6">
        {isPending && <div aria-busy="true" aria-label="Loading orders" className="h-40 animate-pulse bg-surface" />}
        {isError && <StatePanel title="Could not load your orders" message={error.message} action={<PrimaryButton onClick={() => void refetch()}>Try again</PrimaryButton>} />}
        {orders && orders.length === 0 && (
          <StatePanel
            title="No orders yet"
            message="Keys you buy will show up here."
            action={<Link to="/store" className="mt-2 bg-cta px-6 py-2.5 text-sm font-bold text-surface">Browse the store</Link>}
          />
        )}
        {orders && orders.length > 0 && (
          <ul className="space-y-3">
            {orders.map((order) => {
              const [first, ...rest] = order.items
              return (
                <li key={order.id}>
                  <Link to={`/orders/${order.id}`} className="flex flex-wrap items-center justify-between gap-3 bg-surface p-4 hover:bg-white/5">
                    <span className="min-w-0">
                      <span className="block text-xs text-muted">Order #{order.id} · {formatDateTime(order.created_at)}</span>
                      <span className="mt-1 block truncate font-bold">
                        {first ? productTitle({ name: first.product_name, type: first.product_type, platform: first.platform }) : 'Order'}
                        {rest.length > 0 && <span className="font-medium text-muted"> + {rest.length} more</span>}
                      </span>
                    </span>
                    <span className="flex items-center gap-4">
                      <span className="text-lg font-extrabold">{formatMoney(order.total_cents, order.currency)}</span>
                      <span className="text-sm font-bold text-mint">View keys</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
