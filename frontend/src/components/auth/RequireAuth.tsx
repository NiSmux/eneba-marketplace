import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../../features/auth/hooks'

/**
 * Route guard: signed-out visitors are sent to /login and brought back here afterwards.
 * (The API enforces the same rule; this only avoids showing pages that would just fail.)
 */
export function RequireAuth() {
  const { isSignedIn, isChecking } = useAuth()
  const location = useLocation()

  if (!isSignedIn) {
    const next = location.pathname + location.search
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />
  }

  if (isChecking) {
    return (
      <div className="page-container py-10">
        <div aria-busy="true" aria-label="Checking your session" className="h-40 animate-pulse bg-surface" />
      </div>
    )
  }

  return <Outlet />
}
