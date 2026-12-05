import { ChevronLeft, ChevronRight } from 'lucide-react'
import { pageItems } from '../../lib/pagination'

interface PaginationProps {
  page: number
  lastPage: number
  onPage: (page: number) => void
}

const buttonClass =
  'grid size-9 cursor-pointer place-items-center text-sm font-bold disabled:cursor-default disabled:opacity-40'

export function Pagination({ page, lastPage, onPage }: PaginationProps) {
  if (lastPage <= 1) return null

  return (
    <nav aria-label="Pagination" className="mt-8 flex flex-wrap items-center justify-center gap-1">
      <button
        type="button"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
        className={`${buttonClass} border border-white/60`}
      >
        <ChevronLeft size={18} />
      </button>

      {pageItems(page, lastPage).map((item, index) =>
        item === 'ellipsis' ? (
          <span key={`ellipsis-${index}`} aria-hidden className="grid size-9 place-items-center text-sm">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-label={`Page ${item}`}
            aria-current={item === page ? 'page' : undefined}
            onClick={() => onPage(item)}
            className={`${buttonClass} ${item === page ? 'bg-mint text-surface' : 'hover:bg-white/10'}`}
          >
            {item}
          </button>
        ),
      )}

      <button
        type="button"
        aria-label="Next page"
        disabled={page >= lastPage}
        onClick={() => onPage(page + 1)}
        className={`${buttonClass} border border-white/60`}
      >
        <ChevronRight size={18} />
      </button>
    </nav>
  )
}
