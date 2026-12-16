import { NextRequest, NextResponse } from 'next/server'
import { GONE_PATHS } from './utilities/gonePaths'

// Arabic pages live at /ar/* but are served by the exact same route files as
// their English counterparts (e.g. /ar/service/it-amc-dubai-uae -> service/[slug]).
//
// Locale is threaded through as a real `[locale]` route segment (not a request
// header) so pages can read it from `params` instead of calling `headers()` -
// `params` doesn't opt a route out of static/ISR rendering the way `headers()`
// does, which is what let every page on the site get stuck permanently dynamic.
// External URLs are unchanged: English stays unprefixed, Arabic keeps /ar/*.
//
// Live-preview requests (identified by Next's own draft-mode cookie, checked
// here directly rather than via the dynamic `draftMode()` API) are rewritten
// into a second, always-dynamic route tree under /preview-render/ instead of
// the public one, so ordinary visitors never share a route file with a
// dynamic-API call and stay eligible for static/ISR caching.
const PREVIEW_SEGMENT = 'preview-render'

// Retired URLs answer 410 Gone, which tells Google to drop them sooner than a 404.
const goneResponse = (isArabic: boolean) =>
  new NextResponse(
    isArabic
      ? '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>لم تعد هذه الخدمة متوفرة | CODE3</title></head><body style="font-family:system-ui,sans-serif;max-width:560px;margin:15vh auto;padding:0 20px;text-align:center"><h1>لم تعد هذه الخدمة متوفرة</h1><p>لم تعد CODE3 تقدم هذه الخدمة.</p><p><a href="/ar">الصفحة الرئيسية</a> · <a href="/ar/contact">تواصل معنا</a></p></body></html>'
      : '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Service no longer offered | CODE3</title></head><body style="font-family:system-ui,sans-serif;max-width:560px;margin:15vh auto;padding:0 20px;text-align:center"><h1>This service is no longer offered</h1><p>CODE3 no longer provides this service. Explore our IT, cybersecurity, cloud and AV solutions instead.</p><p><a href="/">Home</a> · <a href="/contact">Contact us</a></p></body></html>',
    { status: 410, headers: { 'content-type': 'text/html; charset=utf-8' } },
  )

// Admin-panel pages an employee may still need (signing in or out, password reset).
const ADMIN_AUTH_PAGES = /^\/admin\/(login|logout|logout-inactivity|forgot|reset|create-first-user)(\/|$)/

// Reads the role from the Payload login token without verifying it. Only used
// to pick where to send someone; every page still checks access server-side.
const roleFromToken = (token?: string): string | undefined => {
  try {
    const part = token?.split('.')[1]
    if (!part) return undefined
    const b64 = part.replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(b64.padEnd(Math.ceil(b64.length / 4) * 4, '=')))?.role
  } catch {
    return undefined
  }
}

// pscalculator.code3.ae (and pscalculator.localhost for local testing) serves
// only the PS calculator, from the standalone app/(frontend)/ps-calculator route.
const isPsCalculatorHost = (host: string | null) => /^pscalculator\./i.test(host ?? '')

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (isPsCalculatorHost(request.headers.get('host'))) {
    if (pathname === '/' || pathname === '/login') {
      const url = request.nextUrl.clone()
      url.pathname = pathname === '/' ? '/ps-calculator' : '/ps-calculator/login'
      return NextResponse.rewrite(url)
    }
    // Nothing else of the main site (admin included) is served on the subdomain.
    return NextResponse.redirect(new URL('/', request.url))
  }

  // On the main domain the calculator route is not a public page.
  if (pathname === '/ps-calculator' || pathname.startsWith('/ps-calculator/')) {
    return new NextResponse(null, { status: 404 })
  }

  // One login for everyone: after signing in on /admin, employees (who have no
  // admin-panel access) are forwarded to their vendor dashboard.
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const role = roleFromToken(request.cookies.get('payload-token')?.value)
    if (role === 'employee' && !ADMIN_AUTH_PAGES.test(pathname)) {
      return NextResponse.redirect(new URL('/vendor-finder', request.url))
    }
    return NextResponse.next()
  }

  // The preview tree is an internal rewrite target only, never a real
  // external URL - refuse direct hits outright.
  if (pathname === `/${PREVIEW_SEGMENT}` || pathname.startsWith(`/${PREVIEW_SEGMENT}/`)) {
    return new NextResponse(null, { status: 404 })
  }

  const isArabic = pathname === '/ar' || pathname.startsWith('/ar/')
  const locale = isArabic ? 'ar' : 'en'
  const rest = isArabic ? pathname.replace(/^\/ar/, '') || '/' : pathname

  if (GONE_PATHS.has(rest.replace(/\/$/, ''))) return goneResponse(isArabic)

  const hasBypassCookie = request.cookies.has('__prerender_bypass')
  const isPortal = rest === '/vendor-finder' || rest.startsWith('/vendor-finder/')
  const base = hasBypassCookie && !isPortal ? `/${PREVIEW_SEGMENT}` : ''

  const url = request.nextUrl.clone()
  url.pathname = `${base}/${locale}${rest === '/' ? '' : rest}`

  return NextResponse.rewrite(url)
}

export const config = {
  matcher: [
    '/((?!api|admin|_next|next/|favicon\\.ico|robots\\.txt|sitemap|.*\\..*).*)',
    '/admin',
    '/admin/:path*',
  ],
}
