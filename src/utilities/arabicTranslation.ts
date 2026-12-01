import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

// A page or post counts as translated when its Arabic SEO title is written in
// Arabic. Untranslated /ar URLs fall back to English copy, so they are kept out
// of the hreflang pair and the sitemap (an /ar page that canonicalises to the
// English URL must not also be declared as the Arabic alternate).
export const ARABIC_SCRIPT = /[\u0600-\u06FF]/

export const hasArabicTitle = (title?: string | null): boolean => ARABIC_SCRIPT.test(title || '')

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
      select: { meta: true },
    })
    return hasArabicTitle((doc as { meta?: { title?: string | null } })?.meta?.title)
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
    select: { slug: true, meta: true },
  })
  return new Set(
    (res.docs as { slug?: string | null; meta?: { title?: string | null } }[])
      .filter((d) => d.slug && hasArabicTitle(d.meta?.title))
      .map((d) => d.slug as string),
  )
}
