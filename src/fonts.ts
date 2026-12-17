import localFont from 'next/font/local'
import { Noto_Sans_Arabic } from 'next/font/google'

export const caMechano = localFont({
  src: '../public/fonts/camechano-condensed.woff2',
  variable: '--font-ca-mechano',
  display: 'swap',
})

// The site's default body/heading font. Previously loaded via a hand-written
// @font-face in globals.css, which has no size-adjusted fallback - the browser
// rendered with a generic sans-serif first, then swapped to Open Sauce Sans
// once its .ttf files downloaded, reflowing every piece of text on the page
// simultaneously (a large, measured CLS regression). next/font/local
// auto-generates a metrics-matched fallback face so the swap is visually inert.
//
// WOFF2, converted from the original .ttf files (2026-12-17): ~24KB per
// weight instead of ~31KB (brotli-served TTF), and all of these are
// preloaded, so they compete with the hero on mobile. The 800 weight was
// dropped (font-extrabold appears only 7 times sitewide and renders with
// the 700 face, the nearest available weight).
export const openSauceSans = localFont({
  src: [
    { path: '../public/fonts/open-sauce/OpenSauceSans-Regular.woff2', weight: '400', style: 'normal' },
    { path: '../public/fonts/open-sauce/OpenSauceSans-Medium.woff2', weight: '500', style: 'normal' },
    { path: '../public/fonts/open-sauce/OpenSauceSans-SemiBold.woff2', weight: '600', style: 'normal' },
    { path: '../public/fonts/open-sauce/OpenSauceSans-Bold.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-open-sauce',
  display: 'swap',
})

export const notoSansArabic = Noto_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-arabic',
  display: 'swap',
  // Not preloaded: English pages never use it, and preloading it there
  // competed with the hero for bandwidth on mobile. Arabic pages still fetch
  // it as soon as Arabic text renders.
  preload: false,
})