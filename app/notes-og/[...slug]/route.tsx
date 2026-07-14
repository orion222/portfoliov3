import { ImageResponse } from 'next/og'
import { notes } from '#site/content'
import { OgCard } from '@/features/shared/og/OgCard'

// Notes live under a catch-all segment (`app/(garden)/notes/[...slug]`), and
// Next.js cannot colocate an `opengraph-image` file inside a catch-all route
// segment: it can't disambiguate `/notes/foo/bar/opengraph-image` (the image
// for note "foo/bar") from a note literally slugged "foo/bar/opengraph-image"
// — see https://github.com/vercel/next.js/issues/48162 (and #49630, #56963,
// #57349, #60315), unresolved as of Next 16.2.10. Colocating the file there
// fails the build with "Catch-all must be the last part of the URL".
//
// Workaround: generate the image from a plain Route Handler at a sibling,
// non-colocated path, and point each note's `openGraph.images` at it
// manually (see `generateMetadata` in `../../(garden)/notes/[...slug]/page.tsx`).
export const dynamic = 'force-static'

const size = { width: 1200, height: 630 }

function findNote(slug: string) {
  return notes.find((n) => n.slug === slug)
}

export function generateStaticParams() {
  return notes.map((note) => ({ slug: note.slug.split('/') }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params
  const note = findNote(slug.join('/'))

  return new ImageResponse(
    <OgCard eyebrow="Note" title={note?.title ?? 'Note'} summary={note?.summary} />,
    { ...size },
  )
}
