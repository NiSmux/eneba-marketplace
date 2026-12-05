import { useEffect, useState } from 'react'
import { centsToEuros, eurosToCents } from '../../lib/money'

interface PriceRangeProps {
  /** Applied bounds, straight from the URL. */
  minCents: number | null
  maxCents: number | null
  /** Cheapest and priciest "from" price in the current result set, shown as placeholders. */
  rangeMinCents: number | null
  rangeMaxCents: number | null
  /** Must be referentially stable (useCallback), because the debounce effect depends on it. */
  onChange: (minCents: number | null, maxCents: number | null) => void
}

const DEBOUNCE_MS = 500

function toDraft(cents: number | null): string {
  return cents === null ? '' : centsToEuros(cents)
}

function placeholderFor(cents: number | null, fallback: string): string {
  return cents === null ? fallback : String(Math.floor(cents / 100))
}

/**
 * Two euro inputs. The text the user types lives in local `draft` state so typing is never
 * interrupted; the URL (and with it the API request) is only updated 500ms after they stop.
 */
export function PriceRange({
  minCents,
  maxCents,
  rangeMinCents,
  rangeMaxCents,
  onChange,
}: PriceRangeProps) {
  const [draft, setDraft] = useState({ min: toDraft(minCents), max: toDraft(maxCents) })
  const [synced, setSynced] = useState({ minCents, maxCents })

  // The URL is the source of truth. If it changed from outside (Back button, "Clear filters"),
  // pull the new value into the draft. If it changed because of our own debounced commit, the
  // draft already parses to that value, so we leave the text alone (no "5." -> "5" jumping).
  if (synced.minCents !== minCents || synced.maxCents !== maxCents) {
    setSynced({ minCents, maxCents })
    setDraft({
      min: eurosToCents(draft.min) === minCents ? draft.min : toDraft(minCents),
      max: eurosToCents(draft.max) === maxCents ? draft.max : toDraft(maxCents),
    })
  }

  const draftMin = eurosToCents(draft.min)
  const draftMax = eurosToCents(draft.max)
  const invalid = draftMin !== null && draftMax !== null && draftMin > draftMax

  useEffect(() => {
    if (invalid) return // wait until the range makes sense; the API rejects min > max
    if (draftMin === minCents && draftMax === maxCents) return // nothing new to commit

    const timer = setTimeout(() => onChange(draftMin, draftMax), DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [draftMin, draftMax, invalid, minCents, maxCents, onChange])

  function handleInput(field: 'min' | 'max', value: string) {
    // Up to 5 integer digits and 2 decimals; ignore every other keystroke.
    if (!/^\d{0,5}(\.\d{0,2})?$/.test(value)) return
    setDraft((current) => ({ ...current, [field]: value }))
  }

  const inputClass = `h-10 w-full min-w-0 bg-page px-3 text-sm font-semibold text-white placeholder:text-subtle ${
    invalid ? 'outline outline-2 outline-pink' : ''
  }`

  return (
    <div>
      <div className="flex items-center gap-2">
        <input
          inputMode="decimal"
          aria-label="Minimum price in euros"
          placeholder={placeholderFor(rangeMinCents, 'Min')}
          value={draft.min}
          onChange={(event) => handleInput('min', event.target.value)}
          className={inputClass}
        />
        <span aria-hidden>-</span>
        <input
          inputMode="decimal"
          aria-label="Maximum price in euros"
          placeholder={placeholderFor(rangeMaxCents, 'Max')}
          value={draft.max}
          onChange={(event) => handleInput('max', event.target.value)}
          className={inputClass}
        />
      </div>
      {invalid && <p className="mt-1 text-xs text-pink">Minimum is higher than maximum.</p>}
    </div>
  )
}
