import { notes } from '#site/content'
import { buildRssXml } from '@/features/notes/lib/rss'

// This is a fully static site — no request-time data to vary the feed by —
// so pre-render it once at build time rather than on every request.
export const dynamic = 'force-static'

export function GET() {
  // NEXT_PUBLIC_SITE_URL should be set to the deployed origin (e.g. via a
  // Vercel/host env var). `https://example.com` is a documented placeholder
  // used only when it's unset (local/dev builds), so links/guids in the feed
  // are still well-formed absolute URLs.
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://example.com'

  return new Response(buildRssXml(notes, siteUrl), {
    headers: { 'Content-Type': 'application/xml' },
  })
}
