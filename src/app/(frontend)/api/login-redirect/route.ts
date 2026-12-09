import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { getPortalUser } from '@/utilities/getPortalUser'

export const dynamic = 'force-dynamic'

// Where each role lands after signing in on the shared /login page.
const homeForRole = (role?: string | null) => (role === 'employee' ? '/employee' : '/admin')

export const GET = async (req: Request) => {
  const payload = await getPayload({ config })
  const user = await getPortalUser(payload, req.headers)
  const target = user ? homeForRole(user.role) : '/login'
  return NextResponse.redirect(new URL(target, req.url), 303)
}
