import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

interface State {
  error: Error | null
}

/**
 * Last line of defence: if a component throws while rendering, React would unmount the whole app and
 * leave a blank page. This shows what happened instead, with a way to recover.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Render error:', error, info.componentStack)
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    return (
      <div role="alert" className="page-container py-16">
        <h1 className="text-2xl font-extrabold">Something went wrong</h1>
        <p className="mt-2 text-muted">This page could not be displayed. Reloading usually fixes it.</p>
        <pre className="mt-4 overflow-x-auto bg-surface p-3 text-xs text-pink">{error.message}</pre>
        <div className="mt-6 flex gap-3">
          <button type="button" onClick={() => window.location.reload()} className="cursor-pointer bg-cta px-6 py-2.5 text-sm font-bold text-surface">
            Reload page
          </button>
          <a href="/" className="border border-white/60 px-6 py-2.5 text-sm font-bold">Go to the homepage</a>
        </div>
      </div>
    )
  }
}
