// Builds the absolute-URL entry list rendered by `app/sitemap.ts`.
//
// Kept generic and decoupled from `#site/content`'s `Note`/`Project` types —
// same approach as `features/notes/lib/rss.ts` and `tags.ts` — so it stays a
// pure, trivially testable function; callers just need objects with `slug`
// (+ `updated`/`date` for `lastModified`).
export type SitemapNote = { slug: string; updated: string }
export type SitemapProject = { slug: string; date: string }
export type SitemapEntry = { url: string; lastModified?: string }

// The static top-level routes that always exist regardless of content.
const STATIC_ROUTES = ['/', '/about', '/projects', '/notes'] as const

export function buildSitemap<N extends SitemapNote, P extends SitemapProject>(
  base: string,
  notes: N[],
  projects: P[],
  tags: string[]
): SitemapEntry[] {
  const staticEntries = STATIC_ROUTES.map((route) => ({ url: `${base}${route}` }))

  const projectEntries = projects.map((project) => ({
    url: `${base}/projects/${project.slug}`,
    lastModified: project.date,
  }))

  const noteEntries = notes.map((note) => ({
    url: `${base}/notes/${note.slug}`,
    lastModified: note.updated,
  }))

  // Matches the `/notes/tags/[tag]` route's `encodeURIComponent` usage (see
  // `app/(garden)/notes/page.tsx` and the tag route's `generateStaticParams`)
  // so sitemap URLs always resolve to a real page.
  const tagEntries = tags.map((tag) => ({ url: `${base}/notes/tags/${encodeURIComponent(tag)}` }))

  return [...staticEntries, ...projectEntries, ...noteEntries, ...tagEntries]
}
