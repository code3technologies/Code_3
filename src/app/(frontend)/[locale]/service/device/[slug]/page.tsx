import type { Metadata } from 'next'

import { notFound } from 'next/navigation'
import React from 'react'
import { DeviceHero } from '@/components/DeviceCatalog/DeviceHero'
import { DeviceDetails } from '@/components/DeviceCatalog/DeviceDetails'
import { RelatedDeviceProducts } from '@/components/DeviceCatalog/RelatedDeviceProducts'
import { SetLightHeader } from '@/components/DeviceCatalog/SetLightHeader'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import {
  getCachedDeviceBySlug,
  getCachedOtherBrandDevices,
  getCachedAllOtherDevices,
  getCachedReusedBlocks,
} from '@/components/DeviceCatalog/getDeviceDetailData'
import { ProductSchema } from '@/components/StructuredData/ProductSchema'

// Returning [] (rather than omitting generateStaticParams entirely) is
// deliberate - see the comment on ../[slug]/page.tsx. Enumerating every
// device here (as this used to) was part of the batch (~200 devices x 2
// locales) that overwhelmed the build's shared MongoDB Atlas connection.
export function generateStaticParams() {
  return []
}

type Args = {
  params: Promise<{ locale?: string; slug: string }>
}

export default async function DeviceDetailPage({ params: paramsPromise }: Args) {
  const { slug } = await paramsPromise
  const device = await getCachedDeviceBySlug(slug)
  if (!device) notFound()

  const [otherBrandDevices, allOtherDevices, reusedBlocks] = await Promise.all([
    getCachedOtherBrandDevices(device.brand),
    getCachedAllOtherDevices(device.id),
    getCachedReusedBlocks(),
  ])

  return (
    <article className="relative">
      <SetLightHeader />
      <ProductSchema device={device} path={`/service/device/${slug}`} />
      <DeviceHero device={device} />
      <DeviceDetails device={device} />
      <RelatedDeviceProducts devices={otherBrandDevices} moreDevices={allOtherDevices} />
      <RenderBlocks blocks={reusedBlocks} />
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale, slug } = await paramsPromise
  const device = await getCachedDeviceBySlug(slug)

  if (!device) {
    return { title: 'Device Not Found | CODE3' }
  }

  const path = `/service/device/${slug}`
  // The full pattern runs to 70+ characters for long model names, which Google
  // truncates; fall back to a shorter form (keeping the brand) when it would.
  const fullTitle = `${device.title} | ${device.brand} Video Conferencing | CODE3`
  const brandInTitle = device.brand && device.title.toLowerCase().includes(String(device.brand).toLowerCase())
  const shortTitle = brandInTitle ? `${device.title} in Dubai | CODE3` : `${device.brand} ${device.title} | CODE3`

  return {
    title: fullTitle.length <= 60 ? fullTitle : shortTitle,
    description: `${device.title} - genuine ${device.brand} video conferencing hardware for ${device.roomSize?.toLowerCase()} rooms. Request a quote from CODE3 Technologies.`,
    alternates: {
      canonical: path,
      languages: { en: path, 'x-default': path },
    },
    // Device pages have no Arabic translation, so /ar copies show the English
    // page. They already canonicalise to English; noindex them too, the same
    // way generateMeta treats untranslated /ar service pages.
    ...(locale === 'ar' ? { robots: { index: false, follow: true } } : {}),
  }
}
