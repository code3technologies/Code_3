import { NextResponse } from 'next/server'
import { calculatePs, parsePsInput } from '@/utilities/psCalculator'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 })
  }

  const input = parsePsInput(body)
  if (typeof input === 'string') return NextResponse.json({ ok: false, error: input }, { status: 400 })

  const result = await calculatePs(input)
  if (!result.ok) return NextResponse.json(result, { status: 422 })

  // With the breakdown switched off, only totals leave the server.
  const payload = result.showBreakdown ? result : { ...result, lines: [] }
  return NextResponse.json(payload, { headers: { 'Cache-Control': 'no-store' } })
}
