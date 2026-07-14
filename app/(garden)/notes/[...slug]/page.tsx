import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { notes } from '#site/content'
import linkIndex from '@/.velite/link-index.json'
import { MDXContent } from '@/features/notes/components/MDXContent'
import { noteComponents } from '@/features/notes/lib/note-components'
import { Backlinks } from '@/features/notes/components/Backlinks'
import { Toc } from '@/features/notes/components/Toc'
import { flattenToc } from '@/features/notes/lib/toc'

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
  return { title: note.title, description: note.summary }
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
        <h1>{note.title}</h1>
        <MDXContent code={note.content} components={noteComponents} />
        <Backlinks items={backlinks} />
      </article>
    </div>
  )
}
