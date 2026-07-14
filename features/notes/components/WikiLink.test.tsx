import { it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { WikiLink } from './WikiLink'

it('renders a span, not an anchor, when the target does not exist', () => {
  render(
    <WikiLink href="/notes/missing" exists={false}>
      Missing Note
    </WikiLink>,
  )
  const el = screen.getByText('Missing Note')
  expect(el.tagName).toBe('SPAN')
  expect(screen.queryByRole('link')).not.toBeInTheDocument()
})

it('renders a link when the target exists', () => {
  render(
    <WikiLink href="/notes/existing" exists={true}>
      Existing Note
    </WikiLink>,
  )
  const link = screen.getByRole('link', { name: 'Existing Note' })
  expect(link).toHaveAttribute('href', '/notes/existing')
})
