import { it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Toc } from './Toc'

it('renders nothing when headings list is empty', () => {
  const { container } = render(<Toc headings={[]} />)
  expect(container.firstChild).toBeNull()
})

it('renders anchored nav links for non-empty headings', () => {
  const headings = [
    { depth: 2, text: 'Alpha', id: 'alpha' },
    { depth: 3, text: 'Beta', id: 'beta' },
    { depth: 2, text: 'Gamma', id: 'gamma' },
  ]
  render(<Toc headings={headings} />)

  // Check nav element with aria-label
  expect(screen.getByRole('navigation', { name: 'Table of contents' })).toBeInTheDocument()

  // Check links
  const alphaLink = screen.getByRole('link', { name: 'Alpha' })
  expect(alphaLink).toHaveAttribute('href', '#alpha')

  const betaLink = screen.getByRole('link', { name: 'Beta' })
  expect(betaLink).toHaveAttribute('href', '#beta')

  const gammaLink = screen.getByRole('link', { name: 'Gamma' })
  expect(gammaLink).toHaveAttribute('href', '#gamma')
})

it('applies indentation styling based on depth', () => {
  const headings = [
    { depth: 2, text: 'Level 2', id: 'level-2' },
    { depth: 3, text: 'Level 3', id: 'level-3' },
    { depth: 4, text: 'Level 4', id: 'level-4' },
  ]
  render(<Toc headings={headings} />)

  // Get list items
  const items = screen.getAllByRole('listitem')
  expect(items).toHaveLength(3)

  // Check that each list item has appropriate indentation class
  expect(items[0]).toHaveClass('pl-0')
  expect(items[1]).toHaveClass('pl-4')
  expect(items[2]).toHaveClass('pl-8')
})
