import type { ReactNode } from 'react'
import { PrimaryButton } from '../StatePanel'

interface BlockProps {
  title: string
  /** Optional link/action shown at the right of the heading. */
  action?: ReactNode
  children: ReactNode
}

/** Common frame for a homepage block: heading + content. */
export function HomeBlock({ title, action, children }: BlockProps) {
  return (
    <section aria-label={title} className="page-container py-8">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="text-xl font-extrabold sm:text-2xl">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

/** A block that failed to load. It only affects itself: the rest of the homepage keeps working. */
export function BlockError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-2 bg-surface px-6 py-10 text-center">
      <p className="text-sm text-muted">{message}</p>
      <PrimaryButton onClick={onRetry}>Try again</PrimaryButton>
    </div>
  )
}

export function ProductRowSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading" className="grid animate-pulse grid-cols-2 gap-4 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="aspect-[3/5] bg-surface" />
      ))}
    </div>
  )
}
