import type { ServiceCatalogBlock as ServiceCatalogBlockProps, Page } from 'src/payload-types'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'
import React from 'react'
import { ServiceCatalogClient, type ServiceCategoryData } from './ServiceCatalogClient'
import { getIconForServiceTitle } from '@/components/site/serviceIconMap'
import type { Locale } from '@/utilities/getLocale'

// Queried in the page locale so Arabic pages get Arabic titles/descriptions
// (Payload falls back to English where a page has no Arabic yet).
const fetchServiceCatalog = async (serviceType: string, locale: Locale) => {
  const payload = await getPayload({ config: configPromise })

  const [topLevelResult, subServiceResult] = await Promise.all([
    payload.find({
      collection: 'pages',
      depth: 0,
      locale,
      limit: 50,
      select: { title: true },
      where: {
        and: [
          { serviceCategory: { equals: serviceType } },
          { or: [{ parentService: { equals: null } }, { parentService: { exists: false } }] },
          { _status: { equals: 'published' } },
        ],
      },
      sort: 'title',
    }),
    payload.find({
      collection: 'pages',
      depth: 0,
      locale,
      limit: 300,
      select: { title: true, slug: true, icon: true, parentService: true, meta: { description: true } },
      where: {
        and: [
          { serviceCategory: { equals: serviceType } },
          { parentService: { exists: true } },
          { _status: { equals: 'published' } },
        ],
      },
      sort: 'title',
    }),
  ])

  const childrenByParent = new Map<string, Page[]>()
  for (const child of subServiceResult.docs as Page[]) {
    const parentId =
      typeof child.parentService === 'object' && child.parentService
        ? child.parentService.id
        : (child.parentService as unknown as string)
    if (!parentId) continue
    if (!childrenByParent.has(parentId)) childrenByParent.set(parentId, [])
    childrenByParent.get(parentId)!.push(child)
  }

  const categories: ServiceCategoryData[] = (topLevelResult.docs as Page[]).map((parent) => {
    const children = childrenByParent.get(parent.id) || []
    return {
      label: parent.title,
      items: children.map((child) => ({
        icon: child.icon || getIconForServiceTitle(child.title),
        title: child.title,
        description: child.meta?.description || undefined,
        href: `/service/${child.slug}`,
      })),
    }
  })

  return categories
}

const getCachedServiceCatalog = (serviceType: string, locale: Locale) =>
  unstable_cache(() => fetchServiceCatalog(serviceType, locale), ['service-catalog', serviceType, locale], {
    tags: ['pages-sitemap'],
  })()

export const ServiceCatalogBlock: React.FC<ServiceCatalogBlockProps & { id?: string; locale?: Locale }> = async (
  props,
) => {
  const { id, serviceType = 'infrastructure', locale = 'en' } = props
  const categories = await getCachedServiceCatalog(serviceType, locale)

  return (
    <div id={`block-${id}`}>
      <ServiceCatalogClient
        titleHighlight={props.titleHighlight}
        title={props.title}
        categories={categories}
        ctaText={props.ctaText}
        ctaLabel={props.ctaLabel}
        ctaUrl={props.ctaUrl}
      />
    </div>
  )
}
