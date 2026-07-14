import { it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Callout } from './Callout'

it('renders type, title, children, and the correct variant class', () => {
  render(
    <Callout type="warning" title="Careful">
      body
    </Callout>,
  )
  expect(screen.getByText('Careful')).toBeInTheDocument()
  expect(screen.getByText('body')).toBeInTheDocument()
  const aside = screen.getByText('body').closest('aside')
  expect(aside).not.toBeNull()
  expect(aside).toHaveClass('border-amber-500/40')
})
