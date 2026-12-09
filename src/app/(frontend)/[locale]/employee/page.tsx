import type { Metadata } from 'next'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'
import React from 'react'
import { getPortalUser } from '@/utilities/getPortalUser'
import { LogoutButton } from './LogoutButton'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Employee Dashboard | CODE3',
  robots: { index: false, follow: false },
}

type Args = { searchParams: Promise<{ q?: string }> }

export default async function EmployeeDashboard({ searchParams }: Args) {
  const payload = await getPayload({ config: configPromise })
  const user = await getPortalUser(payload, await getHeaders())
  if (!user) redirect('/employee/login')

  const allowed = user.role === 'employee' || user.role === 'admin'
  const { q = '' } = await searchParams
  const query = q.trim().slice(0, 100)

  const results =
    allowed && query
      ? await payload.find({
          collection: 'vendors',
          where: { searchText: { like: query } },
          sort: 'name',
          limit: 100,
          depth: 0,
          overrideAccess: false,
          user: { ...user, collection: 'users' } as never,
        })
      : null
  const total = allowed ? (await payload.count({ collection: 'vendors', overrideAccess: true })).totalDocs : 0

  return (
    <div className="container pt-24 pb-24">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Employee Dashboard</h1>
          <p className="mt-1 text-gray-600">Signed in as {user.name || user.email}</p>
        </div>
        <LogoutButton />
      </div>

      {!allowed ? (
        <p className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-700">
          This account doesn&apos;t have employee access. Ask an admin to set your role to Employee.
        </p>
      ) : (
        <>
          <form method="GET" action="/employee" className="mb-8 flex max-w-2xl gap-3">
            <input
              type="search"
              name="q"
              defaultValue={query}
              autoFocus
              placeholder="Search a vendor, product or brand…"
              aria-label="Search vendors and products"
              className="h-12 flex-1 rounded-full border border-gray-300 bg-white px-5 text-gray-900 outline-none focus:border-primary_red"
            />
            <button
              type="submit"
              className="h-12 rounded-full bg-primary_red px-7 font-semibold text-white transition-colors hover:bg-secondary_red"
            >
              Search
            </button>
          </form>

          {!query && (
            <p className="text-gray-600">
              {total > 0
                ? `${total} vendors in the directory. Type a vendor name, product or brand to search.`
                : 'The vendor directory is empty. An admin needs to import the vendor sheet first.'}
            </p>
          )}

          {results && (
            <>
              <p className="mb-4 text-gray-600">
                {results.totalDocs === 0
                  ? `No vendors or products match "${query}".`
                  : `${results.totalDocs} result${results.totalDocs === 1 ? '' : 's'} for "${query}"${results.totalDocs > results.docs.length ? ` (showing first ${results.docs.length} - refine your search)` : ''}`}
              </p>
              <div className="grid gap-4 md:grid-cols-2">
                {results.docs.map((v) => (
                  <div key={v.id} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-1 text-lg font-semibold text-gray-900">{v.name}</h2>
                    {v.products && <p className="mb-3 text-sm text-primary_red">{v.products}</p>}
                    <dl className="grid grid-cols-[minmax(0,140px)_1fr] gap-x-3 gap-y-1 text-sm">
                      {(v.details || []).map((d) => (
                        <React.Fragment key={d.id}>
                          <dt className="text-gray-500">{d.label}</dt>
                          <dd className="break-words text-gray-900">{d.value}</dd>
                        </React.Fragment>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
