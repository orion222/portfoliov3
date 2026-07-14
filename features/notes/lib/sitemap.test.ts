import { describe, it, expect } from 'vitest'
import { buildSitemap } from './sitemap'

type TestNote = { slug: string; updated: string }
type TestProject = { slug: string; date: string }

const base = 'https://example.com'

const notes: TestNote[] = [
  { slug: 'ownership', updated: '2026-01-01' },
  { slug: 'rust/notes', updated: '2026-01-05' },
]

const projects: TestProject[] = [
  { slug: 'example', date: '2025-06-01' },
  { slug: 'another-project', date: '2025-07-15' },
]

const tags = ['rust', 'typescript']

describe('buildSitemap', () => {
  it('contains the 4 static routes as absolute URLs', () => {
    const urls = buildSitemap(base, [], [], []).map((e) => e.url)
    expect(urls).toContain('https://example.com/')
    expect(urls).toContain('https://example.com/about')
    expect(urls).toContain('https://example.com/projects')
    expect(urls).toContain('https://example.com/notes')
  })

  it('includes an entry for every note slug', () => {
    const urls = buildSitemap(base, notes, [], []).map((e) => e.url)
    expect(urls).toContain('https://example.com/notes/ownership')
    expect(urls).toContain('https://example.com/notes/rust/notes')
  })

  it('includes an entry for every project slug', () => {
    const urls = buildSitemap(base, [], projects, []).map((e) => e.url)
    expect(urls).toContain('https://example.com/projects/example')
    expect(urls).toContain('https://example.com/projects/another-project')
  })

  it('includes an entry for every tag, URI-encoded', () => {
    const urls = buildSitemap(base, [], [], tags).map((e) => e.url)
    expect(urls).toContain('https://example.com/notes/tags/rust')
    expect(urls).toContain('https://example.com/notes/tags/typescript')
  })

  it('URI-encodes tags containing special characters', () => {
    const urls = buildSitemap(base, [], [], ['c++']).map((e) => e.url)
    expect(urls).toContain(`https://example.com/notes/tags/${encodeURIComponent('c++')}`)
  })

  it('produces only absolute URLs, all starting with the base', () => {
    const urls = buildSitemap(base, notes, projects, tags).map((e) => e.url)
    expect(urls.length).toBeGreaterThan(0)
    for (const url of urls) {
      expect(url.startsWith(base)).toBe(true)
    }
  })

  it('sets lastModified from note.updated', () => {
    const entries = buildSitemap(base, notes, [], [])
    const entry = entries.find((e) => e.url === 'https://example.com/notes/ownership')
    expect(entry?.lastModified).toBe('2026-01-01')
  })

  it('sets lastModified from project.date', () => {
    const entries = buildSitemap(base, [], projects, [])
    const entry = entries.find((e) => e.url === 'https://example.com/projects/example')
    expect(entry?.lastModified).toBe('2025-06-01')
  })

  it('does not set lastModified on static routes or tag routes', () => {
    const entries = buildSitemap(base, [], [], tags)
    for (const entry of entries) {
      expect(entry.lastModified).toBeUndefined()
    }
  })

  it('returns just the static routes when there is no content', () => {
    expect(buildSitemap(base, [], [], [])).toHaveLength(4)
  })
})
