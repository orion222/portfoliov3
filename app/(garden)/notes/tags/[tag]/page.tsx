import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { notes } from '#site/content'
import { groupByTag, allTags } from '@/features/notes/lib/tags'
import { Badge } from '@/features/shared/ui/badge'

export function generateStaticParams() {
  return allTags(notes).map((tag) => ({ tag: encodeURIComponent(tag) }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>
}): Promise<Metadata> {
  const { tag } = await params
  return { title: `#${decodeURIComponent(tag)}` }
}

export default async function TagPage({ params }: { params: Promise<{ tag: string }> }) {
  const { tag: rawTag } = await params
  const tag = decodeURIComponent(rawTag)

  const group = groupByTag(notes).find((g) => g.tag === tag)
  if (!group) notFound()

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-8 flex items-center gap-3">
        <h1 className="font-heading text-2xl font-semibold">#{tag}</h1>
        <Badge variant="secondary">{group.notes.length}</Badge>
      </div>
      <ul className="space-y-4">
        {group.notes.map((note) => (
          <li key={note.slug}>
            <Link href={`/notes/${note.slug}`} className="font-medium hover:underline">
              {note.title}
            </Link>
            {note.summary && <p className="text-sm text-muted-foreground">{note.summary}</p>}
          </li>
        ))}
      </ul>
    </div>
  )
}
