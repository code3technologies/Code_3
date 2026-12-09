import configPromise from '@payload-config'
import { getPayload } from 'payload'

export type PsRole = 'technician' | 'l1' | 'l2' | 'l3'

export const PS_ROLES: { key: PsRole; label: string; rateField: string; min: number }[] = [
  { key: 'technician', label: 'Technicians', rateField: 'technicianRate', min: 1 },
  { key: 'l1', label: 'L1 Engineers', rateField: 'l1Rate', min: 0 },
  { key: 'l2', label: 'L2 Engineers', rateField: 'l2Rate', min: 0 },
  { key: 'l3', label: 'L3 Engineers', rateField: 'l3Rate', min: 0 },
]

export const MAX_PEOPLE = 10
export const MAX_DAYS = 365

type Category = {
  name: string
  technicianRate?: number | null
  l1Rate?: number | null
  l2Rate?: number | null
  l3Rate?: number | null
  cablingMode?: 'fixed' | 'percent' | null
  cablingValue?: number | null
}

type Settings = {
  currency?: string | null
  vatPercent?: number | null
  showBreakdown?: boolean | null
  categories?: Category[] | null
  locations?: { name: string; surchargePercent?: number | null }[] | null
  note?: string | null
}

// Server-only: read with overrideAccess because the global is admin-read-only.
export async function getPsSettings(): Promise<Settings> {
  const payload = await getPayload({ config: configPromise })
  return (await payload.findGlobal({
    slug: 'ps-calculator' as never,
    depth: 0,
    overrideAccess: true,
  })) as unknown as Settings
}

// The options the form needs. Deliberately excludes every rate.
export async function getPsOptions() {
  const s = await getPsSettings()
  return {
    categories: (s.categories ?? []).map((c) => c.name).filter(Boolean),
    locations: (s.locations ?? []).map((l) => l.name).filter(Boolean),
  }
}

export type PsInput = {
  category: string
  cabling: boolean
  location: string
  staff: Record<PsRole, { count: number; days: number }>
}

export type PsResult =
  | {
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
  | { ok: false; error: string }

const toInt = (v: unknown, min: number, max: number) => {
  const n = Math.floor(Number(v))
  return Number.isFinite(n) && n >= min && n <= max ? n : null
}

const round2 = (n: number) => Math.round(n * 100) / 100

export function parsePsInput(body: unknown): PsInput | string {
  if (!body || typeof body !== 'object') return 'Invalid request.'
  const b = body as {
    category?: unknown
    location?: unknown
    cabling?: unknown
    staff?: Partial<Record<PsRole, { count?: unknown; days?: unknown }>>
  }
  const staff = {} as PsInput['staff']
  for (const role of PS_ROLES) {
    const count = toInt(b.staff?.[role.key]?.count, role.min, MAX_PEOPLE)
    if (count === null) return `Choose the number of ${role.label.toLowerCase()}.`
    const days = count === 0 ? 0 : toInt(b.staff?.[role.key]?.days, 1, MAX_DAYS)
    if (days === null) return `Enter the number of days for ${role.label.toLowerCase()} (1-${MAX_DAYS}).`
    staff[role.key] = { count, days }
  }
  if (typeof b.category !== 'string' || !b.category) return 'Choose a category.'
  if (typeof b.location !== 'string' || !b.location) return 'Choose a location.'
  return { category: b.category, location: b.location, cabling: b.cabling === true, staff }
}

export async function calculatePs(input: PsInput): Promise<PsResult> {
  const s = await getPsSettings()
  const category = (s.categories ?? []).find((c) => c.name === input.category)
  if (!category) return { ok: false, error: 'Unknown category.' }
  const location = (s.locations ?? []).find((l) => l.name === input.location)
  if (!location) return { ok: false, error: 'Unknown location.' }

  const lines: { label: string; detail: string; amount: number }[] = []
  let labour = 0
  for (const role of PS_ROLES) {
    const { count, days } = input.staff[role.key]
    if (!count) continue
    const rate = Number(category[role.rateField as keyof Category])
    if (!Number.isFinite(rate) || rate <= 0) {
      return { ok: false, error: `Rates for ${category.name} are not set up yet. Please contact CODE3.` }
    }
    const amount = round2(count * days * rate)
    labour += amount
    lines.push({ label: role.label, detail: `${count} × ${days} day${days === 1 ? '' : 's'}`, amount })
  }

  let subtotal = labour
  if (input.cabling) {
    const value = Number(category.cablingValue) || 0
    const amount = round2(category.cablingMode === 'percent' ? (labour * value) / 100 : value)
    subtotal += amount
    lines.push({ label: 'Cabling', detail: 'Included', amount })
  }

  const surchargePct = Number(location.surchargePercent) || 0
  if (surchargePct > 0) {
    const amount = round2((subtotal * surchargePct) / 100)
    subtotal += amount
    lines.push({ label: `Location (${location.name})`, detail: `+${surchargePct}%`, amount })
  }

  subtotal = round2(subtotal)
  const vatPercent = Number(s.vatPercent ?? 5) || 0
  const vat = round2((subtotal * vatPercent) / 100)

  return {
    ok: true,
    currency: s.currency || 'AED',
    showBreakdown: s.showBreakdown !== false,
    lines,
    subtotal,
    vatPercent,
    vat,
    total: round2(subtotal + vat),
    note: s.note || '',
  }
}
