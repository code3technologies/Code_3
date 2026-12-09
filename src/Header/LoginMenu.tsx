import React from 'react'
import Link from 'next/link'

// Single Login button: /login signs everyone in and sends them on by role
// (admins and clients to /admin, employees to the /employee dashboard).
export const LoginMenu: React.FC = () => (
  <Link
    href="/login"
    prefetch={false}
    rel="nofollow"
    className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full border border-foreground bg-background px-5 text-sm font-semibold text-foreground transition-colors duration-300 hover:border-primary_red hover:text-primary_red"
  >
    Login
  </Link>
)
