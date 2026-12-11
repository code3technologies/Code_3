import React from 'react'
import { headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPsOptions, MAX_DAYS, MAX_PEOPLE, MAX_POINTS, PS_ROLES } from '@/utilities/psCalculator'
import { getPsStaffUser } from '@/utilities/psCalculatorAccess'
import { PsCalculatorForm } from './PsCalculatorForm'
import { PsLogoutButton } from './PsLogoutButton'

export const dynamic = 'force-dynamic'

export default async function PsCalculatorPage() {
  // Staff only: anyone not signed in as an admin or employee goes to the login page.
  const user = await getPsStaffUser(await getHeaders())
  if (!user) redirect('/login')

  const { categories, locations, cablingTypes } = await getPsOptions()

  return (
    <main className="relative">
      <div className="relative overflow-hidden bg-gradient-to-br from-[#1a0306] via-[#5c0710] to-primary_red">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl"
        />
        <div className="container relative mx-auto max-w-4xl px-5 pb-28 pt-10 text-white">
          <div className="flex items-center justify-between gap-4">
            <a href="https://www.code3.ae" className="font-mechano text-2xl tracking-wide">
              CODE3
            </a>
            <div className="flex items-center gap-3">
              <span className="hidden text-sm text-white/75 sm:inline">{user.name || user.email}</span>
              <PsLogoutButton />
            </div>
          </div>
          <h1 className="mt-8 text-3xl font-semibold md:text-4xl">PS Calculator</h1>
          <p className="mt-2 max-w-2xl text-white/80">
            Procurement &amp; Supply estimate for manpower on ICT, ELV, AV, cyber security and cloud
            projects anywhere in the UAE.
          </p>
        </div>
      </div>

      <div className="container relative mx-auto -mt-20 max-w-4xl px-5 pb-16">
        {categories.length && locations.length ? (
          <PsCalculatorForm
            categories={categories}
            locations={locations}
            cablingTypes={cablingTypes}
            maxPoints={MAX_POINTS}
            roles={PS_ROLES.map(({ key, label, min }) => ({ key, label, min }))}
            maxPeople={MAX_PEOPLE}
            maxDays={MAX_DAYS}
          />
        ) : (
          <div className="rounded-2xl bg-white p-8 text-center shadow-xl">
            The calculator is being set up. Please check back soon.
          </div>
        )}
        <p className="mt-8 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} CODE3 Technologies ·{' '}
          <a href="https://www.code3.ae/contact" className="underline hover:text-primary_red">
            Contact us
          </a>
        </p>
      </div>
    </main>
  )
}
