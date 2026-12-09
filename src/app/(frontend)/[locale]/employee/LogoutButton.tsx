'use client'
import React from 'react'

export const LogoutButton: React.FC = () => (
  <button
    type="button"
    onClick={async () => {
      await fetch('/api/users/logout', { method: 'POST', credentials: 'include' })
      window.location.href = '/employee/login'
    }}
    className="rounded-full border border-white/40 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-gray-900"
  >
    Log out
  </button>
)
