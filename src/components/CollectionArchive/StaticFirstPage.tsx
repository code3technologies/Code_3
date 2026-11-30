import React from 'react'

import { Card, CardPostData } from '@/components/Card'
import { POSTS_PER_PAGE, PostsPageLinks } from './PostsPageLinks'

// Server-rendered stand-in for CollectionArchive while it hydrates. The
// archive reads ?page= with useSearchParams, so on a cached page Next renders
// only its Suspense fallback into the HTML. This shows the same cards (the
// requested page's 9 posts) plus real pagination links, so the HTML has real
// titles and links and nothing jumps when the interactive version takes over.
export const StaticFirstPage: React.FC<{ posts: CardPostData[]; page?: number; basePath?: string }> = ({
  posts,
  page = 1,
  basePath,
}) => {
  const totalPages = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE))
  const start = (page - 1) * POSTS_PER_PAGE
  return (
    <div className="container">
      <div className="grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-12 gap-y-4 gap-x-4 lg:gap-y-8 lg:gap-x-8 xl:gap-x-8">
        {posts.slice(start, start + POSTS_PER_PAGE).map((post, index) => (
          <div className="col-span-4" key={post.id || index}>
            <Card className="h-full" doc={post} relationTo="posts" showCategories />
          </div>
        ))}
      </div>
      {basePath && <PostsPageLinks page={page} totalPages={totalPages} basePath={basePath} />}
    </div>
  )
}
