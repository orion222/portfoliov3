import { it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Backlinks } from './Backlinks'

it('renders nothing when items list is empty', () => {
  const { container } = render(<Backlinks items={[]} />)
  expect(container.firstChild).toBeNull()
})

it('renders linked mentions section with links for non-empty items', () => {
  const items = [
    { slug: 'note-1', title: 'First Note' },
    { slug: 'note-2', title: 'Second Note', summary: 'A summary' },
  ]
  render(<Backlinks items={items} />)

  // Check heading
  expect(screen.getByText('Linked mentions')).toBeInTheDocument()

  // Check links
  const link1 = screen.getByRole('link', { name: 'First Note' })
  expect(link1).toHaveAttribute('href', '/notes/note-1')

  const link2 = screen.getByRole('link', { name: 'Second Note' })
  expect(link2).toHaveAttribute('href', '/notes/note-2')

  // Check summary
  expect(screen.getByText('A summary')).toBeInTheDocument()
})
