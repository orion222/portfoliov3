import type { MetadataRoute } from 'next'
import { notes, projects } from '#site/content'
import { allTags } from '@/features/notes/lib/tags'
import { buildSitemap } from '@/features/notes/lib/sitemap'

export default function sitemap(): MetadataRoute.Sitemap {
  // Same env var + placeholder fallback as `app/feed.xml/route.ts` and
  // `app/layout.tsx`'s `metadataBase`, so every absolute URL on the site
  // agrees on one origin.
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://example.com'

  return buildSitemap(siteUrl, notes, projects, allTags(notes))
}
