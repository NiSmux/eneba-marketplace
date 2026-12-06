export interface OrderItem {
  id: number
  product_name: string
  product_slug: string | null
  product_type: string
  platform: string
  region: string
  seller_name: string
  unit_price_cents: number
  quantity: number
  /** The delivered keys (one per unit). Only filled on order detail / checkout responses; empty in the history list. */
  keys: string[]
}

export interface Order {
  id: number
  status: string
  total_cents: number
  currency: string
  created_at: string
  items: OrderItem[]
}

export interface CheckoutInput {
  items: { offer_id: number; quantity: number }[]
  card_name: string
  card_number: string
  card_expiry: string
  card_cvc: string
}
