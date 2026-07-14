import Link from 'next/link'
import { buttonVariants } from '@/features/shared/ui/button'

// Static, presentational landing hero — no data dependencies, so no unit
// test here (nothing to assert beyond markup covered by the home page e2e
// test). Gives equal-peer emphasis to both surfaces: the portfolio
// (`/projects`) and the digital garden (`/notes`).
export function Hero() {
  return (
    <section className="flex flex-col gap-6 py-12 text-center sm:py-20 sm:text-left">
      <p className="text-sm font-medium tracking-wide text-muted-foreground uppercase">Orion Chen</p>
      <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
        Building software, and writing down what I learn along the way.
      </h1>
      <p className="mx-auto max-w-2xl text-lg text-muted-foreground sm:mx-0">
        A portfolio of shipped projects and case studies, alongside a running digital garden of
        notes on the things I am learning.
      </p>
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
        <Link href="/projects" className={buttonVariants({ size: 'lg' })}>
          View projects
        </Link>
        <Link href="/notes" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
          Read the notes
        </Link>
      </div>
    </section>
  )
}
