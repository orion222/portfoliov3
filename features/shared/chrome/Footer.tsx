import Link from 'next/link'

// Server component — `new Date().getFullYear()` runs once at build time for
// this fully static site (see app/feed.xml/route.ts's `force-static`
// sibling), which is fine: a stale year after a year-boundary is a cosmetic
// nit fixed by the next deploy, not worth client-side JS to avoid.
export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-6 py-8 text-sm text-muted-foreground sm:flex-row">
        <p>&copy; {new Date().getFullYear()} Orion Chen</p>
        <Link href="/feed.xml" className="transition-colors hover:text-foreground">
          RSS feed
        </Link>
      </div>
    </footer>
  )
}
