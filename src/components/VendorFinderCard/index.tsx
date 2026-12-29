'use client'
import React from 'react'
import { useAuth } from '@payloadcms/ui'

// Big shortcut at the top of the admin dashboard to the vendor finder (/vendor-finder).
export const VendorFinderCard: React.FC = () => {
  const { user } = useAuth<{ role?: string }>()
  if (user?.role !== 'admin') return null

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        flexWrap: 'wrap',
        marginBottom: 32,
        padding: '20px 24px',
        border: '1px solid var(--theme-elevation-150)',
        borderRadius: 8,
        background: 'var(--theme-elevation-50)',
      }}
    >
      <div>
        <h3 style={{ margin: '0 0 4px' }}>Vendor Finder</h3>
        <p style={{ margin: 0, opacity: 0.75 }}>
          Search vendors and products. Quick link: code3.ae/vendor-finder
        </p>
      </div>
      <a
        href="/vendor-finder"
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn--style-primary btn--size-medium"
        // The admin's link colour overrides .btn's text colour on an <a>, which made the
        // label the same dark grey as the button. Set it explicitly to match Payload buttons.
        style={{ margin: 0, textDecoration: 'none', color: 'var(--theme-elevation-0)' }}
      >
        Open Vendor Finder ↗
      </a>
    </div>
  )
}
