import type { Metadata } from 'next'
import React from 'react'
import { LoginForm } from './LoginForm'

export const metadata: Metadata = {
  title: 'Employee Login | CODE3',
  robots: { index: false, follow: false },
}

export default function EmployeeLoginPage() {
  return (
    <div className="container flex justify-center pt-24 pb-24">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-2xl font-bold text-gray-900">Employee Login</h1>
        <p className="mb-6 text-gray-600">Sign in to search the vendor and product directory.</p>
        <LoginForm />
      </div>
    </div>
  )
}
