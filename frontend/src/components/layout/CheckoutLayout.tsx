import { Check } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router'
import { Footer } from './Footer'

const STEPS = [
  { label: 'Cart', path: '/cart' },
  { label: 'Payment', path: '/checkout' },
  { label: 'Receive key', path: '/checkout/success' },
]

/** Which step the current URL belongs to (0-based). */
function currentStep(pathname: string): number {
  if (pathname.startsWith('/checkout/success')) return 2
  if (pathname.startsWith('/checkout')) return 1
  return 0
}

/**
 * Header for the buying flow: just the logo and a 3-step progress, no search or navigation, so
 * nothing pulls the buyer away between the cart and their keys.
 */
export function CheckoutLayout() {
  const step = currentStep(useLocation().pathname)

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-page">
        <div className="page-container flex h-[68px] items-center justify-between gap-4">
          <Link to="/" className="text-[28px] font-extrabold lowercase leading-none tracking-tight">
            eneba
          </Link>

          <ol aria-label="Checkout progress" className="flex items-center gap-2 text-xs font-bold sm:gap-3 sm:text-sm">
            {STEPS.map((item, index) => {
              const done = index < step
              const active = index === step
              return (
                <li key={item.label} aria-current={active ? 'step' : undefined} className="flex items-center gap-2 sm:gap-3">
                  {index > 0 && <span aria-hidden className="h-px w-3 bg-white/40 sm:w-8" />}
                  <span className={`flex items-center gap-1.5 ${active ? 'text-white' : done ? 'text-mint' : 'text-subtle'}`}>
                    <span
                      aria-hidden
                      className={`flex size-6 items-center justify-center rounded-full border text-xs ${active ? 'border-cta bg-cta text-surface' : done ? 'border-mint bg-mint text-surface' : 'border-subtle'}`}
                    >
                      {done ? <Check size={14} /> : index + 1}
                    </span>
                    <span className={active ? '' : 'hidden sm:inline'}>{item.label}</span>
                  </span>
                </li>
              )
            })}
          </ol>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
