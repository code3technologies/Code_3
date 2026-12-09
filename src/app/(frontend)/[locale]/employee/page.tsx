import type { Metadata } from 'next'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import React from 'react'
import { Globe, Mail, MapPin, Phone, Search, Tag, User as UserIcon, Building2, Info } from 'lucide-react'
import { getPortalUser } from '@/utilities/getPortalUser'
import { LogoutButton } from './LogoutButton'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Employee Dashboard | CODE3',
  robots: { index: false, follow: false },
}

type Args = { searchParams: Promise<{ q?: string; letter?: string }> }

const LETTERS = ['#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')]

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Wraps every occurrence of the search words in <mark>.
const Highlight = ({ text, terms }: { text: string; terms: string[] }) => {
  if (!terms.length || !text) return <>{text}</>
  const re = new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'gi')
  return (
    <>
      {text.split(re).map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded bg-amber-100 px-0.5 text-inherit">
            {part}
          </mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        ),
      )}
    </>
  )
}

const splitTags = (s?: string | null) =>
  Array.from(new Set((s || '').split(/\s*[|,;/\n]\s*/).map((t) => t.trim()).filter(Boolean)))

// Picks an icon and, where it makes sense, a link for a sheet column.
const describe = (label: string, value: string) => {
  const l = label.toLowerCase()
  const v = value.trim()
  if (/e-?mail/.test(l) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
    return { Icon: Mail, href: `mailto:${v.split(/[\s,;]/)[0]}` }
  if (/phone|mobile|tel|contact no|whatsapp/.test(l) && /\d{5,}/.test(v.replace(/\D/g, '')))
    return { Icon: Phone, href: `tel:${v.split(/[,;/]/)[0].replace(/[^\d+]/g, '')}` }
  if (/web|url|site/.test(l) || /^(https?:\/\/|www\.)/i.test(v))
    return { Icon: Globe, href: /^https?:\/\//i.test(v) ? v : `https://${v}`, external: true }
  if (/address|location|city|country|area/.test(l)) return { Icon: MapPin }
  if (/contact|person|name|manager|rep/.test(l)) return { Icon: UserIcon }
  if (/product|brand|item|categor|service|solution/.test(l)) return { Icon: Tag }
  return { Icon: Info }
}

export default async function EmployeeDashboard({ searchParams }: Args) {
  const payload = await getPayload({ config: configPromise })
  const user = await getPortalUser(payload, await getHeaders())
  if (!user) redirect('/employee/login')

  const allowed = user.role === 'employee' || user.role === 'admin'
  const { q = '', letter = '' } = await searchParams
  const query = q.trim().slice(0, 100)
  const terms = query.split(/\s+/).filter((t) => t.length > 1)
  const firstName = (user.name || user.email || '').split(/[\s@]/)[0]

  const authUser = { ...user, collection: 'users' } as never

  const results =
    allowed && query
      ? await payload.find({
          collection: 'vendors',
          where: { searchText: { like: query } },
          sort: 'name',
          limit: 100,
          depth: 0,
          overrideAccess: false,
          user: authUser,
        })
      : null

  // Browse list (no search yet): every vendor name, for the A-Z directory.
  const directory =
    allowed && !query
      ? (
          await payload.find({
            collection: 'vendors',
            sort: 'name',
            limit: 2000,
            depth: 0,
            pagination: false,
            select: { name: true, products: true },
            overrideAccess: false,
            user: authUser,
          })
        ).docs
      : []

  const meta = allowed
    ? await payload.find({
        collection: 'vendors',
        sort: '-updatedAt',
        limit: 1,
        depth: 0,
        select: { updatedAt: true },
        overrideAccess: false,
        user: authUser,
      })
    : null
  const total = meta?.totalDocs || 0
  const lastUpdated = meta?.docs[0]?.updatedAt
    ? new Date(meta.docs[0].updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : null

  const letterOf = (name: string) => {
    const c = name.trim().charAt(0).toUpperCase()
    return c >= 'A' && c <= 'Z' ? c : '#'
  }
  const activeLetters = new Set(directory.map((d) => letterOf(d.name)))
  const shown = letter ? directory.filter((d) => letterOf(d.name) === letter) : directory

  return (
    <div className="container pt-28 pb-24">
      {/* Hero / search band */}
      <section
        className="relative overflow-hidden rounded-3xl px-6 py-10 text-white shadow-xl sm:px-10 sm:py-12"
        style={{ background: 'linear-gradient(-135deg, #8b0f1f 0%, #d7213c 25%, #2d0e0e 100%)' }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl"
        />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">CODE3 Employee Portal</p>
            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Vendor &amp; Product Finder</h1>
            <p className="mt-2 text-white/80">
              Welcome back{firstName ? `, ${firstName}` : ''}. Find who supplies what in seconds.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-sm font-bold"
            >
              {(user.name || user.email || '?').charAt(0).toUpperCase()}
            </span>
            <LogoutButton />
          </div>
        </div>

        {allowed && (
          <>
            <form method="GET" action="/employee" className="relative mt-8 flex max-w-3xl gap-2 rounded-full bg-white p-1.5 shadow-lg">
              <Search aria-hidden className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                name="q"
                defaultValue={query}
                autoFocus
                placeholder="Search a vendor, product or brand…"
                aria-label="Search vendors and products"
                className="h-12 min-w-0 flex-1 rounded-full bg-transparent pl-11 pr-3 text-gray-900 outline-none placeholder:text-gray-400"
              />
              <button
                type="submit"
                className="h-12 shrink-0 rounded-full bg-primary_red px-6 font-semibold text-white transition-colors hover:bg-secondary_red sm:px-8"
              >
                Search
              </button>
            </form>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/80">
              <span className="flex items-center gap-2">
                <Building2 aria-hidden className="h-4 w-4" />
                <strong className="text-white">{total}</strong> vendors
              </span>
              {lastUpdated && <span>Directory updated {lastUpdated}</span>}
            </div>
          </>
        )}
      </section>

      {!allowed && (
        <p className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
          This account doesn&apos;t have employee access. Ask an admin to set your role to Employee.
        </p>
      )}

      {/* Search results */}
      {results && (
        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-xl font-semibold text-gray-900">
              {results.totalDocs === 0
                ? `No matches for “${query}”`
                : `${results.totalDocs} result${results.totalDocs === 1 ? '' : 's'} for “${query}”`}
            </h2>
            <Link href="/employee" className="text-sm font-medium text-primary_red hover:underline">
              Clear search · Browse all vendors
            </Link>
          </div>
          {results.totalDocs > results.docs.length && (
            <p className="mb-4 text-sm text-gray-500">
              Showing the first {results.docs.length}. Add another word to narrow it down.
            </p>
          )}
          {results.totalDocs === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 p-10 text-center text-gray-600">
              Try a shorter word, a brand name (e.g. “Cisco”), or a product type (e.g. “camera”).
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {results.docs.map((v) => {
                const tags = splitTags(v.products)
                const tagSet = new Set(tags.map((t) => t.toLowerCase()))
                const details = (v.details || []).filter(
                  (d) =>
                    d.value &&
                    d.value !== v.name &&
                    !(d.value && splitTags(d.value).every((t) => tagSet.has(t.toLowerCase()))),
                )
                return (
                  <article
                    key={v.id}
                    className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
                  >
                    <div className="flex items-start gap-4">
                      <span
                        aria-hidden
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-lg font-bold text-primary_red"
                      >
                        {v.name.charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-semibold leading-snug text-gray-900">
                          <Highlight text={v.name} terms={terms} />
                        </h3>
                        {tags.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {tags.map((t) => (
                              <span
                                key={t}
                                className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700"
                              >
                                <Highlight text={t} terms={terms} />
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    {details.length > 0 && (
                      <dl className="mt-5 space-y-2.5 border-t border-gray-100 pt-4 text-sm">
                        {details.map((d) => {
                          const { Icon, href, external } = describe(d.label || '', d.value || '')
                          return (
                            <div key={d.id} className="flex gap-3">
                              <Icon aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                              <dt className="w-28 shrink-0 text-gray-500">{d.label}</dt>
                              <dd className="min-w-0 flex-1 break-words text-gray-900">
                                {href ? (
                                  <a
                                    href={href}
                                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                                    className="text-primary_red hover:underline"
                                  >
                                    {d.value}
                                  </a>
                                ) : (
                                  <Highlight text={d.value || ''} terms={terms} />
                                )}
                              </dd>
                            </div>
                          )
                        })}
                      </dl>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </section>
      )}

      {/* A-Z directory */}
      {allowed && !query && (
        <section className="mt-10">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-xl font-semibold text-gray-900">
              {letter ? `Vendors starting with “${letter}”` : 'All vendors'}
            </h2>
            <span className="text-sm text-gray-500">{shown.length} shown</span>
          </div>
          <nav aria-label="Browse vendors by letter" className="mb-6 flex flex-wrap gap-1.5">
            <Link
              href="/employee"
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${!letter ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              All
            </Link>
            {LETTERS.map((L) =>
              activeLetters.has(L) ? (
                <Link
                  key={L}
                  href={`/employee?letter=${encodeURIComponent(L)}`}
                  className={`w-9 rounded-lg py-1.5 text-center text-sm font-semibold transition-colors ${letter === L ? 'bg-primary_red text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  {L}
                </Link>
              ) : (
                <span key={L} className="w-9 rounded-lg py-1.5 text-center text-sm font-semibold text-gray-300">
                  {L}
                </span>
              ),
            )}
          </nav>
          {shown.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 p-10 text-center text-gray-600">
              {total === 0
                ? 'The vendor directory is empty. An admin needs to import the vendor sheet first.'
                : 'No vendors under this letter.'}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {shown.map((v) => {
                const tags = splitTags(v.products)
                return (
                  <Link
                    key={v.id}
                    href={`/employee?q=${encodeURIComponent(v.name)}`}
                    className="group flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-primary_red/40 hover:shadow-md"
                  >
                    <span
                      aria-hidden
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-sm font-bold text-primary_red"
                    >
                      {v.name.charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-gray-900 group-hover:text-primary_red">
                        {v.name}
                      </span>
                      {tags.length > 0 && (
                        <span className="mt-0.5 block truncate text-xs text-gray-500">
                          {tags.slice(0, 3).join(' · ')}
                          {tags.length > 3 ? ` +${tags.length - 3}` : ''}
                        </span>
                      )}
                    </span>
                  </Link>
                )
              })}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
