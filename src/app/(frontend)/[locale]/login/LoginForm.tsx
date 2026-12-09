'use client'
import React, { useState } from 'react'

export const LoginForm: React.FC = () => {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/users/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.get('email'), password: form.get('password') }),
      })
      if (!res.ok) {
        setError('Incorrect email or password.')
        return
      }
      // The server checks the account's role and redirects (admin -> /admin, employee -> /employee).
      window.location.href = '/api/login-redirect'
    } catch {
      setError('Could not reach the server. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const input =
    'h-11 w-full rounded-lg border border-gray-300 bg-white px-4 text-gray-900 outline-none focus:border-primary_red'

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-gray-700">Email</span>
        <input name="email" type="email" required autoComplete="username" className={input} />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-gray-700">Password</span>
        <input name="password" type="password" required autoComplete="current-password" className={input} />
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="h-11 w-full rounded-full bg-primary_red font-semibold text-white transition-colors hover:bg-secondary_red disabled:opacity-60"
      >
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
      <p className="text-center text-sm text-gray-500">
        Forgot your password? Ask an admin to reset it.
      </p>
    </form>
  )
}
