import { it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ThemeToggle } from './ThemeToggle'

const setTheme = vi.fn()
let resolvedTheme = 'light'

vi.mock('next-themes', () => ({
  useTheme: () => ({ resolvedTheme, setTheme }),
}))

beforeEach(() => {
  setTheme.mockClear()
  resolvedTheme = 'light'
})

it('renders an accessible toggle button', () => {
  render(<ThemeToggle />)
  expect(screen.getByRole('button', { name: 'Toggle theme' })).toBeInTheDocument()
})

it('switches to dark when the resolved theme is light', () => {
  resolvedTheme = 'light'
  render(<ThemeToggle />)

  fireEvent.click(screen.getByRole('button', { name: 'Toggle theme' }))

  expect(setTheme).toHaveBeenCalledWith('dark')
})

it('switches to light when the resolved theme is dark', () => {
  resolvedTheme = 'dark'
  render(<ThemeToggle />)

  fireEvent.click(screen.getByRole('button', { name: 'Toggle theme' }))

  expect(setTheme).toHaveBeenCalledWith('light')
})
