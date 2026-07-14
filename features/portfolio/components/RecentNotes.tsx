import Link from 'next/link'
import { sortByUpdated } from '@/features/notes/lib/recent'

const DEFAULT_LIMIT = 3

export type RecentNoteItem = {
  slug: string
  title: string
  updated: string
  summary?: string
}

export type RecentNotesProps = {
  notes: RecentNoteItem[]
  limit?: number
}

// Home page section: the most recently updated notes (by `sortByUpdated`),
// capped to `limit`, linking into the digital garden. Decoupled from
// `#site/content`'s `Note` type — same approach as `features/notes/lib/*` —
// so it stays trivially unit-testable.
export function RecentNotes({ notes, limit = DEFAULT_LIMIT }: RecentNotesProps) {
  const recent = sortByUpdated(notes).slice(0, limit)
  if (recent.length === 0) return null

  return (
    <section>
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2 className="text-2xl font-semibold">Recent notes</h2>
        <Link href="/notes" className="text-sm font-medium whitespace-nowrap hover:underline">
          Visit the garden →
        </Link>
      </div>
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
  )
}
