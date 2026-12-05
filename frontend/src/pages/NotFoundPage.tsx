import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="page-container py-16">
      <h1 className="text-2xl font-extrabold">Page not found</h1>
      <p className="mt-3 text-muted">The page you are looking for does not exist.</p>
      <Link to="/store" className="mt-6 inline-block font-bold text-mint underline">
        Go to the store
      </Link>
    </div>
  )
}
