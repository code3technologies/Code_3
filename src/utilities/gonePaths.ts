// URLs that answer 410 Gone (removed on purpose), shared by the middleware
// and the sitemaps so retired pages are never listed for crawling.
//
// CODE3 no longer offers digital services; their pages were deleted. Covers
// the old short slugs and the -dubai-uae slugs (Arabic is mirrored by the
// middleware). /service-details is a leftover page from the site template.
const RETIRED_DIGITAL_SLUGS = ['seo', 'mobile-app-development', 'web-development', 'ui-ux-design', 'brand-identity-and-design']

export const GONE_PATHS = new Set<string>([
  ...RETIRED_DIGITAL_SLUGS.flatMap((slug) => [`/service/${slug}`, `/service/${slug}-dubai-uae`]),
  '/service-details',
])
