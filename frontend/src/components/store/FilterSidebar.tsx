import { useCallback } from 'react'
import type { CatalogFilters, FacetKey, Facets } from '../../features/catalog/types'
import { FilterGroup } from './FilterGroup'
import { PriceRange } from './PriceRange'

interface FilterSidebarProps {
  facets: Facets | undefined
  isLoading: boolean
  isError: boolean
  filters: CatalogFilters
  onChange: (patch: Partial<CatalogFilters>, options?: { replace?: boolean }) => void
}

// Same order as eneba.com's sidebar.
const GROUPS: { key: FacetKey; title: string }[] = [
  { key: 'type', title: 'Product type' },
  { key: 'os', title: 'Operating system' },
  { key: 'platform', title: 'Platforms' },
  { key: 'genre', title: 'Genres' },
  { key: 'region', title: 'Regions' },
]

export function FilterSidebar({ facets, isLoading, isError, filters, onChange }: FilterSidebarProps) {
  const handlePrice = useCallback(
    (priceMinCents: number | null, priceMaxCents: number | null) =>
      // replace: typing a price shouldn't add a history entry per keystroke pause.
      onChange({ priceMinCents, priceMaxCents }, { replace: true }),
    [onChange],
  )

  return (
    <div className="space-y-6 bg-panel p-4">
      <section>
        <h2 className="mb-2 text-sm font-bold">Price range (EUR)</h2>
        <PriceRange
          minCents={filters.priceMinCents}
          maxCents={filters.priceMaxCents}
          rangeMinCents={facets?.price_range.min_cents ?? null}
          rangeMaxCents={facets?.price_range.max_cents ?? null}
          onChange={handlePrice}
        />
      </section>

      {isLoading && !facets ? (
        <div aria-busy className="space-y-3">
          {Array.from({ length: 10 }, (_, index) => (
            <div key={index} className="h-4 animate-pulse bg-white/10" />
          ))}
        </div>
      ) : isError && !facets ? (
        <p role="alert" className="text-xs text-muted">
          Filter options could not be loaded.
        </p>
      ) : (
        GROUPS.filter(
          // Hide a group nothing in the current results belongs to (e.g. genres under "Gift card"),
          // unless something in it is still ticked and needs to be unticked.
          ({ key }) => (facets?.[key] ?? []).length > 0 || filters[key].length > 0,
        ).map(({ key, title }) => (
          <FilterGroup
            key={key}
            title={title}
            options={facets?.[key] ?? []}
            selected={filters[key]}
            onChange={(next) => onChange({ [key]: next })}
          />
        ))
      )}
    </div>
  )
}
