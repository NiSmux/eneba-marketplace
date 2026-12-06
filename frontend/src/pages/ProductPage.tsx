import { Link, useParams } from 'react-router'
import { PrimaryButton, StatePanel } from '../components/StatePanel'
import { ProductCover } from '../components/ProductCover'
import { InfoGrid } from '../components/product/InfoGrid'
import { OffersSection } from '../components/product/OffersSection'
import { ProductDetailsSection } from '../components/product/ProductDetailsSection'
import { PurchasePanel } from '../components/product/PurchasePanel'
import { RelatedProducts } from '../components/product/RelatedProducts'
import { isActivatableRegion, productTitle } from '../features/catalog/title'
import { useProduct } from '../features/product/hooks'
import type { ProductDetail } from '../features/product/types'
import { ApiError } from '../lib/api'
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

      {/*
        Two columns on large screens: content on the left, a sticky purchase panel on the right that
        spans the whole height. On mobile everything stacks and the panel lands right after the title
        (the grid rows are: title, panel, then the rest).
      */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-x-10">
        <header className="flex items-start gap-4 sm:gap-6 lg:col-start-1 lg:row-start-1">
          <div className="w-24 shrink-0 sm:w-40">
            <ProductCover name={product.name} hue={product.cover_hue} platform={product.platform} />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold leading-tight sm:text-3xl">{productTitle(product)}</h1>
            <p className={`mt-2 text-sm font-bold uppercase ${activatable ? 'text-mint' : 'text-pink'}`}>{product.region}</p>
            {product.publisher && <p className="mt-1 text-sm text-muted">by {product.publisher}</p>}
          </div>
        </header>

        <PurchasePanel product={product} className="lg:sticky lg:top-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start" />

        <div className="min-w-0 space-y-10 lg:col-start-1 lg:row-start-2">
          <InfoGrid product={product} />
          <OffersSection product={product} />
          <ProductDetailsSection product={product} />
        </div>
      </div>

      <RelatedProducts products={product.related} />
    </div>
  )
}

function ProductSkeleton() {
  return (
    <div className="page-container py-8" aria-busy="true" aria-label="Loading product">
      <div className="grid animate-pulse gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <div className="flex gap-6">
            <div className="aspect-[3/4] w-24 bg-surface sm:w-40" />
            <div className="h-9 w-3/4 bg-surface" />
          </div>
          <div className="h-28 bg-surface" />
          <div className="h-48 bg-surface" />
        </div>
        <div className="h-56 bg-surface" />
      </div>
    </div>
  )
}
