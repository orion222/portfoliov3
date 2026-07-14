import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { notes } from '#site/content'
import linkIndex from '@/.velite/link-index.json'
import { MDXContent } from '@/features/notes/components/MDXContent'
import { noteComponents } from '@/features/notes/lib/note-components'
import { Backlinks } from '@/features/notes/components/Backlinks'
import { Toc } from '@/features/notes/components/Toc'
import { flattenToc } from '@/features/notes/lib/toc'
import { FadeIn } from '@/features/shared/motion/FadeIn'

type BacklinkEntry = { slug: string; title: string; summary?: string }

function findNote(slug: string) {
  return notes.find((n) => n.slug === slug)
}

export function generateStaticParams() {
  return notes.map((note) => ({ slug: note.slug.split('/') }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>
}): Promise<Metadata> {
  const { slug } = await params
  const note = findNote(slug.join('/'))
  if (!note) return {}
  return {
    title: note.title,
    description: note.summary,
    // Notes live under a catch-all route segment, where Next.js can't
    // colocate an `opengraph-image` file (see the comment in
    // `app/notes-og/[...slug]/route.tsx` for why). Point at that sibling
    // Route Handler manually instead of relying on file-convention
    // auto-detection, which works for `/projects/[slug]` but not here.
    openGraph: {
      images: [{ url: `/notes-og/${note.slug}`, width: 1200, height: 630, alt: note.title }],
    },
  }
}

export default async function NotePage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug: slugParts } = await params
  const slug = slugParts.join('/')
  const note = findNote(slug)
  if (!note) notFound()

  const backlinks = (linkIndex.backlinks as Record<string, BacklinkEntry[]>)[slug] ?? []
  const headings = flattenToc(note.toc)

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <Toc headings={headings} />
      <article className="prose">
        <FadeIn>
          <h1>{note.title}</h1>
        </FadeIn>
        <MDXContent code={note.content} components={noteComponents} />
        <Backlinks items={backlinks} />
      </article>
    </div>
  )
}
