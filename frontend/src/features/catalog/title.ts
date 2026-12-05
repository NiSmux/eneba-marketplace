/**
 * Games and DLC are sold per platform ("Hades (Steam) Key"). Gift cards, software and subscriptions
 * already say what they are ("Xbox Gift Card 25 EUR"), so repeating the platform would only add noise.
 */
export function productTitle(product: { name: string; type: string; platform: string }): string {
  const perPlatform = product.type === 'Game' || product.type === 'DLC'
  return perPlatform ? `${product.name} (${product.platform}) Key` : `${product.name} Key`
}

// Regions the (assumed European) buyer can activate get the mint tint; the rest are highlighted in pink
// so a wrong-region purchase is hard to miss. Real Eneba derives this from the buyer's country.
const ACTIVATABLE_REGIONS = new Set(['Global', 'Europe'])

export function isActivatableRegion(region: string): boolean {
  return ACTIVATABLE_REGIONS.has(region)
}
