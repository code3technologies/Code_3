'use client'

import { usePathname } from 'next/navigation'

// Client components that aren't handed the locale as a prop can read it from
// the URL: Arabic pages live under /ar. Same answer on server and client, so
// no hydration mismatch.
export function useIsArabic(): boolean {
  const pathname = usePathname() || ''
  return pathname === '/ar' || pathname.startsWith('/ar/')
}
