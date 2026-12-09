import type { Payload } from 'payload'

// Resolves the signed-in user from request headers and re-reads their role
// with access overridden (the role field itself is admin-read-only).
export const getPortalUser = async (payload: Payload, headers: Headers) => {
  const { user } = await payload.auth({ headers })
  if (!user || user.collection !== 'users') return null
  const full = await payload.findByID({ collection: 'users', id: user.id, depth: 0, overrideAccess: true })
  return full ? { id: full.id, name: full.name, email: full.email, role: full.role } : null
}
