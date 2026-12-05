import { SlidersHorizontal, X } from 'lucide-react'
import { useState } from 'react'
import { ProductCard } from '../components/ProductCard'
import { PrimaryButton, StatePanel } from '../components/StatePanel'
import { FilterSidebar } from '../components/store/FilterSidebar'
import { Pagination } from '../components/store/Pagination'
import { ProductGridSkeleton } from '../components/store/ProductGridSkeleton'
import { SortSelect } from '../components/store/SortSelect'
import { useCatalogFilters, useFacets, useProducts } from '../features/catalog/hooks'
import { hasActiveFilters } from '../features/catalog/params'

export function StorePage() {
  const { filters, update, clear } = useCatalogFilters()
  const products = useProducts(filters)
  const facets = useFacets(filters)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const filtersActive = hasActiveFilters(filters)

  function handlePage(page: number) {
    update({ page })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function renderResults() {
    // Order matters. Check the error first: after a failed fetch TanStack Query reports an error
    // and no data, even if keepPreviousData had shown a previous page a moment ago.
    if (products.isError) {
      return (
        <StatePanel
          title="Something went wrong"
          message={products.error.message}
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <PrimaryButton onClick={() => void products.refetch()}>Try again</PrimaryButton>
              {/* A rejected filter combination (e.g. from a hand-edited link) can't be fixed by retrying. */}
              {filtersActive && <PrimaryButton onClick={clear}>Clear filters</PrimaryButton>}
            </div>
          }
        />
      )
    }

    if (products.isPending) return <ProductGridSkeleton />

    if (products.data.data.length === 0 && filters.page > 1) {
      // A stale or hand-edited link (?page=99). The filters are fine, the page just doesn't exist.
      return (
        <StatePanel
          title="That page doesn't exist"
          message="There are fewer results than this link expects."
          action={<PrimaryButton onClick={() => update({ page: 1 })}>Go to the first page</PrimaryButton>}
        />
      )
    }

    if (products.data.data.length === 0) {
      return (
        <StatePanel
          title="No games match your filters"
          message="Try removing a filter or searching for something else."
          action={filtersActive ? <PrimaryButton onClick={clear}>Clear filters</PrimaryButton> : undefined}
        />
      )
    }

    return (
      <>
        {/* isPlaceholderData = showing the previous result while the new one loads: dim it, don't hide it. */}
        <ul
          className={`grid grid-cols-2 gap-3 transition-opacity md:grid-cols-3 xl:grid-cols-4 ${
            products.isPlaceholderData ? 'opacity-60' : ''
          }`}
        >
          {products.data.data.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>

        <Pagination
          page={products.data.meta.current_page}
          lastPage={products.data.meta.last_page}
          onPage={handlePage}
        />
      </>
    )
  }

  return (
    <div className="page-container py-8">
      <h1 className="mb-6 text-2xl font-extrabold sm:text-3xl">Games, Gift Cards & More | Best Deals</h1>

      <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
        <aside aria-label="Filters" className="lg:block">
          <button
            type="button"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((open) => !open)}
            className="mb-3 flex w-full cursor-pointer items-center justify-center gap-2 border border-white py-2.5 text-sm font-bold lg:hidden"
          >
            <SlidersHorizontal size={16} aria-hidden />
            {filtersOpen ? 'Hide filters' : 'Show filters'}
          </button>

          <div className={`${filtersOpen ? 'block' : 'hidden'} lg:block`}>
            <FilterSidebar
              facets={facets.data}
              isLoading={facets.isPending}
              isError={facets.isError}
              filters={filters}
              onChange={update}
            />
          </div>
        </aside>

        <section aria-label="Results">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="text-sm font-semibold">
              {products.data ? `Results found: ${products.data.meta.total}` : ' '}
            </p>
            <SortSelect value={filters.sort} onChange={(sort) => update({ sort })} />
          </div>

          {(filters.q || filtersActive) && (
            <div className="mb-4 flex flex-wrap items-center gap-3 text-sm">
              {filters.q && (
                <span className="inline-flex items-center gap-2 bg-surface px-3 py-1.5 font-semibold">
                  Search: “{filters.q}”
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => update({ q: '' })}
                    className="cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                </span>
              )}
              {filtersActive && (
                <button type="button" onClick={clear} className="cursor-pointer font-bold text-mint underline">
                  Clear all filters
                </button>
              )}
            </div>
          )}

          {renderResults()}
        </section>
      </div>
    </div>
  )
}
