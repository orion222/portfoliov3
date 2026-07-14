import { it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { FadeIn } from './FadeIn'

it('renders its children', () => {
  render(
    <FadeIn>
      <p>Hello world</p>
    </FadeIn>,
  )
  expect(screen.getByText('Hello world')).toBeInTheDocument()
})

it('applies the passed-through className', () => {
  render(
    <FadeIn className="my-class">
      <p>Content</p>
    </FadeIn>,
  )
  expect(screen.getByText('Content').parentElement).toHaveClass('my-class')
})
