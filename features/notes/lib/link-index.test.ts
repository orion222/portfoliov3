import { describe, it, expect } from 'vitest'
import { buildLinkIndex } from './link-index'

const notes = [
  { slug: 'a', title: 'A', outboundSlugs: ['b'] },
  { slug: 'b', title: 'B', outboundSlugs: [] },
  { slug: 'c', title: 'C', outboundSlugs: [] },
]
describe('buildLinkIndex', () => {
  const idx = buildLinkIndex(notes)
  it('inverts outbound into backlinks', () => {
    expect(idx.backlinks['b']).toEqual([{ slug: 'a', title: 'A', summary: undefined }])
    expect(idx.backlinks['a'] ?? []).toEqual([])
  })
  it('detects orphans', () => {
    expect(idx.orphans).toEqual(['c'])
  })
})
