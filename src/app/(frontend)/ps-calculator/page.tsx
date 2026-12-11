import React from 'react'
import { headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'
import { Clock, MapPin, Layers } from 'lucide-react'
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
    // overflow-x-clip (not overflow-hidden) keeps the glows contained without
    // creating a scroll container, which would break the sticky estimate panel.
    <main className="relative min-h-screen overflow-x-clip bg-[#0b0b10] text-white">
      {/* Background: faint grid + brand glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse at top, black 30%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse at top, black 30%, transparent 75%)',
        }}
      />
      <div aria-hidden className="pointer-events-none absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-primary_red/40 blur-[120px]" />
      <div aria-hidden className="pointer-events-none absolute -right-32 top-40 h-96 w-96 rounded-full bg-[#ff4d5e]/20 blur-[120px]" />

      <div className="container relative mx-auto max-w-6xl px-5">
        <header className="flex items-center justify-between py-6">
          <a href="https://www.code3.ae" className="font-mechano text-2xl tracking-wide">
            CODE3
          </a>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-white/60 sm:inline">{user.name || user.email}</span>
            <PsLogoutButton />
          </div>
        </header>

        <section className="pb-10 pt-6 md:pb-14 md:pt-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary_red/40 bg-primary_red/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#ff8a95]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff4d5e]" />
            Procurement &amp; Supply
          </span>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-tight md:text-5xl">
            Estimate your project manpower{' '}
            <span className="bg-gradient-to-r from-[#ff4d5e] to-[#ff9aa4] bg-clip-text text-transparent">
              in seconds
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-base text-white/65 md:text-lg">
            Technicians, engineers and cabling for ICT, ELV, AV, cyber security and cloud projects
            across all seven emirates.
          </p>
          <ul className="mt-7 flex flex-wrap gap-3 text-sm text-white/75">
            {[
              { icon: Layers, text: `${categories.length || 5} service categories` },
              { icon: MapPin, text: `${locations.length || 7} emirates covered` },
              { icon: Clock, text: 'Instant estimate incl. VAT' },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3.5 py-1.5 ring-1 ring-white/10">
                <Icon className="h-4 w-4 text-[#ff6b78]" />
                {text}
              </li>
            ))}
          </ul>
        </section>

        <div className="pb-16">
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
            <div className="rounded-3xl bg-white p-10 text-center text-slate-700 shadow-2xl">
              The calculator is being set up. Please check back soon.
            </div>
          )}
          <p className="mt-12 text-center text-xs text-white/40">
            © {new Date().getFullYear()} CODE3 Technologies ·{' '}
            <a href="https://www.code3.ae" className="underline hover:text-white/70">
              www.code3.ae
            </a>
          </p>
        </div>
      </div>
    </main>
  )
}
