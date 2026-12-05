import { Search } from 'lucide-react'
import { useId, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { SUGGESTION_MIN_CHARS, useSuggestions } from '../../features/search/hooks'
import { formatMoney } from '../../lib/money'
import { useDebouncedValue } from '../../lib/useDebouncedValue'

const DEBOUNCE_MS = 250
const SEE_ALL = 'see-all'

/**
 * The header search: type to get suggestions, Enter (or "See all results") to open the full results
 * on the Store page. Follows the ARIA combobox pattern: focus stays in the input while the arrow keys
 * move a highlighted option, so keyboard and screen-reader users get the same dropdown as mouse users.
 */
export function SearchBox() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const urlQuery = searchParams.get('q') ?? ''

  const [term, setTerm] = useState(urlQuery)
  const [open, setOpen] = useState(false)
  // The highlighted option is stored by key (product id or SEE_ALL), not by position, so when new
  // suggestions arrive and that option is gone the highlight simply disappears: no reset logic needed.
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const listId = useId()

  // Keep the box in sync with the URL when it changes from outside (e.g. "clear search" on the Store
  // page, or leaving the search results). Adjusting state during render avoids an extra effect pass.
  const [syncedUrlQuery, setSyncedUrlQuery] = useState(urlQuery)
  if (urlQuery !== syncedUrlQuery) {
    setSyncedUrlQuery(urlQuery)
    setTerm(urlQuery)
  }

  const trimmed = term.trim()
  const suggestions = useSuggestions(useDebouncedValue(trimmed, DEBOUNCE_MS))
  const items = suggestions.data?.data ?? []

  const long = trimmed.length >= SUGGESTION_MIN_CHARS
  const showPanel = open && long
  // Keys of the selectable rows, in order: every suggestion, then "See all results".
  const keys = [...items.map((product) => String(product.id)), ...(items.length > 0 ? [SEE_ALL] : [])]
  const activeIndex = activeKey === null ? -1 : keys.indexOf(activeKey)
  const optionId = (key: string) => `${listId}-${key}`

  function goToResults() {
    setOpen(false)
    navigate(trimmed ? { pathname: '/store', search: `?q=${encodeURIComponent(trimmed)}` } : '/store')
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const active = items[activeIndex]
    if (active) {
      setOpen(false)
      setTerm('')
      navigate(`/product/${active.slug}`)
      return
    }
    goToResults()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      setOpen(false)
      return
    }
    if ((event.key !== 'ArrowDown' && event.key !== 'ArrowUp') || keys.length === 0) return

    event.preventDefault() // keep the text cursor where it is
    setOpen(true)
    const step = event.key === 'ArrowDown' ? 1 : -1
    // From "nothing highlighted", ArrowDown goes to the first row and ArrowUp to the last.
    const next = activeIndex === -1 ? (step === 1 ? 0 : keys.length - 1) : (activeIndex + step + keys.length) % keys.length
    setActiveKey(keys[next])
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      // Close when focus leaves the whole widget (Tab away or click elsewhere), but not when it
      // moves between the input and the dropdown.
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      className="relative max-w-[460px] flex-1"
    >
      <Search
        aria-hidden
        size={20}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white"
      />
      <input
        type="text"
        role="combobox"
        aria-label="Search"
        aria-expanded={showPanel}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showPanel && activeIndex >= 0 ? optionId(keys[activeIndex]) : undefined}
        value={term}
        onChange={(event) => {
          setTerm(event.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder="Search for games, top-ups and more"
        maxLength={100}
        autoComplete="off"
        enterKeyHint="search"
        className="h-10 w-full border border-white bg-transparent pl-10 pr-3 text-sm font-semibold text-white placeholder:text-subtle"
      />

      {showPanel && (
        <div className="absolute inset-x-0 top-full z-30 mt-1 border border-white/20 bg-surface shadow-xl">
          {suggestions.isError && (
            <p role="status" className="px-4 py-3 text-sm text-muted">
              Search is unavailable right now.
            </p>
          )}
          {!suggestions.isError && suggestions.isPending && (
            <p role="status" className="px-4 py-3 text-sm text-muted">
              Searching…
            </p>
          )}
          {!suggestions.isError && suggestions.data && items.length === 0 && (
            <p role="status" className="px-4 py-3 text-sm text-muted">
              No results for “{trimmed}”
            </p>
          )}

          {items.length > 0 && (
            <ul
              id={listId}
              role="listbox"
              aria-label="Suggestions"
              className={suggestions.isPlaceholderData ? 'opacity-60 transition-opacity' : 'transition-opacity'}
            >
              {items.map((product) => {
                const key = String(product.id)
                return (
                  <li
                    key={key}
                    id={optionId(key)}
                    role="option"
                    aria-selected={key === activeKey}
                    className={key === activeKey ? 'bg-white/10' : 'hover:bg-white/5'}
                  >
                    <Link
                      to={`/product/${product.slug}`}
                      tabIndex={-1}
                      // Keep focus in the input so the dropdown doesn't close before the click lands.
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        setOpen(false)
                        setTerm('')
                      }}
                      className="flex items-center gap-3 px-3 py-2"
                    >
                      <span
                        aria-hidden
                        className="size-9 shrink-0"
                        style={{
                          background: `linear-gradient(160deg, hsl(${product.cover_hue} 70% 42%), hsl(${(product.cover_hue + 40) % 360} 75% 18%))`,
                        }}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold">{product.name}</span>
                        <span className="block truncate text-xs text-muted">
                          {product.platform} · {product.region}
                        </span>
                      </span>
                      <span className="text-sm font-extrabold">
                        {formatMoney(product.from_price_cents, product.currency)}
                      </span>
                    </Link>
                  </li>
                )
              })}

              <li
                id={optionId(SEE_ALL)}
                role="option"
                aria-selected={activeKey === SEE_ALL}
                className={activeKey === SEE_ALL ? 'bg-white/10' : 'hover:bg-white/5'}
              >
                <button
                  type="button"
                  tabIndex={-1}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={goToResults}
                  className="w-full cursor-pointer px-4 py-3 text-left text-sm font-bold text-mint"
                >
                  See all results for “{trimmed}”
                </button>
              </li>
            </ul>
          )}
        </div>
      )}
    </form>
  )
}
