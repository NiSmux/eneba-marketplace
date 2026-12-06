const formatter = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

export function formatDateTime(iso: string): string {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '' : formatter.format(date)
}

const dayFormatter = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' })

/** "2016-01-30" -> "30 Jan 2016". The time is pinned to noon so no timezone can shift the day. */
export function formatDay(isoDate: string): string {
  const date = new Date(`${isoDate}T12:00:00`)
  return Number.isNaN(date.getTime()) ? isoDate : dayFormatter.format(date)
}
