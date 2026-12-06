import type { Product } from '../catalog/types'

export interface Seller {
  id: number
  name: string
  /** 0-5 with one decimal. */
  rating: number
  sales_count: number
}

export interface Offer {
  id: number
  price_cents: number
  currency: string
  /** Unsold keys left for this offer. */
  stock: number
  seller: Seller
}

export interface SystemRequirements {
  processor: string
  memory: string
  graphics: string
  storage: string
}

export interface ActivationGuide {
  title: string
  steps: string[]
  note: string
}

export interface ProductDetail {
  id: number
  slug: string
  name: string
  type: string
  platform: string
  region: string
  genre: string | null
  publisher: string | null
  /** null when languages don't apply (gift cards, subscriptions). */
  languages: string[] | null
  /** PC games only. */
  system_requirements: SystemRequirements | null
  activation_guide: ActivationGuide
  description: string
  cover_hue: number
  release_date: string | null
  operating_systems: string[]
  currency: string
  /** null when no offer is in stock. */
  from_price_cents: number | null
  /** In-stock offers first (cheapest first), sold-out ones last. */
  offers: Offer[]
  /** Other platform/region versions of this game, then similar products. */
  related: Product[]
}

/** An offer as returned for the cart: includes the product it belongs to. */
export interface CartOffer extends Offer {
  product: {
    id: number
    slug: string
    name: string
    type?: string
    platform: string
    region: string
    cover_hue: number
  }
}
