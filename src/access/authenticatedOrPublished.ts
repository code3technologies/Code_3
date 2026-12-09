import type { Access } from 'payload'

// Admins see drafts; everyone else only published documents.
export const authenticatedOrPublished: Access = ({ req: { user } }) => {
  if (user?.role === 'admin') {
    return true
  }

  return {
    _status: {
      equals: 'published',
    },
  }
}
