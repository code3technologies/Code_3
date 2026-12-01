import type { Device } from '@/payload-types'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { getServerSideURL } from '@/utilities/getURL'

// Device pages are request-a-quote pages (no stored price), so they are
// marked up as the supply-and-installation Service CODE3 provides, not as a
// Product: Product markup without offers/review/rating is flagged invalid by
// Google, and fabricating a price would be misleading.
export const ProductSchema = ({ device, path }: { device: Device; path: string }) => {
  const siteUrl = getServerSideURL().replace(/\/+$/, '')

  const images = [
    device.image,
    ...(device.gallery || []).map((g) => g.image),
  ]
    .map((img) => (img && typeof img === 'object' ? getMediaUrl(img.url) : undefined))
    .filter((url): url is string => Boolean(url))

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${device.title} supply and installation in Dubai`,
    serviceType: device.category || 'IT and AV equipment supply and installation',
    provider: { '@type': 'Organization', name: 'CODE3 Technologies', url: siteUrl },
    areaServed: { '@type': 'Country', name: 'United Arab Emirates' },
    url: `${siteUrl}${path}`,
    brand: { '@type': 'Brand', name: device.brand },
    ...(device.shortDescription ? { description: device.shortDescription } : {}),
    ...(images.length > 0 ? { image: images } : {}),
  }

  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}
