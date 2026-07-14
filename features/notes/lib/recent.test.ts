import { describe, it, expect } from 'vitest'
import { sortByUpdated } from './recent'

type TestNote = { slug: string; updated: string }

describe('sortByUpdated', () => {
  it('sorts notes by updated descending (newest first)', () => {
    const notes: TestNote[] = [
      { slug: 'old', updated: '2026-01-01' },
      { slug: 'newest', updated: '2026-01-10' },
      { slug: 'mid', updated: '2026-01-05' },
    ]
    expect(sortByUpdated(notes).map((n) => n.slug)).toEqual(['newest', 'mid', 'old'])
  })

  it('breaks ties on equal updated dates by slug ascending, deterministically', () => {
    const notes: TestNote[] = [
      { slug: 'zebra', updated: '2026-01-01' },
      { slug: 'alpha', updated: '2026-01-01' },
      { slug: 'mid', updated: '2026-01-01' },
    ]
    // Run it multiple times to guard against relying on incidental input
    // order or engine-specific sort stability.
    expect(sortByUpdated(notes).map((n) => n.slug)).toEqual(['alpha', 'mid', 'zebra'])
    expect(sortByUpdated([...notes].reverse()).map((n) => n.slug)).toEqual(['alpha', 'mid', 'zebra'])
  })

  it('does not mutate the input array', () => {
    const notes: TestNote[] = [
      { slug: 'a', updated: '2026-01-01' },
      { slug: 'b', updated: '2026-01-05' },
    ]
    const original = [...notes]
    sortByUpdated(notes)
    expect(notes).toEqual(original)
  })

  it('returns a new array, not the same reference', () => {
    const notes: TestNote[] = [{ slug: 'a', updated: '2026-01-01' }]
    expect(sortByUpdated(notes)).not.toBe(notes)
  })

  it('returns an empty array for no notes', () => {
    expect(sortByUpdated([])).toEqual([])
  })
})
