import Link from 'next/link'
import { ThemeToggle } from '@/features/shared/chrome/ThemeToggle'

// The portfolio (`/projects`) and the digital garden (`/notes`) are
// deliberately equal-peer links here — same styling, same weight, no visual
// hierarchy favoring one surface over the other.
const LINKS = [
  { href: '/projects', label: 'Projects' },
  { href: '/notes', label: 'Notes' },
  { href: '/about', label: 'About' },
]

export function Nav() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Orion Chen
        </Link>
        <div className="flex items-center gap-4">
          <nav aria-label="Main" className="flex items-center gap-6 text-sm font-medium text-muted-foreground">
            {LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="transition-colors hover:text-foreground">
                {link.label}
              </Link>
            ))}
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
