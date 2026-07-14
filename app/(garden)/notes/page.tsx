import type { Metadata } from 'next'
import Link from 'next/link'
import { notes } from '#site/content'
import { sortByUpdated } from '@/features/notes/lib/recent'
import { groupByTag } from '@/features/notes/lib/tags'
import { Badge } from '@/features/shared/ui/badge'

const RECENT_LIMIT = 10

export function generateMetadata(): Metadata {
  return {
    title: 'Notes',
    description: 'A digital garden — recently updated notes, browsable by tag, and a full index.',
  }
}

export default function NotesIndexPage() {
  const recent = sortByUpdated(notes).slice(0, RECENT_LIMIT)
  const tagGroups = groupByTag(notes)
  const allNotes = [...notes].sort((a, b) => a.title.localeCompare(b.title))

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="mb-8 font-heading text-3xl font-semibold">Notes</h1>

      <section className="mb-12">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Recently updated
        </h2>
        <ul className="space-y-4">
          {recent.map((note) => (
            <li key={note.slug}>
              <Link href={`/notes/${note.slug}`} className="font-medium hover:underline">
                {note.title}
              </Link>
              <p className="text-sm text-muted-foreground">
                {note.updated}
                {note.summary ? ` — ${note.summary}` : null}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mb-12">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Tags</h2>
        <div className="flex flex-wrap gap-2">
          {tagGroups.map((group) => (
            <Link key={group.tag} href={`/notes/tags/${encodeURIComponent(group.tag)}`}>
              <Badge variant="secondary">
                #{group.tag} ({group.notes.length})
              </Badge>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">All notes</h2>
        <ul className="space-y-2">
          {allNotes.map((note) => (
            <li key={note.slug}>
              <Link href={`/notes/${note.slug}`} className="font-medium hover:underline">
                {note.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
