'use client'
import React from 'react'
import { useAuth } from '@payloadcms/ui'

// Admin sidebar shortcut to the employee vendor search page (/employee).
export const VendorSearchNavLink: React.FC = () => {
  const { user } = useAuth<{ role?: string }>()
  if (user?.role !== 'admin') return null

  return (
    <a
      href="/employee"
      target="_blank"
      rel="noopener noreferrer"
      className="nav__link"
      style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 16, fontWeight: 600 }}
    >
      <span className="nav__link-label">Vendor Search ↗</span>
    </a>
  )
}
