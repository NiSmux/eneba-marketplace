import type { Product } from '../catalog/types'

export interface Banner {
  id: number
  title: string
  subtitle: string
  cta_label: string
  /** A path inside the app, e.g. "/store?type=Gift+card". */
  link: string
  hue: number
}

export interface BestSeller extends Product {
  rank: number
}

export interface Deal extends Product {
  average_price_cents: number
  savings_percent: number
}
