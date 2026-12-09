import type { Metadata } from 'next'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'
import React from 'react'
import { LayoutDashboard, Search, ShieldCheck } from 'lucide-react'
import { getPortalUser } from '@/utilities/getPortalUser'
import { LoginForm } from './LoginForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Login | CODE3',
  robots: { index: false, follow: false },
}

export default async function LoginPage() {
  // Already signed in: skip the form and go straight to the right place.
  const payload = await getPayload({ config: configPromise })
  const user = await getPortalUser(payload, await getHeaders())
  if (user) redirect(user.role === 'employee' ? '/employee' : '/admin')

  return (
    <div className="container pt-28 pb-24">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-xl md:grid-cols-2">
        <div
          className="relative hidden flex-col justify-between p-10 text-white md:flex"
          style={{ background: 'linear-gradient(-135deg, #8b0f1f 0%, #d7213c 25%, #2d0e0e 100%)' }}
        >
          <div aria-hidden className="pointer-events-none absolute -left-16 -bottom-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">CODE3 Portal</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight">One login for the whole team</h2>
            <p className="mt-3 text-white/80">Sign in once and you&apos;ll be taken to the right place for your account.</p>
          </div>
          <ul className="relative mt-10 space-y-4 text-sm text-white/90">
            <li className="flex items-center gap-3">
              <LayoutDashboard aria-hidden className="h-5 w-5 shrink-0" /> Admins: website and content management
            </li>
            <li className="flex items-center gap-3">
              <Search aria-hidden className="h-5 w-5 shrink-0" /> Employees: vendor &amp; product finder
            </li>
            <li className="flex items-center gap-3">
              <ShieldCheck aria-hidden className="h-5 w-5 shrink-0" /> Internal use only: CODE3 staff
            </li>
          </ul>
        </div>
        <div className="p-8 sm:p-10">
          <h1 className="mb-1 text-2xl font-bold text-gray-900">Login</h1>
          <p className="mb-8 text-gray-600">Sign in with your CODE3 account.</p>
          <LoginForm />
        </div>
      </div>
    </div>
  )
}
