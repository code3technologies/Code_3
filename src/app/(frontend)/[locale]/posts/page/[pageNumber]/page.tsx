import type { Metadata } from 'next/types'

import { CollectionArchive } from '@/components/CollectionArchive'
import { StaticFirstPage } from '@/components/CollectionArchive/StaticFirstPage'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React, { Suspense } from 'react'
import PageClient from './page.client'
import { NewsletterSignup } from '@/components/NewsletterSignup'
import { notFound } from 'next/navigation'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

export const revalidate = 600

type Args = {
  params: Promise<{
    locale?: string
    pageNumber: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { pageNumber, locale } = await paramsPromise
  const payload = await getPayload({ config: configPromise })

  const sanitizedPageNumber = Number(pageNumber)

  if (!Number.isInteger(sanitizedPageNumber) || sanitizedPageNumber < 1) notFound()

  // Fetched in full (not server-paginated) so the search box and category
  // filters on CollectionArchive can work instantly against the whole set —
  // the blog is small enough (a few dozen posts) that this is cheap, and it
  // avoids juggling two separate pagination systems (this route's `pageNumber`
  // param vs. CollectionArchive's own client-side `?page=` slicing).
  const [posts, categories] = await Promise.all([
    payload.find({
      collection: 'posts',
      depth: 1,
      pagination: false,
      sort: '-publishedAt',
      // Only the fields the cards need: without this every post body ships in
      // the page payload (1.7 MB of HTML for a 9-card page).
      select: {
        title: true,
        slug: true,
        categories: true,
        meta: true,
        heroImage: true,
        publishedAt: true,
        populatedAuthors: true,
        authors: true,
      },
      overrideAccess: false,
    }),
    payload.find({
      collection: 'categories',
      pagination: false,
      overrideAccess: false,
    }),
  ])

  // Each /posts/page/N shows its own 9 posts, linked with real pagination
  // links, so crawlers can reach the whole archive. Pages past the end 404.
  const totalPages = Math.max(1, Math.ceil(posts.docs.length / 9))
  if (sanitizedPageNumber > totalPages) notFound()
  const basePath = `${locale === 'ar' ? '/ar' : ''}/posts/page`

  return (
    <div className="pt-24 pb-24">
      <PageClient />
      <div className="container mb-16">
        <div className="prose max-w-none">
          <h1>Insights & Articles</h1>
        </div>
      </div>

      <Suspense fallback={<StaticFirstPage posts={posts.docs} page={sanitizedPageNumber} basePath={basePath} />}>
        <CollectionArchive
          posts={posts.docs}
          categories={categories.docs}
          currentPage={sanitizedPageNumber}
          basePath={basePath}
        />
      </Suspense>

      <div className="container mt-16 max-w-3xl">
        <NewsletterSignup source="blog-listing" />
      </div>
    </div>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { pageNumber } = await paramsPromise
  const page = Number(pageNumber)
  const path = `/posts/page/${Number.isInteger(page) && page > 0 ? page : 1}`
  return {
    title: `Insights & Articles${page > 1 ? ` | Page ${page}` : ''} | CODE3`,
    description:
      'IT, cybersecurity, cloud, networking and AV insights from the CODE3 Technologies team in Dubai and the UAE.',
    alternates: {
      canonical: path,
      languages: { en: path, 'x-default': path },
    },
    openGraph: mergeOpenGraph({ title: 'Insights & Articles | CODE3', url: path }),
  }
}

// Returning [] (rather than omitting generateStaticParams entirely) is
// deliberate. This route previously prerendered every page at build time,
// and a slow/degraded DB connection during a production build turned that
// into a 60s+ timeout that failed the entire deployment (not just this
// page) - returning [] keeps that build cost at zero. The `revalidate`
// above alone was not enough to get this cached at Vercel's edge: without a
// generateStaticParams function at all, Next treats the route as fully
// dynamic forever (confirmed against production - every request came back
// `X-Vercel-Cache: MISS`, `Cache-Control: private, no-cache`), regardless of
// `revalidate`. generateStaticParams needs to exist (even empty) for
// dynamicParams' on-demand "render once, then cache" behavior to apply.
export function generateStaticParams() {
  return []
}
