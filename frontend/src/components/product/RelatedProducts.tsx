import type { Product } from '../../features/catalog/types'
import { ProductCard } from '../ProductCard'

/** "Players also viewed": other versions of this game, topped up with similar products. Hidden when empty. */
export function RelatedProducts({ products }: { products: Product[] }) {
  if (products.length === 0) return null

  return (
    <section aria-labelledby="related-heading" className="mt-12">
      <h2 id="related-heading" className="text-xl font-extrabold">Players also viewed</h2>
      <ul className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  )
}
