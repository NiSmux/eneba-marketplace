import { useAuth } from '../features/auth/hooks'
import { useDocumentTitle } from '../lib/useDocumentTitle'

/** Placeholder behind the sign-in guard; the real order history arrives with checkout (step 4b). */
export function OrdersPage() {
  useDocumentTitle('My orders | Eneba')
  const { user } = useAuth()

  return (
    <div className="page-container py-10">
      <h1 className="text-2xl font-extrabold">My orders</h1>
      <p className="mt-3 text-muted">Signed in as {user?.email}. Your purchases will be listed here once checkout is added.</p>
    </div>
  )
}
