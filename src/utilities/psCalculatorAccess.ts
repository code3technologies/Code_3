import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { getPortalUser } from './getPortalUser'

// Who may use the PS calculator on pscalculator.code3.ae: CODE3 staff only.
const PS_STAFF_ROLES = new Set(['admin', 'employee'])

// The signed-in staff member for this request, or null if signed out or not staff.
export const getPsStaffUser = async (headers: Headers) => {
  const payload = await getPayload({ config: configPromise })
  const user = await getPortalUser(payload, headers)
  return user && PS_STAFF_ROLES.has(user.role) ? user : null
}
