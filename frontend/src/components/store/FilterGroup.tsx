import { Check, ChevronDown, ChevronUp, Search, X } from 'lucide-react'
import { useId, useState } from 'react'
import type { FacetValue } from '../../features/catalog/types'

interface FilterGroupProps {
  title: string
  options: FacetValue[]
  selected: string[]
  onChange: (next: string[]) => void
  /**
   * A list with MORE options than this is "long": it shows only this many at first (with a
   * "N more" toggle) and gets a search box. Shorter lists show everything and no search box.
   */
  limit?: number
}

/** A collapsible list of checkboxes with per-option counts (e.g. "Steam  120"). */
export function FilterGroup({ title, options, selected, onChange, limit = 8 }: FilterGroupProps) {
  const [open, setOpen] = useState(true)
  const [expanded, setExpanded] = useState(false)
  const [term, setTerm] = useState('')
  const panelId = useId()

  // A ticked value can have 0 matches under the other filters and so be missing from `options`.
  // Keep it in the list, otherwise the user could never untick it.
  const missing = selected
    .filter((value) => !options.some((option) => option.value === value))
    .map((value) => ({ value, count: 0 }))
  const all = [...options, ...missing]

  // The search box depends on the CURRENT list length, so it appears and disappears as other
  // filters shrink or grow this list. A term typed earlier is ignored while the box is hidden.
  const searchable = all.length > limit
  const query = searchable ? term.trim().toLowerCase() : ''
  const searching = query !== ''

  let visible: FacetValue[]
  if (searching) {
    // Search looks through every option, not just the ones shown before "N more".
    visible = all.filter((option) => option.value.toLowerCase().includes(query))
  } else if (expanded) {
    visible = all
  } else {
    // Ticked options always stay visible, even beyond the limit.
    visible = all.filter((option, index) => index < limit || selected.includes(option.value))
  }
  const hiddenCount = all.length - visible.length

  function toggle(value: string) {
    onChange(selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value])
  }

  return (
    <section>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((current) => !current)}
        className="flex w-full cursor-pointer items-center justify-between text-left text-sm font-bold"
      >
        {title}
        {open ? <ChevronUp size={16} aria-hidden /> : <ChevronDown size={16} aria-hidden />}
      </button>

      {open && (
        <div id={panelId} className="mt-2">
          {searchable && (
            <div className="relative mb-2">
              <input
                type="text"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') setTerm('')
                }}
                aria-label={`Search ${title.toLowerCase()}`}
                placeholder="Search"
                autoComplete="off"
                className="h-9 w-full bg-page pl-3 pr-9 text-sm font-semibold text-white placeholder:text-subtle"
              />
              {term ? (
                <button
                  type="button"
                  aria-label={`Clear ${title.toLowerCase()} search`}
                  onClick={() => setTerm('')}
                  className="absolute right-2 top-1/2 grid size-6 -translate-y-1/2 cursor-pointer place-items-center"
                >
                  <X size={16} aria-hidden />
                </button>
              ) : (
                <Search
                  size={16}
                  aria-hidden
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-subtle"
                />
              )}
            </div>
          )}

          {all.length === 0 && <p className="py-1 text-xs text-subtle">No options</p>}
          {searching && visible.length === 0 && (
            <p role="status" className="py-1 text-xs text-subtle">
              No matches for “{term.trim()}”
            </p>
          )}

          <ul>
            {visible.map((option) => {
              const checked = selected.includes(option.value)
              return (
                <li key={option.value}>
                  <label className="flex cursor-pointer items-center gap-3 py-1.5 text-sm">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(option.value)}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden
                      className="grid size-4 shrink-0 place-items-center border border-white/70 peer-checked:border-mint peer-checked:bg-mint peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-mint"
                    >
                      {checked && <Check size={12} strokeWidth={3} className="text-surface" />}
                    </span>
                    <span className="flex-1 font-medium">{option.value}</span>
                    <span className="text-xs text-muted">{option.count}</span>
                  </label>
                </li>
              )
            })}
          </ul>

          {searchable && !searching && (hiddenCount > 0 || expanded) && (
            <button
              type="button"
              onClick={() => setExpanded((current) => !current)}
              className="mt-1 flex cursor-pointer items-center gap-1 text-xs font-bold text-mint"
            >
              {expanded ? 'Show less' : `${hiddenCount} more`}
              {expanded ? <ChevronUp size={14} aria-hidden /> : <ChevronDown size={14} aria-hidden />}
            </button>
          )}
        </div>
      )}
    </section>
  )
}
