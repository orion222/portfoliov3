// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { noteFrontmatter } from '@/velite.config'

describe('noteFrontmatter', () => {
  it('defaults updated to created', () => {
    const parsed = noteFrontmatter.parse({ title: 'A', publish: true, created: '2026-01-01' })
    expect(parsed.updated).toBe('2026-01-01')
  })
  it('rejects missing publish', () => {
    expect(() => noteFrontmatter.parse({ title: 'A', created: '2026-01-01' })).toThrow()
  })
})
