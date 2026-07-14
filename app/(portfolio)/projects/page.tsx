import type { Metadata } from 'next'
import { projects } from '#site/content'
import { sortByDate } from '@/features/portfolio/lib/sort'
import { ProjectCard } from '@/features/portfolio/components/ProjectCard'

export function generateMetadata(): Metadata {
  return {
    title: 'Projects',
    description: 'A collection of case studies — things I’ve built and shipped.',
  }
}

export default function ProjectsIndexPage() {
  const sorted = sortByDate(projects)

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="mb-8 font-heading text-3xl font-semibold">Projects</h1>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((project) => (
          <ProjectCard
            key={project.slug}
            slug={project.slug}
            title={project.title}
            summary={project.summary}
            date={project.date}
            tags={project.tags}
            cover={project.cover}
          />
        ))}
      </div>
    </div>
  )
}
