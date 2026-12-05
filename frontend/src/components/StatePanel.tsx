import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface StatePanelProps {
  title: string
  message: string
  action?: ReactNode
}

/** Shared look for empty and error states. */
export function StatePanel({ title, message, action }: StatePanelProps) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 bg-surface px-6 py-16 text-center">
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="max-w-md text-sm text-muted">{message}</p>
      {action}
    </div>
  )
}

export function PrimaryButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className="mt-2 cursor-pointer bg-cta px-6 py-2.5 text-sm font-bold text-surface hover:brightness-95"
    />
  )
}
