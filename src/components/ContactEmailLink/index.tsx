'use client'

import React from 'react'
import { usePathname } from 'next/navigation'

// Careers visitors who email instead of using the application form should
// reach HR directly, so on /careers pages the sitewide contact email becomes hr@.
const CAREERS_EMAIL = 'hr@code3.ae'

export const ContactEmailLink: React.FC<{
  email: string
  className?: string
  children?: React.ReactNode
}> = ({ email, className, children }) => {
  const pathname = usePathname() || ''
  const isCareers = /(^|\/)careers(\/|$)/.test(pathname)
  const shown = isCareers ? CAREERS_EMAIL : email

  return (
    <a href={`mailto:${shown}`} className={className}>
      {children}
      {shown}
    </a>
  )
}
