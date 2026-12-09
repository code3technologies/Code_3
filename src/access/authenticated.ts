import type { AccessArgs } from 'payload'

import type { User } from '@/payload-types'

type isAuthenticated = (args: AccessArgs<User>) => boolean

// Signed-in CMS users. Employees are excluded: their account only unlocks the
// vendor search dashboard at /employee, never content or user management.
export const authenticated: isAuthenticated = ({ req: { user } }) => {
  return Boolean(user) && user?.role !== 'employee'
}
