import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { buildLocalizedSitemapEntries, getExcludedSitemapPaths } from '@/utilities/localizedSitemapEntry'
import { getTranslatedArabicSlugs } from '@/utilities/arabicTranslation'

const getPostsSitemap = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    // NEXT_PUBLIC_SERVER_URL has a trailing slash in Vercel, which produced
    // "//posts/..." (a 308 redirect) for every post.
    const SITE_URL = (
      process.env.NEXT_PUBLIC_SERVER_URL ||
      process.env.VERCEL_PROJECT_PRODUCTION_URL ||
      'https://example.com'
    ).replace(/\/+$/, '')

    const results = await payload.find({
      collection: 'posts',
      overrideAccess: false,
      draft: false,
      depth: 0,
      limit: 1000,
      pagination: false,
      where: {
        _status: {
          equals: 'published',
        },
      },
      select: {
        slug: true,
        updatedAt: true,
      },
    })

    const dateFallback = new Date().toISOString()
    const [excluded, translatedAr] = await Promise.all([getExcludedSitemapPaths(), getTranslatedArabicSlugs('posts')])

    const sitemap = results.docs
      ? results.docs
          .filter((post) => Boolean(post?.slug) && !excluded.has(`/posts/${post.slug}`))
          .flatMap((post) =>
            buildLocalizedSitemapEntries(
              SITE_URL,
              `/posts/${post?.slug}`,
              post.updatedAt || dateFallback,
              translatedAr.has(post.slug as string),
            ),
          )
      : []

    return sitemap
  },
  ['posts-sitemap', 'v2-arabic-hreflang'],
  {
    tags: ['posts-sitemap'],
  },
)

export async function GET() {
  const sitemap = await getPostsSitemap()

  return getServerSideSitemap(sitemap)
}
