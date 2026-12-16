'use client'
import React, { useState } from 'react'

type Result = {
  ok: boolean
  error?: string
  imported?: number
  skipped?: number
  vendorColumn?: string
  productColumns?: string[]
}

// Shown above the Vendors list in the admin panel.
export const VendorImport: React.FC = () => {
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<Result | null>(null)

  const upload = async () => {
    if (!file) return
    if (!window.confirm('This replaces ALL current vendors with the rows in this file. Continue?')) return
    setBusy(true)
    setResult(null)
    try {
      const body = new FormData()
      body.append('file', file)
      const res = await fetch('/api/vendors-import', { method: 'POST', body, credentials: 'include' })
      setResult(await res.json())
      if (res.ok) setTimeout(() => window.location.reload(), 1500)
    } catch (e) {
      setResult({ ok: false, error: (e as Error).message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="gutter--left gutter--right" style={{ marginBottom: 24 }}>
      <div style={{ border: '1px solid var(--theme-elevation-150)', borderRadius: 6, padding: 16 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
            margin: '0 0 6px',
          }}
        >
          <h4 style={{ margin: 0 }}>Import vendor sheet</h4>
          <a
            href="/vendor-finder"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--style-secondary btn--size-small"
            style={{ margin: 0, textDecoration: 'none' }}
          >
            Open Vendor Finder ↗
          </a>
        </div>
        <p style={{ margin: '0 0 12px', opacity: 0.75 }}>
          Upload an Excel (.xlsx) or .csv file. The first row must be the column headings. Uploading replaces
          the whole vendor list, so always upload the complete sheet. Employees search it at /vendor-finder.
        </p>
        <input type="file" accept=".xlsx,.csv" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <button
          type="button"
          className="btn btn--style-primary btn--size-small"
          style={{ marginLeft: 12 }}
          disabled={!file || busy}
          onClick={upload}
        >
          {busy ? 'Importing…' : 'Import'}
        </button>
        {result && (
          <p style={{ marginTop: 12, color: result.ok ? 'var(--theme-success-500)' : 'var(--theme-error-500)' }}>
            {result.ok
              ? `Imported ${result.imported} vendors${result.skipped ? ` (${result.skipped} rows skipped - no vendor name)` : ''}. Vendor column: "${result.vendorColumn}"${result.productColumns?.length ? `; product columns: ${result.productColumns.join(', ')}` : ''}.`
              : result.error}
          </p>
        )}
      </div>
    </div>
  )
}
