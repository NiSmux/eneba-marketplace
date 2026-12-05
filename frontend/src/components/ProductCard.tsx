import { Link } from 'react-router'
import { isActivatableRegion, productTitle } from '../features/catalog/title'
import type { Product } from '../features/catalog/types'
import { formatMoney } from '../lib/money'
import { ProductCover } from './ProductCover'

interface ProductCardProps {
  product: Product
  /** Small label over the cover, e.g. "-23%" on the homepage deals. */
  badge?: string
}

export function ProductCard({ product, badge }: ProductCardProps) {
  const activatable = isActivatableRegion(product.region)

  return (
    <Link
      to={`/product/${product.slug}`}
      className="group relative flex h-full flex-col border border-transparent bg-surface transition-colors hover:border-mint focus-visible:border-mint"
    >
      <div className="relative">
        <ProductCover name={product.name} hue={product.cover_hue} platform={product.platform} />
        {badge && (
          <span className="absolute left-0 top-3 bg-hot px-2 py-1 text-xs font-extrabold">{badge}</span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 text-xs font-bold leading-snug">{productTitle(product)}</h3>
        <p className={`text-xs font-bold uppercase ${activatable ? 'text-mint' : 'text-pink'}`}>
          {product.region}
        </p>

        <div className="mt-auto pt-2">
          <p className="text-xs text-muted">From</p>
          <p className="text-xl font-extrabold leading-tight">
            {formatMoney(product.from_price_cents, product.currency)}
          </p>
          <p className="text-xs font-bold text-lime">
            {product.offers_count} {product.offers_count === 1 ? 'offer' : 'offers'}
          </p>
        </div>
      </div>

      {/* Revealed on hover/focus as an overlay below the card, so the grid never shifts. */}
      <span
        aria-hidden
        className="absolute inset-x-[-1px] top-full z-10 hidden border border-t-0 border-mint bg-surface px-3 pb-3 group-hover:block group-focus-visible:block"
      >
        <span className="block border border-white py-2 text-center text-sm font-bold">
          View offers
        </span>
      </span>
    </Link>
  )
}
