import { it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ProjectCard } from './ProjectCard'

it('renders the project title, summary, date, and tags, linking to the case study', () => {
  render(
    <ProjectCard
      slug="example"
      title="Example Project"
      summary="A short case study demonstrating the projects collection."
      date="2026-01-01"
      tags={['example', 'portfolio']}
    />
  )

  expect(screen.getByText('Example Project')).toBeInTheDocument()
  expect(screen.getByText('A short case study demonstrating the projects collection.')).toBeInTheDocument()
  expect(screen.getByText('2026-01-01')).toBeInTheDocument()
  expect(screen.getByText('#example')).toBeInTheDocument()
  expect(screen.getByText('#portfolio')).toBeInTheDocument()

  const link = screen.getByRole('link', { name: 'Example Project' })
  expect(link).toHaveAttribute('href', '/projects/example')
})

it('renders without a cover image when none is provided', () => {
  const { container } = render(
    <ProjectCard slug="no-cover" title="No Cover" summary="No cover summary." date="2026-01-01" tags={[]} />
  )
  expect(container.querySelector('img')).toBeNull()
})

it('renders a cover image when provided', () => {
  const { container } = render(
    <ProjectCard
      slug="with-cover"
      title="With Cover"
      summary="Has a cover."
      date="2026-01-01"
      tags={[]}
      cover={{ src: '/static/cover.png', width: 1200, height: 630 }}
    />
  )
  // Cover is decorative (alt=""), so it has no accessible "img" role — query
  // the DOM directly instead.
  const img = container.querySelector('img')
  expect(img).toBeInTheDocument()
  expect(img).toHaveAttribute('width', '1200')
})
