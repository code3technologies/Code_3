import type { AccessArgs } from 'payload'

import type { User } from '@/payload-types'

type isAuthenticated = (args: AccessArgs<User>) => boolean

// Content and settings management: admins only. This used to allow any
// signed-in user, which let client accounts create/edit/delete pages, posts,
// media and users through the REST API (the admin panel merely hid the menus).
export const authenticated: isAuthenticated = ({ req: { user } }) => {
  return user?.role === 'admin'
}
