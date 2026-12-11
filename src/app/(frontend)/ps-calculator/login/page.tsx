import React from 'react'
import { headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'
import { Lock } from 'lucide-react'
import { getPsStaffUser } from '@/utilities/psCalculatorAccess'
import { PsLoginForm } from './PsLoginForm'

export const dynamic = 'force-dynamic'

// Served at pscalculator.code3.ae/login (see src/middleware.ts).
export default async function PsCalculatorLoginPage() {
  if (await getPsStaffUser(await getHeaders())) redirect('/')

  return (
    <main className="relative">
      <div className="relative overflow-hidden bg-gradient-to-br from-[#1a0306] via-[#5c0710] to-primary_red">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl"
        />
        <div className="container relative mx-auto max-w-md px-5 pb-28 pt-10 text-white">
          <a href="https://www.code3.ae" className="font-mechano text-2xl tracking-wide">
            CODE3
          </a>
          <h1 className="mt-8 text-3xl font-semibold">PS Calculator</h1>
          <p className="mt-2 text-white/80">For CODE3 staff only.</p>
        </div>
      </div>

      <div className="container relative mx-auto -mt-20 max-w-md px-5 pb-16">
        <div className="rounded-2xl bg-white p-6 shadow-xl md:p-8">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary_red/10 text-primary_red">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold">Employee login</h2>
              <p className="text-sm text-slate-500">Sign in with your CODE3 staff account.</p>
            </div>
          </div>
          <PsLoginForm />
        </div>
        <p className="mt-8 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} CODE3 Technologies
        </p>
      </div>
    </main>
  )
}
