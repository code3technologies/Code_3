'use client'

import React, { useEffect, useRef } from 'react'
import Link from 'next/link'

type Item = { id: string; title: string; href: string }

// One footer service group. Rendered as <details open> so every link is in
// the server HTML and visible on desktop exactly as before; on phones and
// tablets the groups collapse after load into tap-to-open rows. Fully
// expanded, the list was ~5,000px of a ~6,700px footer at 360px wide. The
// footer is far below the fold, so collapsing it after hydration causes no
// visible jump.
export function FooterServiceColumn({ title, href, items }: { title: string; href: string; items: Item[] }) {
  const ref = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    if (ref.current && items.length > 0 && window.matchMedia('(max-width: 1023px)').matches) {
      ref.current.open = false
    }
  }, [items.length])

  if (items.length === 0) {
    return (
      <div className="border-b border-white/15 lg:border-0">
        <Link href={href} className="flex min-h-11 items-center text-sm font-semibold text-white hover:underline lg:mb-3 lg:block lg:min-h-0">
          {title}
        </Link>
      </div>
    )
  }

  return (
    <details ref={ref} open className="group border-b border-white/15 lg:border-0">
      {/* On desktop the summary is just the column heading (marker hidden,
          link clickable); on mobile tapping the row (outside the link text)
          toggles it. */}
      <summary
        onClick={(e) => {
          // Desktop: keep the column permanently open (only the link acts).
          const onLink = (e.target as HTMLElement).closest('a')
          if (!onLink && window.matchMedia('(min-width: 1024px)').matches) e.preventDefault()
        }}
        className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 lg:mb-3 lg:min-h-0 lg:cursor-default [&::-webkit-details-marker]:hidden">
        {/* Link fills the row height on mobile (44px tap target); the
            chevron's own 44px box is the toggle. */}
        <Link
          href={href}
          className="flex min-h-11 flex-1 items-center text-sm font-semibold text-white hover:underline lg:min-h-0 lg:flex-none"
        >
          {title}
        </Link>
        <span className="-me-3 flex h-11 w-11 flex-none items-center justify-center lg:hidden">
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-4 w-4 text-white/70 transition-transform group-open:rotate-180"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </summary>
      <ul className="space-y-1 pb-3 lg:space-y-2 lg:pb-0">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={item.href}
              className="inline-block py-1 text-xs text-white/90 transition-colors hover:text-white hover:underline lg:py-0"
            >
              {item.title}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  )
}
