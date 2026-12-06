import { Globe, KeyRound, Monitor, Zap } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ProductDetail } from '../../features/product/types'

// Where each platform's keys are redeemed. Anything else gets a generic wording.
const ACTIVATION_APP: Record<string, string> = {
  Steam: 'the Steam client',
  'Epic Games': 'the Epic Games Launcher',
  'EA App': 'the EA app',
  Xbox: 'your Xbox console or the Xbox app',
  PlayStation: 'the PlayStation Store',
  Nintendo: 'the Nintendo eShop',
  Microsoft: 'your Microsoft account',
}

/** The 2x2 "what exactly am I buying" grid, generated from the product's platform and region. */
export function InfoGrid({ product }: { product: Pick<ProductDetail, 'platform' | 'region'> }) {
  const worldwide = product.region === 'Global'

  return (
    <ul aria-label="Key information" className="grid grid-cols-2 gap-2 sm:gap-3">
      <Cell icon={<Globe size={22} aria-hidden />} title={worldwide ? 'Region free' : product.region}>
        {worldwide ? 'Can be activated in any country.' : `Can only be activated in the ${product.region} region.`}
      </Cell>
      <Cell icon={<Monitor size={22} aria-hidden />} title={`Activates on ${product.platform}`}>
        Redeem it in {ACTIVATION_APP[product.platform] ?? 'the platform’s app or website'}.
      </Cell>
      <Cell icon={<KeyRound size={22} aria-hidden />} title="Digital key">
        You get a code, nothing is shipped.
      </Cell>
      <Cell icon={<Zap size={22} aria-hidden />} title="Instant delivery">
        Your key appears right after payment.
      </Cell>
    </ul>
  )
}

function Cell({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className="flex flex-col items-start gap-2 bg-surface p-3 sm:flex-row sm:gap-3 sm:p-4">
      <span className="mt-0.5 text-mint">{icon}</span>
      <span>
        <span className="block text-sm font-extrabold">{title}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-muted">{children}</span>
      </span>
    </li>
  )
}
