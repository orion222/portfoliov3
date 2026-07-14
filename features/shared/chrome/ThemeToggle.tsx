'use client'

import { useTheme } from 'next-themes'
import { Moon, Sun } from 'lucide-react'
import { Button } from '@/features/shared/ui/button'

// Hydration-safe by construction rather than by a `mounted`-flag guard:
// both icons render identically on the server and on the client's first
// paint (no conditional based on client-only state), and CSS `dark:`
// variants — driven by the `class` next-themes adds to <html> before
// hydration runs — decide which one is visible. That sidesteps the
// server/client mismatch a `resolvedTheme`-based conditional render would
// otherwise hit (`resolvedTheme` is `undefined` until after mount), without
// needing an effect-driven `mounted` state (the other common next-themes
// pattern, but one that a `setState`-in-effect lint rule now flags).
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <Button
      variant="ghost"
      size="icon"
      className="relative"
      aria-label="Toggle theme"
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
    >
      <Sun
        aria-hidden="true"
        className="scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90"
      />
      <Moon
        aria-hidden="true"
        className="absolute scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0"
      />
    </Button>
  )
}
