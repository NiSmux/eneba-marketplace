import { useId } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router'
import { ApiError } from '../../lib/api'

export interface FieldSpec {
  name: string
  label: string
  type: 'text' | 'email' | 'password'
  autoComplete: string
}

interface AuthFormProps {
  title: string
  submitLabel: string
  fields: FieldSpec[]
  onSubmit: (values: Record<string, string>) => void
  pending: boolean
  error: Error | null
  footer: { text: string; linkLabel: string; to: string }
}

/** Shared sign-in / sign-up form: server validation errors are shown under the field they belong to. */
export function AuthForm({ title, submitLabel, fields, onSubmit, pending, error, footer }: AuthFormProps) {
  const id = useId()
  const fieldErrors = error instanceof ApiError ? (error.errors ?? {}) : {}
  // Anything that isn't a per-field validation error (rate limit, network, 500) is shown above the button.
  const generalError = error && Object.keys(fieldErrors).length === 0 ? error.message : null

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    onSubmit(Object.fromEntries(fields.map((f) => [f.name, String(data.get(f.name) ?? '')])))
  }

  return (
    <div className="page-container flex justify-center py-10">
      <form onSubmit={handleSubmit} noValidate className="w-full max-w-md bg-surface p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold">{title}</h1>

        <div className="mt-6 space-y-4">
          {fields.map((field) => {
            const message = fieldErrors[field.name]?.[0]
            const inputId = `${id}-${field.name}`
            return (
              <div key={field.name}>
                <label htmlFor={inputId} className="mb-1 block text-sm font-semibold">
                  {field.label}
                </label>
                <input
                  id={inputId}
                  name={field.name}
                  type={field.type}
                  autoComplete={field.autoComplete}
                  required
                  aria-invalid={message ? true : undefined}
                  aria-describedby={message ? `${inputId}-error` : undefined}
                  className="h-11 w-full border border-white/40 bg-transparent px-3 text-sm font-semibold placeholder:text-subtle"
                />
                {message && (
                  <p id={`${inputId}-error`} role="alert" className="mt-1 text-sm font-semibold text-pink">
                    {message}
                  </p>
                )}
              </div>
            )
          })}
        </div>

        {generalError && (
          <p role="alert" className="mt-4 text-sm font-semibold text-pink">
            {generalError}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="mt-6 w-full cursor-pointer bg-cta px-6 py-3 text-sm font-bold text-surface hover:brightness-95 disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? 'Please wait…' : submitLabel}
        </button>

        <p className="mt-5 text-center text-sm text-muted">
          {footer.text}{' '}
          <Link to={footer.to} className="font-bold text-mint hover:underline">
            {footer.linkLabel}
          </Link>
        </p>
      </form>
    </div>
  )
}
