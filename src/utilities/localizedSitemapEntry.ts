import type { ISitemapField } from 'next-sitemap'

import redirects from '../../redirects.js'
import { GONE_PATHS } from './gonePaths'

// Every content page is served at its plain (English) path and at /ar/*. The
// Arabic URL is only listed - with en/ar hreflang alternates - when an Arabic
// version really exists. Untranslated /ar pages fall back to English copy and
// canonicalise to the English URL, so listing them as the Arabic alternate
// sent Google contradictory signals (226 such pages in the Dec 2026 audit).
export function buildLocalizedSitemapEntries(
  siteUrl: string,
  path: string,
  lastmod: string,
  includeArabic = false,
): ISitemapField[] {
  const enUrl = `${siteUrl}${path}`
  if (!includeArabic) return [{ loc: enUrl, lastmod }]

  const arPath = path === '/' ? '/ar' : `/ar${path}`
  const arUrl = `${siteUrl}${arPath}`
  const alternateRefs = [
    { href: enUrl, hreflang: 'en' },
    { href: arUrl, hreflang: 'ar' },
    { href: enUrl, hreflang: 'x-default' },
  ]
  return [
    { loc: enUrl, lastmod, alternateRefs },
    { loc: arUrl, lastmod, alternateRefs },
  ]
}

// Paths that must never be in a sitemap: retired (410) URLs and the source
// side of every fixed redirect (the sitemap should list the destination).
export const getExcludedSitemapPaths = async (): Promise<Set<string>> => {
  const list = (await redirects()) as { source: string }[]
  const sources = list
    .map((r) => r.source)
    .filter((s) => s && !/[:(*]/.test(s))
    .map((s) => s.replace(/\/$/, '') || '/')
  return new Set([...GONE_PATHS, ...sources])
}
