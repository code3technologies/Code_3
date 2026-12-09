'use client'

import React, { useState } from 'react'
import { Calculator, Loader2, RotateCcw } from 'lucide-react'

type Role = { key: 'technician' | 'l1' | 'l2' | 'l3'; label: string; min: number }

type Result = {
  ok: true
  currency: string
  showBreakdown: boolean
  lines: { label: string; detail: string; amount: number }[]
  subtotal: number
  vatPercent: number
  vat: number
  total: number
  note: string
}

type Props = {
  categories: string[]
  locations: string[]
  cablingTypes: string[]
  roles: Role[]
  maxPeople: number
  maxDays: number
  maxPoints: number
}

const fieldCls =
  'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-primary_red focus:ring-2 focus:ring-primary_red/20 disabled:bg-slate-100 disabled:text-slate-400'
const labelCls = 'mb-1.5 block text-sm font-medium text-slate-700'

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)

export function PsCalculatorForm({
  categories,
  locations,
  cablingTypes,
  roles,
  maxPeople,
  maxDays,
  maxPoints,
}: Props) {
  const initialStaff = () =>
    Object.fromEntries(roles.map((r) => [r.key, { count: r.min, days: r.min ? 1 : 0 }])) as Record<
      Role['key'],
      { count: number; days: number }
    >

  const [category, setCategory] = useState('')
  const [cabling, setCabling] = useState<'' | 'yes' | 'no'>('')
  const [location, setLocation] = useState('')
  const [points, setPoints] = useState<Record<string, number>>({})
  const [staff, setStaff] = useState(initialStaff)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<Result | null>(null)

  const setCount = (key: Role['key'], count: number) =>
    setStaff((s) => ({ ...s, [key]: { count, days: count ? Math.max(s[key].days, 1) : 0 } }))
  const setDays = (key: Role['key'], days: number) =>
    setStaff((s) => ({ ...s, [key]: { ...s[key], days } }))

  const fmt = (n: number, currency: string) =>
    `${currency} ${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setResult(null)
    if (!category || !cabling || !location) {
      setError('Please choose a category, cabling and location.')
      return
    }
    const cablingRows =
      cabling === 'yes'
        ? cablingTypes.map((type) => ({ type, points: points[type] || 0 })).filter((r) => r.points > 0)
        : []
    if (cabling === 'yes' && !cablingRows.length) {
      setError('Enter the number of points for at least one cabling type.')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/ps-calculator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, cabling: cablingRows, location, staff }),
      })
      const data = await res.json()
      if (!data.ok) setError(data.error || 'Could not calculate. Please try again.')
      else setResult(data)
    } catch {
      setError('Could not reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setCategory('')
    setCabling('')
    setLocation('')
    setPoints({})
    setStaff(initialStaff())
    setResult(null)
    setError('')
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <form onSubmit={onSubmit} className="rounded-2xl bg-white p-6 shadow-xl ring-1 ring-black/5 md:p-8">
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="ps-category" className={labelCls}>
              Category
            </label>
            <select id="ps-category" className={fieldCls} value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Select…</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ps-cabling" className={labelCls}>
              Is cabling needed?
            </label>
            <select
              id="ps-cabling"
              className={fieldCls}
              value={cabling}
              onChange={(e) => setCabling(e.target.value as '' | 'yes' | 'no')}
            >
              <option value="">Select…</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </div>
          <div>
            <label htmlFor="ps-location" className={labelCls}>
              Location
            </label>
            <select id="ps-location" className={fieldCls} value={location} onChange={(e) => setLocation(e.target.value)}>
              <option value="">Select…</option>
              {locations.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </div>
        </div>

        {cabling === 'yes' && cablingTypes.length > 0 && (
          <>
            <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wider text-slate-500">Cabling</h2>
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {cablingTypes.map((type, i) => (
                <div key={type} className="grid grid-cols-[1fr_130px] items-end gap-3 p-4">
                  <div className="pb-2.5 text-sm font-medium">{type}</div>
                  <div>
                    <label htmlFor={`ps-cable-${i}`} className="mb-1 block text-xs text-slate-500">
                      No. of points
                    </label>
                    <input
                      id={`ps-cable-${i}`}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={maxPoints}
                      placeholder="0"
                      className={fieldCls}
                      value={points[type] || ''}
                      onChange={(e) => setPoints((p) => ({ ...p, [type]: Number(e.target.value) }))}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wider text-slate-500">Manpower</h2>
        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {roles.map((r) => (
            <div key={r.key} className="grid grid-cols-[1fr_110px_110px] items-end gap-3 p-4">
              <div className="pb-2.5 text-sm font-medium">{r.label}</div>
              <div>
                <label htmlFor={`ps-${r.key}-count`} className="mb-1 block text-xs text-slate-500">
                  How many
                </label>
                <select
                  id={`ps-${r.key}-count`}
                  className={fieldCls}
                  value={staff[r.key].count}
                  onChange={(e) => setCount(r.key, Number(e.target.value))}
                >
                  {range(r.min, maxPeople).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`ps-${r.key}-days`} className="mb-1 block text-xs text-slate-500">
                  Days needed
                </label>
                <input
                  id={`ps-${r.key}-days`}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={maxDays}
                  required={staff[r.key].count > 0}
                  disabled={staff[r.key].count === 0}
                  className={fieldCls}
                  value={staff[r.key].count === 0 ? '' : staff[r.key].days || ''}
                  onChange={(e) => setDays(r.key, Number(e.target.value))}
                />
              </div>
            </div>
          ))}
        </div>

        {error && <p className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary_red px-6 text-sm font-semibold text-white shadow transition hover:bg-[#a50b18] disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Calculator className="h-4 w-4" />}
            Calculate
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 px-5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>
      </form>

      <aside className="h-fit rounded-2xl bg-white p-6 shadow-xl ring-1 ring-black/5 lg:sticky lg:top-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">Estimate</h2>
        {!result ? (
          <p className="mt-4 text-sm text-slate-500">Fill in the form and press Calculate to see the estimate.</p>
        ) : (
          <div className="mt-4 text-sm">
            {result.showBreakdown && result.lines.length > 0 && (
              <ul className="space-y-2.5 border-b border-slate-100 pb-4">
                {result.lines.map((l) => (
                  <li key={l.label} className="flex justify-between gap-3">
                    <span>
                      {l.label}
                      <span className="block text-xs text-slate-500">{l.detail}</span>
                    </span>
                    <span className="whitespace-nowrap font-medium">{fmt(l.amount, result.currency)}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="space-y-2 py-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{fmt(result.subtotal, result.currency)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>VAT ({result.vatPercent}%)</span>
                <span>{fmt(result.vat, result.currency)}</span>
              </div>
            </div>
            <div className="flex items-baseline justify-between rounded-xl bg-primary_red/5 px-4 py-3">
              <span className="font-semibold">Total</span>
              <span className="text-xl font-bold text-primary_red">{fmt(result.total, result.currency)}</span>
            </div>
            {result.note && <p className="mt-4 text-xs leading-relaxed text-slate-500">{result.note}</p>}
          </div>
        )}
      </aside>
    </div>
  )
}
