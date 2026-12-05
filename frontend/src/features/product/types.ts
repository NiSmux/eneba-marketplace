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

export interface ProductDetail {
  id: number
  slug: string
  name: string
  type: string
  platform: string
  region: string
  genre: string | null
  description: string
  cover_hue: number
  release_date: string | null
  operating_systems: string[]
  currency: string
  /** null when no offer is in stock. */
  from_price_cents: number | null
  /** In-stock offers, cheapest first. */
  offers: Offer[]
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
