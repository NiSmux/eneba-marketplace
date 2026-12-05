import { Link } from 'react-router'
import { useBestSellers } from '../../features/home/hooks'
import { ProductCard } from '../ProductCard'
import { BlockError, HomeBlock, ProductRowSkeleton } from './BlockState'

export function BestSellers() {
  const { data, isPending, isError, error, refetch } = useBestSellers()

  return (
    <HomeBlock title="Best sellers" action={<Link to="/store" className="text-sm font-bold text-mint hover:underline">View all</Link>}>
      {isPending && <ProductRowSkeleton />}
      {isError && <BlockError message={error.message} onRetry={() => void refetch()} />}
      {data && data.length > 0 && (
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {data.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}
      {data && data.length === 0 && <p className="text-sm text-muted">No best sellers yet.</p>}
    </HomeBlock>
  )
}
