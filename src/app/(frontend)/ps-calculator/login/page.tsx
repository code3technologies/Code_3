import React from 'react'
import { headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'
import { Logo } from '@/components/Logo/Logo'
import { getPsStaffUser } from '@/utilities/psCalculatorAccess'
import { PsLoginForm } from './PsLoginForm'

export const dynamic = 'force-dynamic'

// Served at pscalculator.code3.ae/login (see src/middleware.ts). Styled after
// the CMS admin login so staff see the same sign-in screen everywhere.
export default async function PsCalculatorLoginPage() {
  if (await getPsStaffUser(await getHeaders())) redirect('/')

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-5 py-12">
      <div className="w-full max-w-[480px] rounded-2xl border border-slate-200 bg-[#f8f9fb] px-7 pb-7 pt-8 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
        <div className="mb-10 flex justify-center">
          <Logo width={130} height={34} alt="CODE3" />
        </div>
        <PsLoginForm />
      </div>
    </main>
  )
}
