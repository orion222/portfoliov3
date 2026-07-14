import { it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RecentNotes } from './RecentNotes'
import type { RecentNoteItem } from './RecentNotes'

it('lists the N most recently updated notes (titles + links), capped at the limit', () => {
  const notes: RecentNoteItem[] = [
    { slug: 'oldest', title: 'Oldest Note', updated: '2026-01-01' },
    { slug: 'newest', title: 'Newest Note', updated: '2026-01-10' },
    { slug: 'mid', title: 'Mid Note', updated: '2026-01-05' },
    { slug: 'too-old', title: 'Too Old Note', updated: '2025-12-01' },
  ]

  render(<RecentNotes notes={notes} />)

  // Capped to the default limit (3) — the 4th-most-recent is excluded.
  expect(screen.queryByText('Too Old Note')).not.toBeInTheDocument()

  const links = screen.getAllByRole('link', { name: /Note$/ })
  expect(links).toHaveLength(3)
  // Ordered newest-first, linking to /notes/<slug>.
  expect(links.map((l) => l.textContent)).toEqual(['Newest Note', 'Mid Note', 'Oldest Note'])
  expect(links[0]).toHaveAttribute('href', '/notes/newest')

  expect(screen.getByRole('link', { name: 'Visit the garden →' })).toHaveAttribute('href', '/notes')
})

it('renders an optional summary alongside the updated date', () => {
  const notes: RecentNoteItem[] = [
    { slug: 'a', title: 'A', updated: '2026-01-01', summary: 'A short summary.' },
  ]

  render(<RecentNotes notes={notes} />)

  expect(screen.getByText('2026-01-01 — A short summary.')).toBeInTheDocument()
})

it('respects a custom limit prop', () => {
  const notes: RecentNoteItem[] = [
    { slug: 'a', title: 'A', updated: '2026-01-03' },
    { slug: 'b', title: 'B', updated: '2026-01-02' },
    { slug: 'c', title: 'C', updated: '2026-01-01' },
  ]

  render(<RecentNotes notes={notes} limit={1} />)

  expect(screen.getByRole('link', { name: 'A' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'B' })).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'C' })).not.toBeInTheDocument()
})

it('renders nothing when there are no notes', () => {
  const { container } = render(<RecentNotes notes={[]} />)
  expect(container).toBeEmptyDOMElement()
})
