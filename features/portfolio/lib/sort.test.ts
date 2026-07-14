import { describe, it, expect } from 'vitest'
import { sortByDate } from './sort'

type TestProject = { slug: string; date: string }

describe('sortByDate', () => {
  it('sorts projects by date descending (newest first)', () => {
    const projects: TestProject[] = [
      { slug: 'old', date: '2026-01-01' },
      { slug: 'newest', date: '2026-01-10' },
      { slug: 'mid', date: '2026-01-05' },
    ]
    expect(sortByDate(projects).map((p) => p.slug)).toEqual(['newest', 'mid', 'old'])
  })

  it('breaks ties on equal dates by slug ascending, deterministically', () => {
    const projects: TestProject[] = [
      { slug: 'zebra', date: '2026-01-01' },
      { slug: 'alpha', date: '2026-01-01' },
      { slug: 'mid', date: '2026-01-01' },
    ]
    // Run it multiple times to guard against relying on incidental input
    // order or engine-specific sort stability.
    expect(sortByDate(projects).map((p) => p.slug)).toEqual(['alpha', 'mid', 'zebra'])
    expect(sortByDate([...projects].reverse()).map((p) => p.slug)).toEqual(['alpha', 'mid', 'zebra'])
  })

  it('does not mutate the input array', () => {
    const projects: TestProject[] = [
      { slug: 'a', date: '2026-01-01' },
      { slug: 'b', date: '2026-01-05' },
    ]
    const original = [...projects]
    sortByDate(projects)
    expect(projects).toEqual(original)
  })

  it('returns a new array, not the same reference', () => {
    const projects: TestProject[] = [{ slug: 'a', date: '2026-01-01' }]
    expect(sortByDate(projects)).not.toBe(projects)
  })

  it('returns an empty array for no projects', () => {
    expect(sortByDate([])).toEqual([])
  })
})
