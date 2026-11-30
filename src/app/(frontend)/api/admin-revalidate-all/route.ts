import { revalidatePath, revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

// Utility route — force-revalidates the Data Cache entry for every published
// page (revalidatePath + page_<slug> tag), plus the pages-sitemap tag.
// Needed because content writes made via `payload run` scripts pass
// `context: { disableRevalidate: true }` and never touch a live server's
// cache, and Vercel's Data Cache persists across deployments by design — so
// a redeploy alone does not surface already-correct database content.
//
// Paginated via ?from=&size= to stay within a serverless function's time
// budget. Requires ?key=<PAYLOAD_SECRET>. Kept in the repo (unlike earlier
// one-off tmp- versions) so this doesn't need to be re-added each time.
//
// `revalidatePath()` invalidates Next.js's Full Route Cache for that route,
// which forces the whole route to re-render on next visit — including any
// independent fetch() calls inside it (e.g. Testimonials' live Google Places
// call) that have nothing to do with the page's own `page_<slug>` tag. Doing
// this for every published page/post in one call (the default below) is a
// full-site cache purge, not a targeted one — every page's Testimonials block
// ends up doing a fresh, slow (up to 4s) Google API round-trip on next visit.
// Prefer ?slug= for a single content edit; only omit it for genuine
// site-wide invalidations (e.g. after a schema/component deploy).

const getPagePath = (doc: { slug?: string | null; serviceCategory?: string | null }) => {
  if (doc.slug === 'home') return '/'
  const isServicePage = !!doc.serviceCategory && doc.serviceCategory !== 'none'
  return isServicePage ? `/service/${doc.slug}` : `/${doc.slug}`
}

export const GET = async (req: Request) => {
  const url = new URL(req.url)
  const key = url.searchParams.get('key')
  if (key !== process.env.PAYLOAD_SECRET) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }

  // Globals (footer, header) aren't versioned/published like pages, so there's
  // no doc to look up - just invalidate their Data Cache tag directly. Every
  // page reads them through the same tag, so this cascades to every route's
  // cached render on next visit, the same way ?slug= does for a single page.
  const global = url.searchParams.get('global')
  if (global) {
    revalidateTag(`global_${global}`)
    return NextResponse.json({ ok: true, type: 'global', global, at: Date.now() })
  }

  // The Google Places fetch (reviews, aggregate rating, Testimonials fallback)
  // is cached independently of any page's own revalidation - this is the only
  // way to force a fresh pull without waiting out its 1-hour window, e.g.
  // right after fixing a billing/API-key issue or after new reviews come in.
  if (url.searchParams.get('googleReviews')) {
    revalidateTag('google-reviews')
    return NextResponse.json({ ok: true, type: 'google-reviews', at: Date.now() })
  }

  // A post's own ?slug= revalidation (below) only refreshes that post's own
  // page - it doesn't touch the /posts listing, which reads the separate
  // 'posts-sitemap' tag. Posts created via a script (disableRevalidate:
  // true, same reasoning as pages-sitemap above) never fire that tag, so the
  // listing page keeps serving its last cached state until this is called.
  if (url.searchParams.get('postsSitemap')) {
    revalidateTag('posts-sitemap')
    return NextResponse.json({ ok: true, type: 'posts-sitemap', at: Date.now() })
  }

  // Same gap as postsSitemap above, but for pages: Header, Footer,
  // SubServicesNav and the service-listing blocks all read the 'pages-sitemap'
  // tag for their nav/listing data, not any single page's own tag. A page
  // created via disableRevalidate never fires it, so nav/listings don't pick
  // up the new page until this is called - without needing the full sweep's
  // per-page revalidatePath cost (and its Testimonials Google API hits).
  if (url.searchParams.get('pagesSitemap')) {
    revalidateTag('pages-sitemap')
    return NextResponse.json({ ok: true, type: 'pages-sitemap', at: Date.now() })
  }

  const slug = url.searchParams.get('slug')
  if (slug) {
    const payload = await getPayload({ config })

    // No _status filter here on purpose - this route's whole job is to force
    // a path to re-render against current data, including the case where a
    // page was *unpublished* (its own lookup would otherwise never find it,
    // so the stale published render would keep serving from cache forever).
    const pageRes = await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
      locale: 'en',
    })
    const pageDoc = pageRes.docs[0] as { slug?: string | null; serviceCategory?: string | null } | undefined
    if (pageDoc) {
      const path = getPagePath(pageDoc)
      revalidatePath(path)
      revalidateTag(`page_${slug}`)
      return NextResponse.json({ ok: true, type: 'page', slug, path, at: Date.now() })
    }

    const postRes = await payload.find({
      collection: 'posts',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
      locale: 'en',
    })
    if (postRes.docs[0]) {
      const path = `/posts/${slug}`
      revalidatePath(path)
      revalidateTag(`post_${slug}`)
      return NextResponse.json({ ok: true, type: 'post', slug, path, at: Date.now() })
    }

    // Case studies are cached under their own tag; a redeploy doesn't clear it.
    const studyRes = await payload.find({
      collection: 'case-studies',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
      locale: 'en',
    })
    if (studyRes.docs[0]) {
      const path = `/case-studies/${slug}`
      revalidatePath(path)
      revalidatePath(`/ar${path}`)
      revalidatePath('/case-studies')
      revalidateTag(`case_study_${slug}`)
      return NextResponse.json({ ok: true, type: 'case-study', slug, path, at: Date.now() })
    }

    return NextResponse.json({ ok: false, error: `No page, post or case study with slug "${slug}"` }, { status: 404 })
  }

  const from = Number(url.searchParams.get('from') || '0')
  const size = Number(url.searchParams.get('size') || '50')

  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'pages',
    where: { _status: { equals: 'published' } },
    limit: size,
    page: Math.floor(from / size) + 1,
    depth: 0,
    locale: 'en',
  })

  const revalidated: string[] = []
  for (const doc of res.docs as any[]) {
    const path = getPagePath(doc)
    revalidatePath(path)
    revalidateTag(`page_${doc.slug}`)
    revalidated.push(path)
  }
  revalidateTag('pages-sitemap')

  // Posts are a much smaller collection (dozens, not hundreds), so unlike
  // pages above they're always fully revalidated in one pass rather than
  // paginated via from/size.
  const postsRes = await payload.find({
    collection: 'posts',
    where: { _status: { equals: 'published' } },
    limit: 1000,
    pagination: false,
    depth: 0,
    locale: 'en',
  })
  const postsRevalidated: string[] = []
  for (const doc of postsRes.docs as any[]) {
    const path = `/posts/${doc.slug}`
    revalidatePath(path)
    revalidateTag(`post_${doc.slug}`)
    postsRevalidated.push(path)
  }

  return NextResponse.json({
    ok: true,
    from,
    size,
    totalDocs: res.totalDocs,
    totalPages: res.totalPages,
    page: res.page,
    revalidatedCount: revalidated.length,
    revalidated,
    postsRevalidatedCount: postsRevalidated.length,
    postsRevalidated,
    at: Date.now(),
  })
}
