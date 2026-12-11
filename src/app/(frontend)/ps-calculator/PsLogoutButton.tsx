'use client'

import React, { useState } from 'react'
import { LogOut } from 'lucide-react'

export function PsLogoutButton() {
  const [busy, setBusy] = useState(false)
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true)
        await fetch('/api/users/logout', { method: 'POST', credentials: 'include' }).catch(() => {})
        window.location.href = '/login'
      }}
      className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-white/90 transition hover:border-white/40 hover:bg-white/5 disabled:opacity-60"
    >
      <LogOut className="h-4 w-4" />
      Sign out
    </button>
  )
}
