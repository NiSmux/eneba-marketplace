import { Link } from 'react-router'
import { useDeals } from '../../features/home/hooks'
import { ProductCard } from '../ProductCard'
import { BlockError, HomeBlock, ProductRowSkeleton } from './BlockState'

/** Deals: products where the cheapest seller undercuts the average offer. The badge is that saving. */
export function Deals() {
  const { data, isPending, isError, error, refetch } = useDeals()

  return (
    <HomeBlock title="Deals" action={<Link to="/store?sort=price_asc" className="text-sm font-bold text-mint hover:underline">View all</Link>}>
      {isPending && <ProductRowSkeleton />}
      {isError && <BlockError message={error.message} onRetry={() => void refetch()} />}
      {data && data.length > 0 && (
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {data.map((deal) => (
            <li key={deal.id}>
              <ProductCard product={deal} badge={`-${deal.savings_percent}%`} />
            </li>
          ))}
        </ul>
      )}
      {data && data.length === 0 && <p className="text-sm text-muted">No deals right now. Check back soon.</p>}
    </HomeBlock>
  )
}
