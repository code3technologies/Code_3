// Component.tsx (Server Component)
import type { ServiceSolutionsBlock as ServiceSolutionsBlockProps, Page } from 'src/payload-types'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'
import type { Locale } from '@/utilities/getLocale'
import React from 'react'
import { ServiceSolutionsBlock as ServiceSolutionsClient } from './Client'
import { getIconForServiceTitle } from '@/components/site/serviceIconMap'

interface ServiceCard {
  title: string
  description: string
  icon: string
  buttonLink: string
  category: 'infrastructure' | 'digital'
}

interface ServiceSolutionsBlockExtendedProps
  extends Omit<ServiceSolutionsBlockProps, 'serviceType'> {
  id?: string
  currentPage?: Page | null
  disableInnerContainer?: boolean
  serviceType?: 'infrastructure' | 'digital'
  locale?: Locale
}

function mapPageToServiceCard(page: Page, locale: Locale): ServiceCard {
  let slug = '#'
  if (page.slug) {
    if (page.serviceCategory && page.serviceCategory !== 'none') {
      slug = `/service/${page.slug}`
    } else {
      slug = `/${page.slug}`
    }
  }

  const pageWithIcon = page as Page & { icon?: string | null }

  return {
    title: page.title || 'Service',
    description:
      page.hero?.subText ||
      page.meta?.description ||
      (locale === 'ar' ? 'خدمة احترافية مصممة وفق احتياجات عملك.' : 'Professional service tailored to your business needs.'),
    icon: pageWithIcon.icon || getIconForServiceTitle(page.title),
    buttonLink: slug,
    category: page.serviceCategory === 'infrastructure' ? 'infrastructure' : 'digital',
  }
}

// Only the fields mapPageToServiceCard reads: full docs (every layout block,
// populated to depth 1) made the rebuild after each publish take seconds.
const CARD_FIELDS = {
  title: true,
  slug: true,
  serviceCategory: true,
  icon: true,
  hero: { subText: true },
  meta: { description: true },
} as const

// Both queries run in the page locale so Arabic pages get Arabic card text
// (Payload falls back to English where a page has no Arabic yet).
const fetchChildServicePages = async (parentId: string, locale: Locale) => {
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'pages',
    depth: 0,
    locale,
    limit: 50,
    select: CARD_FIELDS,
    where: {
      and: [
        {
          parentService: {
            equals: parentId,
          },
        },
        {
          _status: {
            equals: 'published',
          },
        },
      ],
    },
  })
  return result.docs || []
}

const fetchTopLevelServicePages = async (serviceType: string, locale: Locale) => {
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'pages',
    depth: 0,
    locale,
    limit: 50,
    select: CARD_FIELDS,
    where: {
      and: [
        {
          serviceCategory: {
            equals: serviceType,
          },
        },
        {
          or: [
            {
              parentService: {
                equals: null,
              },
            },
            {
              parentService: {
                exists: false,
              },
            },
          ],
        },
        {
          _status: {
            equals: 'published',
          },
        },
      ],
    },
  })
  return result.docs || []
}

const getCachedChildServicePages = (parentId: string, locale: Locale) =>
  unstable_cache(() => fetchChildServicePages(parentId, locale), ['service-solutions-children', parentId, locale], {
    tags: ['pages-sitemap'],
  })()

const getCachedTopLevelServicePages = (serviceType: string, locale: Locale) =>
  unstable_cache(
    () => fetchTopLevelServicePages(serviceType, locale),
    ['service-solutions-top-level', serviceType, locale],
    { tags: ['pages-sitemap'] },
  )()

export const ServiceSolutionsBlock: React.FC<ServiceSolutionsBlockExtendedProps> = async (
  props,
) => {
  const { id, serviceType = 'infrastructure', currentPage, locale = 'en', ...rest } = props

  const currentPageWithParent = currentPage as Page & {
    parentService?: string | { id: string } | null
  }

  let currentPageParentServiceId: string | null = null
  if (currentPageWithParent?.parentService) {
    if (
      typeof currentPageWithParent.parentService === 'object' &&
      currentPageWithParent.parentService.id
    ) {
      currentPageParentServiceId = currentPageWithParent.parentService.id
    } else if (typeof currentPageWithParent.parentService === 'string') {
      currentPageParentServiceId = currentPageWithParent.parentService
    }
  }

  const isServiceDetailPage =
    (currentPage?.serviceCategory === 'infrastructure' ||
      currentPage?.serviceCategory === 'digital') &&
    !currentPageParentServiceId

  // Partial docs (CARD_FIELDS only) - mapPageToServiceCard reads nothing else.
  const pages = (
    isServiceDetailPage && currentPage?.id
      ? await getCachedChildServicePages(currentPage.id, locale)
      : await getCachedTopLevelServicePages(serviceType, locale)
  ) as Page[]

  const filteredPages = pages.filter((p) => p.id !== currentPage?.id)
  const services = filteredPages.map((p) => mapPageToServiceCard(p, locale))

  return (
    <div className="" id={`block-${id}`}>
      <ServiceSolutionsClient
        {...rest}
        services={services}
        serviceType={serviceType as 'infrastructure' | 'digital'}
      />
    </div>
  )
}
