export type PageItem = number | 'ellipsis'

/** How many pages to show on each side of the current one. */
export const PAGE_WINDOW = 2

/**
 * Which page buttons to render: always the first and last page, plus PAGE_WINDOW pages on each
 * side of the current one, with an 'ellipsis' wherever pages are skipped.
 *
 *   page 5 of 50  ->  1 … 3 4 5 6 7 … 50
 *   page 1 of 50  ->  1 2 3 … 50
 *   page 4 of 50  ->  1 2 3 4 5 6 … 50
 *   page 3 of 5   ->  1 2 3 4 5
 *
 * An ellipsis stands in for one skipped page just as for many, so the row never changes
 * meaning depending on the page count.
 */
export function pageItems(current: number, last: number, window: number = PAGE_WINDOW): PageItem[] {
  const lastPage = Math.max(1, last)
  const page = Math.min(Math.max(1, current), lastPage)

  const shown = new Set<number>([1, lastPage])
  for (let offset = -window; offset <= window; offset++) {
    const candidate = page + offset
    if (candidate >= 1 && candidate <= lastPage) shown.add(candidate)
  }

  const sorted = [...shown].sort((a, b) => a - b)
  const items: PageItem[] = []
  sorted.forEach((value, index) => {
    const previous = sorted[index - 1]
    if (previous !== undefined && value - previous > 1) items.push('ellipsis')
    items.push(value)
  })
  return items
}
