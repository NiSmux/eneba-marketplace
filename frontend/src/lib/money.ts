const formatters = new Map<string, Intl.NumberFormat>()

/** The API sends money as integer cents; this is the only place that turns it into text. */
export function formatMoney(cents: number, currency = 'EUR'): string {
  let formatter = formatters.get(currency)
  if (!formatter) {
    formatter = new Intl.NumberFormat('en-IE', { style: 'currency', currency })
    formatters.set(currency, formatter)
  }
  return formatter.format(cents / 100)
}

/** "12.5" -> 1250. Returns null for empty or invalid input. */
export function eurosToCents(text: string | null | undefined): number | null {
  if (text === null || text === undefined) return null
  const trimmed = text.trim()
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(trimmed)) return null
  return Math.round(Number(trimmed) * 100)
}

/** 1250 -> "12.5", 1000 -> "10". Used for URLs and input fields. */
export function centsToEuros(cents: number): string {
  return String(cents / 100)
}
