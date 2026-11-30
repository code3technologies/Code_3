import Link from 'next/link'
import React from 'react'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/utilities/ui'

export const POSTS_PER_PAGE = 9

// Blog index pagination as real links (/posts/page/N), so crawlers can reach
// every page of the archive. Used by both the server-rendered first paint and
// the interactive archive, so the markup is identical before and after
// hydration.
export const PostsPageLinks: React.FC<{ page: number; totalPages: number; basePath: string }> = ({
  page,
  totalPages,
  basePath,
}) => {
  if (totalPages <= 1) return null
  const href = (n: number) => `${basePath}/${n}`
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1,
  )
  const item = 'inline-flex'
  return (
    <nav aria-label="Blog pages" className="my-12 flex justify-center">
      <ul className="flex flex-wrap items-center gap-1">
        {page > 1 && (
          <li className={item}>
            <Link href={href(page - 1)} rel="prev" className={cn(buttonVariants({ variant: 'ghost' }), 'gap-1 pl-2.5')}>
              Previous
            </Link>
          </li>
        )}
        {pages.map((n, i) => (
          <React.Fragment key={n}>
            {i > 0 && n - pages[i - 1] > 1 && (
              <li className={cn(item, 'px-2 text-gray-400')} aria-hidden>
                …
              </li>
            )}
            <li className={item}>
              <Link
                href={href(n)}
                aria-current={n === page ? 'page' : undefined}
                className={buttonVariants({ size: 'icon', variant: n === page ? 'outline' : 'ghost' })}
              >
                {n}
              </Link>
            </li>
          </React.Fragment>
        ))}
        {page < totalPages && (
          <li className={item}>
            <Link href={href(page + 1)} rel="next" className={cn(buttonVariants({ variant: 'ghost' }), 'gap-1 pr-2.5')}>
              Next
            </Link>
          </li>
        )}
      </ul>
    </nav>
  )
}
