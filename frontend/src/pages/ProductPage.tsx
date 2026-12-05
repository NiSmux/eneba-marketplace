import { Check, ShoppingCart, Star } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { PrimaryButton, StatePanel } from '../components/StatePanel'
import { ProductCover } from '../components/ProductCover'
import { useCart } from '../features/cart/hooks'
import { isActivatableRegion, productTitle } from '../features/catalog/title'
import { useProduct } from '../features/product/hooks'
import type { Offer, ProductDetail } from '../features/product/types'
import { ApiError } from '../lib/api'
import { formatMoney } from '../lib/money'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function ProductPage() {
  const { slug = '' } = useParams()
  const { data: product, isPending, isError, error, refetch } = useProduct(slug)

  useDocumentTitle(product ? `${productTitle(product)} | Eneba` : 'Eneba')

  if (isPending) return <ProductSkeleton />

  if (isError) {
    const notFound = error instanceof ApiError && error.status === 404
    return (
      <div className="page-container py-10">
        <StatePanel
          title={notFound ? 'Product not found' : 'Something went wrong'}
          message={notFound ? 'This product does not exist or was removed.' : error.message}
          action={
            notFound ? (
              <Link to="/store" className="mt-2 bg-cta px-6 py-2.5 text-sm font-bold text-surface">
                Go to the store
              </Link>
            ) : (
              <PrimaryButton onClick={() => void refetch()}>Try again</PrimaryButton>
            )
          }
        />
      </div>
    )
  }

  return <ProductDetails product={product} />
}

function ProductDetails({ product }: { product: ProductDetail }) {
  const activatable = isActivatableRegion(product.region)

  return (
    <div className="page-container py-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
        <Link to="/store" className="hover:text-mint">
          Store
        </Link>
        <span className="px-2">/</span>
        <Link to={`/store?type=${encodeURIComponent(product.type)}`} className="hover:text-mint">
          {product.type}
        </Link>
      </nav>

      <div className="grid gap-8 md:grid-cols-[280px_1fr]">
        <div className="mx-auto w-full max-w-[280px] md:max-w-none">
          <ProductCover name={product.name} hue={product.cover_hue} platform={product.platform} />
        </div>

        <div>
          <h1 className="text-2xl font-extrabold leading-tight sm:text-3xl">{productTitle(product)}</h1>
          <p className={`mt-2 text-sm font-bold uppercase ${activatable ? 'text-mint' : 'text-pink'}`}>
            {product.region}
            {!activatable && <span className="ml-2 font-medium normal-case text-muted">check that your account can activate this region</span>}
          </p>

          <dl className="mt-5 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-sm">
            <dt className="text-subtle">Platform</dt>
            <dd className="font-semibold">{product.platform}</dd>
            <dt className="text-subtle">Type</dt>
            <dd className="font-semibold">{product.type}</dd>
            {product.genre && (
              <>
                <dt className="text-subtle">Genre</dt>
                <dd className="font-semibold">{product.genre}</dd>
              </>
            )}
            {product.operating_systems.length > 0 && (
              <>
                <dt className="text-subtle">Runs on</dt>
                <dd className="font-semibold">{product.operating_systems.join(', ')}</dd>
              </>
            )}
            {product.release_date && (
              <>
                <dt className="text-subtle">Release date</dt>
                <dd className="font-semibold">{product.release_date}</dd>
              </>
            )}
          </dl>

          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">{product.description}</p>
        </div>
      </div>

      <section aria-labelledby="offers-heading" className="mt-10">
        <h2 id="offers-heading" className="text-xl font-extrabold">
          {product.offers.length > 0
            ? `${product.offers.length} ${product.offers.length === 1 ? 'offer' : 'offers'} from sellers`
            : 'Offers'}
        </h2>

        {product.offers.length === 0 ? (
          <div className="mt-4">
            <StatePanel title="Out of stock" message="No seller has keys for this product right now. Check back later." />
          </div>
        ) : (
          <OffersTable product={product} />
        )}
      </section>
    </div>
  )
}

function OffersTable({ product }: { product: ProductDetail }) {
  return (
    <table className="mt-4 w-full border-collapse bg-surface text-left text-sm">
      <thead>
        <tr className="border-b border-white/15 text-xs uppercase text-subtle">
          <th scope="col" className="px-3 py-3 font-semibold sm:px-4">
            Seller
          </th>
          <th scope="col" className="px-3 py-3 font-semibold sm:px-4">
            Price
          </th>
          <th scope="col" className="px-3 py-3 sm:px-4">
            <span className="sr-only">Add to cart</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {product.offers.map((offer, index) => (
          <OfferRow key={offer.id} offer={offer} currency={product.currency} bestPrice={index === 0} />
        ))}
      </tbody>
    </table>
  )
}

function OfferRow({ offer, currency, bestPrice }: { offer: Offer; currency: string; bestPrice: boolean }) {
  const cart = useCart()
  const inCart = cart.has(offer.id)
  const lowStock = offer.stock <= 3

  return (
    <tr className="border-b border-white/10 last:border-0">
      <th scope="row" className="px-3 py-4 font-normal sm:px-4">
        <span className="block font-bold">{offer.seller.name}</span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <Star size={12} aria-hidden className="fill-cta text-cta" />
            <span aria-label={`Rating ${offer.seller.rating} out of 5`}>{offer.seller.rating.toFixed(1)}</span>
          </span>
          <span>{offer.seller.sales_count.toLocaleString('en-IE')} sales</span>
          <span className={lowStock ? 'font-bold text-pink' : 'text-lime'}>
            {lowStock ? `Only ${offer.stock} left` : 'In stock'}
          </span>
        </span>
      </th>

      <td className="whitespace-nowrap px-3 py-4 sm:px-4">
        <span className="text-lg font-extrabold">{formatMoney(offer.price_cents, currency)}</span>
        {bestPrice && <span className="mt-0.5 block text-xs font-bold text-mint">Best price</span>}
      </td>

      <td className="px-3 py-4 text-right sm:px-4">
        {inCart ? (
          <Link
            to="/cart"
            className="inline-flex items-center gap-1.5 border border-mint px-3 py-2 text-xs font-bold text-mint sm:text-sm"
          >
            <Check size={16} aria-hidden />
            In cart
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => cart.add(offer.id)}
            className="inline-flex cursor-pointer items-center gap-1.5 bg-cta px-3 py-2 text-xs font-bold text-surface hover:brightness-95 sm:text-sm"
          >
            <ShoppingCart size={16} aria-hidden />
            Add to cart
          </button>
        )}
      </td>
    </tr>
  )
}

function ProductSkeleton() {
  return (
    <div className="page-container py-8" aria-busy="true" aria-label="Loading product">
      <div className="grid animate-pulse gap-8 md:grid-cols-[280px_1fr]">
        <div className="aspect-[3/4] w-full max-w-[280px] bg-surface" />
        <div className="space-y-4">
          <div className="h-9 w-3/4 bg-surface" />
          <div className="h-4 w-24 bg-surface" />
          <div className="h-28 w-full max-w-md bg-surface" />
          <div className="h-20 w-full max-w-2xl bg-surface" />
        </div>
      </div>
      <div className="mt-10 h-48 animate-pulse bg-surface" />
    </div>
  )
}
