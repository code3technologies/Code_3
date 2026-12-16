'use client'
import React from 'react'
import { useAuth } from '@payloadcms/ui'

// Admin sidebar shortcut to the vendor finder (/vendor-finder).
export const VendorSearchNavLink: React.FC = () => {
  const { user } = useAuth<{ role?: string }>()
  if (user?.role !== 'admin') return null

  return (
    <a
      href="/vendor-finder"
      target="_blank"
      rel="noopener noreferrer"
      className="nav__link"
      style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 16, fontWeight: 600 }}
    >
      <span className="nav__link-label">Vendor Finder ↗</span>
    </a>
  )
}
