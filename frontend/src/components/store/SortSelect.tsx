import { ArrowUpDown, ChevronDown } from 'lucide-react'
import { SORT_OPTIONS } from '../../features/catalog/params'
import type { SortKey } from '../../features/catalog/types'

interface SortSelectProps {
  value: SortKey
  onChange: (value: SortKey) => void
}

/** A native <select>: free keyboard support, screen-reader semantics and a mobile-friendly picker. */
export function SortSelect({ value, onChange }: SortSelectProps) {
  return (
    <label className="relative flex items-center gap-2 text-sm font-bold">
      <ArrowUpDown aria-hidden size={16} />
      <span className="sr-only">Sort by</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as SortKey)}
        className="cursor-pointer appearance-none bg-transparent pr-6 font-bold"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value} className="bg-surface">
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden size={16} className="pointer-events-none absolute right-0" />
    </label>
  )
}
