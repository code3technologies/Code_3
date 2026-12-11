'use client'

import React, { useState } from 'react'
import { Loader2 } from 'lucide-react'

const STAFF_ROLES = ['admin', 'employee']

export function PsLoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      // Same-origin call, so Payload sets its login cookie on this subdomain.
      const res = await fetch('/api/users/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        setError('Incorrect email or password.')
        return
      }
      if (!STAFF_ROLES.includes(data?.user?.role)) {
        await fetch('/api/users/logout', { method: 'POST', credentials: 'include' }).catch(() => {})
        setError('This account does not have access to the PS calculator.')
        return
      }
      window.location.href = '/'
    } catch {
      setError('Could not sign in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputCls =
    'mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder-white/30 outline-none transition focus:border-[#ff6b78] focus:ring-2 focus:ring-primary_red/30'

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block text-sm font-medium text-white/80">
        Email
        <input
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputCls}
          placeholder="name@code3.ae"
        />
      </label>
      <label className="block text-sm font-medium text-white/80">
        Password
        <input
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputCls}
        />
      </label>

      {error && (
        <p role="alert" className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary_red to-[#ff4d5e] px-5 py-3 font-semibold text-white shadow-lg shadow-primary_red/30 transition hover:brightness-110 disabled:opacity-60"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Sign in
      </button>
      <p className="text-center text-xs text-white/45">
        Forgot your password? Ask a CODE3 admin to reset it.
      </p>
    </form>
  )
}
