import React from 'react'
import Link from 'next/link'

// Single Login button to the admin login page. After sign-in, the middleware
// forwards employees to the /vendor-finder dashboard; admins and clients stay in /admin.
export const LoginMenu: React.FC = () => (
  <Link
    href="/admin"
    prefetch={false}
    rel="nofollow"
    className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full border border-foreground bg-background px-5 text-sm font-semibold text-foreground transition-colors duration-300 hover:border-primary_red hover:text-primary_red"
  >
    Login
  </Link>
)
