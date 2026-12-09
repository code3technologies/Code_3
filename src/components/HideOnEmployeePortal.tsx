'use client'
import { usePathname } from 'next/navigation'
import type React from 'react'

// The floating contact rail (phone / WhatsApp / socials) is for prospects;
// on the internal employee portal it only covers the dashboard controls.
export function HideOnEmployeePortal({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || ''
  if (/^\/(ar\/)?(employee|login)(\/|$)/.test(pathname)) return null
  return <>{children}</>
}
