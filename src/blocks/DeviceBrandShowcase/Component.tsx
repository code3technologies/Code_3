import type { DeviceBrandShowcaseBlock as DeviceBrandShowcaseBlockProps } from 'src/payload-types'

import { cn } from '@/utilities/ui'
import React from 'react'
import { Eyebrow } from '@/components/site/Eyebrow'
import { Reveal } from '@/components/site/Reveal'
import {
  BRANDS,
  BrandHubCards,
  type BrandKey,
  type PopularDevice,
} from '@/components/DeviceCatalog/BrandHubCards'
import { getCachedBrandDevices } from '@/components/DeviceCatalog/getBrandDevices'

// The most-requested room devices per brand, linked straight from the brand
// cards so the equipment pages are one click from the main service page.
// Slugs that no longer exist in the Devices collection are skipped.
const POPULAR_DEVICE_SLUGS: Record<BrandKey, string[]> = {
  yealink: ['yealink-meetingbar-a40', 'yealink-meetingbar-a50', 'yealink-mvc640'],
  logitech: ['logitech-rally-bar', 'logitech-rally-bar-mini', 'logitech-meetup2'],
  jabra: ['jabra-panacast-50', 'jabra-panacast-20', 'jabra-speak2-75'],
  cisco: ['cisco-room-bar', 'cisco-room-bar-pro', 'cisco-board-pro-55'],
  poly: ['poly-studio-x52', 'poly-studio-x32', 'poly-studio-e70'],
}

const getPopularDevices = async (): Promise<Partial<Record<BrandKey, PopularDevice[]>>> => {
  const entries = await Promise.all(
    BRANDS.map(async (brand) => {
      const devices = await getCachedBrandDevices(brand.name)
      const bySlug = new Map(devices.map((d) => [d.slug, d]))
      const picked = POPULAR_DEVICE_SLUGS[brand.key]
        .map((slug) => bySlug.get(slug))
        .filter((d): d is NonNullable<typeof d> => Boolean(d?.slug && d.title))
        .map((d) => ({ title: d.title, slug: d.slug as string }))
      return [brand.key, picked] as const
    }),
  )
  return Object.fromEntries(entries)
}

type Props = {
  className?: string
} & DeviceBrandShowcaseBlockProps

export const DeviceBrandShowcaseBlock: React.FC<Props> = async ({
  badge,
  className,
  title,
  subtitle,
  brandLogos,
}) => {
  const popular = await getPopularDevices()

  return (
    <section className={cn('bg-white py-7 md:py-9', className)}>
      <div className="container mx-auto px-4 sm:px-6">
        <Reveal className="max-w-2xl mb-6">
          {badge && <Eyebrow>{badge}</Eyebrow>}
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">{title}</h2>
          {subtitle && <p className="mt-3 text-gray-600 leading-relaxed">{subtitle}</p>}
        </Reveal>

        <Reveal delayMs={100}>
          <BrandHubCards logos={brandLogos} popular={popular} />
        </Reveal>
      </div>
    </section>
  )
}
