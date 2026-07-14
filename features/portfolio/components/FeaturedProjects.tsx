import Link from 'next/link'
import { sortByDate } from '@/features/portfolio/lib/sort'
import { ProjectCard, type ProjectCardProps } from '@/features/portfolio/components/ProjectCard'

const DEFAULT_LIMIT = 3

export type FeaturedProjectsProps = {
  projects: ProjectCardProps[]
  limit?: number
}

// Home page section: the most recent projects (by `sortByDate`), capped to
// `limit`. Decoupled from `#site/content` like `ProjectCard` itself — callers
// pass plain project-shaped objects, so this is trivially unit-testable.
export function FeaturedProjects({ projects, limit = DEFAULT_LIMIT }: FeaturedProjectsProps) {
  const featured = sortByDate(projects).slice(0, limit)
  if (featured.length === 0) return null

  return (
    <section>
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2 className="text-2xl font-semibold">Featured projects</h2>
        <Link href="/projects" className="text-sm font-medium whitespace-nowrap hover:underline">
          View all projects →
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((project) => (
          <ProjectCard key={project.slug} {...project} />
        ))}
      </div>
    </section>
  )
}
