import { ShoppingCart } from 'lucide-react'
import { Link } from 'react-router'
import { signOut, useAuth } from '../../features/auth/hooks'
import { useCart } from '../../features/cart/hooks'
import { SearchBox } from '../search/SearchBox'

// Quick links into the Store. Each one is just a pre-filled filter URL.
const NAV_LINKS = [
  { label: 'Store', to: '/store' },
  { label: 'Cheap games', to: '/store?type=Game&max=15&sort=price_asc' },
  { label: 'Gift cards', to: '/store?type=Gift+card' },
  { label: 'Software', to: '/store?type=Software' },
  { label: 'Steam', to: '/store?platform=Steam' },
  { label: 'Xbox', to: '/store?platform=Xbox' },
  { label: 'PlayStation', to: '/store?platform=PlayStation' },
  { label: 'Nintendo', to: '/store?platform=Nintendo' },
]

export function Header() {
  const { count } = useCart()
  const { isSignedIn, user } = useAuth()

  return (
    // relative + z-30: the search dropdown must paint above the page content under the header.
    <header className="relative z-30">
      <div className="bg-page">
        <div className="page-container flex h-[68px] items-center gap-4 sm:gap-8">
          {/* Text wordmark placeholder instead of the real logo. */}
          <Link to="/" className="text-[28px] font-extrabold lowercase leading-none tracking-tight">
            eneba
          </Link>

          <SearchBox />

          <span className="hidden whitespace-nowrap text-xs font-medium text-white sm:block">
            English <span className="px-1 opacity-60">|</span> EUR
          </span>

          <div className="ml-auto flex items-center gap-4 text-sm font-semibold">
            {isSignedIn ? (
              <>
                <Link to="/orders" className="hidden max-w-32 truncate hover:text-mint sm:block">
                  {user ? user.name : 'My orders'}
                </Link>
                <button type="button" onClick={signOut} className="cursor-pointer hover:text-mint">
                  Sign out
                </button>
              </>
            ) : (
              <Link to="/login" className="hover:text-mint">
                Sign in
              </Link>
            )}

          <Link
            to="/cart"
            aria-label={count > 0 ? `Cart, ${count} ${count === 1 ? 'item' : 'items'}` : 'Cart'}
            className="relative p-1 hover:text-mint"
          >
            <ShoppingCart size={24} aria-hidden />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-cta px-1 text-xs font-extrabold leading-5 text-surface">
                {count}
              </span>
            )}
          </Link>
          </div>
        </div>
      </div>

      <nav aria-label="Main" className="bg-nav">
        <div className="page-container flex h-10 items-center gap-6 overflow-x-auto whitespace-nowrap text-sm font-medium">
          {NAV_LINKS.map((link) => (
            <Link key={link.label} to={link.to} className="hover:text-mint">
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  )
}
