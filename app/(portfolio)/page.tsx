import type { Metadata } from 'next'
import { notes, projects } from '#site/content'
import { Hero } from '@/features/portfolio/components/Hero'
import { FeaturedProjects } from '@/features/portfolio/components/FeaturedProjects'
import { RecentNotes } from '@/features/portfolio/components/RecentNotes'
import { FadeIn } from '@/features/shared/motion/FadeIn'

export function generateMetadata(): Metadata {
  return {
    // No `title` here: the root layout's `title.default` already renders
    // "Orion Chen" for this page. Setting a same-text string here would
    // instead run through the root's `title.template` and render as
    // "Orion Chen | Orion Chen".
    description:
      'Portfolio and digital garden of Orion Chen — case studies of shipped projects, alongside notes on the things I am learning.',
  }
}

export default function HomePage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <FadeIn>
        <Hero />
      </FadeIn>
      <div className="mt-8 flex flex-col gap-16 sm:mt-16">
        <FadeIn delay={0.1}>
          <FeaturedProjects projects={projects} />
        </FadeIn>
        <FadeIn delay={0.2}>
          <RecentNotes notes={notes} />
        </FadeIn>
      </div>
    </div>
  )
}
