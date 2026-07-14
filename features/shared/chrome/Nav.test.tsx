import { it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Nav } from './Nav'

// Nav renders the client-side ThemeToggle island, which calls next-themes'
// useTheme() — mock it the same way ThemeToggle.test.tsx does so this test
// doesn't depend on a real ThemeProvider/jsdom matchMedia support.
vi.mock('next-themes', () => ({
  useTheme: () => ({ resolvedTheme: 'light', setTheme: vi.fn() }),
}))

it('links the site name to home', () => {
  render(<Nav />)
  expect(screen.getByRole('link', { name: 'Orion Chen' })).toHaveAttribute('href', '/')
})

it('renders equal-peer links to the portfolio and the garden, plus about', () => {
  render(<Nav />)

  expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/projects')
  expect(screen.getByRole('link', { name: 'Notes' })).toHaveAttribute('href', '/notes')
  expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about')
})

it('renders the theme toggle', () => {
  render(<Nav />)
  expect(screen.getByRole('button', { name: 'Toggle theme' })).toBeInTheDocument()
})
