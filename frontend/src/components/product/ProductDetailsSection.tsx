import type { ProductDetail } from '../../features/product/types'
import { formatDay } from '../../lib/formatDate'
import { Tabs } from './Tabs'
import type { TabSpec } from './Tabs'

const chip = 'bg-white/10 px-3 py-1 text-xs font-bold'

/** Chips + tabs (description, activation guide, PC system requirements) + "Other details". */
export function ProductDetailsSection({ product }: { product: ProductDetail }) {
  const tabs: TabSpec[] = [
    {
      id: 'description',
      label: 'Description',
      content: <p className="max-w-3xl text-sm leading-relaxed text-muted">{product.description}</p>,
    },
    {
      id: 'activation',
      label: 'Activation guide',
      content: (
        <div className="max-w-3xl">
          <h3 className="font-bold">{product.activation_guide.title}</h3>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted">
            {product.activation_guide.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="mt-4 text-sm font-semibold text-mint">{product.activation_guide.note}</p>
        </div>
      ),
    },
  ]

  if (product.system_requirements) {
    const req = product.system_requirements
    tabs.push({
      id: 'requirements',
      label: 'System requirements',
      content: (
        <div className="max-w-3xl">
          <h3 className="font-bold">Minimum requirements</h3>
          <dl className="mt-3 grid grid-cols-[max-content_1fr] gap-x-8 gap-y-2 text-sm">
            <dt className="text-subtle">Processor</dt>
            <dd className="font-semibold">{req.processor}</dd>
            <dt className="text-subtle">Memory</dt>
            <dd className="font-semibold">{req.memory}</dd>
            <dt className="text-subtle">Graphics</dt>
            <dd className="font-semibold">{req.graphics}</dd>
            <dt className="text-subtle">Storage</dt>
            <dd className="font-semibold">{req.storage}</dd>
          </dl>
        </div>
      ),
    })
  }

  // Rows with no value are left out rather than shown as "-".
  const details: [string, string | null][] = [
    ['Release date', product.release_date ? formatDay(product.release_date) : null],
    ['Platform', product.platform],
    ['Region', product.region],
    ['Type', product.type],
    ['Publisher', product.publisher],
    ['Languages', product.languages && product.languages.length > 0 ? product.languages.join(', ') : null],
  ]

  return (
    <section aria-labelledby="details-heading">
      <h2 id="details-heading" className="text-xl font-extrabold">Product details</h2>

      <ul aria-label="Tags" className="mt-4 flex flex-wrap gap-2">
        {product.genre && <li className={chip}>{product.genre}</li>}
        <li className={chip}>{product.type}</li>
        {product.operating_systems.map((os) => (
          <li key={os} className={chip}>{os}</li>
        ))}
      </ul>

      <div className="mt-6">
        <Tabs tabs={tabs} label="Product information" />
      </div>

      <h3 className="mt-10 text-lg font-extrabold">Other details</h3>
      <dl className="mt-3 grid grid-cols-[max-content_1fr] gap-x-8 gap-y-2 text-sm">
        {details.flatMap(([label, value]) =>
          value ? [<dt key={`${label}-t`} className="text-subtle">{label}</dt>, <dd key={`${label}-d`} className="font-semibold">{value}</dd>] : [],
        )}
      </dl>
    </section>
  )
}
