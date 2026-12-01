import type { Post } from '@/payload-types'

// A post already has its title as the page <h1>. Some posts (mostly Arabic
// translations) also contain an H1 inside the body, which gave those pages
// two H1s. Render any top-level body H1 as an H2 instead.
export const demoteH1 = (content: Post['content']): Post['content'] => {
  if (!content?.root?.children?.length) return content
  if (!content.root.children.some((n) => n.type === 'heading' && (n as { tag?: string }).tag === 'h1')) return content
  return {
    ...content,
    root: {
      ...content.root,
      children: content.root.children.map((n) =>
        n.type === 'heading' && (n as { tag?: string }).tag === 'h1' ? { ...n, tag: 'h2' } : n,
      ),
    },
  }
}
