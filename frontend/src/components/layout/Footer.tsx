import { Link } from 'react-router'

export function Footer() {
  return (
    <footer className="mt-16 bg-footer py-10 text-sm text-muted">
      <div className="page-container flex flex-col gap-3">
        <Link to="/" className="text-2xl font-extrabold lowercase leading-none text-white">
          eneba
        </Link>
        <p className="max-w-2xl">
          A demo marketplace built for an internship assignment. It is not affiliated with Eneba:
          all sellers, prices and game keys are generated sample data and nothing here can be
          bought.
        </p>
      </div>
    </footer>
  )
}
