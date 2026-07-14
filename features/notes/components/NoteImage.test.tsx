import { it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { NoteImage } from './NoteImage'

it('renders an img with the given src', () => {
  render(<NoteImage src="/images/foo.png" alt="a foo" />)
  const img = screen.getByRole('img', { name: 'a foo' })
  expect(img.tagName).toBe('IMG')
  expect(img).toHaveAttribute('src', expect.stringContaining('foo.png'))
})
