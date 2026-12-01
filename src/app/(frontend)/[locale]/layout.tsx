import React from 'react'
import { notFound } from 'next/navigation'
import type { Locale } from '@/utilities/getLocale'
import { RootLayoutContent, rootMetadata } from '../_shared/RootLayoutContent'

export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'ar' }]
}

type Args = {
  children: React.ReactNode
  params: Promise<{ locale?: string }>
}

export default async function RootLayout({ children, params: paramsPromise }: Args) {
  const { locale: rawLocale } = await paramsPromise
  // Paths with a dot (/wp-login.php, /llms-full.txt) skip the middleware's
  // locale rewrite and land here with the filename as the 'locale', which used
  // to render the homepage with a 200. Only en and ar are real.
  if (rawLocale !== 'en' && rawLocale !== 'ar') notFound()
  const locale: Locale = rawLocale === 'ar' ? 'ar' : 'en'
  return <RootLayoutContent locale={locale}>{children}</RootLayoutContent>
}

export const metadata = rootMetadata
