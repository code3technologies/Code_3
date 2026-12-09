// Standalone root layout for the PS calculator (pscalculator.code3.ae). It sits
// outside the [locale] tree on purpose, so it carries none of the main site's
// header, footer, chat buttons or tracking. See src/middleware.ts for the
// host-based rewrite that points the subdomain here.
import type { Metadata } from 'next'
import React from 'react'
import { cn } from '@/utilities/ui'
import { caMechano, openSauceSans } from '@/fonts'
import '../globals.css'

export const metadata: Metadata = {
  title: 'PS Calculator | CODE3',
  description: 'Estimate procurement and supply manpower costs for ICT, ELV, AV, cyber security and cloud projects across the UAE.',
  robots: { index: false, follow: false },
  icons: { icon: '/favicon.svg' },
}

export default function PsCalculatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={cn(openSauceSans.variable, caMechano.variable)}>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">{children}</body>
    </html>
  )
}
