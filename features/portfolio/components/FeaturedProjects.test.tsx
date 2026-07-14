import { it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { FeaturedProjects } from './FeaturedProjects'
import type { ProjectCardProps } from './ProjectCard'

function project(overrides: Partial<ProjectCardProps> & Pick<ProjectCardProps, 'slug' | 'date'>): ProjectCardProps {
  return {
    title: overrides.slug,
    summary: `Summary for ${overrides.slug}`,
    tags: [],
    ...overrides,
  }
}

it('renders the N most recent projects (by date) as cards, capped at the limit', () => {
  const projects: ProjectCardProps[] = [
    project({ slug: 'oldest', date: '2026-01-01' }),
    project({ slug: 'newest', date: '2026-01-10' }),
    project({ slug: 'mid', date: '2026-01-05' }),
    project({ slug: 'too-old', date: '2025-12-01' }),
  ]

  render(<FeaturedProjects projects={projects} />)

  // Capped to the default limit (3) — the 4th-most-recent is excluded.
  expect(screen.queryByText('too-old')).not.toBeInTheDocument()

  const links = screen.getAllByRole('link', { name: /^(newest|mid|oldest)$/ })
  expect(links).toHaveLength(3)
  // Ordered newest-first.
  expect(links.map((l) => l.textContent)).toEqual(['newest', 'mid', 'oldest'])
  expect(links[0]).toHaveAttribute('href', '/projects/newest')

  expect(screen.getByRole('link', { name: 'View all projects →' })).toHaveAttribute('href', '/projects')
})

it('respects a custom limit prop', () => {
  const projects: ProjectCardProps[] = [
    project({ slug: 'a', date: '2026-01-03' }),
    project({ slug: 'b', date: '2026-01-02' }),
    project({ slug: 'c', date: '2026-01-01' }),
  ]

  render(<FeaturedProjects projects={projects} limit={1} />)

  expect(screen.getByRole('link', { name: 'a' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'b' })).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'c' })).not.toBeInTheDocument()
})

it('renders nothing when there are no projects', () => {
  const { container } = render(<FeaturedProjects projects={[]} />)
  expect(container).toBeEmptyDOMElement()
})
