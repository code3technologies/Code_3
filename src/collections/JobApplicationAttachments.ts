import { privateBlobFileHandler } from '@/utilities/privateBlobFileHandler'
import { isAdmin } from '@/access/isAdmin'
import { CollectionConfig } from 'payload'

export const JobApplicationAttachments: CollectionConfig = {
  slug: 'job-application-attachments',
  upload: {
    // Private Blob store: serve files with the token (see privateBlobFileHandler).
    handlers: [privateBlobFileHandler],
    mimeTypes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
  },
  admin: {
    group: 'Complaints and Enquiries',
    defaultColumns: ['filename', 'createdAt'],
    description: 'Resumes and cover letters uploaded with job applications',
    hidden: ({ user }) => user?.role !== 'admin',
  },
  access: {
    // Resumes are personal data: only logged-in admins can list or open them.
    // Applicants upload anonymously (create), and Payload still returns the
    // new document's id from create without read access.
    read: ({ req }) => Boolean(req.user),
    create: () => true,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [],
}
