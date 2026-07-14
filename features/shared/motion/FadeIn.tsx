'use client'

import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'

export type FadeInProps = {
  children: ReactNode
  /** Stagger delay in seconds, applied to the mount-in transition. */
  delay?: number
  className?: string
}

// Restrained mount-in animation: a short fade + slight upward slide, used to
// give the home page's major sections and note headers a bit of life
// without calling attention to itself. Honors `prefers-reduced-motion`: when
// the user has that OS setting on, `useReducedMotion` reports `true` and we
// render children with no transform/opacity animation at all (not even an
// instant one) rather than just shortening the animation.
export function FadeIn({ children, delay = 0, className }: FadeInProps) {
  const shouldReduceMotion = useReducedMotion()

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut', delay }}
    >
      {children}
    </motion.div>
  )
}
