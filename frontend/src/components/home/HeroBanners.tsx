import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { useBanners } from '../../features/home/hooks'
import { BlockError } from './BlockState'

/** Hero banner block. Shows one banner at a time with arrows and dots (no auto-advance: nothing moves by itself). */
export function HeroBanners() {
  const { data: banners, isPending, isError, error, refetch } = useBanners()
  const [index, setIndex] = useState(0)

  if (isPending) {
    return <div className="page-container pt-6"><div aria-busy="true" aria-label="Loading banners" className="h-56 animate-pulse bg-surface sm:h-72" /></div>
  }
  if (isError) {
    return <div className="page-container pt-6"><BlockError message={error.message} onRetry={() => void refetch()} /></div>
  }
  if (banners.length === 0) return null // no active banners: the block simply isn't shown

  const current = Math.min(index, banners.length - 1)
  const banner = banners[current]
  const go = (step: number) => setIndex((current + step + banners.length) % banners.length)

  return (
    <section aria-roledescription="carousel" aria-label="Featured" className="page-container pt-6">
      <div
        className="relative flex h-56 items-center overflow-hidden px-6 sm:h-72 sm:px-14"
        style={{
          background: [
            `radial-gradient(70% 120% at 85% 20%, hsl(${banner.hue} 85% 55% / 0.65), transparent 70%)`,
            `linear-gradient(120deg, hsl(${banner.hue} 70% 30%), hsl(${(banner.hue + 40) % 360} 75% 14%))`,
          ].join(', '),
        }}
      >
        <div aria-hidden className="absolute -right-16 -top-16 size-64 rounded-full bg-white/10" />
        <div aria-hidden className="absolute -bottom-24 right-40 size-64 rounded-full bg-black/15" />

        <div aria-live="polite" className="relative max-w-xl">
          <h2 className="text-2xl font-extrabold leading-tight sm:text-4xl">{banner.title}</h2>
          <p className="mt-2 text-sm text-muted sm:text-base">{banner.subtitle}</p>
          <Link to={banner.link} className="mt-5 inline-block bg-cta px-6 py-2.5 text-sm font-bold text-surface hover:brightness-95">
            {banner.cta_label}
          </Link>
        </div>

        {banners.length > 1 && (
          <>
            <button type="button" aria-label="Previous banner" onClick={() => go(-1)} className="absolute left-1 top-1/2 hidden -translate-y-1/2 cursor-pointer p-2 hover:text-mint sm:block">
              <ChevronLeft size={32} aria-hidden />
            </button>
            <button type="button" aria-label="Next banner" onClick={() => go(1)} className="absolute right-1 top-1/2 hidden -translate-y-1/2 cursor-pointer p-2 hover:text-mint sm:block">
              <ChevronRight size={32} aria-hidden />
            </button>
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
              {banners.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  aria-label={`Banner ${i + 1} of ${banners.length}`}
                  aria-current={i === current}
                  onClick={() => setIndex(i)}
                  className={`size-2.5 cursor-pointer rounded-full ${i === current ? 'bg-white' : 'bg-white/40 hover:bg-white/70'}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
