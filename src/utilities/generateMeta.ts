import type { Metadata } from 'next'

import type { Media, Page, Post, Config } from '../payload-types'

import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'
import { getSiteVerification } from './getSiteVerification'
import { isArabicTranslated, isTranslatedArabicDoc } from './arabicTranslation'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  const serverUrl = getServerSideURL()

  let url = serverUrl + '/code3-social-share.webp'

  if (image && typeof image === 'object') {
    const externalUrl = 'externalUrl' in image && typeof image.externalUrl === 'string' ? image.externalUrl.trim() : ''

    if (externalUrl) {
      url = externalUrl
    } else if ('url' in image) {
      const src = image.sizes?.og?.url || image.url || ''

      // Vercel Blob storage returns absolute URLs - only prefix relative paths.
      if (src) url = /^https?:\/\//i.test(src) ? src : serverUrl + src
    }
  }

  return url
}

// Posts only ever have a `content` field, Pages only ever have `layout` - used to
// tell them apart since generateMeta accepts either.
const getCanonicalBasePath = (doc: Partial<Page> | Partial<Post> | null): string => {
  if (!doc?.slug) return '/'
  if ('layout' in doc) {
    if (doc.slug === 'home') return '/'
    const page = doc as Partial<Page>
    return page.serviceCategory && page.serviceCategory !== 'none'
      ? `/service/${doc.slug}`
      : `/${doc.slug}`
  }
  return `/posts/${doc.slug}`
}

export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | null
  locale?: 'en' | 'ar'
}): Promise<Metadata> => {
  const { doc, locale } = args

  const ogImage = getImageURL(doc?.meta?.image)

  const title = doc?.meta?.title || 'Code 3'

  const basePath = getCanonicalBasePath(doc)
  const arPath = basePath === '/' ? '/ar' : `/ar${basePath}`

  // Most /ar pages still render English content (untranslated fields fall
  // back to English), so they canonicalise to the English URL to avoid
  // duplicates. A page whose Arabic meta title is actually written in Arabic
  // (and, on service pages, whose banner H1 is Arabic too) has been
  // translated, so its /ar URL is canonical for itself.
  const isTranslatedArabic = locale === 'ar' && isTranslatedArabicDoc(doc)
  const canonicalPath = isTranslatedArabic ? arPath : basePath
  // Only list the Arabic alternate when an Arabic version really exists. An
  // untranslated /ar page canonicalises to English, and Google ignores
  // hreflang that points at a non-canonical URL.
  const hasArabicVersion =
    locale === 'ar'
      ? isTranslatedArabic
      : Boolean(doc?.id) && (await isArabicTranslated('layout' in (doc || {}) ? 'pages' : 'posts', String(doc!.id)))

  return {
    description: doc?.meta?.description,
    openGraph: mergeOpenGraph({
      description: doc?.meta?.description || '',
      images: ogImage
        ? [
            {
              url: ogImage,
            },
          ]
        : undefined,
      title,
      url: canonicalPath,
      locale: locale === 'ar' ? 'ar_AE' : 'en_AE',
      ...(hasArabicVersion ? { alternateLocale: locale === 'ar' ? ['en_AE'] : ['ar_AE'] } : {}),
      // Blog posts are articles (with dates) for link previews and crawlers;
      // pages stay "website".
      ...(doc && !('layout' in doc)
        ? {
            type: 'article' as const,
            publishedTime: (doc as Partial<Post>).publishedAt || undefined,
            modifiedTime: doc.updatedAt || undefined,
          }
        : {}),
    }),
    // Untranslated /ar pages are English copy in an Arabic shell. Google was
    // ignoring their canonical and ranking them for English queries in place
    // of the stronger English URL, so keep them out of the index entirely
    // (links still followed). They get indexed automatically once translated.
    ...(locale === 'ar' && !isTranslatedArabic ? { robots: { index: false, follow: true } } : {}),
    alternates: {
      canonical: canonicalPath,
      languages: {
        en: basePath,
        ...(hasArabicVersion ? { ar: arPath } : {}),
        'x-default': basePath,
      },
    },
    verification: getSiteVerification(),
    title,
    // No meta keywords: Google ignores them, and long lists read as
    // over-optimisation to other crawlers. The CMS field is kept for internal
    // keyword notes but is no longer output.
  }
}
