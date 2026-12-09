import type { Access } from 'payload'

// Admins: every user. Other signed-in users: only their own account (needed
// for /api/users/me, profile and password changes). Anonymous: nothing - the
// user list used to be public, exposing every account's name and email.
export const adminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (user.role === 'admin') return true
  return { id: { equals: user.id } }
}
