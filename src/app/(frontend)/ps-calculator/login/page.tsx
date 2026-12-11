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
    <main className="relative flex min-h-screen items-center justify-center overflow-x-clip bg-[#0b0b10] px-5 py-16 text-white">
      <div aria-hidden className="pointer-events-none absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-primary_red/40 blur-[120px]" />
      <div aria-hidden className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-[#ff4d5e]/20 blur-[120px]" />

      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="font-mechano text-3xl tracking-wide">CODE3</span>
          <p className="mt-2 text-sm uppercase tracking-[0.18em] text-[#ff8a95]">PS Calculator</p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-8 shadow-2xl backdrop-blur">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary_red/20 text-[#ff6b78]">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-semibold">Employee login</h1>
              <p className="text-sm text-white/55">Sign in with your CODE3 staff account.</p>
            </div>
          </div>
          <PsLoginForm />
        </div>

        <p className="mt-8 text-center text-xs text-white/40">
          © {new Date().getFullYear()} CODE3 Technologies · For CODE3 staff only
        </p>
      </div>
    </main>
  )
}
