import type { CollectionConfig, PayloadRequest } from 'payload'
import { authenticated } from '../../access/authenticated'
import { adminOrSelf } from '../../access/adminOrSelf'

// Match Payload’s expected structure
interface ForgotPasswordArgs {
  req?: PayloadRequest
  token?: string
  user?: {
    name?: string
    email?: string
  }
}

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    // Employees sign in only for the /vendor-finder vendor dashboard - no admin panel.
    admin: ({ req: { user } }) => Boolean(user) && user?.role !== 'employee',
    create: authenticated,
    delete: authenticated,
    read: adminOrSelf,
    update: adminOrSelf,
    unlock: authenticated,
  },
  admin: {
    defaultColumns: ['name', 'email', 'role'],
    useAsTitle: 'name',
    hidden: ({ user }) => user?.role !== 'admin',
  },
  auth: {
    maxLoginAttempts: 0,
    forgotPassword: {
      generateEmailHTML: (args?: ForgotPasswordArgs) => {
        const token = args?.token ?? ''
        const user = args?.user
        const resetURL = `${process.env.NEXT_PUBLIC_SERVER_URL}/admin/reset/${token}`

        return `
          <!DOCTYPE html>
          <html>
            <head>
              <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .button { 
                  display: inline-block; 
                  padding: 12px 24px; 
                  background-color: #d7213c; 
                  color: white; 
                  text-decoration: none; 
                  border-radius: 5px; 
                  margin: 20px 0;
                }
                .footer { color: #666; font-size: 12px; margin-top: 30px; }
              </style>
            </head>
            <body>
              <div class="container">
                <h1>Reset Your Password</h1>
                <p>Hello ${user?.name || user?.email || 'User'},</p>
                <p>You requested to reset your password for CODE3 Admin Panel.</p>
                <p>Click the button below to reset your password:</p>
                <a href="${resetURL}" class="button">Reset Password</a>
                <p>Or copy and paste this link in your browser:</p>
                <p style="word-break: break-all; color: #666;">${resetURL}</p>
                <p class="footer">
                  This link will expire in 1 hour.<br>
                  If you didn't request this, please ignore this email.
                </p>
              </div>
            </body>
          </html>
        `
      },
      generateEmailSubject: () => 'Reset Your Password - CODE3',
    },
    tokenExpiration: 3600,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      // Surfaced as Person/jobTitle in BlogPostingSchema when a blog post
      // credits this user as an author - an E-E-A-T signal AI answer
      // engines weight (who wrote this, and are they credible on the
      // topic), currently missing since authors only expose a bare name.
      name: 'jobTitle',
      type: 'text',
      admin: {
        description: 'Shown as author credentials on blog posts (e.g. "IT Director"). Optional.',
      },
    },
    {
      name: 'linkedinUrl',
      type: 'text',
      admin: {
        description: 'Author\'s LinkedIn profile - linked from blog post author schema. Optional.',
      },
    },
    {
      name: 'role',
      type: 'select',
      // In the login token so the middleware can route employees to /vendor-finder
      // without a database call. Routing only: access is still enforced server-side.
      saveToJWT: true,
      required: true,
      defaultValue: 'client',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Client', value: 'client' },
        { label: 'Employee (vendor search only)', value: 'employee' },
      ],
      admin: { position: 'sidebar' },
      access: {
        read: ({ req }) => req.user?.role === 'admin',
        update: ({ req }) => req.user?.role === 'admin',
        create: ({ req }) => req.user?.role === 'admin',
      },
      hooks: {
        beforeChange: [
          async ({ req, value, originalDoc, operation }) => {
            // The very first user ever created has no admin yet to grant them
            // the role, so they're automatically made admin.
            if (operation === 'create') {
              const { totalDocs } = await req.payload.count({ collection: 'users' })
              if (totalDocs === 0) return 'admin'
            }

            if (req.user?.role !== 'admin') {
              return originalDoc?.role || 'client'
            }
            return value
          },
        ],
      },
    },
  ],
  timestamps: true,
}
