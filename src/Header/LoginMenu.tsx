'use client'
import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ChevronDown } from 'lucide-react'

const ITEMS = [
  { href: '/admin', label: 'Admin Login' },
  { href: '/employee/login', label: 'Employee Login' },
]

export const LoginMenu: React.FC = () => {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  return (
    <div ref={ref} className="relative" onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onMouseEnter={() => setOpen(true)}
        className="inline-flex h-10 items-center justify-center gap-1 whitespace-nowrap rounded-full border border-foreground bg-background px-5 text-sm font-semibold text-foreground transition-colors duration-300 hover:border-primary_red hover:text-primary_red"
      >
        Login
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 pt-2 rtl:left-0 rtl:right-auto">
          <div className="min-w-[180px] overflow-hidden rounded-xl border border-gray-200 bg-white py-1 shadow-lg">
            {ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                rel="nofollow"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="block px-4 py-2.5 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50 hover:text-primary_red"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
