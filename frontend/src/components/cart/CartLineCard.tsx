import { Minus, Plus, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { LOW_STOCK } from '../../features/cart/validation'
import type { LineView } from '../../features/cart/validation'
import { isActivatableRegion, productTitle } from '../../features/catalog/title'
import { formatMoney } from '../../lib/money'

interface CartLineCardProps {
  view: LineView
  onQuantity: (quantity: number) => void
  onRemove: () => void
  onAcknowledgePrice: (priceCents: number) => void
}

/** Small generated cover (no copyrighted art), same gradient as the product cards. */
function Thumbnail({ hue }: { hue: number }) {
  return (
    <span
      aria-hidden
      className="block h-24 w-[72px] shrink-0 sm:h-28 sm:w-20"
      style={{ background: `linear-gradient(160deg, hsl(${hue} 70% 42%), hsl(${(hue + 40) % 360} 75% 18%))` }}
    />
  )
}

export function CartLineCard({ view, onQuantity, onRemove, onAcknowledgePrice }: CartLineCardProps) {
  const { line, offer, status, maxQuantity, priceChange, lineTotalCents } = view
  const product = offer?.product
  const title = product ? productTitle({ name: product.name, type: product.type ?? 'Game', platform: product.platform }) : 'This offer is no longer available'
  const unavailable = status === 'unavailable'
  const removeLabel = `Remove ${product ? product.name : 'this offer'} from the cart`

  return (
    <li data-testid="cart-line" data-status={status} className="bg-surface p-3 sm:p-4">
      <div className="flex gap-3 sm:gap-4">
        {product ? <Thumbnail hue={product.cover_hue} /> : <span aria-hidden className="block h-24 w-[72px] shrink-0 bg-white/10 sm:h-28 sm:w-20" />}

        <div className="min-w-0 flex-1">
          {offer && <p className="text-xs text-muted">Sold by <strong className="text-white">{offer.seller.name}</strong></p>}

          {product ? (
            <Link to={`/product/${product.slug}`} className="mt-0.5 line-clamp-2 font-bold hover:text-mint">{title}</Link>
          ) : (
            <p className="mt-0.5 font-bold text-pink">{title}</p>
          )}

          {product && (
            <p className="mt-0.5 text-xs text-muted">
              {product.platform} · <span className={isActivatableRegion(product.region) ? 'font-bold text-mint' : 'font-bold text-pink'}>{product.region}</span>
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            {!unavailable && offer && (
              <div role="group" aria-label={`Quantity for ${product?.name ?? 'offer'}`} className="inline-flex items-center border border-white/40">
                <button
                  type="button"
                  onClick={() => onQuantity(line.quantity - 1)}
                  disabled={line.quantity <= 1}
                  aria-label="Decrease quantity"
                  className="flex size-9 cursor-pointer items-center justify-center hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus size={16} aria-hidden />
                </button>
                <output aria-label="Quantity" className="w-9 text-center text-sm font-extrabold">{line.quantity}</output>
                <button
                  type="button"
                  onClick={() => onQuantity(line.quantity + 1)}
                  disabled={line.quantity >= maxQuantity}
                  aria-label="Increase quantity"
                  className="flex size-9 cursor-pointer items-center justify-center hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus size={16} aria-hidden />
                </button>
              </div>
            )}

            {offer && !unavailable && offer.stock <= LOW_STOCK && <span className="text-xs font-bold text-pink">Only {offer.stock} left</span>}
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end justify-between">
          <div className="text-right">
            {!unavailable && offer ? (
              <>
                <p data-testid="line-total" className="text-lg font-extrabold">{formatMoney(lineTotalCents, offer.currency)}</p>
                {line.quantity > 1 && <p className="text-xs text-muted">{formatMoney(offer.price_cents, offer.currency)} each</p>}
              </>
            ) : (
              <p className="text-sm font-bold text-muted line-through">{line.priceCents > 0 ? formatMoney(line.priceCents) : ''}</p>
            )}
          </div>
          <button type="button" onClick={onRemove} aria-label={removeLabel} className="cursor-pointer p-2 text-muted hover:text-pink">
            <Trash2 size={18} aria-hidden />
          </button>
        </div>
      </div>

      {/* Messages: what changed since the buyer added this, and what they can do about it. */}
      {priceChange && offer && !unavailable && (
        <p role="status" className="mt-3 flex flex-wrap items-center gap-x-3 border border-cta/60 bg-cta/10 px-3 py-2 text-sm">
          <span>
            Price changed from <strong>{formatMoney(priceChange.from, offer.currency)}</strong> to <strong>{formatMoney(priceChange.to, offer.currency)}</strong>.
          </span>
          <button type="button" onClick={() => onAcknowledgePrice(priceChange.to)} className="cursor-pointer font-bold text-mint underline">
            Got it
          </button>
        </p>
      )}

      {status === 'limited' && offer && (
        <p role="alert" className="mt-3 flex flex-wrap items-center gap-x-3 border border-pink/70 bg-pink/10 px-3 py-2 text-sm">
          <span>Only <strong>{offer.stock}</strong> left, but you have {line.quantity} in your cart.</span>
          <button type="button" onClick={() => onQuantity(maxQuantity)} className="cursor-pointer font-bold text-mint underline">
            Set to {maxQuantity}
          </button>
        </p>
      )}

      {unavailable && (
        <p role="alert" className="mt-3 flex flex-wrap items-center gap-x-3 border border-pink/70 bg-pink/10 px-3 py-2 text-sm">
          <span>{offer ? 'Sold out.' : 'This offer is no longer available.'} Remove it to continue.</span>
          <button type="button" onClick={onRemove} className="cursor-pointer font-bold text-mint underline">Remove</button>
          {(product?.slug || line.slug) && (
            <Link to={`/product/${product?.slug ?? line.slug}`} className="font-bold text-mint underline">See other offers</Link>
          )}
        </p>
      )}
    </li>
  )
}
