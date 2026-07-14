import { describe, it, expect } from 'vitest'
import { flattenToc } from './toc'

describe('flattenToc', () => {
  it('returns an empty array for undefined/null/empty input', () => {
    expect(flattenToc(undefined)).toEqual([])
    expect(flattenToc(null)).toEqual([])
    expect(flattenToc([])).toEqual([])
  })

  it('flattens top-level entries starting at depth 2', () => {
    const entries = [
      { title: 'Alpha', url: '#alpha', items: [] },
      { title: 'Gamma', url: '#gamma', items: [] },
    ]
    expect(flattenToc(entries)).toEqual([
      { depth: 2, text: 'Alpha', id: 'alpha' },
      { depth: 2, text: 'Gamma', id: 'gamma' },
    ])
  })

  it('flattens nested items to depth+1 in document order', () => {
    const entries = [
      {
        title: 'Alpha',
        url: '#alpha',
        items: [{ title: 'Beta', url: '#beta', items: [] }],
      },
      { title: 'Gamma', url: '#gamma', items: [] },
    ]
    expect(flattenToc(entries)).toEqual([
      { depth: 2, text: 'Alpha', id: 'alpha' },
      { depth: 3, text: 'Beta', id: 'beta' },
      { depth: 2, text: 'Gamma', id: 'gamma' },
    ])
  })

  it('strips a leading # from the url to produce the anchor id', () => {
    expect(flattenToc([{ title: 'A', url: '#a-b-c', items: [] }])).toEqual([{ depth: 2, text: 'A', id: 'a-b-c' }])
  })
})
