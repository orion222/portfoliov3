import { describe, it, expect } from 'vitest'
import { groupByTag, allTags } from './tags'

type TestNote = { slug: string; tags: string[]; updated: string }

const notes: TestNote[] = [
  { slug: 'first', tags: ['a', 'b'], updated: '2026-01-01' },
  { slug: 'second', tags: ['a'], updated: '2026-01-05' },
]

describe('groupByTag', () => {
  it('assigns a note carrying multiple tags to each of those tags groups', () => {
    const groups = groupByTag(notes)
    const groupA = groups.find((g) => g.tag === 'a')
    const groupB = groups.find((g) => g.tag === 'b')

    expect(groupA?.notes.map((n) => n.slug)).toEqual(['second', 'first'])
    expect(groupB?.notes.map((n) => n.slug)).toEqual(['first'])
  })

  it('sorts groups by tag name ascending', () => {
    const unsorted: TestNote[] = [
      { slug: 'x', tags: ['zeta'], updated: '2026-01-01' },
      { slug: 'y', tags: ['alpha'], updated: '2026-01-01' },
      { slug: 'z', tags: ['mid'], updated: '2026-01-01' },
    ]
    expect(groupByTag(unsorted).map((g) => g.tag)).toEqual(['alpha', 'mid', 'zeta'])
  })

  it('sorts notes within a tag by updated descending (newest first)', () => {
    const sameTag: TestNote[] = [
      { slug: 'old', tags: ['t'], updated: '2026-01-01' },
      { slug: 'newest', tags: ['t'], updated: '2026-01-10' },
      { slug: 'mid', tags: ['t'], updated: '2026-01-05' },
    ]
    expect(groupByTag(sameTag)[0].notes.map((n) => n.slug)).toEqual(['newest', 'mid', 'old'])
  })

  it('collapses case/whitespace tag variants into one normalized group', () => {
    // `Rust` on one note and `rust ` (trailing space) on another must not
    // produce two groups that would collide as duplicate `/notes/tags/rust`
    // static routes on case-insensitive filesystems.
    const variants: TestNote[] = [
      { slug: 'uppercase', tags: ['Rust'], updated: '2026-01-01' },
      { slug: 'trailing-space', tags: ['rust '], updated: '2026-01-02' },
    ]
    const groups = groupByTag(variants)
    expect(groups).toHaveLength(1)
    expect(groups[0].tag).toBe('rust')
    expect(groups[0].notes.map((n) => n.slug)).toEqual(['trailing-space', 'uppercase'])
  })

  it('does not list a note twice when it carries pre-normalization duplicate tags', () => {
    const dupTag: TestNote[] = [{ slug: 'dup', tags: ['Rust', 'rust'], updated: '2026-01-01' }]
    const groups = groupByTag(dupTag)
    expect(groups).toHaveLength(1)
    expect(groups[0].notes.map((n) => n.slug)).toEqual(['dup'])
  })

  it('returns an empty array for no notes', () => {
    expect(groupByTag([])).toEqual([])
  })

  it('does not mutate the input notes array', () => {
    const original = [...notes]
    groupByTag(notes)
    expect(notes).toEqual(original)
  })
})

describe('allTags', () => {
  it('returns sorted unique tags across all notes', () => {
    expect(allTags(notes)).toEqual(['a', 'b'])
  })

  it('normalizes case/whitespace variants to a single tag', () => {
    const variants: TestNote[] = [
      { slug: 'a', tags: ['Rust'], updated: '2026-01-01' },
      { slug: 'b', tags: ['rust '], updated: '2026-01-02' },
    ]
    expect(allTags(variants)).toEqual(['rust'])
  })

  it('returns an empty array for no notes', () => {
    expect(allTags([])).toEqual([])
  })
})
