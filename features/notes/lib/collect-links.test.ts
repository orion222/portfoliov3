import { describe, it, expect } from 'vitest'
import { collectOutboundSlugs } from './collect-links'
import { buildResolver } from './link-resolver'

const resolver = buildResolver([
  { slug: 'a', title: 'A', aliases: [] }, { slug: 'b', title: 'B', aliases: [] },
])
describe('collectOutboundSlugs', () => {
  it('collects deduped resolved slugs', () => {
    expect(collectOutboundSlugs('Link [[A]] and [[B]] and [[A]] again.', resolver)).toEqual(['a', 'b'])
  })
  it('ignores unresolved targets and strips headings', () => {
    expect(collectOutboundSlugs('[[A#setup]] and [[nope]]', resolver)).toEqual(['a'])
  })
})
