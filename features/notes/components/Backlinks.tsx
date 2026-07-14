import Link from 'next/link'
type BL = { slug: string; title: string; summary?: string }
export function Backlinks({ items }: { items: BL[] }) {
  if (!items.length) return null
  return (
    <section className="mt-12 border-t pt-6">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Linked mentions</h2>
      <ul className="space-y-3">
        {items.map((b) => (
          <li key={b.slug}>
            <Link href={`/notes/${b.slug}`} className="font-medium hover:underline">{b.title}</Link>
            {b.summary && <p className="text-sm text-muted-foreground">{b.summary}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}
