import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

// A page or post counts as translated when its Arabic SEO title is written in
// Arabic. Untranslated /ar URLs fall back to English copy, so they are kept out
// of the hreflang pair and the sitemap (an /ar page that canonicalises to the
// English URL must not also be declared as the Arabic alternate).
export const ARABIC_SCRIPT = /[\u0600-\u06FF]/

export const hasArabicTitle = (title?: string | null): boolean => ARABIC_SCRIPT.test(title || '')

type ArabicCheckDoc = {
  meta?: { title?: string | null } | null
  layout?: unknown
} | null | undefined

// Many service pages had only their SEO title translated: the page itself (H1
// and body) is still English, so Google saw an English duplicate under /ar and
// ranked it for English queries. On pages with a service banner the banner
// title is the H1, so it must be Arabic too. An empty Arabic banner title
// falls back to the English one when rendered, so it counts as untranslated.
export const isTranslatedArabicDoc = (doc: ArabicCheckDoc): boolean => {
  if (!hasArabicTitle(doc?.meta?.title)) return false
  const layout = Array.isArray(doc?.layout) ? (doc.layout as { blockType?: string; title?: string | null }[]) : []
  const banner = layout.find((b) => b?.blockType === 'serviceDetailBanner')
  return banner ? ARABIC_SCRIPT.test(banner.title || '') : true
}

// Only the fields isTranslatedArabicDoc reads (block-level select keeps the
// layout payload tiny).
const pageSelect = { slug: true, meta: { title: true }, layout: { serviceDetailBanner: { title: true } } } as const
const postSelect = { slug: true, meta: { title: true } } as const

export const isArabicTranslated = cache(async (collection: 'pages' | 'posts', id: string): Promise<boolean> => {
  try {
    const payload = await getPayload({ config: configPromise })
    const doc = await payload.findByID({
      collection,
      id,
      depth: 0,
      locale: 'ar',
      fallbackLocale: false,
      draft: false,
      select: collection === 'pages' ? pageSelect : postSelect,
    })
    return isTranslatedArabicDoc(doc as ArabicCheckDoc)
  } catch {
    return false
  }
})

// Slug -> translated, for building sitemaps in one query per collection.
export const getTranslatedArabicSlugs = async (collection: 'pages' | 'posts'): Promise<Set<string>> => {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection,
    depth: 0,
    pagination: false,
    locale: 'ar',
    fallbackLocale: false,
    draft: false,
    overrideAccess: false,
    where: { _status: { equals: 'published' } },
    select: collection === 'pages' ? pageSelect : postSelect,
  })
  return new Set(
    (res.docs as (ArabicCheckDoc & { slug?: string | null })[])
      .filter((d) => d?.slug && isTranslatedArabicDoc(d))
      .map((d) => d!.slug as string),
  )
}
