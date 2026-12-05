/** Placeholder cards shown on the very first load, before any data exists. */
export function ProductGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div aria-busy aria-label="Loading products" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="bg-surface">
          <div className="aspect-[3/4] animate-pulse bg-white/10" />
          <div className="space-y-2 p-3">
            <div className="h-3 animate-pulse bg-white/10" />
            <div className="h-3 w-1/2 animate-pulse bg-white/10" />
            <div className="h-6 w-2/3 animate-pulse bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  )
}
