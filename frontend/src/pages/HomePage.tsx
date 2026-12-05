import { BestSellers } from '../components/home/BestSellers'
import { Deals } from '../components/home/Deals'
import { HeroBanners } from '../components/home/HeroBanners'
import { useDocumentTitle } from '../lib/useDocumentTitle'

/** Three blocks, each loading from its own endpoint and failing on its own. */
export function HomePage() {
  useDocumentTitle('Eneba | Buy games, gift cards & software at the best prices')

  return (
    <>
      <HeroBanners />
      <BestSellers />
      <Deals />
    </>
  )
}
