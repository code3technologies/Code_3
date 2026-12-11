'use client'

import React, { useState } from 'react'
import {
  ArrowRight,
  Cable,
  Calculator,
  Check,
  Cctv,
  Cloud,
  Layers,
  Loader2,
  MapPin,
  MonitorSpeaker,
  Network,
  RotateCcw,
  ShieldCheck,
  UserCog,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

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
  'h-11 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-sm text-slate-900 outline-none transition hover:border-slate-300 focus:border-primary_red focus:bg-white focus:ring-4 focus:ring-primary_red/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400'
const labelCls = 'mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500'

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)

const categoryIcon = (name: string): LucideIcon => {
  const n = name.toLowerCase()
  if (n.includes('ict') || n.includes('network')) return Network
  if (n.includes('elv') || n.includes('cctv')) return Cctv
  if (n === 'av' || n.includes('audio')) return MonitorSpeaker
  if (n.includes('cyber') || n.includes('security')) return ShieldCheck
  if (n.includes('cloud')) return Cloud
  return Layers
}

function Step({
  n,
  icon: Icon,
  title,
  hint,
  done,
  children,
}: {
  n: number
  icon: LucideIcon
  title: string
  hint?: string
  done?: boolean
  children: React.ReactNode
}) {
  return (
    <section className="rounded-3xl bg-white p-6 text-slate-900 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.5)] ring-1 ring-black/5 md:p-8">
      <div className="mb-6 flex items-center gap-4">
        <span
          className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition ${
            done ? 'bg-emerald-500 text-white' : 'bg-primary_red/10 text-primary_red'
          }`}
        >
          {done ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">Step {n}</p>
          <h2 className="text-lg font-semibold leading-tight">{title}</h2>
          {hint && <p className="mt-0.5 text-sm text-slate-500">{hint}</p>}
        </div>
      </div>
      {children}
    </section>
  )
}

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

  const showCabling = cabling === 'yes' && cablingTypes.length > 0
  const totalPoints = cablingTypes.reduce((s, t) => s + (points[t] || 0), 0)
  const people = roles.reduce((s, r) => s + staff[r.key].count, 0)
  const staffValid = roles.every((r) => staff[r.key].count === 0 || staff[r.key].days > 0)

  const steps = [
    { label: 'Project', done: Boolean(category && cabling) },
    ...(showCabling ? [{ label: 'Cabling', done: totalPoints > 0 }] : []),
    { label: 'Manpower', done: people > 0 && staffValid },
    { label: 'Location', done: Boolean(location) },
  ]
  const stepNo = (label: string) => steps.findIndex((s) => s.label === label) + 1
  const doneCount = steps.filter((s) => s.done).length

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
      // Session expired or signed out in another tab: back to the login page.
      if (res.status === 401) {
        window.location.href = '/login'
        return
      }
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
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <form onSubmit={onSubmit} className="space-y-5">
        {/* Progress */}
        <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 backdrop-blur">
          <div className="mb-3 flex items-center justify-between text-xs text-white/60">
            <span className="font-semibold uppercase tracking-[0.18em]">Your progress</span>
            <span>
              {doneCount} of {steps.length} steps
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary_red to-[#ff6b78] transition-all duration-500"
              style={{ width: `${(doneCount / steps.length) * 100}%` }}
            />
          </div>
          <ol className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs">
            {steps.map((s, i) => (
              <li key={s.label} className={`inline-flex items-center gap-1.5 ${s.done ? 'text-white' : 'text-white/45'}`}>
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                    s.done ? 'bg-emerald-500 text-white' : 'bg-white/10'
                  }`}
                >
                  {s.done ? <Check className="h-2.5 w-2.5" /> : i + 1}
                </span>
                {s.label}
              </li>
            ))}
          </ol>
        </div>

        <Step n={stepNo('Project')} icon={Layers} title="Project" hint="Pick the service category and tell us about cabling." done={steps[0].done}>
          <span className={labelCls}>Category</span>
          <div role="radiogroup" aria-label="Category" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
            {categories.map((c) => {
              const Icon = categoryIcon(c)
              const active = category === c
              return (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setCategory(c)}
                  className={`group flex flex-col items-center gap-2 rounded-2xl border p-4 text-center transition ${
                    active
                      ? 'border-primary_red bg-primary_red/5 shadow-[0_8px_24px_-10px_rgba(200,16,32,0.6)]'
                      : 'border-slate-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md'
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${
                      active ? 'bg-primary_red text-white' : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className={`text-sm font-semibold ${active ? 'text-primary_red' : 'text-slate-700'}`}>{c}</span>
                </button>
              )
            })}
          </div>

          <div className="mt-6">
            <span id="ps-cabling-label" className={labelCls}>
              Is cabling needed?
            </span>
            <div role="radiogroup" aria-labelledby="ps-cabling-label" className="grid max-w-sm grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              {(['yes', 'no'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={cabling === v}
                  onClick={() => setCabling(v)}
                  className={`h-10 rounded-lg text-sm font-semibold transition ${
                    cabling === v ? 'bg-white text-primary_red shadow ring-1 ring-black/5' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {v === 'yes' ? 'Yes, include cabling' : 'No cabling'}
                </button>
              ))}
            </div>
          </div>
        </Step>

        {showCabling && (
          <Step n={stepNo('Cabling')} icon={Cable} title="Cabling" hint="Enter the number of points for each cable type." done={totalPoints > 0}>
            <div className="grid gap-3 sm:grid-cols-2">
              {cablingTypes.map((type, i) => {
                const has = (points[type] || 0) > 0
                return (
                  <label
                    key={type}
                    htmlFor={`ps-cable-${i}`}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-4 transition ${
                      has ? 'border-primary_red/40 bg-primary_red/[0.03]' : 'border-slate-200'
                    }`}
                  >
                    <span className="flex items-center gap-3 text-sm font-medium text-slate-800">
                      <Cable className={`h-4 w-4 ${has ? 'text-primary_red' : 'text-slate-400'}`} />
                      {type}
                    </span>
                    <span className="relative w-28 shrink-0">
                      <input
                        id={`ps-cable-${i}`}
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={maxPoints}
                        placeholder="0"
                        className={`${fieldCls} pr-12 text-right`}
                        value={points[type] || ''}
                        onChange={(e) => setPoints((p) => ({ ...p, [type]: Number(e.target.value) }))}
                      />
                      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[11px] text-slate-400">
                        pts
                      </span>
                    </span>
                  </label>
                )
              })}
            </div>
          </Step>
        )}

        <Step n={stepNo('Manpower')} icon={Users} title="Manpower" hint="How many people at each level, and for how many days." done={people > 0 && staffValid}>
          <div className="space-y-3">
            {roles.map((r) => {
              const RoleIcon = r.key === 'technician' ? Wrench : UserCog
              const level = r.key === 'technician' ? 'Field' : r.key.toUpperCase()
              const active = staff[r.key].count > 0
              return (
                <div
                  key={r.key}
                  className={`grid grid-cols-1 items-center gap-3 rounded-2xl border p-4 transition sm:grid-cols-[1fr_130px_130px] ${
                    active ? 'border-slate-300 bg-white' : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${active ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-500'}`}>
                      <RoleIcon className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-slate-800">{r.label}</div>
                      <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{level}</div>
                    </div>
                  </div>
                  <div>
                    <label htmlFor={`ps-${r.key}-count`} className="mb-1 block text-[11px] font-medium text-slate-500">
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
                    <label htmlFor={`ps-${r.key}-days`} className="mb-1 block text-[11px] font-medium text-slate-500">
                      Days needed
                    </label>
                    <span className="relative block">
                      <input
                        id={`ps-${r.key}-days`}
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={maxDays}
                        required={active}
                        disabled={!active}
                        className={`${fieldCls} pr-12`}
                        value={active ? staff[r.key].days || '' : ''}
                        onChange={(e) => setDays(r.key, Number(e.target.value))}
                      />
                      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[11px] text-slate-400">
                        days
                      </span>
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </Step>

        <Step n={stepNo('Location')} icon={MapPin} title="Location" hint="Which emirate is the work in?" done={Boolean(location)}>
          <label htmlFor="ps-location" className={labelCls}>
            Emirate
          </label>
          <div className="relative sm:max-w-sm">
            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              id="ps-location"
              className={`${fieldCls} pl-10`}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            >
              <option value="">Select emirate…</option>
              {locations.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </div>
        </Step>

        {error && (
          <p role="alert" className="rounded-2xl bg-red-500/15 px-5 py-3.5 text-sm text-red-100 ring-1 ring-red-400/30">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-primary_red to-[#e0283a] px-7 text-sm font-semibold text-white shadow-[0_12px_30px_-10px_rgba(200,16,32,0.8)] transition hover:brightness-110 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Calculator className="h-4 w-4" />}
            Calculate estimate
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-12 items-center gap-2 rounded-xl px-5 text-sm font-medium text-white/70 ring-1 ring-white/15 transition hover:bg-white/5 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>
      </form>

      {/* Estimate panel */}
      <aside className="lg:sticky lg:top-6">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-b from-[#17171f] to-[#0f0f15] ring-1 ring-white/10 shadow-[0_30px_80px_-30px_rgba(200,16,32,0.55)]">
          <div className="border-b border-white/10 p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">Your estimate</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                { icon: Layers, v: category },
                { icon: Cable, v: cabling ? (cabling === 'yes' ? `Cabling${totalPoints ? ` · ${totalPoints} pts` : ''}` : 'No cabling') : '' },
                { icon: Users, v: people ? `${people} ${people === 1 ? 'person' : 'people'}` : '' },
                { icon: MapPin, v: location },
              ].map(({ icon: Icon, v }, i) => (
                <span
                  key={i}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs ${
                    v ? 'bg-white/10 text-white' : 'bg-white/[0.04] text-white/30'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {v || '–'}
                </span>
              ))}
            </div>
          </div>

          {!result ? (
            <div className="p-6">
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-white/15 px-6 py-10 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5">
                  <Calculator className="h-6 w-6 text-white/40" />
                </span>
                <p className="mt-4 text-sm text-white/55">Complete the steps and press Calculate to see your estimate.</p>
              </div>
            </div>
          ) : (
            <div className="p-6 text-sm">
              {result.showBreakdown && result.lines.length > 0 && (
                <ul className="space-y-3 border-b border-white/10 pb-5">
                  {result.lines.map((l) => (
                    <li key={l.label} className="flex justify-between gap-3">
                      <span className="text-white/85">
                        {l.label}
                        <span className="block text-xs text-white/45">{l.detail}</span>
                      </span>
                      <span className="whitespace-nowrap font-medium text-white">{fmt(l.amount, result.currency)}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="space-y-2 py-5 text-white/70">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-white">{fmt(result.subtotal, result.currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span>VAT ({result.vatPercent}%)</span>
                  <span className="text-white">{fmt(result.vat, result.currency)}</span>
                </div>
              </div>
              <div className="rounded-2xl bg-gradient-to-br from-primary_red to-[#7a0a14] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">Estimated total</p>
                <p className="mt-1 text-3xl font-bold tracking-tight">{fmt(result.total, result.currency)}</p>
              </div>
              {result.note && <p className="mt-4 text-xs leading-relaxed text-white/45">{result.note}</p>}
              <a
                href="https://www.code3.ae/contact"
                className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white text-sm font-semibold text-slate-900 transition hover:bg-white/90"
              >
                Request a formal quote
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}
