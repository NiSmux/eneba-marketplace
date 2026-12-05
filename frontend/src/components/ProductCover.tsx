import { Gamepad2 } from 'lucide-react'

interface ProductCoverProps {
  name: string
  hue: number
  platform: string
}

/**
 * Generated placeholder cover art (we don't ship copyrighted game covers).
 * The gradient is derived from the product's `cover_hue`, so every game keeps its own color.
 */
export function ProductCover({ name, hue, platform }: ProductCoverProps) {
  const background = [
    `radial-gradient(120% 90% at 20% 0%, hsl(${hue} 85% 58%) 0%, transparent 62%)`,
    `linear-gradient(160deg, hsl(${hue} 70% 38%), hsl(${(hue + 40) % 360} 75% 16%))`,
  ].join(', ')

  return (
    // Decorative: the product name is already announced by the card's heading.
    <div aria-hidden className="relative aspect-[3/4] overflow-hidden" style={{ background }}>
      <div className="absolute -right-8 -top-8 size-32 rounded-full bg-white/10" />
      <div className="absolute -bottom-10 -left-6 size-40 rounded-full bg-black/15" />

      <p className="absolute inset-0 flex items-center justify-center p-4 text-center text-lg font-extrabold uppercase leading-tight tracking-wide text-white drop-shadow-md">
        <span className="line-clamp-4">{name}</span>
      </p>

      <div className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-linear-to-t from-black/80 to-transparent px-3 pb-2 pt-6 text-xs font-semibold">
        <Gamepad2 size={14} />
        {platform}
      </div>
    </div>
  )
}
