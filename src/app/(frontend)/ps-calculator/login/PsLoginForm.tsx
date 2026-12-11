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
    'mt-2 block w-full rounded border border-slate-300 bg-white px-2.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-slate-500'
  const labelCls = 'block text-sm text-slate-700'
  const req = <span className="ml-1 text-red-500">*</span>

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <label className={labelCls}>
        Email{req}
        <input
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputCls}
        />
      </label>
      <div>
        <label className={labelCls}>
          Password{req}
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputCls}
          />
        </label>
        {/* Password reset runs through the main site's CMS reset flow. */}
        <a
          href="https://www.code3.ae/admin/forgot"
          className="mt-2 inline-block text-sm text-slate-800 hover:underline"
        >
          Forgot password?
        </a>
      </div>

      {error && (
        <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-60"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Login
      </button>
    </form>
  )
}
