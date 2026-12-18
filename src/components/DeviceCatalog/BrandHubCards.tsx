import React from 'react'
import Link from 'next/link'
import type { Media as MediaType } from '@/payload-types'
import { Media } from '@/components/Media'

export const BRANDS = [
  { key: 'yealink', name: 'Yealink', slug: 'yealink-video-conferencing-devices-dubai-uae' },
  { key: 'logitech', name: 'Logitech', slug: 'logitech-video-conferencing-devices-dubai-uae' },
  { key: 'jabra', name: 'Jabra', slug: 'jabra-video-conferencing-devices-dubai-uae' },
  { key: 'cisco', name: 'Cisco', slug: 'cisco-video-conferencing-devices-dubai-uae' },
  { key: 'poly', name: 'Poly', slug: 'poly-video-conferencing-devices-dubai-uae' },
] as const

export type BrandKey = (typeof BRANDS)[number]['key']

type BrandLogos = Partial<Record<BrandKey, MediaType | string | null | undefined>>

export type PopularDevice = { title: string; slug: string }

export function BrandHubCards({
  logos,
  popular,
}: {
  logos?: BrandLogos
  // Optional direct links to a few devices per brand, shown under each card.
  popular?: Partial<Record<BrandKey, PopularDevice[]>>
}) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {BRANDS.map((brand) => {
        const logo = logos?.[brand.key]
        const hasLogo = logo && typeof logo === 'object'
        const devices = popular?.[brand.key] ?? []

        return (
          <div
            key={brand.slug}
            className="flex flex-col rounded-xl border border-border bg-white shadow-sm transition-all hover:-translate-y-1 hover:border-primary_red/30 hover:shadow-lg"
          >
            <Link
              href={`/service/${brand.slug}`}
              className="group flex flex-col items-center justify-center gap-3 p-6 text-center"
            >
              {hasLogo ? (
                <Media
                  resource={logo}
                  size="140px"
                  imgClassName="h-10 w-auto max-w-[140px] object-contain"
                />
              ) : (
                <span className="text-base font-semibold text-foreground group-hover:text-primary_red">
                  {brand.name}
                </span>
              )}
              <span className="text-xs text-gray-500">View Devices</span>
            </Link>

            {devices.length > 0 && (
              <ul className="border-t border-border px-4 py-2 text-left">
                {devices.map((device) => (
                  <li key={device.slug}>
                    {/* py-1.5 keeps each link a 28px tap target on phones */}
                    <Link
                      href={`/service/device/${device.slug}`}
                      className="block py-1.5 text-xs text-gray-600 hover:text-primary_red"
                    >
                      {device.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )
      })}
    </div>
  )
}
