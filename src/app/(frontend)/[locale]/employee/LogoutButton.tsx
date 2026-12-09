'use client'
import React from 'react'

export const LogoutButton: React.FC = () => (
  <button
    type="button"
    onClick={async () => {
      await fetch('/api/users/logout', { method: 'POST', credentials: 'include' })
      window.location.href = '/employee/login'
    }}
    className="rounded-full border border-gray-300 px-5 py-2 text-sm font-semibold text-gray-800 transition-colors hover:border-primary_red hover:text-primary_red"
  >
    Log out
  </button>
)
